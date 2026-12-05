import CnpjInput from '@/components/CnpjInput';
import React, { useEffect, useMemo, useState } from 'react';
import { FileDown, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { getCategoryLabel, type AssetLicense } from '@/lib/licenseCatalog';
import { buscarCliente, type Ativo } from './api';
import { campo } from './EditorPatrimonio';
import { baixarRelatorio } from './relatorio';

export default function RelatorioDialog({
  aberto, onFechar, ativos, licencas, empresaInicial, responsavel,
}: {
  aberto: boolean;
  onFechar: () => void;
  ativos: Ativo[];
  licencas: Record<string, AssetLicense[]>;
  empresaInicial: string;
  responsavel?: string;
}) {
  const { toast } = useToast();
  const empresas = useMemo(() => [...new Set(ativos.map((a) => a.company_name))].sort((a, b) => a.localeCompare(b, 'pt-BR')), [ativos]);
  const [empresa, setEmpresa] = useState('');
  const [doc, setDoc] = useState('');
  const [contato, setContato] = useState('');
  const [endereco, setEndereco] = useState('');
  const [chaves, setChaves] = useState(false);
  const [desmarcadas, setDesmarcadas] = useState<Set<string>>(new Set());
  const [gerando, setGerando] = useState(false);

  useEffect(() => {
    if (aberto) { setEmpresa(empresaInicial || empresas[0] || ''); setDesmarcadas(new Set()); setChaves(false); }
  }, [aberto, empresaInicial, empresas]);

  useEffect(() => {
    if (!aberto || !empresa) return;
    let vivo = true;
    setDoc(''); setContato(''); setEndereco('');
    buscarCliente(empresa).then((c) => {
      if (!vivo || !c) return;
      setDoc(c.document || ''); setContato(c.contact_person || ''); setEndereco(c.address || '');
    }).catch(() => {});
    return () => { vivo = false; };
  }, [aberto, empresa]);

  const daEmpresa = ativos.filter((a) => a.company_name === empresa);
  const cats = [...new Set(daEmpresa.flatMap((a) => (licencas[a.id] || []).map((l) => l.category)))];

  const gerar = async () => {
    setGerando(true);
    try {
      await baixarRelatorio({
        cliente: { empresa, documento: doc.trim(), contato: contato.trim(), endereco: endereco.trim() },
        ativos: daEmpresa,
        licencas,
        categorias: desmarcadas.size ? cats.filter((c) => !desmarcadas.has(c)) : null,
        chavesCompletas: chaves,
        responsavel,
      });
      onFechar();
    } catch (e: any) {
      toast({ title: 'Não foi possível gerar o PDF', description: e?.message ?? String(e), variant: 'destructive' });
    } finally {
      setGerando(false);
    }
  };

  return (
    <Dialog open={aberto} onOpenChange={(v) => !v && onFechar()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Relatório de inventário</DialogTitle>
          <DialogDescription>PDF com as máquinas e licenças de um cliente.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <label className="text-sm font-semibold text-foreground" htmlFor="rel-empresa">
            Empresa
            <select id="rel-empresa" className={campo + ' mt-1.5'} value={empresa} onChange={(e) => setEmpresa(e.target.value)}>
              {empresas.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold text-foreground" htmlFor="rel-doc">CNPJ/CPF<CnpjInput onEmpresa={(c) => { setEndereco(c.endereco); }} id="rel-doc" className="mt-1.5" value={doc} onChange={(e) => setDoc(e.target.value)} placeholder="Opcional" /></label>
            <label className="text-sm font-semibold text-foreground" htmlFor="rel-contato">Contato<Input id="rel-contato" className="mt-1.5" value={contato} onChange={(e) => setContato(e.target.value)} placeholder="Opcional" /></label>
          </div>
          <label className="text-sm font-semibold text-foreground" htmlFor="rel-end">Endereço<Input id="rel-end" className="mt-1.5" value={endereco} onChange={(e) => setEndereco(e.target.value)} placeholder="Opcional" /></label>

          {cats.length > 1 && (
            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold text-foreground">Categorias no relatório</legend>
              <div className="flex flex-wrap gap-2">
                {cats.map((c) => {
                  const on = !desmarcadas.has(c);
                  return (
                    <button key={c} type="button" aria-pressed={on} onClick={() => { const s = new Set(desmarcadas); on ? s.add(c) : s.delete(c); setDesmarcadas(s); }}
                      className={'rounded-full border px-3 py-1 text-xs font-semibold ' + (on ? 'border-primary bg-primary/15 text-foreground' : 'border-border text-muted-foreground line-through')}>
                      {getCategoryLabel(c)}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          <label className="flex items-start gap-3 rounded-lg border border-border p-3 text-sm">
            <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[hsl(var(--primary))]" checked={chaves} onChange={(e) => setChaves(e.target.checked)} />
            <span><b className="text-foreground">Mostrar as chaves completas</b><span className="block text-muted-foreground">Desmarcado, o PDF mostra só o final de cada chave.</span></span>
          </label>

          <p className="text-xs text-muted-foreground">{daEmpresa.length} máquina(s) desta empresa entram no relatório.</p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onFechar} className="rounded-lg border border-input px-4 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground">Cancelar</button>
            <button type="button" onClick={gerar} disabled={gerando || !daEmpresa.length} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-d7-orange-d disabled:opacity-60">
              {gerando ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} Baixar PDF
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
