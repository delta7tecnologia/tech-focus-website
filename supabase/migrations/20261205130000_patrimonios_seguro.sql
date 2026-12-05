-- Patrimônios: nada é apagado por esta migração.
-- 1) Copia para asset_licenses as licenças que ainda só existem nas colunas antigas de assets
--    (windows_license / office_license). As colunas antigas continuam intactas.
-- 2) Cria o arquivamento de patrimônios (em vez de excluir) e uma lixeira que guarda
--    uma cópia de toda licença ou patrimônio removido, para poder restaurar.

-- 1) Cópia das licenças antigas, só onde a mesma chave ainda não existe para a máquina
INSERT INTO public.asset_licenses (asset_id, category, product, license_key, activation_date, notes, created_by)
SELECT a.id, 'windows', 'Windows (não especificado)', btrim(a.windows_license), a.windows_activation_date,
       'Copiada do cadastro original', a.created_by
FROM public.assets a
WHERE coalesce(btrim(a.windows_license), '') <> ''
  AND NOT EXISTS (
    SELECT 1 FROM public.asset_licenses l
    WHERE l.asset_id = a.id
      AND upper(regexp_replace(coalesce(l.license_key, ''), '\s', '', 'g'))
        = upper(regexp_replace(a.windows_license, '\s', '', 'g'))
  );

INSERT INTO public.asset_licenses (asset_id, category, product, license_key, activation_date, notes, created_by)
SELECT a.id, 'office', 'Office (não especificado)', btrim(a.office_license), a.office_activation_date,
       'Copiada do cadastro original', a.created_by
FROM public.assets a
WHERE coalesce(btrim(a.office_license), '') <> ''
  AND NOT EXISTS (
    SELECT 1 FROM public.asset_licenses l
    WHERE l.asset_id = a.id
      AND upper(regexp_replace(coalesce(l.license_key, ''), '\s', '', 'g'))
        = upper(regexp_replace(a.office_license, '\s', '', 'g'))
  );

-- 2a) Arquivamento: o patrimônio sai da lista, mas continua no banco com as licenças
ALTER TABLE public.assets
  ADD COLUMN IF NOT EXISTS arquivado_em timestamptz,
  ADD COLUMN IF NOT EXISTS arquivado_por uuid;

-- 2b) Lixeira: cópia completa de cada licença ou patrimônio removido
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

CREATE INDEX IF NOT EXISTS idx_patrimonio_lixeira_asset ON public.patrimonio_lixeira(asset_id);

ALTER TABLE public.patrimonio_lixeira ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Aprovados leem a lixeira" ON public.patrimonio_lixeira;
CREATE POLICY "Aprovados leem a lixeira" ON public.patrimonio_lixeira
FOR SELECT TO authenticated
USING (
  has_role(auth.uid(), 'admin'::app_role)
  OR EXISTS (SELECT 1 FROM profiles WHERE profiles.user_id = auth.uid() AND profiles.is_approved = true)
);

DROP POLICY IF EXISTS "Aprovados guardam na lixeira" ON public.patrimonio_lixeira;
CREATE POLICY "Aprovados guardam na lixeira" ON public.patrimonio_lixeira
FOR INSERT TO authenticated
WITH CHECK (
  has_role(auth.uid(), 'admin'::app_role)
  OR EXISTS (SELECT 1 FROM profiles WHERE profiles.user_id = auth.uid() AND profiles.is_approved = true)
);

-- Só o admin marca um item como restaurado. Ninguém apaga da lixeira pelo painel.
DROP POLICY IF EXISTS "Admin marca restauração" ON public.patrimonio_lixeira;
CREATE POLICY "Admin marca restauração" ON public.patrimonio_lixeira
FOR UPDATE TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- 2c) Rede de segurança no próprio banco: qualquer licença apagada, por qualquer tela
--     (inclusive as antigas), ganha uma cópia na lixeira antes de sumir.
CREATE OR REPLACE FUNCTION public.guardar_licenca_na_lixeira()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.patrimonio_lixeira (tipo, ref_id, asset_id, descricao, dados, removido_por)
  VALUES ('licenca', OLD.id, OLD.asset_id,
          trim(OLD.product || ' ' || coalesce(OLD.edition, '')),
          to_jsonb(OLD), auth.uid());
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS asset_licenses_para_lixeira ON public.asset_licenses;
CREATE TRIGGER asset_licenses_para_lixeira
BEFORE DELETE ON public.asset_licenses
FOR EACH ROW EXECUTE FUNCTION public.guardar_licenca_na_lixeira();

CREATE OR REPLACE FUNCTION public.guardar_patrimonio_na_lixeira()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.patrimonio_lixeira (tipo, ref_id, asset_id, descricao, dados, removido_por)
  VALUES ('patrimonio', OLD.id, OLD.id,
          OLD.machine_name || ' · ' || OLD.company_name,
          to_jsonb(OLD), auth.uid());
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS assets_para_lixeira ON public.assets;
CREATE TRIGGER assets_para_lixeira
BEFORE DELETE ON public.assets
FOR EACH ROW EXECUTE FUNCTION public.guardar_patrimonio_na_lixeira();
