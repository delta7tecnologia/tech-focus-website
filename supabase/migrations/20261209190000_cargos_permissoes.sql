-- Cargos dos técnicos (sênior, estagiário, auxiliar de TI) e permissões configuráveis por cargo.
-- Admin sempre pode tudo. Os bloqueios no banco são políticas RESTRICTIVE (somam-se às políticas já existentes).

-- 1) Cargo no perfil. Quem já existe vira "senior" (nada muda até o admin reclassificar); novos cadastros entram como "auxiliar".
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS cargo text NOT NULL DEFAULT 'senior';
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_cargo_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_cargo_check CHECK (cargo IN ('senior', 'estagiario', 'auxiliar'));
ALTER TABLE public.profiles ALTER COLUMN cargo SET DEFAULT 'auxiliar';

-- 2) Técnico não pode mudar o próprio cargo.
CREATE OR REPLACE FUNCTION public.profiles_prevent_privilege_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin'::app_role) THEN
    RETURN NEW;
  END IF;
  IF NEW.is_approved IS DISTINCT FROM OLD.is_approved THEN
    RAISE EXCEPTION 'Não é permitido alterar o campo is_approved.';
  END IF;
  IF NEW.can_edit_reports IS DISTINCT FROM OLD.can_edit_reports THEN
    RAISE EXCEPTION 'Não é permitido alterar o campo can_edit_reports.';
  END IF;
  IF NEW.cargo IS DISTINCT FROM OLD.cargo THEN
    RAISE EXCEPTION 'Não é permitido alterar o campo cargo.';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.profiles_prevent_privilege_escalation() FROM PUBLIC, anon, authenticated;

-- 3) Permissões por cargo.
CREATE TABLE IF NOT EXISTS public.cargo_permissoes (
  cargo text NOT NULL CHECK (cargo IN ('senior', 'estagiario', 'auxiliar')),
  permissao text NOT NULL,
  permitido boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (cargo, permissao)
);
ALTER TABLE public.cargo_permissoes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Autenticados leem permissoes" ON public.cargo_permissoes;
CREATE POLICY "Autenticados leem permissoes" ON public.cargo_permissoes
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Admins gerenciam permissoes" ON public.cargo_permissoes;
CREATE POLICY "Admins gerenciam permissoes" ON public.cargo_permissoes
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- Padrões iniciais (o admin ajusta no painel). Não sobrescreve o que já foi configurado.
INSERT INTO public.cargo_permissoes (cargo, permissao, permitido)
SELECT c.cargo, p.permissao,
  CASE c.cargo
    WHEN 'senior' THEN true
    WHEN 'estagiario' THEN p.permissao IN (
      'arquivos.ver', 'arquivos.enviar', 'patrimonio.ver', 'patrimonio.editar',
      'laudos.ver', 'laudos.criar', 'propostas.ver', 'propostas.criar')
    ELSE p.permissao IN ('arquivos.ver', 'patrimonio.ver', 'laudos.ver', 'laudos.criar')
  END
FROM (VALUES ('senior'), ('estagiario'), ('auxiliar')) AS c(cargo)
CROSS JOIN (VALUES
  ('arquivos.ver'), ('arquivos.enviar'), ('arquivos.excluir'),
  ('patrimonio.ver'), ('patrimonio.editar'), ('patrimonio.excluir'),
  ('laudos.ver'), ('laudos.criar'), ('laudos.editar_emitidos'), ('laudos.excluir'),
  ('propostas.ver'), ('propostas.criar'), ('propostas.excluir'), ('propostas.valores')
) AS p(permissao)
ON CONFLICT (cargo, permissao) DO NOTHING;

-- 4) Função de consulta: admin sempre pode; técnico aprovado segue as permissões do cargo.
CREATE OR REPLACE FUNCTION public.tem_permissao(_user_id uuid, _permissao text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(_user_id, 'admin'::app_role)
    OR COALESCE((
      SELECT cp.permitido
      FROM public.profiles pr
      JOIN public.cargo_permissoes cp ON cp.cargo = pr.cargo AND cp.permissao = _permissao
      WHERE pr.user_id = _user_id AND pr.is_approved
    ), false);
$$;
REVOKE EXECUTE ON FUNCTION public.tem_permissao(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.tem_permissao(uuid, text) TO authenticated;

-- 5) Bloqueios no banco: políticas RESTRICTIVE só para usuários autenticados (o público e as assinaturas por link não mudam).
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT * FROM (VALUES
      ('technical_files',        'arquivos.ver',   'arquivos.enviar',   'arquivos.enviar',   'arquivos.excluir'),
      ('assets',                 'patrimonio.ver', 'patrimonio.editar', 'patrimonio.editar', 'patrimonio.excluir'),
      ('asset_licenses',         'patrimonio.ver', 'patrimonio.editar', 'patrimonio.editar', 'patrimonio.excluir'),
      ('technical_reports',      'laudos.ver',     'laudos.criar',      'laudos.criar',      'laudos.excluir'),
      ('propostas',              'propostas.ver',  'propostas.criar',   'propostas.criar',   'propostas.excluir'),
      ('commercial_proposals',   'propostas.ver',  'propostas.criar',   'propostas.criar',   'propostas.excluir'),
      ('it_support_proposals',   'propostas.ver',  'propostas.criar',   'propostas.criar',   'propostas.excluir'),
      ('server_proposals',       'propostas.ver',  'propostas.criar',   'propostas.criar',   'propostas.excluir'),
      ('vm_proposals',           'propostas.ver',  'propostas.criar',   'propostas.criar',   'propostas.excluir'),
      -- pedidos do site: o formulário público continua inserindo; só leitura, edição e exclusão ficam restritas
      ('pedidos_site',           'propostas.ver',  NULL,                'propostas.criar',   'propostas.excluir')
    ) AS v(tbl, p_sel, p_ins, p_upd, p_del)
  LOOP
    IF to_regclass('public.' || r.tbl) IS NULL THEN
      CONTINUE;
    END IF;

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'perm_sel_' || r.tbl, r.tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I AS RESTRICTIVE FOR SELECT TO authenticated USING (public.tem_permissao(auth.uid(), %L))',
      'perm_sel_' || r.tbl, r.tbl, r.p_sel);

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'perm_ins_' || r.tbl, r.tbl);
    IF r.p_ins IS NOT NULL THEN
      EXECUTE format(
        'CREATE POLICY %I ON public.%I AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (public.tem_permissao(auth.uid(), %L))',
        'perm_ins_' || r.tbl, r.tbl, r.p_ins);
    END IF;

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'perm_upd_' || r.tbl, r.tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I AS RESTRICTIVE FOR UPDATE TO authenticated USING (public.tem_permissao(auth.uid(), %L)) WITH CHECK (public.tem_permissao(auth.uid(), %L))',
      'perm_upd_' || r.tbl, r.tbl, r.p_upd, r.p_upd);

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'perm_del_' || r.tbl, r.tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I AS RESTRICTIVE FOR DELETE TO authenticated USING (public.tem_permissao(auth.uid(), %L))',
      'perm_del_' || r.tbl, r.tbl, r.p_del);
  END LOOP;
END $$;

-- 6) Arquivos técnicos (storage): mesmas regras da tabela technical_files.
DROP POLICY IF EXISTS perm_sel_storage_technical_files ON storage.objects;
CREATE POLICY perm_sel_storage_technical_files ON storage.objects AS RESTRICTIVE FOR SELECT TO authenticated
  USING (bucket_id <> 'technical-files' OR public.tem_permissao(auth.uid(), 'arquivos.ver'));

DROP POLICY IF EXISTS perm_ins_storage_technical_files ON storage.objects;
CREATE POLICY perm_ins_storage_technical_files ON storage.objects AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (bucket_id <> 'technical-files' OR public.tem_permissao(auth.uid(), 'arquivos.enviar'));

DROP POLICY IF EXISTS perm_upd_storage_technical_files ON storage.objects;
CREATE POLICY perm_upd_storage_technical_files ON storage.objects AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (bucket_id <> 'technical-files' OR public.tem_permissao(auth.uid(), 'arquivos.enviar'))
  WITH CHECK (bucket_id <> 'technical-files' OR public.tem_permissao(auth.uid(), 'arquivos.enviar'));

DROP POLICY IF EXISTS perm_del_storage_technical_files ON storage.objects;
CREATE POLICY perm_del_storage_technical_files ON storage.objects AS RESTRICTIVE FOR DELETE TO authenticated
  USING (bucket_id <> 'technical-files' OR public.tem_permissao(auth.uid(), 'arquivos.excluir'));
