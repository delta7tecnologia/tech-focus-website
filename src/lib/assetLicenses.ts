import { supabase } from '@/integrations/supabase/client';
import type { LicenseDraft, AssetLicense } from '@/lib/licenseCatalog';

export const fetchAssetLicenses = async (assetIds: string[]): Promise<Record<string, AssetLicense[]>> => {
  if (assetIds.length === 0) return {};
  const { data, error } = await supabase
    .from('asset_licenses')
    .select('*')
    .in('asset_id', assetIds)
    .order('category', { ascending: true });
  if (error) throw error;
  const grouped: Record<string, AssetLicense[]> = {};
  (data || []).forEach((l: any) => {
    if (!grouped[l.asset_id]) grouped[l.asset_id] = [];
    grouped[l.asset_id].push(l as AssetLicense);
  });
  return grouped;
};

export const licensesToDrafts = (licenses: AssetLicense[]): LicenseDraft[] =>
  licenses.map((l) => ({
    id: l.id,
    category: l.category,
    product: l.product,
    edition: l.edition || '',
    license_key: l.license_key || '',
    activation_date: l.activation_date || '',
    notes: l.notes || '',
  }));

/**
 * Sincroniza licenças de um asset sem apagar em bloco: relê o banco, insere as novas,
 * atualiza as alteradas e remove só as que o usuário tirou da lista.
 */
export const syncAssetLicenses = async (
  assetId: string,
  drafts: LicenseDraft[],
  userId: string
): Promise<void> => {
  const { diferencas, validarLicencas } = await import('@/components/patrimonios/licencas');
  const erros = validarLicencas(drafts);
  if (erros.length) throw new Error(erros.join(' '));
  const { data: atuais, error } = await supabase.from('asset_licenses').select('*').eq('asset_id', assetId);
  if (error) throw error;
  const d = diferencas(assetId, (atuais || []) as AssetLicense[], drafts);
  if (d.inserir.length) {
    const { error: e } = await supabase.from('asset_licenses').insert(d.inserir.map((l) => ({ ...l, created_by: userId })));
    if (e) throw e;
  }
  for (const u of d.atualizar) {
    const { error: e } = await supabase.from('asset_licenses').update(u.dados).eq('id', u.id);
    if (e) throw e;
  }
  if (d.remover.length) {
    const { error: e } = await supabase.from('asset_licenses').delete().in('id', d.remover);
    if (e) throw e;
  }
};
