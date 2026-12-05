/**
 * Regras puras das licenças de um patrimônio. Sem Supabase aqui, para poder testar.
 * O salvamento nunca apaga "tudo e reinsere": compara o que veio do banco com o que
 * está na tela e só remove as licenças que o usuário tirou de propósito.
 */
import type { AssetLicense, LicenseDraft } from '@/lib/licenseCatalog';

export const normChave = (k: string | null | undefined) => (k || '').replace(/\s/g, '').toUpperCase();

export const rascunhoVazio = (d: LicenseDraft) =>
  !d.category && !d.product.trim() && !d.edition.trim() && !d.license_key.trim() && !d.activation_date && !d.notes.trim();

export interface LinhaLicenca {
  asset_id: string;
  category: string;
  product: string;
  edition: string | null;
  license_key: string | null;
  activation_date: string | null;
  notes: string | null;
}

export const paraLinha = (assetId: string, d: LicenseDraft): LinhaLicenca => ({
  asset_id: assetId,
  category: d.category,
  product: d.product.trim(),
  edition: d.edition.trim() || null,
  license_key: d.license_key.trim() || null,
  activation_date: d.activation_date || null,
  notes: d.notes.trim() || null,
});

/** Problemas que impedem salvar. Nada é descartado em silêncio. */
export function validarLicencas(drafts: LicenseDraft[]): string[] {
  const erros: string[] = [];
  const vistas = new Map<string, number>();
  drafts.forEach((d, i) => {
    if (rascunhoVazio(d)) return;
    const n = i + 1;
    if (!d.category) erros.push(`Licença ${n}: escolha a categoria.`);
    if (!d.product.trim()) erros.push(`Licença ${n}: informe o produto.`);
    if (d.activation_date && !/^\d{4}-\d{2}-\d{2}$/.test(d.activation_date)) erros.push(`Licença ${n}: data de ativação inválida.`);
    const k = normChave(d.license_key);
    if (k) {
      if (vistas.has(k)) erros.push(`Licença ${n}: a mesma chave já está na licença ${vistas.get(k)}.`);
      else vistas.set(k, n);
    }
  });
  return erros;
}

export interface Diferencas {
  inserir: LinhaLicenca[];
  atualizar: { id: string; dados: LinhaLicenca }[];
  remover: string[];
}

const igual = (a: AssetLicense, b: LinhaLicenca) =>
  a.category === b.category &&
  a.product === b.product &&
  (a.edition || null) === b.edition &&
  (a.license_key || null) === b.license_key &&
  (a.activation_date || null) === b.activation_date &&
  (a.notes || null) === b.notes;

/**
 * Compara as licenças do banco (originais) com a tela (drafts).
 * - draft sem id → inserir
 * - draft com id que mudou → atualizar
 * - id original que não está mais na tela → remover (o banco guarda cópia na lixeira)
 * - draft com id que não existe nos originais → inserir como nova (nunca apaga nada por engano)
 */
export function diferencas(assetId: string, originais: AssetLicense[], drafts: LicenseDraft[]): Diferencas {
  const porId = new Map(originais.map((o) => [o.id, o]));
  const naTela = new Set<string>();
  const out: Diferencas = { inserir: [], atualizar: [], remover: [] };
  for (const d of drafts) {
    if (rascunhoVazio(d)) continue;
    const linha = paraLinha(assetId, d);
    const orig = d.id ? porId.get(d.id) : undefined;
    if (!orig) { out.inserir.push(linha); continue; }
    naTela.add(orig.id);
    if (!igual(orig, linha)) out.atualizar.push({ id: orig.id, dados: linha });
  }
  for (const o of originais) if (!naTela.has(o.id)) out.remover.push(o.id);
  return out;
}

export const mascarar = (k: string) => {
  const s = k.trim();
  if (s.length <= 5) return '•••••';
  return '•••••-' + s.slice(-5);
};

/** Licenças das colunas antigas de assets que ainda não aparecem na lista nova. */
export function legadasPendentes(
  asset: { windows_license?: string | null; windows_activation_date?: string | null; office_license?: string | null; office_activation_date?: string | null },
  licencas: { license_key: string | null }[],
) {
  const chaves = new Set(licencas.map((l) => normChave(l.license_key)).filter(Boolean));
  const out: { categoria: 'windows' | 'office'; chave: string; data: string | null }[] = [];
  if (asset.windows_license?.trim() && !chaves.has(normChave(asset.windows_license)))
    out.push({ categoria: 'windows', chave: asset.windows_license.trim(), data: asset.windows_activation_date ?? null });
  if (asset.office_license?.trim() && !chaves.has(normChave(asset.office_license)))
    out.push({ categoria: 'office', chave: asset.office_license.trim(), data: asset.office_activation_date ?? null });
  return out;
}
