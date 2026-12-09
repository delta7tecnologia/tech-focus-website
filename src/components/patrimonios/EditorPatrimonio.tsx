import { usePermissoes } from '@/lib/permissoes';
import React, { useEffect, useMemo, useState } from 'react';
import CnpjInput from '@/components/CnpjInput';
import { AlertTriangle, History, KeyRound, Loader2, Plus, Save, Trash2, Undo2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import UploadOrLinkInput, { type SourceMode } from '@/components/tech/UploadOrLinkInput';
import {
  LICENSE_CATALOG, emptyLicenseDraft, getCategory, getEditionsForProduct, getProductsForCategory,
  type AssetLicense, type LicenseDraft,
} from '@/lib/licenseCatalog';
import { licensesToDrafts } from '@/lib/assetLicenses';
import { enviarEvidencia, licencasDoAtivo, salvarPatrimonio, urlEvidencia, type Ativo } from './api';
import { legadasPendentes, rascunhoVazio, validarLicencas } from './licencas';

export const campo =
  'h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60';

type Linha = LicenseDraft & { _k: string };
const chaveLocal = () => Math.random().toString(36).slice(2);

function LinhaLicenca({ l, n, onChange, onRemover }: { l: Linha; n: number; onChange: (l: Linha) => void; onRemover: () => void }) {
  const cat = getCategory(l.category);
  const produtos = getProductsForCategory(l.category);
  const edicoes = getEditionsForProduct(l.category, l.product);
  // Produto fora do catálogo (ex.: "Windows (não especificado)" das licenças antigas) vira campo de texto, para nunca sumir da tela.
  const produtoLivre = !!l.category && (!produtos.length || (!!l.product && !produtos.some((p) => p.value === l.product)));
  const set = (p: Partial<LicenseDraft>) => onChange({ ...l, ...p });
  const id = (c: string) => `lic-${l._k}-${c}`;

  return (
    <div className="rounded-xl border border-border bg-background/40 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
          <KeyRound className="h-4 w-4 text-d7-orange" /> Licença {n}
          {l.id ? <span className="text-xs font-normal text-muted-foreground">· salva</span> : <span className="text-xs font-normal text-d7-orange-t">· nova</span>}
        </span>
        <button type="button" onClick={onRemover} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-muted-foreground hover:bg-red-500/10 hover:text-red-400" aria-label={`Remover licença ${n}`}>
          <Trash2 className="h-3.5 w-3.5" /> Remover
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label htmlFor={id('cat')} className="text-xs font-semibold text-muted-foreground">
          Categoria
          <select id={id('cat')} className={campo + ' mt-1'} value={l.category} onChange={(e) => set({ category: e.target.value, product: '', edition: '' })}>
            <option value="">Escolha…</option>
            {LICENSE_CATALOG.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            {l.category && !cat && <option value={l.category}>{l.category}</option>}
          </select>
        </label>
        <label htmlFor={id('prod')} className="text-xs font-semibold text-muted-foreground">
          Produto
          {produtos.length && !produtoLivre ? (
            <select id={id('prod')} className={campo + ' mt-1'} value={l.product} onChange={(e) => set({ product: e.target.value === '__outro' ? ' ' : e.target.value, edition: '' })} disabled={!l.category}>
              <option value="">Escolha…</option>
              {produtos.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              {cat?.allowCustom && <option value="__outro">Outro (digitar)</option>}
            </select>
          ) : (
            <Input id={id('prod')} className="mt-1" value={l.product} onChange={(e) => set({ product: e.target.value })} placeholder={l.category ? 'Nome do produto' : 'Escolha a categoria'} disabled={!l.category} />
          )}
        </label>
        <label htmlFor={id('ed')} className="text-xs font-semibold text-muted-foreground">
          Edição
          {edicoes.length ? (
            <select id={id('ed')} className={campo + ' mt-1'} value={l.edition} onChange={(e) => set({ edition: e.target.value })}>
              <option value="">—</option>
              {edicoes.map((e) => <option key={e} value={e}>{e}</option>)}
              {l.edition && !edicoes.includes(l.edition) && <option value={l.edition}>{l.edition}</option>}
            </select>
          ) : (
            <Input id={id('ed')} className="mt-1" value={l.edition} onChange={(e) => set({ edition: e.target.value })} placeholder="Opcional" />
          )}
        </label>
        <label htmlFor={id('chave')} className="text-xs font-semibold text-muted-foreground sm:col-span-2">
          Chave
          <Input id={id('chave')} className="mt-1 font-mono" value={l.license_key} onChange={(e) => set({ license_key: e.target.value })} placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX" autoComplete="off" spellCheck={false} />
        </label>
        <label htmlFor={id('data')} className="text-xs font-semibold text-muted-foreground">
          Ativação
          <Input id={id('data')} type="date" className="mt-1" value={l.activation_date} onChange={(e) => set({ activation_date: e.target.value })} />
        </label>
        <label htmlFor={id('obs')} className="text-xs font-semibold text-muted-foreground sm:col-span-3">
          Observação da licença
          <Input id={id('obs')} className="mt-1" value={l.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Opcional" />
        </label>
      </div>
    </div>
  );
}

export default function EditorPatrimonio({
  aberto, ativo, empresas, eu, empresaInicial, onFechar, onSalvo,
}: {
  aberto: boolean;
  ativo: Ativo | null;
  empresas: string[];
  eu: { id: string; admin: boolean } | null | undefined;
  empresaInicial?: string;
  onFechar: () => void;
  onSalvo: () => void;
}) {
  const { toast } = useToast();
  const [maquina, setMaquina] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [obs, setObs] = useState('');
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [originais, setOriginais] = useState<AssetLicense[]>([]);
  const [removidas, setRemovidas] = useState<Linha[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [modo, setModo] = useState<SourceMode>('upload');
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [link, setLink] = useState('');
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!aberto) return;
    setMaquina(ativo?.machine_name ?? '');
    setEmpresa(ativo?.company_name ?? empresaInicial ?? '');
    setCnpj('');
    setObs(ativo?.notes ?? '');
    setRemovidas([]);
    setArquivo(null);
    setErroCarga(null);
    setModo(ativo?.is_external_screenshot ? 'external' : 'upload');
    setLink(ativo?.is_external_screenshot ? ativo.screenshot_url ?? '' : '');
    setPreview(null);
    if (!ativo) {
      setOriginais([]);
      setLinhas([{ ...emptyLicenseDraft(), _k: chaveLocal() }]);
      return;
    }
    let vivo = true;
    setCarregando(true);
    setLinhas([]);
    licencasDoAtivo(ativo.id)
      .then((ls) => {
        if (!vivo) return;
        setOriginais(ls);
        setLinhas(licensesToDrafts(ls).map((d) => ({ ...d, _k: chaveLocal() })));
      })
      .catch((e) => vivo && setErroCarga(e?.message ?? String(e)))
      .finally(() => vivo && setCarregando(false));
    if (!ativo.is_external_screenshot && ativo.screenshot_url) urlEvidencia(ativo).then((u) => vivo && setPreview(u));
    return () => { vivo = false; };
  }, [aberto, ativo, empresaInicial]);

  const perm = usePermissoes();
  const podeEditar = !!eu?.admin || (perm.pode('patrimonio.editar') && (!ativo || ativo.created_by === eu?.id));
  const pendentes = useMemo(() => (ativo ? legadasPendentes(ativo, linhas.map((l) => ({ license_key: l.license_key }))) : []), [ativo, linhas]);
  const erros = validarLicencas(linhas);

  const remover = (k: string) => {
    const l = linhas.find((x) => x._k === k);
    if (!l) return;
    setLinhas(linhas.filter((x) => x._k !== k));
    if (l.id) setRemovidas([...removidas, l]);
  };
  const desfazer = () => {
    setLinhas([...linhas, ...removidas]);
    setRemovidas([]);
  };

  const salvar = async () => {
    if (!maquina.trim() || !empresa.trim()) {
      toast({ title: 'Faltam dados', description: 'Informe o nome da máquina e a empresa.', variant: 'destructive' });
      return;
    }
    if (erros.length) {
      toast({ title: 'Confira as licenças', description: erros[0], variant: 'destructive' });
      return;
    }
    if (!eu) return;
    setSalvando(true);
    try {
      let screenshot_url = ativo?.screenshot_url ?? null;
      let is_external_screenshot = !!ativo?.is_external_screenshot;
      if (modo === 'external' && link.trim()) {
        if (!/^https?:\/\//i.test(link.trim())) throw new Error('O link da evidência precisa começar com http:// ou https://');
        screenshot_url = link.trim();
        is_external_screenshot = true;
      } else if (modo === 'upload' && arquivo) {
        screenshot_url = await enviarEvidencia(arquivo);
        is_external_screenshot = false;
      }
      await salvarPatrimonio({
        id: ativo?.id ?? null,
        dados: { machine_name: maquina.trim(), company_name: empresa.trim(), notes: obs.trim() || null, screenshot_url, is_external_screenshot },
        licencasOriginais: originais,
        licencas: linhas,
        userId: eu.id,
      });
      toast({ title: ativo ? 'Patrimônio atualizado' : 'Patrimônio cadastrado', description: removidas.length ? `${removidas.length} licença(s) removida(s). Uma cópia ficou na lixeira.` : undefined });
      onSalvo();
    } catch (e: any) {
      toast({ title: 'Não foi possível salvar', description: e?.message ?? String(e), variant: 'destructive' });
    } finally {
      setSalvando(false);
    }
  };

  const bloqueado = carregando || !!erroCarga || !podeEditar;

  return (
    <Dialog open={aberto} onOpenChange={(v) => !v && !salvando && onFechar()}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{ativo ? 'Editar patrimônio' : 'Novo patrimônio'}</DialogTitle>
          <DialogDescription>Máquina, licenças instaladas e a evidência (print da ativação).</DialogDescription>
        </DialogHeader>

        {!podeEditar && (
          <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">
            Só quem cadastrou esta máquina ou um admin pode editá-la. Você está vendo em modo leitura.
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-foreground sm:col-span-2" htmlFor="pat-cnpj">
            CNPJ / CPF do cliente
            <CnpjInput id="pat-cnpj" className="mt-1.5" value={cnpj} onChange={(e) => setCnpj(e.target.value)} onEmpresa={(c) => setEmpresa(c.empresa)} disabled={!podeEditar} placeholder="00.000.000/0000-00" />
          </label>
          <label className="text-sm font-semibold text-foreground" htmlFor="pat-maquina">
            Nome da máquina
            <Input id="pat-maquina" className="mt-1.5" value={maquina} onChange={(e) => setMaquina(e.target.value)} placeholder="Ex.: FIN-01, SRV-AD" disabled={!podeEditar} />
          </label>
          <label className="text-sm font-semibold text-foreground" htmlFor="pat-empresa">
            Empresa
            <Input id="pat-empresa" className="mt-1.5" list="pat-empresas" value={empresa} onChange={(e) => setEmpresa(e.target.value)} placeholder="Nome do cliente" disabled={!podeEditar} />
            <datalist id="pat-empresas">{empresas.map((e) => <option key={e} value={e} />)}</datalist>
          </label>
        </div>

        <div className="mt-2">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-sm font-bold text-foreground">Licenças</h4>
            {!bloqueado && (
              <button type="button" onClick={() => setLinhas([...linhas, { ...emptyLicenseDraft(), _k: chaveLocal() }])} className="inline-flex items-center gap-1.5 text-sm font-semibold text-d7-orange-t hover:underline">
                <Plus className="h-4 w-4" /> Adicionar licença
              </button>
            )}
          </div>

          {carregando && <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Carregando as licenças salvas…</div>}
          {erroCarga && (
            <p className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              Não consegui ler as licenças desta máquina ({erroCarga}). Para não perder nada, o salvamento fica bloqueado. Feche e tente de novo.
            </p>
          )}

          {pendentes.length > 0 && !carregando && (
            <div className="mb-3 rounded-lg border border-sky-500/40 bg-sky-500/10 p-3 text-sm text-sky-100">
              <p className="mb-2 flex items-center gap-2 font-semibold"><History className="h-4 w-4" /> Licenças do cadastro original</p>
              {pendentes.map((p) => (
                <div key={p.chave} className="flex flex-wrap items-center justify-between gap-2 py-1">
                  <span><b>{p.categoria === 'windows' ? 'Windows' : 'Office'}</b> · <code className="font-mono">{p.chave}</code>{p.data ? ` · ${new Date(p.data + 'T00:00:00').toLocaleDateString('pt-BR')}` : ''}</span>
                  {podeEditar && (
                    <button type="button" className="text-xs font-semibold text-d7-orange-t hover:underline" onClick={() => setLinhas([...linhas, { ...emptyLicenseDraft(), _k: chaveLocal(), category: p.categoria, product: p.categoria === 'windows' ? 'Windows (não especificado)' : 'Office (não especificado)', license_key: p.chave, activation_date: p.data ?? '', notes: 'Copiada do cadastro original' }])}>
                      Adicionar à lista
                    </button>
                  )}
                </div>
              ))}
              <p className="mt-1 text-xs opacity-80">Esses dados continuam guardados no cadastro original, mesmo que você não adicione.</p>
            </div>
          )}

          <fieldset disabled={bloqueado} className="grid gap-3">
            {linhas.map((l, i) => (
              <LinhaLicenca key={l._k} l={l} n={i + 1} onChange={(nl) => setLinhas(linhas.map((x) => (x._k === l._k ? nl : x)))} onRemover={() => remover(l._k)} />
            ))}
            {!carregando && !erroCarga && linhas.length === 0 && <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">Nenhuma licença nesta máquina.</p>}
          </fieldset>

          {removidas.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-100">
              <span>{removidas.length} licença(s) serão removidas ao salvar. Uma cópia vai para a lixeira.</span>
              <button type="button" onClick={desfazer} className="inline-flex items-center gap-1 font-semibold text-d7-orange-t hover:underline"><Undo2 className="h-4 w-4" /> Desfazer</button>
            </div>
          )}
          {erros.length > 0 && linhas.some((l) => !rascunhoVazio(l)) && (
            <ul className="mt-2 list-disc pl-5 text-xs text-amber-300">{erros.map((e) => <li key={e}>{e}</li>)}</ul>
          )}
        </div>

        <div className="mt-2 grid gap-4">
          <div>
            <span className="mb-1.5 block text-sm font-semibold text-foreground">Evidência (print da ativação)</span>
            <fieldset disabled={!podeEditar}>
              <UploadOrLinkInput
                mode={modo}
                onModeChange={(m) => { setModo(m); if (m === 'external') setArquivo(null); }}
                externalUrl={link}
                onExternalUrlChange={setLink}
                onFileChange={(f) => { setArquivo(f); if (f) setPreview(URL.createObjectURL(f)); }}
                selectedFileName={arquivo?.name}
                fileLabel="Escolher imagem"
                accept="image/*"
                preview={modo === 'upload' ? preview : null}
                helpText="Também pode colar um link compartilhável (OneDrive, Google Drive) para não ocupar o armazenamento."
              />
            </fieldset>
          </div>
          <label className="text-sm font-semibold text-foreground" htmlFor="pat-obs">
            Observações
            <Textarea id="pat-obs" className="mt-1.5" rows={3} value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Setor, usuário, número de série…" disabled={!podeEditar} />
          </label>
        </div>

        <div className="mt-2 flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <button type="button" onClick={onFechar} disabled={salvando} className="rounded-lg border border-input px-4 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
            {podeEditar ? 'Cancelar' : 'Fechar'}
          </button>
          {podeEditar && (
            <button type="button" onClick={salvar} disabled={salvando || bloqueado} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-d7-orange-d disabled:opacity-60">
              {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {ativo ? 'Salvar alterações' : 'Cadastrar'}
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
