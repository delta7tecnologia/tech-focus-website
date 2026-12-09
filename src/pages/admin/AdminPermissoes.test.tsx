import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AdminPermissoes from './AdminPermissoes';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ upsert: async () => ({ error: null }) }) } }));
vi.mock('@/lib/permissoes', async (orig) => {
  const m: any = await orig();
  return {
    ...m,
    usePermissoesDosCargos: () => ({
      isLoading: false,
      error: null,
      data: {
        senior: Object.fromEntries(m.GRUPOS_PERMISSAO.flatMap((g: any) => g.itens.map((i: any) => [i.id, true]))),
        estagiario: { 'arquivos.ver': true },
        auxiliar: {},
        vendedor: { 'propostas.ver': true },
      },
    }),
  };
});

describe('AdminPermissoes', () => {
  it('mostra os três cargos, as permissões e o estado de cada uma', () => {
    const html = renderToStaticMarkup(<QueryClientProvider client={new QueryClient()}><AdminPermissoes /></QueryClientProvider>);
    ['Técnico sênior', 'Estagiário', 'Auxiliar de TI', 'Vendedor', 'Alterar valores', 'Editar laudos emitidos'].forEach((t) => expect(html).toContain(t));
    const estagiario = html.match(/<button[^>]*aria-label="Ver e baixar para Estagiário"[^>]*>/)![0];
    const auxiliar = html.match(/<button[^>]*aria-label="Ver e baixar para Auxiliar de TI"[^>]*>/)![0];
    expect(estagiario).toContain('aria-checked="true"');
    expect(auxiliar).toContain('aria-checked="false"');
  });
});
