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
      const { data, error } = await db.from('proposta_config').select('data').eq('tipo', tipo).maybeSingle();
      if (error) console.warn('proposta_config', error.message);
      return mesclarCfg(CFG_PADRAO[tipo] as any, data?.data) as (typeof CFG_PADRAO)[T];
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
// Pedidos feitos nas páginas públicas (outro projeto Supabase), via função
// ---------------------------------------------------------------------
export type PedidosResposta = { pedidos: PedidoSite[] } | { erro: 'nao_configurado' | string };

export function usePedidosSite(ativo: boolean) {
  return useQuery({
    queryKey: ['pedidos-site'],
    enabled: ativo,
    retry: false,
    queryFn: async (): Promise<PedidosResposta> => {
      const { data, error } = await supabase.functions.invoke('pedidos-site', { method: 'GET' });
      if (error) {
        let codigo = error.message;
        try {
          const corpo = await (error as any).context?.json?.();
          if (corpo?.error) codigo = corpo.error;
        } catch { /* sem corpo */ }
        return { erro: codigo };
      }
      return { pedidos: (data?.pedidos ?? []) as PedidoSite[] };
    },
  });
}

export async function mudarStatusPedido(id: string, status: string) {
  const { error } = await supabase.functions.invoke('pedidos-site', { body: { id, status } });
  if (error) throw error;
}
