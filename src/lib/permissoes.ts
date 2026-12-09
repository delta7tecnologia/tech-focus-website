import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type Cargo = 'senior' | 'estagiario' | 'auxiliar' | 'vendedor';

export const CARGOS: { id: Cargo; nome: string }[] = [
  { id: 'senior', nome: 'Técnico sênior' },
  { id: 'estagiario', nome: 'Estagiário' },
  { id: 'auxiliar', nome: 'Auxiliar de TI' },
  { id: 'vendedor', nome: 'Vendedor' },
];

export const nomeCargo = (c?: string | null) => CARGOS.find((x) => x.id === c)?.nome ?? 'Sem cargo';

export type Permissao =
  | 'arquivos.ver' | 'arquivos.enviar' | 'arquivos.excluir'
  | 'patrimonio.ver' | 'patrimonio.editar' | 'patrimonio.excluir'
  | 'laudos.ver' | 'laudos.criar' | 'laudos.editar_emitidos' | 'laudos.excluir'
  | 'propostas.ver' | 'propostas.criar' | 'propostas.excluir' | 'propostas.valores';

export const GRUPOS_PERMISSAO: { titulo: string; itens: { id: Permissao; nome: string; ajuda: string }[] }[] = [
  {
    titulo: 'Arquivos e manuais',
    itens: [
      { id: 'arquivos.ver', nome: 'Ver e baixar', ajuda: 'Aba Arquivos da Área Técnica.' },
      { id: 'arquivos.enviar', nome: 'Enviar arquivos e links', ajuda: 'Adicionar arquivo ou link.' },
      { id: 'arquivos.excluir', nome: 'Excluir', ajuda: 'Excluir os arquivos que enviou.' },
    ],
  },
  {
    titulo: 'Patrimônios',
    itens: [
      { id: 'patrimonio.ver', nome: 'Ver', ajuda: 'Consultar equipamentos e licenças.' },
      { id: 'patrimonio.editar', nome: 'Cadastrar e editar', ajuda: 'Criar e alterar equipamentos e licenças.' },
      { id: 'patrimonio.excluir', nome: 'Excluir', ajuda: 'Mandar equipamento para a lixeira.' },
    ],
  },
  {
    titulo: 'Laudos',
    itens: [
      { id: 'laudos.ver', nome: 'Ver', ajuda: 'Consultar laudos.' },
      { id: 'laudos.criar', nome: 'Criar e editar rascunhos', ajuda: 'Criar laudos e editar os próprios rascunhos.' },
      { id: 'laudos.editar_emitidos', nome: 'Editar laudos emitidos', ajuda: 'Alterar laudo já finalizado, inclusive de outro técnico.' },
      { id: 'laudos.excluir', nome: 'Excluir', ajuda: 'Excluir laudos.' },
    ],
  },
  {
    titulo: 'Propostas',
    itens: [
      { id: 'propostas.ver', nome: 'Ver', ajuda: 'Abas de propostas e pedidos do site.' },
      { id: 'propostas.criar', nome: 'Criar e editar as próprias', ajuda: 'Montar propostas, gerar PDF e responder pedidos.' },
      { id: 'propostas.excluir', nome: 'Excluir as próprias', ajuda: 'Excluir propostas e pedidos.' },
      { id: 'propostas.valores', nome: 'Alterar valores', ajuda: 'Dar desconto e mudar o valor da implantação.' },
    ],
  },
];

export type MapaPermissoes = Record<string, boolean>;

const db = supabase as any;

/** Permissões de cada cargo (para o painel do admin). */
export function usePermissoesDosCargos() {
  return useQuery({
    queryKey: ['cargo-permissoes'],
    queryFn: async (): Promise<Record<Cargo, MapaPermissoes>> => {
      const { data, error } = await db.from('cargo_permissoes').select('cargo, permissao, permitido');
      if (error) throw error;
      const out: Record<Cargo, MapaPermissoes> = { senior: {}, estagiario: {}, auxiliar: {}, vendedor: {} };
      (data ?? []).forEach((r: any) => { if (out[r.cargo as Cargo]) out[r.cargo as Cargo][r.permissao] = !!r.permitido; });
      return out;
    },
  });
}

/**
 * Permissões do usuário logado. Admin pode tudo. Se a tabela de permissões ainda não existe no banco
 * (migração pendente), libera tudo como antes, para o site não travar.
 */
export function usePermissoes() {
  const q = useQuery({
    queryKey: ['minhas-permissoes'],
    queryFn: async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) return { admin: false, cargo: null as Cargo | null, mapa: {} as MapaPermissoes, ativo: true };
      const { data: admin } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
      if (admin) return { admin: true, cargo: null as Cargo | null, mapa: {} as MapaPermissoes, ativo: true };
      const { data: perfil, error: e1 } = await db.from('profiles').select('cargo').eq('user_id', user.id).maybeSingle();
      if (e1) return { admin: false, cargo: null as Cargo | null, mapa: {} as MapaPermissoes, ativo: false };
      const cargo = (perfil?.cargo ?? 'auxiliar') as Cargo;
      const { data: rows, error: e2 } = await db.from('cargo_permissoes').select('permissao, permitido').eq('cargo', cargo);
      if (e2) return { admin: false, cargo, mapa: {} as MapaPermissoes, ativo: false };
      const mapa: MapaPermissoes = {};
      (rows ?? []).forEach((r: any) => { mapa[r.permissao] = !!r.permitido; });
      return { admin: false, cargo, mapa, ativo: true };
    },
    staleTime: 60_000,
  });
  const d = q.data;
  const pode = (p: Permissao): boolean => {
    if (!d) return false;
    if (d.admin || !d.ativo) return true;
    return !!d.mapa[p];
  };
  return { pode, admin: !!d?.admin, cargo: d?.cargo ?? null, carregando: q.isLoading, ativo: d?.ativo ?? true };
}
