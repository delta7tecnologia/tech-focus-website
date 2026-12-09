CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT (auth.uid() IS NULL OR _user_id = auth.uid())
     AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.pode_usar_propostas(_uid uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT (auth.uid() IS NULL OR _uid = auth.uid()) AND (
    public.has_role(_uid, 'admin'::app_role)
    OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = _uid AND p.is_approved = true));
$$;

CREATE OR REPLACE FUNCTION public.get_proposal_signature_link(p_token text)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE l public.proposal_signature_links; p public.commercial_proposals;
BEGIN
  IF coalesce(p_token,'') = '' THEN RETURN NULL; END IF;
  SELECT * INTO l FROM public.proposal_signature_links WHERE token = p_token LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO p FROM public.commercial_proposals WHERE id = l.proposal_id LIMIT 1;
  IF l.expires_at <= now() THEN
    RETURN jsonb_build_object('link', to_jsonb(l) - 'signature_data', 'proposal',
      jsonb_build_object('proposal_number', p.proposal_number, 'client_name', p.client_name));
  END IF;
  RETURN jsonb_build_object('link', to_jsonb(l), 'proposal', to_jsonb(p));
END $$;

CREATE OR REPLACE FUNCTION public.get_it_support_proposal_signature_link(p_token text)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE l public.it_support_proposal_signature_links; p public.it_support_proposals;
BEGIN
  IF coalesce(p_token,'') = '' THEN RETURN NULL; END IF;
  SELECT * INTO l FROM public.it_support_proposal_signature_links WHERE token = p_token LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO p FROM public.it_support_proposals WHERE id = l.proposal_id LIMIT 1;
  IF l.expires_at <= now() THEN
    RETURN jsonb_build_object('link', to_jsonb(l) - 'signature_data', 'proposal',
      jsonb_build_object('proposal_number', p.proposal_number, 'client_name', p.client_name));
  END IF;
  RETURN jsonb_build_object('link', to_jsonb(l), 'proposal', to_jsonb(p));
END $$;

CREATE OR REPLACE FUNCTION public.get_report_signature_link(p_token text)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE l public.report_signature_links; r public.technical_reports;
BEGIN
  IF coalesce(p_token,'') = '' THEN RETURN NULL; END IF;
  SELECT * INTO l FROM public.report_signature_links WHERE token = p_token LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO r FROM public.technical_reports WHERE id = l.report_id LIMIT 1;
  IF l.expires_at <= now() THEN
    RETURN jsonb_build_object('link', to_jsonb(l) - 'signature_data', 'report',
      jsonb_build_object('report_number', r.report_number, 'company_name', r.company_name));
  END IF;
  RETURN jsonb_build_object('link', to_jsonb(l), 'report', to_jsonb(r));
END $$;

CREATE OR REPLACE FUNCTION public.get_service_order_signature_link(p_token text)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE l public.service_order_signature_links; o public.service_orders;
BEGIN
  IF coalesce(p_token,'') = '' THEN RETURN NULL; END IF;
  SELECT * INTO l FROM public.service_order_signature_links WHERE token = p_token LIMIT 1;
  IF NOT FOUND OR l.expires_at <= now() THEN RETURN NULL; END IF;
  SELECT * INTO o FROM public.service_orders WHERE id = l.service_order_id LIMIT 1;
  RETURN jsonb_build_object('link', to_jsonb(l), 'os', to_jsonb(o));
END $$;

REVOKE EXECUTE ON FUNCTION public.sign_service_order_signature_link(text, text, text, text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.propostas_status_guard()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status = 'aprovada'
     AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM NEW.status)
     AND auth.uid() IS NOT NULL
     AND NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Somente administradores podem marcar a proposta como aprovada.';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS propostas_status_guard_trg ON public.propostas;
CREATE TRIGGER propostas_status_guard_trg BEFORE INSERT OR UPDATE ON public.propostas
  FOR EACH ROW EXECUTE FUNCTION public.propostas_status_guard();