DROP POLICY IF EXISTS "Visitantes leem preços das propostas" ON public.proposta_config;
REVOKE SELECT ON public.proposta_config FROM anon;
CREATE OR REPLACE FUNCTION public.precos_publicos(p_tipo text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT data FROM public.proposta_config WHERE tipo = p_tipo AND p_tipo IN ('backup','vm','suporte','servidor');
$$;
REVOKE ALL ON FUNCTION public.precos_publicos(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.precos_publicos(text) TO anon, authenticated;