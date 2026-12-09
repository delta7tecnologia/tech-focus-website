import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { generateReportHash, generateReportNumber } from '@/utils/reportHash';
import { appendSignatureHistory, getDocumentVersion, normalizeSignatureHistory } from '@/utils/reportSignatures';
import { detectExternalProvider } from '@/components/tech/UploadOrLinkInput';
import { colunas, conteudoDoHash, deLinha, formData, mesclarAssinaturasRemotas, type Laudo, type LinhaLaudo, type Revisao } from './modelo';
import { montarLaudoPdf, nomeArquivoLaudo, type FotoPdf } from './pdf';

const db = supabase as any;

export const COLUNAS_LISTA =
  'id, report_number, report_type, created_by, technician_name, company_name, equipment, status_final, is_draft, generated_at, updated_at, created_at, integrity_hash';

export type ResumoLaudo = Pick<LinhaLaudo, 'id' | 'report_number' | 'report_type' | 'created_by' | 'technician_name' | 'company_name' | 'equipment' | 'status_final' | 'is_draft' | 'generated_at' | 'updated_at' | 'created_at' | 'integrity_hash'>;

export function useLaudos() {
  return useQuery({
    queryKey: ['laudos'],
    queryFn: async () => {
      const { data, error } = await db.from('technical_reports').select(COLUNAS_LISTA).order('updated_at', { ascending: false });
      if (error) throw error;
      return (data || []) as ResumoLaudo[];
    },
  });
}

export function useInvalidarLaudos() {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: ['laudos'] }), qc.invalidateQueries({ queryKey: ['technical-reports'] })]);
}

export interface Eu { id: string; nome: string; admin: boolean; podeEditarEmitidos: boolean; podeCriar: boolean; podeExcluir: boolean }

export function useEuLaudos() {
  return useQuery({
    queryKey: ['laudos-eu'],
    queryFn: async (): Promise<Eu | null> => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) return null;
      const [{ data: admin }, { data: perfil }] = await Promise.all([
        supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' }),
        db.from('profiles').select('full_name, can_edit_reports').eq('user_id', user.id).maybeSingle(),
      ]);
      // Permissões do cargo (se a migração ainda não foi aplicada, mantém o comportamento antigo)
      const perm = async (p: string, padrao: boolean) => {
        if (admin) return true;
        const { data: ok, error } = await (supabase as any).rpc('tem_permissao', { _user_id: user.id, _permissao: p });
        return error ? padrao : !!ok;
      };
      const [criar, emitidos, excluir] = await Promise.all([
        perm('laudos.criar', true), perm('laudos.editar_emitidos', false), perm('laudos.excluir', true),
      ]);
      return {
        id: user.id,
        nome: perfil?.full_name || (user.user_metadata as any)?.full_name || user.email || '',
        admin: !!admin,
        podeEditarEmitidos: !!admin || !!perfil?.can_edit_reports || emitidos,
        podeCriar: criar,
        podeExcluir: excluir,
      };
    },
    staleTime: 300_000,
  });
}

export async function carregarLaudo(id: string): Promise<LinhaLaudo> {
  const { data, error } = await db.from('technical_reports').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

/** Foto no editor: já salva (path ou link) ou nova (file). */
export interface Foto {
  k: string;
  caption: string;
  dataUrl?: string;
  path?: string;
  file?: File;
  external?: boolean;
  url?: string;
  provider?: string;
  erro?: boolean;
}

const paraDataUrl = (b: Blob) =>
  new Promise<string>((ok, erro) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = erro;
    r.readAsDataURL(b);
  });

/** Lê as fotos salvas. Uma foto que não baixar continua na lista (marcada), para não sumir ao salvar. */
export async function carregarFotos(photos: any): Promise<Foto[]> {
  const out: Foto[] = [];
  for (const p of (Array.isArray(photos) ? photos : [])) {
    const k = crypto.randomUUID();
    if (p?.external && p.url) {
      out.push({ k, caption: p.caption || '', external: true, url: p.url, provider: p.provider || detectExternalProvider(p.url) });
      continue;
    }
    if (!p?.path) continue;
    try {
      const { data, error } = await supabase.storage.from('report-photos').download(p.path);
      if (error || !data) throw error;
      out.push({ k, caption: p.caption || '', path: p.path, dataUrl: await paraDataUrl(data) });
    } catch {
      out.push({ k, caption: p.caption || '', path: p.path, erro: true });
    }
  }
  return out;
}

export const fotoDeArquivo = async (file: File): Promise<Foto> => ({ k: crypto.randomUUID(), caption: '', file, dataUrl: await paraDataUrl(file) });

async function enviarFotos(fotos: Foto[], userId: string, numero: string) {
  const out: any[] = [];
  for (const f of fotos) {
    if (f.external && f.url) { out.push({ external: true, url: f.url, provider: f.provider || 'Externo', caption: f.caption }); continue; }
    if (f.path) { out.push({ path: f.path, caption: f.caption }); continue; }
    if (f.file) {
      const ext = (f.file.name.split('.').pop() || 'jpg').toLowerCase();
      const path = `${userId}/${numero}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from('report-photos').upload(path, f.file);
      if (error) throw error;
      f.path = path;
      f.file = undefined;
      out.push({ path, caption: f.caption });
    }
  }
  return out;
}

const semAssinaturas = (l: Laudo) => {
  const c: any = colunas(l);
  if (c.conclusao?.assinaturas) c.conclusao = { ...c.conclusao, assinaturas: undefined };
  return JSON.stringify(c);
};

/**
 * Salva o laudo.
 * - Rascunho: grava e continua rascunho.
 * - emitir=true: congela número, data de emissão e hash (o QR passa a valer).
 * - Já emitido: hash e data de emissão NUNCA mudam (o QR impresso continua valendo).
 *   Mudança de conteúdo vira uma revisão registrada em form_data.revisoes.
 * Antes de gravar, relê o banco para não perder assinaturas feitas pelo link.
 */
export async function salvarLaudo(opts: { linha: LinhaLaudo | null; laudo: Laudo; fotos: Foto[]; emitir: boolean; eu: Eu }): Promise<LinhaLaudo> {
  const { linha, eu } = opts;
  const atual = linha ? await carregarLaudo(linha.id) : null;

  if (atual && linha && atual.updated_at !== linha.updated_at) {
    // Mudou desde que abrimos. Assinatura pelo link é esperado; mudança de conteúdo é conflito.
    if (semAssinaturas(deLinha(atual)) !== semAssinaturas(deLinha(linha)))
      throw new Error('Este laudo foi alterado por outra pessoa enquanto você editava. Feche e abra de novo para ver a versão atual.');
  }

  const numero = atual?.report_number || generateReportNumber();
  const laudo = mesclarAssinaturasRemotas(opts.laudo, atual?.form_data?.signatures);
  const photos = await enviarFotos(opts.fotos, eu.id, numero);
  const agora = new Date().toISOString();
  const jaEmitido = !!atual && !atual.is_draft;

  let integrity_hash: string, generated_at: string, is_draft: boolean;
  if (jaEmitido) {
    integrity_hash = atual!.integrity_hash;
    generated_at = atual!.generated_at;
    is_draft = false;
  } else if (opts.emitir) {
    generated_at = agora;
    integrity_hash = await generateReportHash(conteudoDoHash(laudo, numero) as any, laudo.technicianName, agora);
    is_draft = false;
  } else {
    generated_at = agora;
    integrity_hash = await generateReportHash({ rNum: numero, draft: true, s: formData(laudo) } as any, laudo.technicianName || 'rascunho', agora);
    is_draft = true;
  }

  const fdAntes = atual?.form_data || {};
  const revisoes: Revisao[] = Array.isArray(fdAntes.revisoes) ? [...fdAntes.revisoes] : [];
  if (jaEmitido && semAssinaturas(deLinha(atual!)) !== semAssinaturas(laudo)) revisoes.push({ em: agora, por: eu.nome });

  const historico = appendSignatureHistory({
    previousForm: atual ? formData(deLinha(atual)) : null,
    nextForm: formData(laudo),
    existingHistory: normalizeSignatureHistory(atual?.signature_history),
    reportNumber: numero,
    signedAt: agora,
    technicianName: laudo.technicianName,
    previousHash: atual?.integrity_hash,
    nextHash: integrity_hash,
  });

  const payload = {
    ...colunas(laudo),
    report_number: numero,
    photos,
    integrity_hash,
    generated_at,
    is_draft,
    // Guarda tudo que já existia em form_data (inclusive signatures do link) e atualiza os campos do editor.
    form_data: formData(laudo, { ...fdAntes, ...(revisoes.length ? { revisoes } : {}) }),
    signature_history: historico,
  };

  if (atual) {
    const { data, error } = await db.from('technical_reports').update(payload).eq('id', atual.id).select('*');
    if (error) throw error;
    if (!data?.length) throw new Error('Sem permissão para alterar este laudo.');
    return data[0];
  }
  const { data, error } = await db.from('technical_reports').insert({ ...payload, created_by: eu.id }).select('*').single();
  if (error) throw error;
  return data;
}

/** Exclui o registro do laudo. As fotos ficam guardadas no armazenamento. */
export async function excluirLaudo(id: string) {
  const { data, error } = await db.from('technical_reports').delete().eq('id', id).select('id');
  if (error) throw error;
  if (!data?.length) throw new Error('Sem permissão para excluir este laudo.');
}

export async function pdfDaLinha(linha: LinhaLaudo, fotos?: Foto[]) {
  const laudo = deLinha(linha);
  const fs = fotos ?? (await carregarFotos(linha.photos));
  return montarLaudoPdf({
    laudo,
    numero: linha.report_number,
    emissao: linha.generated_at,
    hash: linha.integrity_hash,
    rascunho: linha.is_draft,
    versao: getDocumentVersion(normalizeSignatureHistory(linha.signature_history)),
    revisoes: linha.form_data?.revisoes,
    fotos: fs.map((f): FotoPdf => ({ dataUrl: f.dataUrl, caption: f.caption, external: f.external, url: f.url, provider: f.provider })),
  });
}

export async function baixarPdfLaudo(linha: LinhaLaudo) {
  const doc = await pdfDaLinha(linha);
  doc.save(nomeArquivoLaudo(linha.report_number, linha.company_name));
}

export async function empresasConhecidas(): Promise<string[]> {
  const [{ data: a }, { data: r }] = await Promise.all([
    db.from('assets').select('company_name'),
    db.from('technical_reports').select('company_name'),
  ]);
  return [...new Set([...(a || []), ...(r || [])].map((x: any) => x.company_name).filter((x: string) => x && x !== 'Rascunho'))].sort((x, y) => x.localeCompare(y, 'pt-BR'));
}
