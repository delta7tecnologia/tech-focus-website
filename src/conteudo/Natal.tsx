// Clima de Natal: faixa de boas festas e neve leve, ligados pelo painel (Geral > Clima de Natal).
import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { useBloco } from './ConteudoProvider';
import { rico, troca } from './Rico';
import { useOcasiaoAtiva } from '@/components/site/ocasiao';

const diaMes = (t: string) => {
  const m = String(t || '').match(/^\s*(\d{1,2})\s*\/\s*(\d{1,2})/);
  return m ? Number(m[2]) * 100 + Number(m[1]) : null; // MMDD
};

/** true se hoje está entre início e fim (aceita virar o ano, ex.: 01/12 a 06/01). */
export function dentroDoPeriodo(inicio: string, fim: string, hoje = new Date()) {
  const a = diaMes(inicio);
  const b = diaMes(fim);
  if (a == null || b == null) return false;
  const h = (hoje.getMonth() + 1) * 100 + hoje.getDate();
  return a <= b ? h >= a && h <= b : h >= a || h <= b;
}

export function useNatal() {
  const n = useBloco('geral.natal');
  // Havendo uma data comemorativa do painel de Temas em vigor, ela cuida do clima da página.
  const ocasiao = useOcasiaoAtiva();
  const ativo = !ocasiao && !!n.ligado && dentroDoPeriodo(n.inicio, n.fim);
  return { ativo, neve: ativo && !!n.neve, faixa: ativo ? String(n.faixa || '').trim() : '' };
}

const FECHADA = 'd7-natal-faixa-fechada';

export function FaixaNatal() {
  const { faixa } = useNatal();
  const agora = new Date();
  const ano = agora.getMonth() === 0 ? agora.getFullYear() : agora.getFullYear() + 1;
  const [fechada, setFechada] = useState(() => {
    try { return sessionStorage.getItem(FECHADA) === faixa; } catch { return false; }
  });
  if (!faixa || fechada) return null;
  return (
    <div role="note" className="fixed bottom-4 left-4 right-[88px] z-[61] mx-auto flex max-w-xl items-center gap-3 rounded-2xl border border-l-4 border-d7-line2 border-l-d7-orange bg-d7-card px-4 py-3 text-sm font-medium text-d7-fg shadow-[0_12px_30px_rgb(var(--d7-shadow)/0.3)] sm:right-24 sm:text-[15px]">
      <span className="flex-1">{rico(troca(faixa, { ano }))}</span>
      <button
        type="button"
        aria-label="Fechar mensagem de boas festas"
        className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-d7-line"
        onClick={() => { setFechada(true); try { sessionStorage.setItem(FECHADA, faixa); } catch { /* sem armazenamento */ } }}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Flocos de neve leves no topo da página (some com "reduzir movimento"). */
export function Neve() {
  const { neve } = useNatal();
  const flocos = useMemo(
    () => Array.from({ length: 28 }, (_, i) => ({
      left: (i * 37) % 100 + ((i * 13) % 7) / 10,
      tam: 3 + ((i * 7) % 5),
      dur: 9 + ((i * 11) % 9),
      atraso: -((i * 17) % 18),
      op: 0.35 + ((i * 3) % 5) / 10,
    })),
    [],
  );
  if (!neve) return null;
  return (
    <div aria-hidden="true" className="d7-neve pointer-events-none absolute inset-x-0 top-0 z-[60] h-[100vh] overflow-hidden">
      {flocos.map((f, i) => (
        <i
          key={i}
          style={{ left: `${f.left}%`, width: f.tam, height: f.tam, opacity: f.op, animationDuration: `${f.dur}s`, animationDelay: `${f.atraso}s` }}
        />
      ))}
    </div>
  );
}
