import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { ServerModel, ServerUpgrade } from '@/lib/serverRental';
import { CFG_PADRAO, mesclarCfg, type Cliente, type Item, type PedidoSite, type Status, type Tipo } from './modelo';

// As tabelas novas ainda não estão nos tipos gerados do Supabase.
const db = supabase as any;

export interface PropostaRow {
  id: string;
  numero: string;
  tipo: Tipo;
  status: Status;
  cliente: Cliente;
  config: Record<string, any>;
  itens: Item[];
  mensal: number;
  setup: number;
  desconto: number;
  validade_dias: number;
  observacoes: string | null;
  pedido_origem: string | null;
  created_by: string | null;
  created_by_nome: string | null;
  created_at: string;
  updated_at: string;
}

export type PropostaNova = Omit<PropostaRow, 'id' | 'numero' | 'created_at' | 'updated_at' | 'created_by'> & { id?: string };

export function useCfg<T extends Tipo>(tipo: T) {
  return useQuery({
    queryKey: ['proposta-config', tipo],
    queryFn: async () => {
      const { data, error } = await db.rpc('precos_publicos', { p_tipo: tipo });
      if (error) console.warn('proposta_config', error.message);
      return mesclarCfg(CFG_PADRAO[tipo] as any, data ?? undefined) as (typeof CFG_PADRAO)[T];
    },
    staleTime: 60_000,
  });
}

export async function salvarCfg(tipo: Tipo, data: unknown) {
  const { error } = await db.from('proposta_config').upsert({ tipo, data }, { onConflict: 'tipo' });
  if (error) throw error;
}

export function useCatalogo(ativo = true) {
  return useQuery({
    queryKey: ['catalogo-servidores', ativo],
    enabled: ativo,
    queryFn: async () => {
      const [m, u] = await Promise.all([
        db.from('server_models').select('*').eq('ativo', true).order('mensalidade_base'),
        db.from('server_upgrades').select('*').eq('ativo', true).order('categoria').order('nome'),
      ]);
      return { modelos: (m.data ?? []) as ServerModel[], upgrades: (u.data ?? []) as ServerUpgrade[] };
    },
  });
}

export function usePropostas(tipo: Tipo) {
  return useQuery({
    queryKey: ['propostas', tipo],
    queryFn: async () => {
      const { data, error } = await db.from('propostas').select('*').eq('tipo', tipo).order('created_at', { ascending: false }).limit(300);
      if (error) throw error;
      return (data ?? []) as PropostaRow[];
    },
  });
}

export function useInvalidarPropostas() {
  const qc = useQueryClient();
  return (tipo: Tipo) => qc.invalidateQueries({ queryKey: ['propostas', tipo] });
}

export async function salvarProposta(p: PropostaNova): Promise<PropostaRow> {
  const { id, ...dados } = p;
  if (id) {
    const { data, error } = await db.from('propostas').update(dados).eq('id', id).select('*').single();
    if (error) throw error;
    return data;
  }
  const { data: u } = await supabase.auth.getUser();
  const { data, error } = await db.from('propostas').insert({ ...dados, created_by: u.user?.id }).select('*').single();
  if (error) throw error;
  return data;
}

export async function mudarStatus(id: string, status: Status) {
  const { error } = await db.from('propostas').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function excluirProposta(id: string) {
  const { error } = await db.from('propostas').delete().eq('id', id);
  if (error) throw error;
}

/** Usuário atual: id, nome para o PDF e se é admin. */
export function useEu() {
  return useQuery({
    queryKey: ['propostas-eu'],
    queryFn: async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) return null;
      const [{ data: admin }, { data: perfil }] = await Promise.all([
        supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' }),
        supabase.from('profiles').select('full_name').eq('user_id', user.id).maybeSingle(),
      ]);
      return {
        id: user.id,
        nome: (perfil as any)?.full_name || (user.user_metadata as any)?.full_name || user.email || '',
        admin: !!admin,
      };
    },
    staleTime: 300_000,
  });
}

// ---------------------------------------------------------------------
// Pedidos do site: tabela própria (páginas /orcamento/*) + páginas antigas
// do outro projeto (via função pedidos-site, opcional).
// ---------------------------------------------------------------------
export type PedidosResposta = { pedidos: PedidoSite[]; avisoExterno: string | null } | { erro: string };

async function pedidosExternos(): Promise<{ pedidos: PedidoSite[]; erro: string | null }> {
  try {
    const { data, error } = await supabase.functions.invoke('pedidos-site', { method: 'GET' });
    if (error) {
      let codigo = error.message;
      try {
        const corpo = await (error as any).context?.json?.();
        if (corpo?.error) codigo = corpo.error;
      } catch { /* sem corpo */ }
      return { pedidos: [], erro: codigo };
    }
    return { pedidos: ((data?.pedidos ?? []) as PedidoSite[]).map((p) => ({ ...p, origem: 'externo' as const })), erro: null };
  } catch (e: any) {
    return { pedidos: [], erro: e?.message ?? String(e) };
  }
}

export function usePedidosSite(ativo: boolean) {
  return useQuery({
    queryKey: ['pedidos-site'],
    enabled: ativo,
    retry: false,
    // Confere sozinho a cada minuto (e ao voltar para a aba) para avisar pedidos novos.
    refetchInterval: 60_000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    queryFn: async (): Promise<PedidosResposta> => {
      const [internos, externos] = await Promise.all([
        db.from('pedidos_site').select('*').order('created_at', { ascending: false }).limit(300),
        pedidosExternos(),
      ]);
      if (internos.error && externos.erro) return { erro: internos.error.message };
      const meus: PedidoSite[] = (internos.data ?? []).map((r: any) => ({
        ...r,
        produto: r.tipo,
        email: r.email ?? '',
        origem: 'site' as const,
      }));
      const todos = [...meus, ...externos.pedidos].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
      // Aviso só quando a função antiga existe mas falhou por outro motivo.
      const aviso = externos.erro && !/nao_configurado|not found|404|Failed to send/i.test(externos.erro) ? externos.erro : null;
      return { pedidos: todos, avisoExterno: internos.error ? internos.error.message : aviso };
    },
  });
}

/** Exclui um pedido do site (só admin; a regra do banco barra os demais). */
export async function excluirPedido(p: Pick<PedidoSite, 'id' | 'origem'>) {
  if (p.origem !== 'site') throw new Error('Pedidos das páginas antigas não podem ser excluídos por aqui.');
  const { data, error } = await db.from('pedidos_site').delete().eq('id', p.id).select('id');
  if (error) throw error;
  if (!data?.length) throw new Error('Sem permissão para excluir este pedido (somente administradores).');
}

export async function mudarStatusPedido(p: Pick<PedidoSite, 'id' | 'origem'>, status: string) {
  if (p.origem === 'site') {
    const { error } = await db.from('pedidos_site').update({ status }).eq('id', p.id);
    if (error) throw error;
    return;
  }
  const { error } = await supabase.functions.invoke('pedidos-site', { body: { id: p.id, status } });
  if (error) throw error;
}

// ---------------------------------------------------------------------
// Páginas públicas de simulação
// ---------------------------------------------------------------------
/** Catálogo de servidores para visitantes (sem custos), via função do banco. */
export function useCatalogoPublico(ativo = true) {
  return useQuery({
    queryKey: ['catalogo-servidores-publico'],
    enabled: ativo,
    staleTime: 300_000,
    queryFn: async () => {
      const { data, error } = await db.rpc('catalogo_servidores_publico');
      if (error) throw error;
      return { modelos: (data?.modelos ?? []) as ServerModel[], upgrades: (data?.upgrades ?? []) as ServerUpgrade[] };
    },
  });
}

export interface PedidoNovo {
  tipo: Tipo;
  nome: string;
  empresa: string;
  email: string;
  whatsapp: string;
  cnpj: string;
  cidade: string;
  obs: string;
  config: Record<string, any>;
  resumo: Record<string, any>;
  mensal: number;
  setup: number;
}

/** Número legível gerado no navegador (o visitante não consegue ler a linha depois de gravar). */
export function numeroPedido(agora = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0');
  const sufixo = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `S${String(agora.getFullYear()).slice(2)}${p(agora.getMonth() + 1)}${p(agora.getDate())}-${sufixo}`;
}

export async function enviarPedido(p: PedidoNovo): Promise<string> {
  const numero = numeroPedido();
  const limpa = (v: string) => (v || '').trim() || null;
  const { error } = await db.from('pedidos_site').insert({
    numero,
    tipo: p.tipo,
    nome: p.nome.trim(),
    empresa: p.empresa.trim(),
    email: limpa(p.email),
    whatsapp: p.whatsapp.trim(),
    cnpj: limpa(p.cnpj),
    cidade: limpa(p.cidade),
    obs: limpa(p.obs),
    config: p.config,
    resumo: p.resumo,
    mensal: p.mensal,
    setup: p.setup,
    status: 'novo',
  });
  if (error) throw error;
  // Avisa a equipe por e-mail. Não trava o visitante se o envio falhar.
  supabase.functions
    .invoke('aviso-pedido', { body: { numero } })
    .then(({ error: e }) => e && console.warn('aviso-pedido', e.message))
    .catch((e) => console.warn('aviso-pedido', e));
  return numero;
}

/** Grava a "foto" do contrato dentro da proposta (config.contrato), preservando o histórico. */
export async function salvarContratoNaProposta(id: string, config: Record<string, any>) {
  const { error } = await db.from('propostas').update({ config }).eq('id', id);
  if (error) throw error;
}

const soDigitos = (v?: string | null) => String(v || '').replace(/\D/g, '');
const mesmoTexto = (a?: string | null, b?: string | null) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();

/** Outras propostas do mesmo cliente (por CNPJ ou nome da empresa), de qualquer serviço, para unir no contrato. */
export function usePropostasDoCliente(p: PropostaRow) {
  return useQuery({
    queryKey: ['propostas-cliente', p.id],
    queryFn: async (): Promise<PropostaRow[]> => {
      const { data, error } = await db.from('propostas').select('*').neq('id', p.id).order('created_at', { ascending: false }).limit(500);
      if (error) throw error;
      const cnpj = soDigitos(p.cliente?.cnpj);
      return ((data ?? []) as PropostaRow[]).filter((o) =>
        o.config?.calculo && o.status !== 'recusada' &&
        (cnpj ? soDigitos(o.cliente?.cnpj) === cnpj : mesmoTexto(o.cliente?.empresa, p.cliente?.empresa)),
      );
    },
  });
}
