import React from 'react';
import { cn } from '@/lib/utils';

export const campoCls =
  'h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60';

/** Botões de escolha única (pílulas). Clicar de novo na escolhida limpa. */
export function Opcoes({ valor, opcoes, onChange, rotulo, cores }: {
  valor: string;
  opcoes: readonly (string | { v: string; l: string })[];
  onChange: (v: string) => void;
  rotulo: string;
  cores?: Record<string, string>;
}) {
  return (
    <div role="radiogroup" aria-label={rotulo} className="flex flex-wrap gap-2">
      {opcoes.map((o) => {
        const v = typeof o === 'string' ? o : o.v;
        const l = typeof o === 'string' ? o : o.l;
        const on = valor === v;
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(on ? '' : v)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors disabled:opacity-60',
              on ? cores?.[v] ?? 'border-primary bg-primary/15 text-foreground' : 'border-border text-muted-foreground hover:border-primary/50 hover:text-foreground',
            )}
          >
            {l}
          </button>
        );
      })}
    </div>
  );
}

export const COR_SITUACAO: Record<string, string> = {
  Bom: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
  Ótimo: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
  Original: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
  Licenciado: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
  Ativo: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
  OK: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
  Atualizados: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
  Adequada: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
  Funcional: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
  Resolvido: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
  ADEQUADO: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
  Baixa: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
  Não: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
  Regular: 'border-amber-500 bg-amber-500/15 text-amber-300',
  'Com ressalvas': 'border-amber-500 bg-amber-500/15 text-amber-300',
  Instável: 'border-amber-500 bg-amber-500/15 text-amber-300',
  Pendentes: 'border-amber-500 bg-amber-500/15 text-amber-300',
  Pendente: 'border-amber-500 bg-amber-500/15 text-amber-300',
  Expirado: 'border-amber-500 bg-amber-500/15 text-amber-300',
  Média: 'border-amber-500 bg-amber-500/15 text-amber-300',
  ADEQUADO_RESSALVAS: 'border-amber-500 bg-amber-500/15 text-amber-300',
  Ruim: 'border-red-500 bg-red-500/15 text-red-300',
  Péssimo: 'border-red-500 bg-red-500/15 text-red-300',
  Crítico: 'border-red-500 bg-red-500/15 text-red-300',
  Pirata: 'border-red-500 bg-red-500/15 text-red-300',
  Sem: 'border-red-500 bg-red-500/15 text-red-300',
  'Com falha': 'border-red-500 bg-red-500/15 text-red-300',
  Vulnerável: 'border-red-500 bg-red-500/15 text-red-300',
  Comprometida: 'border-red-500 bg-red-500/15 text-red-300',
  'Sem acesso à rede': 'border-red-500 bg-red-500/15 text-red-300',
  Alta: 'border-red-500 bg-red-500/15 text-red-300',
  Condenado: 'border-red-500 bg-red-500/15 text-red-300',
  CONDENADO: 'border-red-500 bg-red-500/15 text-red-300',
  INADEQUADO: 'border-red-500 bg-red-500/15 text-red-300',
  Sim: 'border-red-500 bg-red-500/15 text-red-300',
};

export function Campo({ id, rotulo, children, className, dica }: { id?: string; rotulo: string; children: React.ReactNode; className?: string; dica?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-foreground">{rotulo}</label>
      {children}
      {dica && <p className="mt-1 text-xs text-muted-foreground">{dica}</p>}
    </div>
  );
}

export function Secao({ titulo, sub, children, acao }: { titulo: string; sub?: string; children: React.ReactNode; acao?: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold leading-tight text-foreground">{titulo}</h3>
          {sub && <p className="mt-0.5 text-sm text-muted-foreground">{sub}</p>}
        </div>
        {acao}
      </div>
      {children}
    </section>
  );
}
