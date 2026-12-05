// Catálogo de produtos e serviços Delta7.
// Os serviços são editados em Admin > Conteúdo do site > Serviços (padrões em src/conteudo/campos.ts).
// Regra do site: tudo apresentado como solução Delta7, sem marcas de terceiros (o selo Dell é a exceção).
import { useMemo } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { iconeDe } from '@/conteudo/icones';

export type Categoria = 'nuvem' | 'suporte' | 'seguranca' | 'sistemas' | 'gestao';

export interface ItemCatalogo {
  id: string;
  cat: Categoria;
  icon: LucideIcon;
  titulo: string;
  selo?: string;
  desc: string;
  itens: string[];
  /** Página do site com mais detalhes */
  pagina?: string;
  /** Sistema/portal externo */
  link?: { texto: string; url: string };
  /** Simulador de orçamento online */
  orcamento?: string;
  /** Aparece nos destaques da página inicial */
  inicio?: boolean;
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** Serviços ativos, na ordem definida no painel. */
export function useServicos(): ItemCatalogo[] {
  const { lista } = useBloco('servicos.catalogo');
  return useMemo(
    () =>
      (lista as Record<string, any>[])
        .filter((s) => s.ativo !== false && str(s.titulo))
        .map((s, i) => ({
          id: str(s.id) || `servico-${i}`,
          cat: (str(s.cat) || 'suporte') as Categoria,
          icon: iconeDe(s.icone),
          titulo: str(s.titulo),
          selo: str(s.selo) || undefined,
          desc: str(s.desc),
          itens: Array.isArray(s.itens) ? s.itens.filter((x: unknown) => typeof x === 'string' && x.trim()) : [],
          pagina: str(s.pagina) || undefined,
          orcamento: str(s.orcamento) || undefined,
          link: str(s.link_texto) && str(s.link_url) ? { texto: str(s.link_texto), url: str(s.link_url) } : undefined,
          inicio: !!s.inicio,
        })),
    [lista],
  );
}

/** Filtros de categoria ("Todos" + as que têm serviço). */
export function useCategorias(servicos: ItemCatalogo[]): { id: 'todos' | Categoria; nome: string }[] {
  const { categorias, todos } = useBloco('servicos.catalogo');
  return useMemo(() => {
    const usadas = new Set(servicos.map((s) => s.cat));
    return [
      { id: 'todos' as const, nome: todos },
      ...(categorias as { id: Categoria; nome: string }[]).filter((c) => usadas.has(c.id)),
    ];
  }, [categorias, todos, servicos]);
}
