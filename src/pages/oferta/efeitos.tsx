// Efeitos visuais das páginas de venda: fundo animado, painel de diagnóstico e barra fixa de oferta.
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

/** Manchas de cor que se movem devagar atrás do topo da página. */
export const FundoAnimado = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
    <div className="d7-pontos absolute inset-0" />
    <div className="d7-orb absolute -left-24 -top-24 h-[420px] w-[420px] bg-d7-orange" />
    <div className="d7-orb b absolute -right-20 top-10 h-[360px] w-[360px] bg-d7-sky" />
    <div className="d7-orb c absolute bottom-[-120px] left-1/3 h-[320px] w-[320px] bg-d7-orange" />
  </div>
);

const LINHAS: { t: string; ok: string; w: number }[] = [
  { t: 'Equipamentos e sistemas', ok: 'inventário feito', w: 100 },
  { t: 'Rede e internet', ok: 'pontos de falha mapeados', w: 85 },
  { t: 'Backup', ok: 'restauração conferida', w: 70 },
  { t: 'Antivírus e acessos', ok: 'riscos listados', w: 90 },
];

/** Painel ilustrativo do que o diagnóstico verifica; anima quando entra na tela. */
export const PainelDiagnostico = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setVisto(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisto(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`d7-diag ${visto ? 'visto' : ''} overflow-hidden rounded-2xl border border-d7-line bg-d7-card shadow-[0_20px_50px_rgb(var(--d7-shadow)/0.25)]`}>
      <div className="flex items-center gap-2 border-b border-d7-line bg-d7-bg2 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
        <span className="ml-2 font-mono text-xs text-d7-muted">diagnostico-delta7</span>
      </div>
      <div className="space-y-4 p-5 font-mono text-sm sm:p-6">
        {LINHAS.map((l, i) => (
          <div key={l.t} className="d7-linha" style={{ ['--i' as string]: i }}>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-d7-fg"><CheckCircle2 className="h-4 w-4 text-d7-check" />{l.t}</span>
              <span className="text-xs text-d7-muted">{l.ok}</span>
            </div>
            <div className="d7-barra h-1.5 overflow-hidden rounded-full bg-d7-line" style={{ ['--w' as string]: `${l.w}%`, ['--i' as string]: i }}><i /></div>
          </div>
        ))}
        <div className="d7-linha border-t border-d7-line pt-4 text-d7-orange-t" style={{ ['--i' as string]: LINHAS.length }}>
          &gt; relatório pronto: o que fazer primeiro<span className="d7-cursor" />
        </div>
      </div>
      <p className="border-t border-d7-line px-5 py-2.5 text-center text-xs text-d7-muted">Exemplo ilustrativo do que a equipe avalia</p>
    </div>
  );
};

/** Barra fixa sob o menu, no computador, depois de passar do topo. */
export const BarraFixa = ({ texto, cta, onClick }: { texto: string; cta: string; onClick: () => void }) => {
  const [mostra, setMostra] = useState(false);
  useEffect(() => {
    const f = () => setMostra(window.scrollY > 520);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <div
      aria-hidden={!mostra}
      className={`fixed inset-x-0 top-[72px] z-40 hidden border-b border-d7-line bg-d7-bg/95 backdrop-blur transition-all duration-300 lg:block ${mostra ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-3 opacity-0'}`}
    >
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-6 py-2.5">
        <span className="text-sm font-semibold">{texto}</span>
        <button type="button" tabIndex={mostra ? 0 : -1} onClick={onClick} className="d7-anel d7-brilho inline-flex items-center gap-2 rounded-[10px] bg-d7-orange px-5 py-2.5 text-sm font-bold text-white hover:bg-d7-orange-d">
          {cta} <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
