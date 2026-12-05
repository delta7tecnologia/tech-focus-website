CREATE TABLE IF NOT EXISTS public.site_conteudo (
  chave text PRIMARY KEY CHECK (chave ~ '^[a-z0-9_.-]{3,120}$'),
  valor jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid DEFAULT auth.uid(),
  CHECK (octet_length(valor::text) < 200000)
);
GRANT SELECT ON public.site_conteudo TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_conteudo TO authenticated;
GRANT ALL ON public.site_conteudo TO service_role;
ALTER TABLE public.site_conteudo ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Todos leem o conteúdo do site" ON public.site_conteudo;
CREATE POLICY "Todos leem o conteúdo do site" ON public.site_conteudo FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admin edita o conteúdo do site" ON public.site_conteudo;
CREATE POLICY "Admin edita o conteúdo do site" ON public.site_conteudo FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

DROP TRIGGER IF EXISTS site_conteudo_updated_at ON public.site_conteudo;
CREATE TRIGGER site_conteudo_updated_at BEFORE UPDATE ON public.site_conteudo
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.site_conteudo_historico (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  chave text NOT NULL,
  valor jsonb NOT NULL,
  alterado_em timestamptz NOT NULL DEFAULT now(),
  alterado_por uuid
);
CREATE INDEX IF NOT EXISTS idx_site_conteudo_hist_chave ON public.site_conteudo_historico (chave, alterado_em DESC);
GRANT SELECT ON public.site_conteudo_historico TO authenticated;
GRANT ALL ON public.site_conteudo_historico TO service_role;
ALTER TABLE public.site_conteudo_historico ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin vê o histórico do conteúdo" ON public.site_conteudo_historico;
CREATE POLICY "Admin vê o histórico do conteúdo" ON public.site_conteudo_historico FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE OR REPLACE FUNCTION public.guardar_historico_conteudo()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' OR OLD.valor IS DISTINCT FROM NEW.valor THEN
    INSERT INTO public.site_conteudo_historico (chave, valor, alterado_por) VALUES (OLD.chave, OLD.valor, auth.uid());
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.guardar_historico_conteudo() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS site_conteudo_historico_trg ON public.site_conteudo;
CREATE TRIGGER site_conteudo_historico_trg BEFORE UPDATE OR DELETE ON public.site_conteudo
  FOR EACH ROW EXECUTE FUNCTION public.guardar_historico_conteudo();

DROP POLICY IF EXISTS "Todos veem a mídia do site" ON storage.objects;
CREATE POLICY "Todos veem a mídia do site" ON storage.objects FOR SELECT
  USING (bucket_id = 'site-midia');
DROP POLICY IF EXISTS "Admin envia mídia do site" ON storage.objects;
CREATE POLICY "Admin envia mídia do site" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'site-midia' AND public.has_role(auth.uid(), 'admin'::app_role));
DROP POLICY IF EXISTS "Admin altera mídia do site" ON storage.objects;
CREATE POLICY "Admin altera mídia do site" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'site-midia' AND public.has_role(auth.uid(), 'admin'::app_role));
DROP POLICY IF EXISTS "Admin remove mídia do site" ON storage.objects;
CREATE POLICY "Admin remove mídia do site" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'site-midia' AND public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can manage clients" ON public.clients;
CREATE POLICY "Admins can manage clients" ON public.clients FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
DROP POLICY IF EXISTS "Admins can manage faqs" ON public.faqs;
CREATE POLICY "Admins can manage faqs" ON public.faqs FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
DROP POLICY IF EXISTS "Admins can manage orders" ON public.orders;
CREATE POLICY "Admins can manage orders" ON public.orders FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
DROP POLICY IF EXISTS "Admins can manage products" ON public.products;
CREATE POLICY "Admins can manage products" ON public.products FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
DROP POLICY IF EXISTS "Admins can manage services" ON public.services;
CREATE POLICY "Admins can manage services" ON public.services FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
DROP POLICY IF EXISTS "Admins can manage testimonials" ON public.testimonials;
CREATE POLICY "Admins can manage testimonials" ON public.testimonials FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));