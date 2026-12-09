// Tema claro/escuro das páginas públicas. O Admin e a Área Técnica não usam isto (têm o próprio tema escuro).
// A escolha fica salva no navegador; sem escolha, segue o tema do sistema do visitante.
import React, { useEffect, useLayoutEffect, useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

type Preferencia = 'claro' | 'escuro' | 'sistema';
export type TemaSite = 'light' | 'dark';

const CHAVE = 'd7-tema';
const ouvintes = new Set<() => void>();

const ler = (): Preferencia => {
  try {
    const v = localStorage.getItem(CHAVE);
    return v === 'claro' || v === 'escuro' ? v : 'sistema';
  } catch {
    return 'sistema';
  }
};

const sistemaEscuro = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : true;

const efetivo = (p: Preferencia): TemaSite => (p === 'sistema' ? (sistemaEscuro() ? 'dark' : 'light') : p === 'claro' ? 'light' : 'dark');

let atual: Preferencia = typeof window === 'undefined' ? 'sistema' : ler();

const assinar = (fn: () => void) => {
  ouvintes.add(fn);
  return () => { ouvintes.delete(fn); };
};

export function definirTema(p: Preferencia) {
  atual = p;
  try {
    if (p === 'sistema') localStorage.removeItem(CHAVE);
    else localStorage.setItem(CHAVE, p);
  } catch { /* navegador sem armazenamento: vale só nesta visita */ }
  ouvintes.forEach((f) => f());
}

/** Tema atual (light/dark) e função para alternar. */
export function useTemaSite() {
  const pref = useSyncExternalStore(assinar, () => atual, () => 'sistema' as Preferencia);
  // Reavalia quando o sistema muda de tema e a pessoa não escolheu um.
  const sistema = useSyncExternalStore(
    (fn) => {
      const m = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
      m?.addEventListener('change', fn);
      return () => m?.removeEventListener('change', fn);
    },
    sistemaEscuro,
    () => true,
  );
  const tema: TemaSite = pref === 'sistema' ? (sistema ? 'dark' : 'light') : efetivo(pref);
  return { tema, preferencia: pref, alternar: () => definirTema(tema === 'dark' ? 'claro' : 'escuro') };
}

/** Liga o tema no <html> enquanto uma página pública está na tela. */
export function useAplicaTemaSite() {
  const { tema } = useTemaSite();
  useLayoutEffect(() => {
    document.documentElement.dataset.siteTheme = tema;
  }, [tema]);
  useEffect(() => () => { delete document.documentElement.dataset.siteTheme; }, []);
}

/** Área Técnica: usa o mesmo tema claro/escuro do site, inclusive nas janelas e menus que abrem fora da página. */
export function useTemaAreaTecnica() {
  useAplicaTemaSite();
  const { tema } = useTemaSite();
  useLayoutEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('dark', tema === 'dark');
    html.classList.add('tema-restrito');
    return () => { html.classList.remove('tema-restrito', 'dark'); };
  }, [tema]);
}

export const BotaoTema = ({ className }: { className?: string }) => {
  const { tema, alternar } = useTemaSite();
  const escuro = tema === 'dark';
  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={escuro ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}
      title={escuro ? 'Tema claro' : 'Tema escuro'}
      className={cn(
        'grid h-[42px] w-[42px] place-items-center rounded-[10px] border border-d7-line2 bg-d7-card2 text-d7-soft transition-colors hover:border-d7-orange/50 hover:text-d7-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-d7-orange-t',
        className,
      )}
    >
      {escuro ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
};
