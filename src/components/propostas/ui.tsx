import React from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { brl } from './modelo';

/** Bloco numerado do editor ("1. Escolha o plano"). */
export const Bloco = ({ n, titulo, sub, children, acao }: { n?: number; titulo: string; sub?: string; children: React.ReactNode; acao?: React.ReactNode }) => (
  <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        {n != null && <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-white">{n}</span>}
        <div>
          <h3 className="text-lg font-bold leading-tight text-foreground">{titulo}</h3>
          {sub && <p className="mt-0.5 text-sm text-muted-foreground">{sub}</p>}
        </div>
      </div>
      {acao}
    </div>
    {children}
  </section>
);

export interface CardPlano {
  id: string;
  nome: string;
  sub: string;
  preco: number;
  de?: number;
  rodape?: string;
  itens: string[];
  destaque?: boolean;
}

/** Cartões de plano, iguais aos das páginas públicas. */
export const Planos = ({ planos, ativo, onEscolher, sufixo = '/mês' }: { planos: CardPlano[]; ativo: string | null; onEscolher: (id: string) => void; sufixo?: string }) => (
  <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
    {planos.map((p) => {
      const on = ativo === p.id;
      return (
        <button
          key={p.id}
          type="button"
          onClick={() => onEscolher(p.id)}
          aria-pressed={on}
          className={cn(
            'relative flex flex-col rounded-xl border p-4 text-left transition-colors',
            on ? 'border-primary bg-primary/10 ring-1 ring-primary' : 'border-border bg-background/40 hover:border-primary/60',
          )}
        >
          {p.destaque && (
            <span className="absolute -top-2.5 left-4 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">MAIS ESCOLHIDO</span>
          )}
          <span className="flex items-center justify-between gap-2">
            <b className="text-base text-foreground">{p.nome}</b>
            <span className={cn('grid h-5 w-5 place-items-center rounded-full border', on ? 'border-primary bg-primary text-white' : 'border-input')}>
              {on && <Check className="h-3 w-3" />}
            </span>
          </span>
          <span className="mb-2 text-xs text-muted-foreground">{p.sub}</span>
          {p.de ? <s className="text-xs text-muted-foreground">{brl(p.de)}</s> : null}
          <span className="text-2xl font-extrabold leading-none text-foreground">
            {brl(p.preco)}
            <small className="ml-0.5 text-xs font-medium text-muted-foreground">{sufixo}</small>
          </span>
          {p.rodape && <span className="mt-1 text-[11px] text-d7-orange-t">{p.rodape}</span>}
          <ul className="mt-3 space-y-1 text-xs text-d7-soft">
            {p.itens.map((i) => (
              <li key={i} className="flex gap-1.5">
                <Check className="mt-0.5 h-3 w-3 shrink-0 text-d7-check" />
                {i}
              </li>
            ))}
          </ul>
        </button>
      );
    })}
  </div>
);

/** Controle deslizante com rótulo e valor. */
export const Deslizante = ({
  rotulo, mostra, valor, min, max, step = 1, onChange, dica,
}: { rotulo: string; mostra: React.ReactNode; valor: number; min: number; max: number; step?: number; onChange: (v: number) => void; dica?: string }) => (
  <label className="block">
    <span className="mb-2 flex items-baseline justify-between gap-3 text-sm">
      <span className="font-semibold text-foreground">{rotulo}</span>
      <b className="text-d7-orange-t">{mostra}</b>
    </span>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={valor}
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-[hsl(var(--primary))]"
    />
    {dica && <span className="mt-1.5 block text-xs text-muted-foreground">{dica}</span>}
  </label>
);

/** Quantidade com botões − e +. */
export const Quantidade = ({ rotulo, valor, onChange, min = 0, max = 999, dica }: { rotulo: string; valor: number; onChange: (v: number) => void; min?: number; max?: number; dica?: string }) => {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, Math.round(v) || 0)));
  return (
    <div>
      <span className="mb-2 block text-sm font-semibold text-foreground">{rotulo}</span>
      <div className="inline-flex items-center overflow-hidden rounded-lg border border-input bg-background/40">
        <button type="button" onClick={() => set(valor - 1)} className="grid h-10 w-10 place-items-center text-muted-foreground hover:bg-muted hover:text-foreground" aria-label={`Diminuir ${rotulo}`}>
          <Minus className="h-4 w-4" />
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={valor}
          onChange={(e) => set(Number(e.target.value))}
          className="h-10 w-16 border-x border-input bg-transparent text-center text-base font-semibold text-foreground focus:outline-none"
          aria-label={rotulo}
        />
        <button type="button" onClick={() => set(valor + 1)} className="grid h-10 w-10 place-items-center text-muted-foreground hover:bg-muted hover:text-foreground" aria-label={`Aumentar ${rotulo}`}>
          <Plus className="h-4 w-4" />
        </button>
      </div>
      {dica && <span className="mt-1.5 block text-xs text-muted-foreground">{dica}</span>}
    </div>
  );
};

/** Adicional liga/desliga, em cartão. */
export const Opcao = ({ titulo, desc, preco, ligado, onChange }: { titulo: string; desc?: string; preco: string; ligado: boolean; onChange: (v: boolean) => void }) => (
  <button
    type="button"
    role="switch"
    aria-checked={ligado}
    onClick={() => onChange(!ligado)}
    className={cn(
      'flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors',
      ligado ? 'border-primary/70 bg-primary/10' : 'border-border bg-background/40 hover:border-primary/50',
    )}
  >
    <span className={cn('mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border', ligado ? 'border-primary bg-primary text-white' : 'border-input')}>
      {ligado && <Check className="h-3.5 w-3.5" />}
    </span>
    <span className="min-w-0 flex-1">
      <b className="block text-sm text-foreground">{titulo}</b>
      {desc && <span className="block text-xs text-muted-foreground">{desc}</span>}
    </span>
    <span className="shrink-0 text-xs font-semibold text-d7-orange-t">{preco}</span>
  </button>
);

/** Botões de escolha única (mensal/anual, Linux/Windows...). */
export function Segmentado<T extends string | number>({ opcoes, valor, onChange, rotulo }: { opcoes: { v: T; l: React.ReactNode }[]; valor: T; onChange: (v: T) => void; rotulo?: string }) {
  return (
    <div>
      {rotulo && <span className="mb-2 block text-sm font-semibold text-foreground">{rotulo}</span>}
      <div className="inline-flex flex-wrap rounded-lg border border-input bg-background/40 p-1" role="radiogroup">
        {opcoes.map((o) => (
          <button
            key={String(o.v)}
            type="button"
            role="radio"
            aria-checked={valor === o.v}
            onClick={() => onChange(o.v)}
            className={cn(
              'rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors',
              valor === o.v ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {o.l}
          </button>
        ))}
      </div>
    </div>
  );
}

export const STATUS_COR: Record<string, string> = {
  rascunho: 'bg-muted text-muted-foreground',
  enviada: 'bg-sky-500/15 text-sky-300',
  aprovada: 'bg-emerald-500/15 text-emerald-300',
  recusada: 'bg-red-500/15 text-red-300',
  novo: 'bg-primary/15 text-d7-orange-t',
  'em contato': 'bg-sky-500/15 text-sky-300',
  'proposta enviada': 'bg-purple-500/15 text-purple-300',
  fechado: 'bg-emerald-500/15 text-emerald-300',
  perdido: 'bg-red-500/15 text-red-300',
};

export const Selo = ({ s, children }: { s: string; children: React.ReactNode }) => (
  <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold', STATUS_COR[s] || 'bg-muted text-muted-foreground')}>{children}</span>
);
