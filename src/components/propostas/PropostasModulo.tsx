import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy, Download, FilePlus, Inbox, Loader2, Pencil, RefreshCw, Search, Settings2, Trash2, History, FileText, FileSignature,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { brl, pedidoTipo, STATUS, TIPOS, type PedidoSite, type Status, type Tipo } from './modelo';
import { excluirPedido, excluirProposta, mudarStatus, mudarStatusPedido, salvarProposta, useEu, useInvalidarPropostas, usePedidosSite, usePropostas, type PropostaRow } from './api';
import { baixarPdf } from './pdf';
import EditorProposta from './EditorProposta';
import ContratoDialog from './ContratoDialog';
import Precos from './Precos';
import { Selo } from './ui';
import { usePermissoes } from '@/lib/permissoes';
import { ContadorPedidos, pedidoNovo, usePedidosNovos } from './AvisoPedidos';

// Telas antigas, mantidas como histórico (carregadas só quando abertas)
const HISTORICO: Record<Tipo, React.LazyExoticComponent<React.ComponentType<any>>> = {
  backup: lazy(() => import('@/components/tech/proposals/CommercialProposals')),
  suporte: lazy(() => import('@/components/tech/it-support/ItSupportProposals')),
  vm: lazy(() => import('@/pages/admin/AdminVmProposals')),
  servidor: lazy(() => import('@/pages/admin/AdminServerProposals')),
};

type Aba = 'propostas' | 'pedidos' | 'historico' | 'precos';
const dataBR = (s: string) => new Date(s).toLocaleDateString('pt-BR');
const STATUS_PEDIDO = ['novo', 'em contato', 'proposta enviada', 'fechado', 'perdido'];

export default function PropostasModulo({ tipo }: { tipo: Tipo }) {
  const t = TIPOS[tipo];
  const temPedidos = true;
  const { data: eu } = useEu();
  const { pode } = usePermissoes();
  const [aba, setAba] = useState<Aba>('propostas');
  const { porTipo, carregado } = usePedidosNovos();
  const novos = porTipo[tipo];
  // Se há pedido novo do site deste tipo, já abre direto na aba de pedidos.
  const abriuSozinho = useRef(false);
  useEffect(() => {
    if (!carregado || abriuSozinho.current) return;
    abriuSozinho.current = true;
    if (novos > 0) setAba('pedidos');
  }, [carregado, novos]);
  const [editor, setEditor] = useState<{ proposta?: PropostaRow | null; pedido?: PedidoSite | null } | null>(null);

  if (editor) {
    return <EditorProposta key={editor.proposta?.id ?? editor.pedido?.id ?? 'nova'} tipo={tipo} proposta={editor.proposta} pedido={editor.pedido} onVoltar={() => setEditor(null)} />;
  }

  const abas: { v: Aba; l: string; icon: React.ElementType; n?: number }[] = [
    { v: 'propostas', l: 'Propostas', icon: FileText },
    ...(temPedidos ? [{ v: 'pedidos' as Aba, l: 'Pedidos do site', icon: Inbox, n: novos }] : []),
    { v: 'historico', l: 'Histórico (modelo antigo)', icon: History },
    ...(eu?.admin ? [{ v: 'precos' as Aba, l: 'Preços', icon: Settings2 }] : []),
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-d7-orange-t">Propostas</p>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground">{t.nome}</h2>
        </div>
        {pode('propostas.criar') && <button
          type="button"
          onClick={() => setEditor({})}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-white shadow-[0_8px_24px_rgba(249,115,22,0.3)] hover:bg-d7-orange-d"
        >
          <FilePlus className="h-4 w-4" /> Nova proposta
        </button>}
      </div>

      <div className="flex flex-wrap gap-1 rounded-xl border border-border bg-card p-1.5" role="tablist">
        {abas.map((a) => (
          <button
            key={a.v}
            type="button"
            role="tab"
            aria-selected={aba === a.v}
            onClick={() => setAba(a.v)}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors',
              aba === a.v ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <a.icon className="h-4 w-4" /> {a.l}
            <ContadorPedidos n={a.n ?? 0} />
          </button>
        ))}
      </div>

      {aba === 'propostas' && <Lista tipo={tipo} euId={eu?.id} admin={!!eu?.admin} onAbrir={(p) => setEditor({ proposta: p })} />}
      {aba === 'pedidos' && <Pedidos tipo={tipo} admin={!!eu?.admin} onCriar={(p) => setEditor({ pedido: p })} />}
      {aba === 'precos' && eu?.admin && <Precos tipo={tipo} />}
      {aba === 'historico' && (
        <Suspense fallback={<div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin text-d7-orange" /></div>}>
          <div className="rounded-2xl border border-dashed border-border p-4 sm:p-5">
            <p className="mb-4 text-sm text-muted-foreground">Propostas feitas no modelo antigo. Continuam salvas e com o PDF de antes.</p>
            {React.createElement(HISTORICO[tipo], tipo === 'servidor' ? { showCatalog: false } : {})}
          </div>
        </Suspense>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------
// Lista de propostas
// ---------------------------------------------------------------------
function Lista({ tipo, euId, admin, onAbrir }: { tipo: Tipo; euId?: string; admin: boolean; onAbrir: (p: PropostaRow) => void }) {
  const { pode } = usePermissoes();
  const { data, isLoading, error } = usePropostas(tipo);
  const invalidar = useInvalidarPropostas();
  const { toast } = useToast();
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<Status | 'todas'>('todas');
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [contrato, setContrato] = useState<PropostaRow | null>(null);

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return (data ?? []).filter(
      (p) =>
        (filtro === 'todas' || p.status === filtro) &&
        (!q || [p.numero, p.cliente?.empresa, p.cliente?.nome, p.cliente?.cnpj, p.created_by_nome].some((x) => String(x || '').toLowerCase().includes(q))),
    );
  }, [data, busca, filtro]);

  const soma = (s: Status) => (data ?? []).filter((p) => p.status === s).reduce((a, p) => a + Number(p.mensal), 0);

  const pdf = async (p: PropostaRow) => {
    const calculo = p.config?.calculo;
    if (!calculo) return onAbrir(p);
    setOcupado(p.id);
    try {
      await baixarPdf({
        tipo, numero: p.numero, cliente: p.cliente, calculo, validadeDias: p.validade_dias, observacoes: p.observacoes ?? '',
        emissao: new Date(p.created_at), vendedor: p.created_by_nome ?? undefined,
      });
    } finally {
      setOcupado(null);
    }
  };

  const duplicar = async (p: PropostaRow) => {
    setOcupado(p.id);
    try {
      const { id, numero, created_at, updated_at, created_by, ...resto } = p;
      const nova = await salvarProposta({ ...resto, status: 'rascunho', pedido_origem: null });
      invalidar(tipo);
      toast({ title: 'Proposta duplicada', description: `Nº ${nova.numero}` });
      onAbrir(nova);
    } catch (e: any) {
      toast({ title: 'Não foi possível duplicar', description: e?.message, variant: 'destructive' });
    } finally {
      setOcupado(null);
    }
  };

  const excluir = async (p: PropostaRow) => {
    if (!confirm(`Excluir a proposta ${p.numero} de ${p.cliente?.empresa || p.cliente?.nome}? Não dá para desfazer.`)) return;
    try {
      await excluirProposta(p.id);
      invalidar(tipo);
      toast({ title: 'Proposta excluída' });
    } catch (e: any) {
      toast({ title: 'Não foi possível excluir', description: e?.message, variant: 'destructive' });
    }
  };

  const status = async (p: PropostaRow, s: Status) => {
    try {
      await mudarStatus(p.id, s);
      invalidar(tipo);
    } catch (e: any) {
      toast({ title: 'Não foi possível mudar o status', description: e?.message, variant: 'destructive' });
    }
  };

  if (isLoading) return <div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin text-d7-orange" /></div>;
  if (error)
    return (
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-200">
        <b className="block text-base">As propostas novas ainda não estão ativas no banco.</b>
        Falta aplicar a atualização do banco de dados (tabela <code>propostas</code>). Depois disso esta lista aparece.
        <span className="mt-1 block text-xs opacity-80">{(error as any)?.message}</span>
      </div>
    );

  return (
    <div className="space-y-4">
      {contrato && <ContratoDialog proposta={contrato} onFechar={() => setContrato(null)} />}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: 'Propostas', v: String(data?.length ?? 0) },
          { l: 'Enviadas (mensal)', v: brl(soma('enviada')) },
          { l: 'Aprovadas (mensal)', v: brl(soma('aprovada')) },
          { l: 'Em rascunho', v: String((data ?? []).filter((p) => p.status === 'rascunho').length) },
        ].map((k) => (
          <div key={k.l} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xl font-extrabold text-foreground sm:text-2xl">{k.v}</p>
            <p className="text-sm text-muted-foreground">{k.l}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por número, empresa, CNPJ ou autor"
            className="h-10 w-full rounded-lg border border-input bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </label>
        <select
          value={filtro}
          onChange={(e) => setFiltro(e.target.value as any)}
          className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground"
          aria-label="Filtrar por status"
        >
          <option value="todas">Todos os status</option>
          {(Object.keys(STATUS) as Status[]).map((s) => <option key={s} value={s}>{STATUS[s]}</option>)}
        </select>
      </div>

      {lista.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-14 text-center text-muted-foreground">
          <FileText className="mx-auto mb-3 h-8 w-8" />
          {data?.length ? 'Nenhuma proposta com esse filtro.' : 'Nenhuma proposta ainda. Clique em "Nova proposta" para começar.'}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <ul className="divide-y divide-border">
            {lista.map((p) => {
              const podeMexer = admin || (pode('propostas.criar') && p.created_by === euId);
              const podeApagar = admin || (pode('propostas.excluir') && p.created_by === euId);
              return (
                <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5 sm:px-5">
                  <button type="button" onClick={() => onAbrir(p)} className="min-w-[200px] flex-1 text-left">
                    <span className="flex flex-wrap items-center gap-2">
                      <b className="text-d7-orange-t">{p.numero}</b>
                      <Selo s={p.status}>{STATUS[p.status]}</Selo>
                      {p.config?.contrato_unificado && <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">no contrato {p.config.contrato_unificado}</span>}
                      {p.config?.contrato && <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">contrato {p.config.contrato.numero}</span>}
                      {p.pedido_origem && <span className="text-xs text-muted-foreground">pedido {p.pedido_origem}</span>}
                    </span>
                    <span className="block font-semibold text-foreground">{p.cliente?.empresa || p.cliente?.nome || 'Sem cliente'}</span>
                    <span className="block text-xs text-muted-foreground">
                      {dataBR(p.created_at)}{p.created_by_nome ? ` · ${p.created_by_nome}` : ''}
                    </span>
                  </button>
                  <div className="text-right">
                    <b className="block text-lg text-foreground">{brl(Number(p.mensal))}<small className="text-xs font-medium text-muted-foreground">/mês</small></b>
                    <span className="text-xs text-muted-foreground">+ {brl(Number(p.setup))} implantação</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <select
                      value={p.status}
                      disabled={!podeMexer}
                      onChange={(e) => status(p, e.target.value as Status)}
                      className="h-9 rounded-md border border-input bg-background/40 px-2 text-xs font-semibold text-foreground disabled:opacity-50"
                      aria-label={`Status da proposta ${p.numero}`}
                    >
                      {(Object.keys(STATUS) as Status[]).map((s) => <option key={s} value={s}>{STATUS[s]}</option>)}
                    </select>
                    <IconeBtn titulo="Baixar PDF" onClick={() => pdf(p)} carregando={ocupado === p.id}><Download className="h-4 w-4" /></IconeBtn>
                    {podeMexer && <IconeBtn titulo="Gerar contrato" onClick={() => setContrato(p)}><FileSignature className="h-4 w-4" /></IconeBtn>}
                    <IconeBtn titulo={podeMexer ? 'Editar' : 'Abrir'} onClick={() => onAbrir(p)}><Pencil className="h-4 w-4" /></IconeBtn>
                    {pode('propostas.criar') && <IconeBtn titulo="Duplicar" onClick={() => duplicar(p)}><Copy className="h-4 w-4" /></IconeBtn>}
                    {podeApagar && <IconeBtn titulo="Excluir" perigo onClick={() => excluir(p)}><Trash2 className="h-4 w-4" /></IconeBtn>}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

const IconeBtn = ({ titulo, onClick, children, perigo, carregando }: { titulo: string; onClick: () => void; children: React.ReactNode; perigo?: boolean; carregando?: boolean }) => (
  <button
    type="button"
    title={titulo}
    aria-label={titulo}
    onClick={onClick}
    disabled={carregando}
    className={cn('grid h-9 w-9 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted', perigo ? 'hover:text-red-400' : 'hover:text-foreground')}
  >
    {carregando ? <Loader2 className="h-4 w-4 animate-spin" /> : children}
  </button>
);

// ---------------------------------------------------------------------
// Pedidos das páginas públicas
// ---------------------------------------------------------------------
const ROTA_SIMULADOR: Record<Tipo, string> = { backup: 'backup', vm: 'vps', servidor: 'servidores', suporte: 'suporte' };

function Pedidos({ tipo, admin, onCriar }: { tipo: Tipo; admin: boolean; onCriar: (p: PedidoSite) => void }) {
  const { pode } = usePermissoes();
  const { data, isLoading, isFetching, refetch } = usePedidosSite(true);
  const qc = useQueryClient();
  const { toast } = useToast();

  if (isLoading) return <div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin text-d7-orange" /></div>;
  if (!data || 'erro' in data) {
    return (
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-100">
        <b className="mb-1 block text-base">Não foi possível carregar os pedidos</b>
        <span className="opacity-90">{data && 'erro' in data ? data.erro : 'Erro desconhecido'}</span>
      </div>
    );
  }

  const lista = data.pedidos.filter((p) => pedidoTipo(p) === tipo);
  const status = async (p: PedidoSite, s: string) => {
    try {
      await mudarStatusPedido(p, s);
      qc.invalidateQueries({ queryKey: ['pedidos-site'] });
    } catch (e: any) {
      toast({ title: 'Não foi possível mudar o status', description: e?.message, variant: 'destructive' });
    }
  };
  const excluir = async (p: PedidoSite) => {
    if (!confirm(`Excluir o pedido ${p.numero} de ${p.empresa || p.nome}? Não dá para desfazer.`)) return;
    try {
      await excluirPedido(p);
      qc.invalidateQueries({ queryKey: ['pedidos-site'] });
      toast({ title: 'Pedido excluído', description: p.numero });
    } catch (e: any) {
      toast({ title: 'Não foi possível excluir', description: e?.message, variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">
            Pedidos feitos no simulador do site (<a href={`/orcamento/${ROTA_SIMULADOR[tipo]}`} target="_blank" rel="noreferrer" className="font-semibold text-d7-orange-t hover:underline">/orcamento/{ROTA_SIMULADOR[tipo]}</a>).
          </p>
          {data.avisoExterno && <p className="mt-1 text-xs text-amber-300">Pedidos das páginas antigas não carregaram: {data.avisoExterno}</p>}
        </div>
        <button type="button" onClick={() => refetch()} className="inline-flex items-center gap-2 rounded-lg border border-input px-3 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
          <RefreshCw className={cn('h-4 w-4', isFetching && 'animate-spin')} /> Atualizar
        </button>
      </div>
      {lista.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-14 text-center text-muted-foreground">
          <Inbox className="mx-auto mb-3 h-8 w-8" /> Nenhum pedido pelo site ainda.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <ul className="divide-y divide-border">
            {lista.map((p) => (
              <li
                key={p.id}
                className={cn(
                  'flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5 sm:px-5',
                  pedidoNovo(p) && 'border-l-4 border-l-primary bg-primary/[0.07]',
                )}
              >
                <div className="min-w-[200px] flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <b className="text-d7-orange-t">{p.numero}</b>
                    {pedidoNovo(p) ? (
                      <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">novo · atender</span>
                    ) : (
                      <Selo s={p.status}>{p.status}</Selo>
                    )}
                    {p.origem === 'externo' && <span className="rounded-full border border-border px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">página antiga</span>}
                  </span>
                  <b className="block text-foreground">{p.empresa}</b>
                  <span className="block text-xs text-muted-foreground">
                    {dataBR(p.created_at)} · {p.nome} · {p.whatsapp}{p.cidade ? ` · ${p.cidade}` : ''}
                  </span>
                  {(p as any).resumo?.plano && <span className="block text-xs text-muted-foreground">{(p as any).resumo.plano}</span>}
                  {p.obs && <span className="mt-0.5 block text-xs italic text-muted-foreground">"{p.obs}"</span>}
                </div>
                <b className="text-foreground">{brl(Number(p.mensal))}<small className="text-xs font-medium text-muted-foreground">/mês</small></b>
                <div className="flex items-center gap-2">
                  <select
                    value={p.status}
                    onChange={(e) => status(p, e.target.value)}
                    className="h-9 rounded-md border border-input bg-background/40 px-2 text-xs font-semibold text-foreground"
                    aria-label={`Status do pedido ${p.numero}`}
                  >
                    {STATUS_PEDIDO.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {pode('propostas.criar') && <button
                    type="button"
                    onClick={() => onCriar(p)}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white hover:bg-d7-orange-d"
                  >
                    <FilePlus className="h-4 w-4" /> Criar proposta
                  </button>}
                  {admin && p.origem === 'site' && (
                    <IconeBtn titulo="Excluir pedido" perigo onClick={() => excluir(p)}><Trash2 className="h-4 w-4" /></IconeBtn>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
