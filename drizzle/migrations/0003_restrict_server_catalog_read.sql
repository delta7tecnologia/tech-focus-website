DROP POLICY IF EXISTS "Authenticated users view server models" ON public.server_models;
CREATE POLICY "Approved users view server models" ON public.server_models FOR SELECT TO authenticated
USING (public.has_role(auth.uid(),'admin'::public.app_role) OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.is_approved = true));
DROP POLICY IF EXISTS "Authenticated users view server upgrades" ON public.server_upgrades;
CREATE POLICY "Approved users view server upgrades" ON public.server_upgrades FOR SELECT TO authenticated
USING (public.has_role(auth.uid(),'admin'::public.app_role) OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = auth.uid() AND p.is_approved = true));