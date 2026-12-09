DROP POLICY IF EXISTS "Autenticados leem permissoes" ON public.cargo_permissoes;
CREATE POLICY "Tecnicos leem permissoes do proprio cargo" ON public.cargo_permissoes
  FOR SELECT TO authenticated
  USING (cargo IN (SELECT pr.cargo FROM public.profiles pr WHERE pr.user_id = (select auth.uid())));