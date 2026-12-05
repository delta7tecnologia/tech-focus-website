import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BellRing, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { usePedidosSite } from './api';
import { brl, pedidoTipo, TIPOS, type PedidoSite, type Tipo } from './modelo';

/** Pedido ainda sem atendimento (ninguém mudou o status). */
export const pedidoNovo = (p: PedidoSite) => !p.status || String(p.status).toLowerCase() === 'novo';

/** Pedidos do site com status "novo", no total e por tipo de proposta. */
export function usePedidosNovos() {
  const { data } = usePedidosSite(true);
  return useMemo(() => {
    const lista = data && 'pedidos' in data ? data.pedidos.filter(pedidoNovo) : [];
    const porTipo: Record<Tipo, number> = { backup: 0, suporte: 0, vm: 0, servidor: 0 };
    lista.forEach((p) => { porTipo[pedidoTipo(p)] += 1; });
    return { lista, total: lista.length, porTipo, carregado: !!data };
  }, [data]);
}

/** Bolinha laranja com o número de pedidos novos (some quando é zero). */
export function ContadorPedidos({ n, className }: { n: number; className?: string }) {
  if (!n) return null;
  return (
    <span
      className={cn(
        'inline-grid min-w-[20px] place-items-center rounded-full bg-red-500 px-1.5 text-[11px] font-bold leading-5 text-white ring-2 ring-card animate-pulse',
        className,
      )}
      aria-label={`${n} pedido${n > 1 ? 's' : ''} novo${n > 1 ? 's' : ''}`}
    >
      {n}
    </span>
  );
}

function bip() {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.18].forEach((t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.15);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.16);
    });
    setTimeout(() => ctx.close(), 600);
  } catch { /* navegador sem áudio */ }
}

/**
 * Faixa de destaque com os pedidos novos do site + avisos quando chega um pedido
 * com a tela aberta (toast, som, notificação do navegador e contador no título da aba).
 */
export function AvisoPedidos({ onAbrir }: { onAbrir: (tipo: Tipo) => void }) {
  const { lista, total, porTipo, carregado } = usePedidosNovos();
  const { toast } = useToast();
  const vistos = useRef<Set<string> | null>(null);
  const [permissao, setPermissao] = useState<NotificationPermission | 'indisponivel'>(
    typeof Notification === 'undefined' ? 'indisponivel' : Notification.permission,
  );

  // Contador no título da aba do navegador
  useEffect(() => {
    const base = document.title.replace(/^\(\d+\)\s*/, '');
    document.title = total ? `(${total}) ${base}` : base;
    return () => { document.title = document.title.replace(/^\(\d+\)\s*/, ''); };
  }, [total]);

  // Aviso quando aparece um pedido que não estava na lista anterior
  useEffect(() => {
    if (!carregado) return;
    const ids = new Set(lista.map((p) => p.id));
    if (vistos.current === null) {
      // Primeira carga: não dispara alarme, só memoriza (o banner já mostra)
      vistos.current = ids;
      return;
    }
    const chegaram = lista.filter((p) => !vistos.current!.has(p.id));
    vistos.current = ids;
    if (!chegaram.length) return;
    const p = chegaram[0];
    const titulo = chegaram.length > 1 ? `${chegaram.length} pedidos novos no site` : `Novo pedido no site: ${TIPOS[pedidoTipo(p)].curto}`;
    const texto = `${p.empresa || p.nome} · ${brl(Number(p.mensal))}/mês`;
    toast({ title: titulo, description: texto });
    bip();
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        const n = new Notification(titulo, { body: texto, tag: `pedido-${p.id}` });
        n.onclick = () => { window.focus(); onAbrir(pedidoTipo(p)); n.close(); };
      } catch { /* alguns navegadores móveis não aceitam */ }
    }
  }, [carregado, lista, toast, onAbrir]);

  const pedirPermissao = async () => {
    if (typeof Notification === 'undefined') return;
    setPermissao(await Notification.requestPermission());
  };

  if (!total) return null;

  const tipos = (Object.keys(porTipo) as Tipo[]).filter((t) => porTipo[t] > 0);
  const valor = lista.reduce((a, p) => a + Number(p.mensal || 0), 0);

  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-primary bg-primary/10 p-4 shadow-[0_8px_30px_rgba(249,115,22,0.25)] sm:p-5" role="alert">
      <div className="flex flex-wrap items-center gap-4">
        <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary text-white">
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/60" />
          <BellRing className="relative h-6 w-6" />
        </span>
        <div className="min-w-[200px] flex-1">
          <p className="text-lg font-extrabold text-foreground">
            {total === 1 ? '1 pedido novo do site esperando atendimento' : `${total} pedidos novos do site esperando atendimento`}
          </p>
          <p className="text-sm text-muted-foreground">
            {brl(valor)}/mês em potencial · o aviso some quando você muda o status do pedido.
            {permissao === 'default' && (
              <> {' '}<button type="button" onClick={pedirPermissao} className="font-semibold text-d7-orange-t hover:underline">Ativar notificações no navegador</button></>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {tipos.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onAbrir(t)}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-white hover:bg-d7-orange-d"
            >
              {TIPOS[t].curto}
              <span className="rounded-full bg-white/25 px-1.5 text-xs">{porTipo[t]}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
