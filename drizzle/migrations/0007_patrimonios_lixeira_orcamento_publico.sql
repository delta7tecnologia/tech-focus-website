INSERT INTO public.asset_licenses (asset_id, category, product, license_key, activation_date, notes, created_by)
SELECT a.id, 'windows', 'Windows (não especificado)', btrim(a.windows_license), a.windows_activation_date, 'Copiada do cadastro original', a.created_by
FROM public.assets a
WHERE coalesce(btrim(a.windows_license), '') <> ''
  AND NOT EXISTS (SELECT 1 FROM public.asset_licenses l WHERE l.asset_id = a.id
      AND upper(regexp_replace(coalesce(l.license_key, ''), '\s', '', 'g')) = upper(regexp_replace(a.windows_license, '\s', '', 'g')));

INSERT INTO public.asset_licenses (asset_id, category, product, license_key, activation_date, notes, created_by)
SELECT a.id, 'office', 'Office (não especificado)', btrim(a.office_license), a.office_activation_date, 'Copiada do cadastro original', a.created_by
FROM public.assets a
WHERE coalesce(btrim(a.office_license), '') <> ''
  AND NOT EXISTS (SELECT 1 FROM public.asset_licenses l WHERE l.asset_id = a.id
      AND upper(regexp_replace(coalesce(l.license_key, ''), '\s', '', 'g')) = upper(regexp_replace(a.office_license, '\s', '', 'g')));

ALTER TABLE public.assets ADD COLUMN IF NOT EXISTS arquivado_em timestamptz, ADD COLUMN IF NOT EXISTS arquivado_por uuid;

CREATE TABLE IF NOT EXISTS public.patrimonio_lixeira (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo text NOT NULL CHECK (tipo IN ('licenca', 'patrimonio')),
  ref_id uuid NOT NULL,
  asset_id uuid,
  descricao text,
  dados jsonb NOT NULL,
  removido_por uuid DEFAULT auth.uid(),
  removido_em timestamptz NOT NULL DEFAULT now(),
  restaurado_em timestamptz
);
GRANT SELECT, INSERT, UPDATE ON public.patrimonio_lixeira TO authenticated;
GRANT ALL ON public.patrimonio_lixeira TO service_role;
CREATE INDEX IF NOT EXISTS idx_patrimonio_lixeira_asset ON public.patrimonio_lixeira(asset_id);
ALTER TABLE public.patrimonio_lixeira ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Aprovados leem a lixeira" ON public.patrimonio_lixeira;
CREATE POLICY "Aprovados leem a lixeira" ON public.patrimonio_lixeira FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role) OR EXISTS (SELECT 1 FROM profiles WHERE profiles.user_id = auth.uid() AND profiles.is_approved = true));
DROP POLICY IF EXISTS "Aprovados guardam na lixeira" ON public.patrimonio_lixeira;
CREATE POLICY "Aprovados guardam na lixeira" ON public.patrimonio_lixeira FOR INSERT TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR EXISTS (SELECT 1 FROM profiles WHERE profiles.user_id = auth.uid() AND profiles.is_approved = true));
DROP POLICY IF EXISTS "Admin marca restauração" ON public.patrimonio_lixeira;
CREATE POLICY "Admin marca restauração" ON public.patrimonio_lixeira FOR UPDATE TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE OR REPLACE FUNCTION public.guardar_licenca_na_lixeira()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.patrimonio_lixeira (tipo, ref_id, asset_id, descricao, dados, removido_por)
  VALUES ('licenca', OLD.id, OLD.asset_id, trim(OLD.product || ' ' || coalesce(OLD.edition, '')), to_jsonb(OLD), auth.uid());
  RETURN OLD;
END; $$;
REVOKE EXECUTE ON FUNCTION public.guardar_licenca_na_lixeira() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS asset_licenses_para_lixeira ON public.asset_licenses;
CREATE TRIGGER asset_licenses_para_lixeira BEFORE DELETE ON public.asset_licenses FOR EACH ROW EXECUTE FUNCTION public.guardar_licenca_na_lixeira();

CREATE OR REPLACE FUNCTION public.guardar_patrimonio_na_lixeira()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.patrimonio_lixeira (tipo, ref_id, asset_id, descricao, dados, removido_por)
  VALUES ('patrimonio', OLD.id, OLD.id, OLD.machine_name || ' · ' || OLD.company_name, to_jsonb(OLD), auth.uid());
  RETURN OLD;
END; $$;
REVOKE EXECUTE ON FUNCTION public.guardar_patrimonio_na_lixeira() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS assets_para_lixeira ON public.assets;
CREATE TRIGGER assets_para_lixeira BEFORE DELETE ON public.assets FOR EACH ROW EXECUTE FUNCTION public.guardar_patrimonio_na_lixeira();

GRANT SELECT ON public.proposta_config TO anon;
DROP POLICY IF EXISTS "Visitantes leem preços das propostas" ON public.proposta_config;
CREATE POLICY "Visitantes leem preços das propostas" ON public.proposta_config FOR SELECT TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION public.catalogo_servidores_publico()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'modelos', COALESCE((SELECT jsonb_agg(to_jsonb(m) - 'custo_aquisicao' - 'observacoes' ORDER BY m.mensalidade_base) FROM public.server_models m WHERE m.ativo = true), '[]'::jsonb),
    'upgrades', COALESCE((SELECT jsonb_agg(to_jsonb(u) - 'custo_aquisicao' ORDER BY u.categoria, u.nome) FROM public.server_upgrades u WHERE u.ativo = true), '[]'::jsonb));
$$;
REVOKE ALL ON FUNCTION public.catalogo_servidores_publico() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.catalogo_servidores_publico() TO anon, authenticated;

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
GRANT INSERT ON public.pedidos_site TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pedidos_site TO authenticated;
GRANT ALL ON public.pedidos_site TO service_role;
CREATE INDEX IF NOT EXISTS idx_pedidos_site_created ON public.pedidos_site(created_at DESC);
ALTER TABLE public.pedidos_site ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Visitantes enviam pedidos" ON public.pedidos_site;
CREATE POLICY "Visitantes enviam pedidos" ON public.pedidos_site FOR INSERT TO anon, authenticated
WITH CHECK (status = 'novo' AND octet_length(config::text) < 20000 AND octet_length(resumo::text) < 20000);
DROP POLICY IF EXISTS "Equipe lê pedidos" ON public.pedidos_site;
CREATE POLICY "Equipe lê pedidos" ON public.pedidos_site FOR SELECT TO authenticated USING (public.pode_usar_propostas(auth.uid()));
DROP POLICY IF EXISTS "Equipe atualiza pedidos" ON public.pedidos_site;
CREATE POLICY "Equipe atualiza pedidos" ON public.pedidos_site FOR UPDATE TO authenticated
USING (public.pode_usar_propostas(auth.uid())) WITH CHECK (public.pode_usar_propostas(auth.uid()));
DROP POLICY IF EXISTS "Admin exclui pedidos" ON public.pedidos_site;
CREATE POLICY "Admin exclui pedidos" ON public.pedidos_site FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));

DROP TRIGGER IF EXISTS pedidos_site_updated_at ON public.pedidos_site;
CREATE TRIGGER pedidos_site_updated_at BEFORE UPDATE ON public.pedidos_site FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();