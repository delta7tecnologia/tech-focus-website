CREATE OR REPLACE FUNCTION public.pode_usar_propostas(_uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.has_role(_uid, 'admin'::app_role)
      OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = _uid AND p.is_approved = true);
$$;
REVOKE ALL ON FUNCTION public.pode_usar_propostas(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pode_usar_propostas(uuid) TO authenticated;

CREATE SEQUENCE IF NOT EXISTS public.propostas_seq START 1;
GRANT USAGE, SELECT ON SEQUENCE public.propostas_seq TO authenticated;

CREATE TABLE IF NOT EXISTS public.propostas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  numero text UNIQUE,
  seq bigint,
  tipo text NOT NULL CHECK (tipo IN ('backup','suporte','vm','servidor')),
  status text NOT NULL DEFAULT 'rascunho' CHECK (status IN ('rascunho','enviada','aprovada','recusada')),
  cliente jsonb NOT NULL DEFAULT '{}'::jsonb,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  itens jsonb NOT NULL DEFAULT '[]'::jsonb,
  mensal numeric(12,2) NOT NULL DEFAULT 0,
  setup numeric(12,2) NOT NULL DEFAULT 0,
  desconto numeric(12,2) NOT NULL DEFAULT 0,
  validade_dias int NOT NULL DEFAULT 15 CHECK (validade_dias BETWEEN 1 AND 180),
  observacoes text CHECK (char_length(coalesce(observacoes,'')) <= 4000),
  pedido_origem text,
  created_by uuid DEFAULT auth.uid(),
  created_by_nome text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS propostas_tipo_created_idx ON public.propostas (tipo, created_at DESC);

CREATE OR REPLACE FUNCTION public.propostas_set_numero()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.seq IS NULL THEN NEW.seq := nextval('public.propostas_seq'); END IF;
  IF NEW.numero IS NULL OR NEW.numero = '' THEN
    NEW.numero := (CASE NEW.tipo WHEN 'backup' THEN 'BKP' WHEN 'suporte' THEN 'SUP' WHEN 'vm' THEN 'VM' ELSE 'SRV' END)
               || '-' || to_char(now(), 'YYYY') || '-' || lpad(NEW.seq::text, 4, '0');
  END IF;
  RETURN NEW;
END; $$;
REVOKE ALL ON FUNCTION public.propostas_set_numero() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS propostas_set_numero_trg ON public.propostas;
CREATE TRIGGER propostas_set_numero_trg BEFORE INSERT ON public.propostas FOR EACH ROW EXECUTE FUNCTION public.propostas_set_numero();
DROP TRIGGER IF EXISTS propostas_updated_at_trg ON public.propostas;
CREATE TRIGGER propostas_updated_at_trg BEFORE UPDATE ON public.propostas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

GRANT SELECT, INSERT, UPDATE, DELETE ON public.propostas TO authenticated;
GRANT ALL ON public.propostas TO service_role;
ALTER TABLE public.propostas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "propostas leitura" ON public.propostas FOR SELECT TO authenticated
  USING (public.pode_usar_propostas(auth.uid()));
CREATE POLICY "propostas criar" ON public.propostas FOR INSERT TO authenticated
  WITH CHECK (public.pode_usar_propostas(auth.uid()) AND created_by = auth.uid());
CREATE POLICY "propostas editar" ON public.propostas FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role) OR (created_by = auth.uid() AND public.pode_usar_propostas(auth.uid())))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role) OR (created_by = auth.uid() AND public.pode_usar_propostas(auth.uid())));
CREATE POLICY "propostas excluir" ON public.propostas FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role) OR (created_by = auth.uid() AND public.pode_usar_propostas(auth.uid())));

CREATE TABLE IF NOT EXISTS public.proposta_config (
  tipo text PRIMARY KEY CHECK (tipo IN ('backup','suporte','vm','servidor')),
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
DROP TRIGGER IF EXISTS proposta_config_updated_at_trg ON public.proposta_config;
CREATE TRIGGER proposta_config_updated_at_trg BEFORE UPDATE ON public.proposta_config FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

GRANT SELECT, INSERT, UPDATE, DELETE ON public.proposta_config TO authenticated;
GRANT ALL ON public.proposta_config TO service_role;
ALTER TABLE public.proposta_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "proposta_config leitura" ON public.proposta_config FOR SELECT TO authenticated
  USING (public.pode_usar_propostas(auth.uid()));
CREATE POLICY "proposta_config admin" ON public.proposta_config FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));