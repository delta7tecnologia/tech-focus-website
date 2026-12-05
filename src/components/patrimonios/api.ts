import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { AssetLicense, LicenseDraft } from '@/lib/licenseCatalog';
import { diferencas, validarLicencas } from './licencas';

const db = supabase as any;

export interface Ativo {
  id: string;
  machine_name: string;
  company_name: string;
  notes: string | null;
  screenshot_url: string | null;
  is_external_screenshot?: boolean;
  windows_license?: string | null;
  windows_activation_date?: string | null;
  office_license?: string | null;
  office_activation_date?: string | null;
  arquivado_em?: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ItemLixeira {
  id: string;
  tipo: 'licenca' | 'patrimonio';
  ref_id: string;
  asset_id: string | null;
  descricao: string | null;
  dados: any;
  removido_por: string | null;
  removido_em: string;
  restaurado_em: string | null;
}

export async function buscarLicencas(ids: string[]): Promise<Record<string, AssetLicense[]>> {
  const out: Record<string, AssetLicense[]> = {};
  // Em lotes, para não estourar o tamanho da URL com muitas máquinas
  for (let i = 0; i < ids.length; i += 150) {
    const { data, error } = await db.from('asset_licenses').select('*').in('asset_id', ids.slice(i, i + 150)).order('category').order('created_at');
    if (error) throw error;
    for (const l of data || []) (out[l.asset_id] ||= []).push(l);
  }
  return out;
}

export function usePatrimonios() {
  return useQuery({
    queryKey: ['patrimonios'],
    queryFn: async () => {
      const { data, error } = await db.from('assets').select('*').order('company_name').order('machine_name');
      if (error) throw error;
      const ativos = (data || []) as Ativo[];
      const licencas = await buscarLicencas(ativos.map((a) => a.id));
      return { ativos, licencas };
    },
  });
}

export function useInvalidarPatrimonios() {
  const qc = useQueryClient();
  return () => Promise.all([
    qc.invalidateQueries({ queryKey: ['patrimonios'] }),
    qc.invalidateQueries({ queryKey: ['patrimonio-lixeira'] }),
  ]);
}

/** Lê do banco, na hora, as licenças de uma máquina (o editor só abre depois disso). */
export async function licencasDoAtivo(assetId: string): Promise<AssetLicense[]> {
  const { data, error } = await db.from('asset_licenses').select('*').eq('asset_id', assetId).order('category').order('created_at');
  if (error) throw error;
  return data || [];
}

export async function enviarEvidencia(file: File): Promise<string> {
  const ext = (file.name.split('.').pop() || 'png').toLowerCase();
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('asset-screenshots').upload(path, file);
  if (error) throw error;
  return path;
}

export async function urlEvidencia(a: Pick<Ativo, 'screenshot_url' | 'is_external_screenshot'>): Promise<string | null> {
  if (!a.screenshot_url) return null;
  if (a.is_external_screenshot) return a.screenshot_url;
  let path = a.screenshot_url;
  const marca = '/asset-screenshots/';
  const i = path.indexOf(marca);
  if (i !== -1) path = path.substring(i + marca.length);
  const { data, error } = await supabase.storage.from('asset-screenshots').createSignedUrl(path, 3600);
  if (error) return null;
  return data.signedUrl;
}

export interface DadosAtivo {
  machine_name: string;
  company_name: string;
  notes: string | null;
  screenshot_url: string | null;
  is_external_screenshot: boolean;
}

/**
 * Salva a máquina e as licenças sem nunca apagar em bloco.
 * Antes de mexer nas licenças, relê o banco: se alguém mudou a lista enquanto a tela
 * estava aberta, para e avisa, em vez de sobrescrever.
 */
export async function salvarPatrimonio(opts: {
  id: string | null;
  dados: DadosAtivo;
  licencasOriginais: AssetLicense[];
  licencas: LicenseDraft[];
  userId: string;
}): Promise<string> {
  const erros = validarLicencas(opts.licencas);
  if (erros.length) throw new Error(erros.join(' '));

  let id = opts.id;
  if (id) {
    const { data, error } = await db.from('assets').update(opts.dados).eq('id', id).select('id');
    if (error) throw error;
    if (!data?.length) throw new Error('Você não tem permissão para editar este patrimônio. Só quem cadastrou ou um admin pode editar.');
    const agora = await licencasDoAtivo(id);
    const antes = new Set(opts.licencasOriginais.map((l) => `${l.id}|${l.updated_at}`));
    const mudou = agora.length !== opts.licencasOriginais.length || agora.some((l) => !antes.has(`${l.id}|${l.updated_at}`));
    if (mudou) throw new Error('As licenças desta máquina foram alteradas por outra pessoa enquanto você editava. Feche e abra de novo para ver a versão atual.');
  } else {
    const { data, error } = await db.from('assets').insert({ ...opts.dados, created_by: opts.userId }).select('id').single();
    if (error) throw error;
    id = data.id as string;
  }

  const d = diferencas(id!, opts.licencasOriginais, opts.licencas);
  if (d.inserir.length) {
    const { error } = await db.from('asset_licenses').insert(d.inserir.map((l) => ({ ...l, created_by: opts.userId })));
    if (error) throw error;
  }
  for (const u of d.atualizar) {
    const { error } = await db.from('asset_licenses').update(u.dados).eq('id', u.id);
    if (error) throw error;
  }
  if (d.remover.length) {
    // O gatilho do banco guarda uma cópia de cada uma na lixeira antes de remover.
    const { error } = await db.from('asset_licenses').delete().in('id', d.remover);
    if (error) throw error;
  }
  return id!;
}

export async function arquivar(id: string, userId: string, arquivar: boolean) {
  const { data, error } = await db
    .from('assets')
    .update(arquivar ? { arquivado_em: new Date().toISOString(), arquivado_por: userId } : { arquivado_em: null, arquivado_por: null })
    .eq('id', id)
    .select('id');
  if (error) throw error;
  if (!data?.length) throw new Error('Sem permissão para alterar este patrimônio.');
}

/** Só admin, só para patrimônio já arquivado. O banco guarda cópia da máquina e das licenças. */
export async function excluirDefinitivo(id: string) {
  const { data, error } = await db.from('assets').delete().eq('id', id).not('arquivado_em', 'is', null).select('id');
  if (error) throw error;
  if (!data?.length) throw new Error('Só é possível excluir de vez um patrimônio arquivado, e apenas como admin.');
}

export function useLixeira(ativo: boolean) {
  return useQuery({
    queryKey: ['patrimonio-lixeira'],
    enabled: ativo,
    queryFn: async () => {
      const { data, error } = await db.from('patrimonio_lixeira').select('*').order('removido_em', { ascending: false }).limit(500);
      if (error) throw error;
      return (data || []) as ItemLixeira[];
    },
  });
}

const CAMPOS_ATIVO = ['id', 'machine_name', 'company_name', 'notes', 'screenshot_url', 'is_external_screenshot', 'windows_license', 'windows_activation_date', 'office_license', 'office_activation_date', 'created_by', 'created_at'];
const CAMPOS_LICENCA = ['id', 'asset_id', 'category', 'product', 'edition', 'license_key', 'activation_date', 'notes', 'created_by', 'created_at'];
const pegar = (o: any, campos: string[]) => Object.fromEntries(campos.filter((c) => o?.[c] !== undefined).map((c) => [c, o[c]]));

/**
 * Restaura um item da lixeira com o mesmo id de antes (os laudos e relatórios continuam
 * apontando para ele). Um patrimônio volta com as licenças que foram removidas junto.
 */
export async function restaurar(item: ItemLixeira, todos: ItemLixeira[]) {
  if (item.tipo === 'patrimonio') {
    const { error } = await db.from('assets').insert(pegar(item.dados, CAMPOS_ATIVO));
    if (error && !/duplicate key/i.test(error.message)) throw error;
    const juntas = todos.filter(
      (x) => x.tipo === 'licenca' && x.asset_id === item.ref_id && !x.restaurado_em &&
        Math.abs(new Date(x.removido_em).getTime() - new Date(item.removido_em).getTime()) < 60_000,
    );
    for (const l of juntas) await restaurarLicenca(l);
  } else {
    await restaurarLicenca(item);
  }
  await db.from('patrimonio_lixeira').update({ restaurado_em: new Date().toISOString() }).eq('id', item.id);
}

async function restaurarLicenca(item: ItemLixeira) {
  const { error } = await db.from('asset_licenses').insert(pegar(item.dados, CAMPOS_LICENCA));
  if (error && !/duplicate key/i.test(error.message)) {
    if (/foreign key/i.test(error.message)) throw new Error('A máquina desta licença não existe mais. Restaure a máquina primeiro.');
    throw error;
  }
  await db.from('patrimonio_lixeira').update({ restaurado_em: new Date().toISOString() }).eq('id', item.id);
}

export async function buscarCliente(nome: string) {
  const n = nome.trim();
  if (!n) return null;
  const { data } = await db.from('clients').select('name, document, contact_person, address').ilike('name', n).limit(1).maybeSingle();
  return data as { name: string; document: string | null; contact_person: string | null; address: string | null } | null;
}
