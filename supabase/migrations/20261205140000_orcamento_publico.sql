-- Simuladores públicos de orçamento dentro do site (Backup, VPS, Locação de servidores, Suporte de TI).
-- Os preços continuam sendo os do painel; os pedidos ficam numa tabela do próprio site.

-- 1) Visitantes podem LER a tabela de preços (só preços de venda; nada de escrita).
GRANT SELECT ON public.proposta_config TO anon;
DROP POLICY IF EXISTS "Visitantes leem preços das propostas" ON public.proposta_config;
CREATE POLICY "Visitantes leem preços das propostas" ON public.proposta_config
FOR SELECT TO anon, authenticated USING (true);

-- Catálogo de servidores para o site: SEM custo de aquisição. As tabelas continuam fechadas.
CREATE OR REPLACE FUNCTION public.catalogo_servidores_publico()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'modelos', COALESCE((
      SELECT jsonb_agg(to_jsonb(m) - 'custo_aquisicao' - 'observacoes' ORDER BY m.mensalidade_base)
      FROM public.server_models m WHERE m.ativo = true), '[]'::jsonb),
    'upgrades', COALESCE((
      SELECT jsonb_agg(to_jsonb(u) - 'custo_aquisicao' ORDER BY u.categoria, u.nome)
      FROM public.server_upgrades u WHERE u.ativo = true), '[]'::jsonb)
  );
$$;
REVOKE ALL ON FUNCTION public.catalogo_servidores_publico() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.catalogo_servidores_publico() TO anon, authenticated;

-- 2) Pedidos feitos nas páginas de simulação
CREATE TABLE IF NOT EXISTS public.pedidos_site (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  numero text NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('backup', 'vm', 'suporte', 'servidor')),
  nome text NOT NULL CHECK (char_length(nome) BETWEEN 2 AND 120),
  empresa text NOT NULL CHECK (char_length(empresa) BETWEEN 2 AND 160),
  email text CHECK (email IS NULL OR char_length(email) <= 160),
  whatsapp text NOT NULL CHECK (char_length(whatsapp) BETWEEN 8 AND 30),
  cnpj text CHECK (cnpj IS NULL OR char_length(cnpj) <= 30),
  cidade text CHECK (cidade IS NULL OR char_length(cidade) <= 120),
  obs text CHECK (obs IS NULL OR char_length(obs) <= 2000),
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  resumo jsonb NOT NULL DEFAULT '{}'::jsonb,
  mensal numeric NOT NULL DEFAULT 0,
  setup numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'novo',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pedidos_site_created ON public.pedidos_site(created_at DESC);

ALTER TABLE public.pedidos_site ENABLE ROW LEVEL SECURITY;
GRANT INSERT ON public.pedidos_site TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pedidos_site TO authenticated;

-- Qualquer visitante pode enviar um pedido novo (não pode ler nem alterar)
DROP POLICY IF EXISTS "Visitantes enviam pedidos" ON public.pedidos_site;
CREATE POLICY "Visitantes enviam pedidos" ON public.pedidos_site
FOR INSERT TO anon, authenticated
WITH CHECK (status = 'novo' AND octet_length(config::text) < 20000 AND octet_length(resumo::text) < 20000);

DROP POLICY IF EXISTS "Equipe lê pedidos" ON public.pedidos_site;
CREATE POLICY "Equipe lê pedidos" ON public.pedidos_site
FOR SELECT TO authenticated USING (public.pode_usar_propostas(auth.uid()));

DROP POLICY IF EXISTS "Equipe atualiza pedidos" ON public.pedidos_site;
CREATE POLICY "Equipe atualiza pedidos" ON public.pedidos_site
FOR UPDATE TO authenticated
USING (public.pode_usar_propostas(auth.uid()))
WITH CHECK (public.pode_usar_propostas(auth.uid()));

DROP POLICY IF EXISTS "Admin exclui pedidos" ON public.pedidos_site;
CREATE POLICY "Admin exclui pedidos" ON public.pedidos_site
FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));

DROP TRIGGER IF EXISTS pedidos_site_updated_at ON public.pedidos_site;
CREATE TRIGGER pedidos_site_updated_at
BEFORE UPDATE ON public.pedidos_site
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
