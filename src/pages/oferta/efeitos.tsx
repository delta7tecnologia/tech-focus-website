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

// ───────── Efeitos extras ─────────
import { useCallback, type CSSProperties, type ReactNode } from 'react';

const reduzido = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const toque = () => typeof window !== 'undefined' && !!window.matchMedia?.('(hover: none)').matches;

function useVisto<T extends Element>(limiar = 0.3): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setVisto(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisto(true); io.disconnect(); } }, { threshold: limiar });
    io.observe(el);
    return () => io.disconnect();
  }, [limiar]);
  return [ref, visto];
}

/** Título que entra palavra por palavra. *palavra* vira destaque laranja ondulado. */
export const TituloAnimado = ({ texto, nivel = 'h1', className = '' }: { texto: string; nivel?: 'h1' | 'h2'; className?: string }) => {
  const [ref, visto] = useVisto<HTMLHeadingElement>(0.2);
  const partes = texto.split(/(\*[^*]+\*)/).filter(Boolean);
  let i = 0;
  const Tag = nivel;
  return (
    <Tag ref={ref as React.RefObject<HTMLHeadingElement>} aria-label={texto.replace(/\*/g, '')} className={`d7-pal ${visto ? 'in' : ''} ${className}`}>
      {partes.map((p, k) => {
        const hl = p.startsWith('*') && p.endsWith('*');
        const palavras = (hl ? p.slice(1, -1) : p).split(/(\s+)/).filter(Boolean);
        if (hl) return <em key={k} aria-hidden="true" className="w" style={{ ['--i' as string]: i++ } as CSSProperties}>{p.slice(1, -1)}</em>;
        return palavras.map((w, j) => (/^\s+$/.test(w)
          ? <span key={`${k}-${j}`}> </span>
          : <span key={`${k}-${j}`} aria-hidden="true" className="w" style={{ ['--i' as string]: i++ } as CSSProperties}>{w}</span>));
      })}
    </Tag>
  );
};

const FAISCAS = ['✨', '⚡', '🔒', '✨', '💾', '⚡', '✨', '🛡️'];

/** Botão que solta faíscas ao passar o mouse ou receber foco. */
export const CtaBtn = ({ children, onClick, className = '' }: { children: ReactNode; onClick: () => void; className?: string }) => {
  const [on, setOn] = useState(false);
  const [chave, setChave] = useState(0);
  const dispara = () => { if (reduzido()) return; setOn(false); setChave((c) => c + 1); requestAnimationFrame(() => setOn(true)); };
  return (
    <span className={`d7-faiscas ${on ? 'on' : ''} relative inline-flex`} onMouseEnter={dispara} onFocus={dispara} key={chave}>
      <button type="button" onClick={onClick} className={`d7-anel d7-brilho inline-flex items-center justify-center gap-2.5 rounded-[10px] bg-d7-orange px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-d7-orange-d focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-d7-orange-t focus-visible:ring-offset-2 focus-visible:ring-offset-d7-bg ${className}`}>
        {children}
      </button>
      {FAISCAS.map((e, k) => {
        const a = (k / FAISCAS.length) * Math.PI * 2;
        return (
          <span key={k} aria-hidden="true" className="d7-spark" style={{ ['--x' as string]: `${Math.cos(a) * (100 + (k % 3) * 24)}px`, ['--y' as string]: `${Math.sin(a) * (44 + (k % 2) * 18)}px`, ['--r' as string]: `${k % 2 ? 25 : -25}deg`, animationDelay: `${k * 0.03}s` } as CSSProperties}>{e}</span>
        );
      })}
    </span>
  );
};

/** Luz que segue o mouse dentro do cartão. */
export const Spot = ({ children, className = '' }: { children: ReactNode; className?: string }) => {
  const mover = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, []);
  return <div onMouseMove={mover} className={`d7-spot ${className}`}>{children}</div>;
};

/** Inclina levemente o cartão conforme o mouse (só no computador). */
export const Inclina = ({ children, className = '' }: { children: ReactNode; className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const mover = (e: React.MouseEvent) => {
    if (reduzido() || toque() || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
  };
  const sair = () => { if (ref.current) ref.current.style.transform = ''; };
  return <div ref={ref} onMouseMove={mover} onMouseLeave={sair} className={`transition-transform duration-200 ease-out ${className}`}>{children}</div>;
};

/** Linha fina no topo que mostra o quanto da página já foi lido. */
export const BarraProgresso = () => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const f = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (ref.current) ref.current.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`;
    };
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return <div aria-hidden="true" ref={ref} className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px] origin-left scale-x-0 bg-d7-orange" />;
};

/** Número que sobe de zero até o valor quando entra na tela ("+10 anos", "4,9 ★", "3h"). "24/7" fica fixo. */
export const Contador = ({ valor }: { valor: string }) => {
  const [ref, visto] = useVisto<HTMLSpanElement>(0.5);
  const m = valor.match(/^([^\d]*)(\d+(?:[.,]\d+)?)([^\d/]*)$/);
  const [n, setN] = useState(0);
  const alvo = m ? parseFloat(m[2].replace(',', '.')) : 0;
  const casas = m && /[.,]/.test(m[2]) ? m[2].split(/[.,]/)[1].length : 0;
  useEffect(() => {
    if (!m || !visto || reduzido()) { setN(alvo); return; }
    let raf = 0;
    const t0 = performance.now();
    const passo = (t: number) => {
      const p = Math.min(1, (t - t0) / 1400);
      setN(alvo * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visto, valor]);
  if (!m) return <span ref={ref}>{valor}</span>;
  const txt = casas ? n.toFixed(casas).replace('.', ',') : String(Math.round(n));
  return <span ref={ref} className="tabular-nums">{m[1]}{txt}{m[3]}</span>;
};

export const FaixaNumeros = ({ itens }: { itens: { v: string; l: string }[] }) => (
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    {itens.map((s) => (
      <Spot key={s.l} className="rounded-xl border border-d7-line bg-d7-card p-5">
        <b className="block text-3xl font-extrabold text-d7-orange-t"><Contador valor={s.v} /></b>
        <span className="text-sm text-d7-soft">{s.l}</span>
      </Spot>
    ))}
  </div>
);

// ───────── Como funciona: passos à esquerda, cena à direita que troca ao rolar ─────────
export type Fala = { eu: boolean; t: string };
const CONVERSA_PADRAO: Fala[] = [
  { eu: true, t: 'Oi! Quero entender como está a TI da minha empresa.' },
  { eu: false, t: 'Olá! Aqui é a Delta7. Quantos computadores vocês têm hoje?' },
  { eu: true, t: 'Uns 8, com um servidor.' },
  { eu: false, t: 'Perfeito, vamos agendar o diagnóstico.' },
];
const VisualConversa = ({ conversa = CONVERSA_PADRAO }: { conversa?: Fala[] }) => (
  <div className="flex h-full flex-col justify-center gap-3 p-6 text-sm">
    {conversa.map((b, i) => (
      <div key={i} className={`d7-balao max-w-[82%] rounded-2xl px-4 py-2.5 ${b.eu ? 'self-end bg-d7-orange text-white' : 'self-start border border-d7-line bg-d7-card2 text-d7-fg'}`} style={{ ['--i' as string]: i } as CSSProperties}>{b.t}</div>
    ))}
    <p className="mt-1 text-center text-xs text-d7-muted">Exemplo ilustrativo de conversa</p>
  </div>
);

const NOS = [
  { x: 70, y: 60, e: '💻', t: 'Computadores' },
  { x: 330, y: 60, e: '📡', t: 'Rede' },
  { x: 70, y: 240, e: '🖥️', t: 'Servidor' },
  { x: 330, y: 240, e: '☁️', t: 'Backup' },
];

const VisualHub = () => (
  <svg viewBox="0 0 400 300" className="h-full w-full" role="img" aria-label="Diagrama: computadores, rede, servidor e backup ligados à Delta7">
    {NOS.map((n) => <line key={n.t} x1="200" y1="150" x2={n.x} y2={n.y} className="d7-fluxo" stroke="rgb(var(--d7-orange))" strokeWidth="2" opacity="0.8" />)}
    <circle cx="200" cy="150" r="34" fill="rgb(var(--d7-orange))" opacity="0.25" className="d7-onda-anel" />
    <circle cx="200" cy="150" r="34" fill="rgb(var(--d7-orange))" opacity="0.2" className="d7-onda-anel r2" />
    <circle cx="200" cy="150" r="34" fill="rgb(var(--d7-orange))" />
    <text x="200" y="155" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">Delta7</text>
    {NOS.map((n) => (
      <g key={n.t}>
        <circle cx={n.x} cy={n.y} r="28" fill="rgb(var(--d7-card))" stroke="rgb(var(--d7-line2))" strokeWidth="2" />
        <text x={n.x} y={n.y + 7} textAnchor="middle" fontSize="22">{n.e}</text>
        <text x={n.x} y={n.y + 48} textAnchor="middle" fontSize="12" fontWeight="600" fill="rgb(var(--d7-soft))">{n.t}</text>
      </g>
    ))}
  </svg>
);

const VisualProposta = () => (
  <div className="relative flex h-full items-center justify-center p-6">
    <div className="w-full max-w-[300px] rounded-xl border border-d7-line bg-d7-card2 p-5">
      <b className="mb-3 block text-sm">Proposta por escrito</b>
      <div className="space-y-2.5">
        {[100, 82, 92, 60, 76].map((w, i) => <div key={i} className="d7-doc-linha" style={{ ['--w' as string]: `${w}%`, ['--i' as string]: i, maxWidth: `${w}%` } as CSSProperties} />)}
      </div>
      <div className="d7-carimbo absolute bottom-10 right-8 rounded-lg border-2 border-d7-check px-3 py-1.5 text-sm font-extrabold uppercase tracking-wide text-d7-check">Escopo e valor claros</div>
    </div>
  </div>
);

const VISUAIS: Array<(p: { conversa?: Fala[] }) => JSX.Element> = [VisualConversa, VisualHub, VisualProposta];

export const HistoriaPassos = ({ passos, conversa }: { passos: { t: string; d: string }[]; conversa?: Fala[] }) => {
  const [ativo, setAtivo] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setAtivo(Number((e.target as HTMLElement).dataset.i)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [passos.length]);
  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      <ol className="space-y-6 lg:space-y-0">
        {passos.map((p, i) => {
          const V = VISUAIS[i % VISUAIS.length];
          return (
            <li key={p.t} data-i={i} ref={(el) => { refs.current[i] = el; }} className="lg:flex lg:min-h-[52vh] lg:items-center">
              <div className={`rounded-2xl border p-6 transition-all duration-300 ${ativo === i ? 'border-d7-orange bg-d7-card lg:scale-[1.02]' : 'border-d7-line bg-d7-card lg:opacity-60'}`}>
                <span className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-d7-orange text-lg font-extrabold text-white">{i + 1}</span>
                <h3 className="mb-1.5 text-xl font-bold">{p.t}</h3>
                <p className="text-d7-soft">{p.d}</p>
                <div className="mt-5 h-[300px] overflow-hidden rounded-xl border border-d7-line bg-d7-bg2 lg:hidden"><V conversa={conversa} /></div>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="relative hidden lg:block">
        <div className="sticky top-[140px] h-[360px] overflow-hidden rounded-2xl border border-d7-line bg-d7-bg2 shadow-[0_20px_50px_rgb(var(--d7-shadow)/0.25)]">
          {passos.map((p, i) => {
            const V = VISUAIS[i % VISUAIS.length];
            return <div key={p.t} aria-hidden={ativo !== i} className={`d7-historia-visual ${ativo === i ? 'ativo' : ''}`}>{ativo === i && <V conversa={conversa} />}</div>;
          })}
        </div>
      </div>
    </div>
  );
};

// ───────── O que está incluso em abas ─────────
export const AbasInclui = ({ itens }: { itens: { t: string; d: string }[] }) => {
  const [i, setI] = useState(0);
  const atual = itens[Math.min(i, itens.length - 1)];
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,340px)_1fr]">
      <div role="tablist" aria-label="O que está incluso" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
        {itens.map((it, k) => (
          <button
            key={it.t}
            role="tab"
            aria-selected={k === i}
            type="button"
            onClick={() => setI(k)}
            className={`shrink-0 rounded-xl border px-4 py-3 text-left text-[15px] font-semibold transition-colors lg:shrink ${k === i ? 'border-d7-orange bg-d7-card text-d7-fg' : 'border-d7-line bg-d7-bg text-d7-soft hover:border-d7-line2'}`}
          >
            <span className="mr-2 text-d7-orange-t">{String(k + 1).padStart(2, '0')}</span>{it.t}
          </button>
        ))}
      </div>
      <div key={i} role="tabpanel" className="d7-painel-aba flex min-h-[220px] flex-col justify-center rounded-2xl border border-d7-line bg-d7-card p-7 sm:p-9">
        <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-d7-ember px-3 py-1 text-xs font-bold uppercase tracking-wide text-d7-orange-t"><CheckCircle2 className="h-3.5 w-3.5" /> Incluso</span>
        <h3 className="mb-2 text-2xl font-extrabold">{atual.t}</h3>
        <p className="text-lg text-d7-soft">{atual.d}</p>
      </div>
    </div>
  );
};
