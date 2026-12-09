import React, { useState } from 'react';
import { ClipboardCheck, Copy, FileDown, FileText, Loader2, Monitor, Plus, Search, ShieldCheck, Trash2, Wrench } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { baixarPdfLaudo, carregarLaudo, excluirLaudo, useEuLaudos, useInvalidarLaudos, useLaudos, type ResumoLaudo } from './api';
import EditorLaudo from './EditorLaudo';
import { resultado, tipoDaLinha, type LinhaLaudo, type TipoLaudo } from './modelo';
import { COR_SITUACAO, campoCls } from './ui';

const sem = (s: string) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function Kpi({ rotulo, valor, destaque }: { rotulo: string; valor: number; destaque?: boolean }) {
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{rotulo}</p>
      <p className={cn('mt-1 text-2xl font-extrabold', destaque ? 'text-d7-orange' : 'text-foreground')}>{valor}</p>
    </div>
  );
}

export default function LaudosModulo() {
  const { data: laudos = [], isLoading, error } = useLaudos();
  const { data: eu } = useEuLaudos();
  const invalidar = useInvalidarLaudos();
  const { toast } = useToast();
  const [editor, setEditor] = useState<{ linha: LinhaLaudo | null; tipo: TipoLaudo } | null>(null);
  const [escolher, setEscolher] = useState(false);
  const [busca, setBusca] = useState('');
  const [fTipo, setFTipo] = useState('');
  const [fSit, setFSit] = useState('');
  const [abrindo, setAbrindo] = useState<string | null>(null);
  const [baixando, setBaixando] = useState<string | null>(null);
  const [excluir, setExcluir] = useState<ResumoLaudo | null>(null);
  const [texto, setTexto] = useState('');
  const [ocupado, setOcupado] = useState(false);

  if (editor && eu) {
    return (
      <EditorLaudo
        key={editor.linha?.id ?? 'novo-' + editor.tipo}
        linha={editor.linha}
        tipo={editor.tipo}
        eu={eu}
        onVoltar={(mudou) => { setEditor(null); if (mudou) invalidar(); }}
      />
    );
  }

  const lista = laudos.filter((r) => {
    const t = tipoDaLinha({ report_type: r.report_type, form_data: null });
    if (fTipo && t !== fTipo) return false;
    if (fSit === 'rascunho' && !r.is_draft) return false;
    if (fSit === 'emitido' && r.is_draft) return false;
    const q = sem(busca.trim());
    return !q || [r.report_number, r.company_name, r.equipment, r.technician_name].some((x) => sem(x).includes(q));
  });
  const mes = new Date().toISOString().slice(0, 7);
  const rascunhos = laudos.filter((r) => r.is_draft).length;
  const doMes = laudos.filter((r) => !r.is_draft && r.generated_at?.slice(0, 7) === mes).length;

  const abrir = async (r: ResumoLaudo) => {
    setAbrindo(r.id);
    try {
      const linha = await carregarLaudo(r.id);
      setEditor({ linha, tipo: tipoDaLinha(linha) });
    } catch (e: any) {
      toast({ title: 'Não foi possível abrir o laudo', description: e?.message ?? String(e), variant: 'destructive' });
    } finally {
      setAbrindo(null);
    }
  };
  const pdf = async (r: ResumoLaudo) => {
    setBaixando(r.id);
    try { await baixarPdfLaudo(await carregarLaudo(r.id)); }
    catch (e: any) { toast({ title: 'Não foi possível gerar o PDF', description: e?.message ?? String(e), variant: 'destructive' }); }
    finally { setBaixando(null); }
  };
  const copiarLink = (r: ResumoLaudo) => {
    navigator.clipboard?.writeText(`${window.location.origin}/validar-laudo/${r.integrity_hash}`);
    toast({ title: 'Link de validação copiado' });
  };
  const podeExcluir = (r: ResumoLaudo) => !!eu && (eu.admin || (eu.podeExcluir && r.is_draft && r.created_by === eu.id));
  const confirmarExclusao = async () => {
    if (!excluir) return;
    setOcupado(true);
    try {
      await excluirLaudo(excluir.id);
      toast({ title: 'Laudo excluído', description: 'As fotos continuam guardadas no armazenamento.' });
      setExcluir(null);
      await invalidar();
    } catch (e: any) {
      toast({ title: 'Não foi possível excluir', description: e?.message ?? String(e), variant: 'destructive' });
    } finally {
      setOcupado(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-d7-orange">Documentos técnicos</p>
          <h2 className="text-2xl font-extrabold text-foreground">Laudos</h2>
          <p className="text-sm text-muted-foreground">Atendimentos e inspeções de equipamento, com assinatura e QR de validação.</p>
        </div>
        {eu?.podeCriar && <button type="button" onClick={() => setEscolher(true)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-d7-orange-d disabled:opacity-60">
          <Plus className="h-4 w-4" /> Novo laudo
        </button>}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi rotulo="Laudos" valor={laudos.length} />
        <Kpi rotulo="Rascunhos" valor={rascunhos} destaque={rascunhos > 0} />
        <Kpi rotulo="Emitidos no mês" valor={doMes} />
        <Kpi rotulo="Emitidos" valor={laudos.length - rascunhos} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar número, cliente, equipamento ou técnico" className="pl-10" aria-label="Buscar laudos" />
        </div>
        <select value={fTipo} onChange={(e) => setFTipo(e.target.value)} className={campoCls + ' sm:w-48'} aria-label="Filtrar por tipo">
          <option value="">Todos os tipos</option>
          <option value="atendimento">Atendimento</option>
          <option value="equipamento">Equipamento</option>
        </select>
        <select value={fSit} onChange={(e) => setFSit(e.target.value)} className={campoCls + ' sm:w-44'} aria-label="Filtrar por situação">
          <option value="">Todas as situações</option>
          <option value="rascunho">Rascunhos</option>
          <option value="emitido">Emitidos</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin text-d7-orange" /></div>
      ) : error ? (
        <p className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">Não foi possível carregar os laudos: {(error as any).message}</p>
      ) : !lista.length ? (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center text-muted-foreground">
          <FileText className="mx-auto mb-3 h-10 w-10 opacity-50" />
          {laudos.length ? 'Nada encontrado com esse filtro.' : 'Nenhum laudo ainda.'}
        </div>
      ) : (
        <ul className="overflow-hidden rounded-2xl border border-border bg-card">
          {lista.map((r) => {
            const t = tipoDaLinha({ report_type: r.report_type, form_data: null });
            const res = r.is_draft ? null : resultado(t, r.status_final);
            return (
              <li key={r.id} className="grid gap-3 border-b border-border px-5 py-4 last:border-0 md:grid-cols-[1fr_auto] md:items-center">
                <button type="button" onClick={() => abrir(r)} className="flex min-w-0 items-start gap-3 text-left" aria-label={`Abrir laudo ${r.report_number}`}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/15">
                    {abrindo === r.id ? <Loader2 className="h-4 w-4 animate-spin text-d7-orange" /> : t === 'equipamento' ? <Monitor className="h-4 w-4 text-d7-orange" /> : <Wrench className="h-4 w-4 text-d7-orange" />}
                  </span>
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2">
                      <b className="text-foreground">{r.company_name === 'Rascunho' ? 'Sem cliente' : r.company_name}</b>
                      <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-bold', r.is_draft ? 'bg-amber-500/15 text-amber-300' : 'bg-emerald-500/15 text-emerald-300')}>{r.is_draft ? 'Rascunho' : 'Emitido'}</span>
                      {res && res.label !== '—' && <span className={cn('rounded-full border px-2 py-0.5 text-[11px] font-bold', COR_SITUACAO[r.status_final] ?? 'border-border text-muted-foreground')}>{res.label}</span>}
                    </span>
                    <span className="block truncate text-sm text-muted-foreground">{r.equipment === 'Rascunho' ? 'Equipamento não informado' : r.equipment}</span>
                    <span className="block text-xs text-muted-foreground">
                      {r.report_number} · {t === 'equipamento' ? 'Equipamento' : 'Atendimento'} · {r.technician_name} · {new Date(r.is_draft ? r.updated_at : r.generated_at).toLocaleDateString('pt-BR')}
                    </span>
                  </span>
                </button>
                <div className="flex items-center gap-1 md:justify-end">
                  <button type="button" onClick={() => pdf(r)} disabled={baixando === r.id} className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-background/60 hover:text-foreground" aria-label={`Baixar PDF de ${r.report_number}`} title="Baixar PDF">
                    {baixando === r.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
                  </button>
                  {!r.is_draft && (
                    <button type="button" onClick={() => copiarLink(r)} className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-background/60 hover:text-foreground" aria-label={`Copiar link de validação de ${r.report_number}`} title="Copiar link de validação">
                      <Copy className="h-4 w-4" />
                    </button>
                  )}
                  {podeExcluir(r) && (
                    <button type="button" onClick={() => { setTexto(''); setExcluir(r); }} className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-red-500/10 hover:text-red-400" aria-label={`Excluir ${r.report_number}`} title="Excluir">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={escolher} onOpenChange={setEscolher}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Novo laudo</DialogTitle>
            <DialogDescription>Escolha o tipo. Dá para salvar como rascunho e continuar depois.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            {([
              { t: 'atendimento' as const, i: Wrench, n: 'Atendimento', d: 'Chamado pontual: triagem, diagnóstico, conclusão e fotos. Rápido de preencher.' },
              { t: 'equipamento' as const, i: ClipboardCheck, n: 'Equipamento', d: 'Inspeção completa: hardware, software, estado, parecer e recomendações.' },
            ]).map((o) => (
              <button key={o.t} type="button" onClick={() => { setEscolher(false); setEditor({ linha: null, tipo: o.t }); }}
                className="rounded-xl border border-border bg-background/40 p-5 text-left transition-colors hover:border-primary">
                <o.i className="mb-3 h-8 w-8 text-d7-orange" />
                <b className="block text-foreground">{o.n}</b>
                <span className="mt-1 block text-sm text-muted-foreground">{o.d}</span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!excluir} onOpenChange={(v) => !v && !ocupado && setExcluir(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Excluir {excluir?.is_draft ? 'rascunho' : 'laudo emitido'}?</DialogTitle>
            <DialogDescription>
              {excluir?.is_draft
                ? `O rascunho ${excluir?.report_number} sai da lista. As fotos continuam guardadas.`
                : `O laudo ${excluir?.report_number} já foi emitido: o QR impresso deixa de validar. As fotos continuam guardadas. Para confirmar, digite o número do laudo.`}
            </DialogDescription>
          </DialogHeader>
          {excluir && !excluir.is_draft && <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={excluir.report_number} aria-label="Número do laudo para confirmar" />}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setExcluir(null)} disabled={ocupado} className="rounded-lg border border-input px-4 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground">Cancelar</button>
            <button type="button" onClick={confirmarExclusao} disabled={ocupado || (!!excluir && !excluir.is_draft && texto.trim() !== excluir.report_number)}
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
              {ocupado && <Loader2 className="h-4 w-4 animate-spin" />} Excluir
            </button>
          </div>
        </DialogContent>
      </Dialog>
      <p className="flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5" /> Laudos emitidos mantêm o mesmo QR e código de validação para sempre.</p>
    </div>
  );
}
