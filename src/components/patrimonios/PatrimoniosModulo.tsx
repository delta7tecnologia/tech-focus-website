import React, { useMemo, useState } from 'react';
import {
  Archive, ArchiveRestore, Building2, Copy, Eye, EyeOff, FileDown, Image as ImageIcon, KeyRound, Loader2,
  Monitor, Pencil, Plus, Search, Trash2,
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { formatLicenseTitle, getCategoryLabel, type AssetLicense } from '@/lib/licenseCatalog';
import { usePermissoes } from '@/lib/permissoes';
import { useEu } from '@/components/propostas/api';
import { arquivar, excluirDefinitivo, urlEvidencia, useInvalidarPatrimonios, usePatrimonios, type Ativo } from './api';
import EditorPatrimonio, { campo } from './EditorPatrimonio';
import { legadasPendentes, mascarar, normChave } from './licencas';
import Lixeira from './Lixeira';
import RelatorioDialog from './RelatorioDialog';

type Aba = 'ativos' | 'arquivados' | 'lixeira';
const sem = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function Kpi({ rotulo, valor, destaque }: { rotulo: string; valor: number | string; destaque?: boolean }) {
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{rotulo}</p>
      <p className={cn('mt-1 text-2xl font-extrabold', destaque ? 'text-d7-orange' : 'text-foreground')}>{valor}</p>
    </div>
  );
}

function Chave({ k }: { k: string }) {
  const [ver, setVer] = useState(false);
  const { toast } = useToast();
  return (
    <span className="inline-flex items-center gap-1">
      <code className="rounded bg-background/70 px-1.5 py-0.5 font-mono text-xs text-foreground">{ver ? k : mascarar(k)}</code>
      <button type="button" onClick={() => setVer(!ver)} className="grid h-6 w-6 place-items-center rounded text-muted-foreground hover:text-foreground" aria-label={ver ? 'Ocultar chave' : 'Mostrar chave'}>
        {ver ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
      </button>
      <button type="button" onClick={() => { navigator.clipboard?.writeText(k); toast({ title: 'Chave copiada' }); }} className="grid h-6 w-6 place-items-center rounded text-muted-foreground hover:text-foreground" aria-label="Copiar chave">
        <Copy className="h-3.5 w-3.5" />
      </button>
    </span>
  );
}

export default function PatrimoniosModulo() {
  const { data, isLoading, error } = usePatrimonios();
  const { data: eu } = useEu();
  const invalidar = useInvalidarPatrimonios();
  const { toast } = useToast();
  const [aba, setAba] = useState<Aba>('ativos');
  const [busca, setBusca] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [editor, setEditor] = useState<{ ativo: Ativo | null; empresa?: string } | null>(null);
  const [relatorio, setRelatorio] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState<{ tipo: 'arquivar' | 'excluir'; ativo: Ativo } | null>(null);
  const [texto, setTexto] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [imagem, setImagem] = useState<string | null>(null);

  const ativos = data?.ativos ?? [];
  const licencas = data?.licencas ?? {};
  const ativosVivos = ativos.filter((a) => !a.arquivado_em);
  const arquivados = ativos.filter((a) => a.arquivado_em);
  const base = aba === 'arquivados' ? arquivados : ativosVivos;
  const empresas = useMemo(() => [...new Set(ativosVivos.map((a) => a.company_name))].sort((a, b) => a.localeCompare(b, 'pt-BR')), [ativosVivos]);

  const lista = base.filter((a) => {
    if (empresa && a.company_name !== empresa) return false;
    const q = sem(busca.trim());
    if (!q) return true;
    const ls = licencas[a.id] || [];
    return (
      sem(a.machine_name).includes(q) ||
      sem(a.company_name).includes(q) ||
      sem(a.notes || '').includes(q) ||
      ls.some((l) => sem(formatLicenseTitle(l)).includes(q) || (q.length >= 4 && normChave(l.license_key).includes(normChave(q))))
    );
  });
  const grupos = useMemo(() => {
    const m = new Map<string, Ativo[]>();
    lista.forEach((a) => m.set(a.company_name, [...(m.get(a.company_name) || []), a]));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));
  }, [lista]);

  const totalLic = ativosVivos.reduce((s, a) => s + (licencas[a.id]?.length || 0), 0);
  const semLic = ativosVivos.filter((a) => !(licencas[a.id]?.length)).length;
  const perm = usePermissoes();
  const pode = (a: Ativo) => !!eu?.admin || (perm.pode('patrimonio.editar') && a.created_by === eu?.id);
  const podeArquivar = (a: Ativo) => !!eu?.admin || (perm.pode('patrimonio.excluir') && a.created_by === eu?.id);

  const verEvidencia = async (a: Ativo) => {
    const u = await urlEvidencia(a);
    if (!u) return toast({ title: 'Não foi possível abrir a evidência', variant: 'destructive' });
    if (a.is_external_screenshot) window.open(u, '_blank', 'noopener,noreferrer');
    else setImagem(u);
  };

  const executar = async () => {
    if (!confirmar || !eu) return;
    setOcupado(true);
    try {
      if (confirmar.tipo === 'arquivar') {
        await arquivar(confirmar.ativo.id, eu.id, true);
        toast({ title: 'Máquina arquivada', description: 'Ela e as licenças continuam guardadas na aba Arquivados.' });
      } else {
        await excluirDefinitivo(confirmar.ativo.id);
        toast({ title: 'Máquina excluída', description: 'Uma cópia completa ficou na lixeira.' });
      }
      await invalidar();
      setConfirmar(null);
    } catch (e: any) {
      toast({ title: 'Não foi possível concluir', description: e?.message ?? String(e), variant: 'destructive' });
    } finally {
      setOcupado(false);
    }
  };

  const desarquivar = async (a: Ativo) => {
    if (!eu) return;
    try {
      await arquivar(a.id, eu.id, false);
      toast({ title: 'Máquina de volta à lista' });
      await invalidar();
    } catch (e: any) {
      toast({ title: 'Não foi possível desarquivar', description: e?.message ?? String(e), variant: 'destructive' });
    }
  };

  const linhaLicenca = (l: AssetLicense) => (
    <li key={l.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-1.5 text-sm">
      <span className="rounded-full border border-border px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">{getCategoryLabel(l.category)}</span>
      <span className="font-semibold text-foreground">{formatLicenseTitle(l)}</span>
      {l.activation_date && <span className="text-xs text-muted-foreground">ativada em {new Date(l.activation_date + 'T00:00:00').toLocaleDateString('pt-BR')}</span>}
      {l.license_key && <Chave k={l.license_key} />}
    </li>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-d7-orange">Inventário</p>
          <h2 className="text-2xl font-extrabold text-foreground">Patrimônios</h2>
          <p className="text-sm text-muted-foreground">Máquinas dos clientes, licenças instaladas e evidências.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setRelatorio(empresa || '')} disabled={!ativosVivos.length} className="inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-semibold text-foreground hover:border-primary/60 disabled:opacity-50">
            <FileDown className="h-4 w-4" /> Relatório PDF
          </button>
          {(!!eu?.admin || perm.pode('patrimonio.editar')) && <button type="button" onClick={() => setEditor({ ativo: null, empresa })} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-d7-orange-d">
            <Plus className="h-4 w-4" /> Nova máquina
          </button>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi rotulo="Máquinas" valor={ativosVivos.length} />
        <Kpi rotulo="Empresas" valor={empresas.length} />
        <Kpi rotulo="Licenças" valor={totalLic} destaque />
        <Kpi rotulo="Sem licença" valor={semLic} />
      </div>

      <div role="tablist" className="flex gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1">
        {([['ativos', 'Máquinas', ativosVivos.length], ['arquivados', 'Arquivadas', arquivados.length], ['lixeira', 'Lixeira', null]] as const).map(([k, l, n]) => (
          <button key={k} role="tab" aria-selected={aba === k} type="button" onClick={() => setAba(k)}
            className={cn('flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors', aba === k ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground')}>
            {l}{n != null ? ` (${n})` : ''}
          </button>
        ))}
      </div>

      {aba === 'lixeira' ? (
        <Lixeira admin={!!eu?.admin} onMudou={invalidar} />
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar máquina, empresa, produto ou final da chave" className="pl-10" aria-label="Buscar" />
            </div>
            <select value={empresa} onChange={(e) => setEmpresa(e.target.value)} className={campo + ' sm:w-64'} aria-label="Filtrar por empresa">
              <option value="">Todas as empresas</option>
              {empresas.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin text-d7-orange" /></div>
          ) : error ? (
            <p className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">Não foi possível carregar os patrimônios: {(error as any).message}</p>
          ) : !grupos.length ? (
            <div className="rounded-2xl border border-dashed border-border py-16 text-center text-muted-foreground">
              <Monitor className="mx-auto mb-3 h-10 w-10 opacity-50" />
              {aba === 'arquivados' ? 'Nenhuma máquina arquivada.' : busca || empresa ? 'Nada encontrado com esse filtro.' : 'Nenhuma máquina cadastrada ainda.'}
            </div>
          ) : (
            <div className="space-y-4">
              {grupos.map(([nome, maquinas]) => {
                const nLic = maquinas.reduce((s, a) => s + (licencas[a.id]?.length || 0), 0);
                return (
                  <section key={nome} className="overflow-hidden rounded-2xl border border-border bg-card">
                    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15"><Building2 className="h-4 w-4 text-d7-orange" /></span>
                        <div>
                          <h3 className="font-bold text-foreground">{nome}</h3>
                          <p className="text-xs text-muted-foreground">{maquinas.length} máquina(s) · {nLic} licença(s)</p>
                        </div>
                      </div>
                      {aba === 'ativos' && (
                        <div className="flex gap-2">
                          <button type="button" onClick={() => setRelatorio(nome)} className="inline-flex items-center gap-1.5 rounded-lg border border-input px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground">
                            <FileDown className="h-3.5 w-3.5" /> PDF
                          </button>
                          {perm.pode('patrimonio.editar') && <button type="button" onClick={() => setEditor({ ativo: null, empresa: nome })} className="inline-flex items-center gap-1.5 rounded-lg border border-input px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground">
                            <Plus className="h-3.5 w-3.5" /> Máquina
                          </button>}
                        </div>
                      )}
                    </header>
                    <ul className="divide-y divide-border">
                      {maquinas.map((a) => {
                        const ls = licencas[a.id] || [];
                        const legadas = legadasPendentes(a, ls);
                        return (
                          <li key={a.id} className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(0,220px)_1fr_auto]">
                            <div className="min-w-0">
                              <p className="flex items-center gap-2 font-semibold text-foreground"><Monitor className="h-4 w-4 shrink-0 text-d7-sky" /><span className="truncate">{a.machine_name}</span></p>
                              {a.notes && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{a.notes}</p>}
                              {a.arquivado_em && <p className="mt-1 text-xs text-amber-300">Arquivada em {new Date(a.arquivado_em).toLocaleDateString('pt-BR')}</p>}
                            </div>
                            <div className="min-w-0">
                              {ls.length ? <ul>{ls.map(linhaLicenca)}</ul> : <p className="py-1.5 text-sm italic text-muted-foreground">Sem licenças registradas</p>}
                              {legadas.length > 0 && (
                                <p className="mt-1 flex items-center gap-1.5 text-xs text-sky-300"><KeyRound className="h-3.5 w-3.5" /> {legadas.length} chave(s) do cadastro original guardada(s). Abra a máquina para ver.</p>
                              )}
                            </div>
                            <div className="flex items-start gap-1 md:justify-end">
                              {a.screenshot_url && (
                                <button type="button" onClick={() => verEvidencia(a)} className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-background/60 hover:text-foreground" aria-label={`Ver evidência de ${a.machine_name}`} title="Ver evidência">
                                  <ImageIcon className="h-4 w-4" />
                                </button>
                              )}
                              {aba === 'ativos' ? (
                                <>
                                  <button type="button" onClick={() => setEditor({ ativo: a })} className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-background/60 hover:text-foreground" aria-label={`${pode(a) ? 'Editar' : 'Ver'} ${a.machine_name}`} title={pode(a) ? 'Editar' : 'Ver'}>
                                    {pode(a) ? <Pencil className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                  </button>
                                  {podeArquivar(a) && (
                                    <button type="button" onClick={() => setConfirmar({ tipo: 'arquivar', ativo: a })} className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-amber-500/10 hover:text-amber-300" aria-label={`Arquivar ${a.machine_name}`} title="Arquivar">
                                      <Archive className="h-4 w-4" />
                                    </button>
                                  )}
                                </>
                              ) : (
                                <>
                                  {pode(a) && (
                                    <button type="button" onClick={() => desarquivar(a)} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-input px-3 text-xs font-semibold text-foreground hover:border-primary/60">
                                      <ArchiveRestore className="h-4 w-4" /> Desarquivar
                                    </button>
                                  )}
                                  {eu?.admin && (
                                    <button type="button" onClick={() => { setTexto(''); setConfirmar({ tipo: 'excluir', ativo: a }); }} className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-red-500/10 hover:text-red-400" aria-label={`Excluir de vez ${a.machine_name}`} title="Excluir de vez">
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </>
      )}

      <EditorPatrimonio
        aberto={!!editor}
        ativo={editor?.ativo ?? null}
        empresaInicial={editor?.empresa}
        empresas={empresas}
        eu={eu}
        onFechar={() => setEditor(null)}
        onSalvo={async () => { setEditor(null); await invalidar(); }}
      />

      <RelatorioDialog
        aberto={relatorio !== null}
        onFechar={() => setRelatorio(null)}
        ativos={ativosVivos}
        licencas={licencas}
        empresaInicial={relatorio || ''}
        responsavel={eu?.nome}
      />

      <Dialog open={!!confirmar} onOpenChange={(v) => !v && !ocupado && setConfirmar(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{confirmar?.tipo === 'arquivar' ? 'Arquivar máquina?' : 'Excluir de vez?'}</DialogTitle>
            <DialogDescription>
              {confirmar?.tipo === 'arquivar'
                ? `"${confirmar?.ativo.machine_name}" sai da lista, mas continua guardada com as ${licencas[confirmar?.ativo.id ?? '']?.length || 0} licença(s). Dá para desarquivar quando quiser.`
                : `"${confirmar?.ativo.machine_name}" e as ${licencas[confirmar?.ativo.id ?? '']?.length || 0} licença(s) saem do banco. Uma cópia completa fica na lixeira. Para confirmar, digite o nome da máquina.`}
            </DialogDescription>
          </DialogHeader>
          {confirmar?.tipo === 'excluir' && (
            <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={confirmar.ativo.machine_name} aria-label="Nome da máquina para confirmar" />
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setConfirmar(null)} disabled={ocupado} className="rounded-lg border border-input px-4 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground">Cancelar</button>
            <button
              type="button"
              onClick={executar}
              disabled={ocupado || (confirmar?.tipo === 'excluir' && texto.trim() !== confirmar.ativo.machine_name.trim())}
              className={cn('inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50', confirmar?.tipo === 'excluir' ? 'bg-red-600 hover:bg-red-700' : 'bg-primary hover:bg-d7-orange-d')}
            >
              {ocupado && <Loader2 className="h-4 w-4 animate-spin" />}
              {confirmar?.tipo === 'arquivar' ? 'Arquivar' : 'Excluir de vez'}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!imagem} onOpenChange={(v) => !v && setImagem(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader><DialogTitle>Evidência</DialogTitle></DialogHeader>
          {imagem && <img src={imagem} alt="Print da ativação" className="w-full rounded-lg" />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
