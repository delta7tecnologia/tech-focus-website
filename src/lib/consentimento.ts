// Escolha do visitante sobre cookies de medição (Pixel da Meta, Google Analytics). Fica só neste navegador.
import { useSyncExternalStore } from 'react';

export type Consentimento = 'aceito' | 'recusado' | null;
const CHAVE = 'd7-cookies';
const ouvintes = new Set<() => void>();

const ler = (): Consentimento => {
  try {
    const v = localStorage.getItem(CHAVE);
    return v === 'aceito' || v === 'recusado' ? v : null;
  } catch {
    return null;
  }
};

let atual: Consentimento = typeof window === 'undefined' ? null : ler();

export function definirConsentimento(v: Consentimento) {
  atual = v;
  try {
    if (v) localStorage.setItem(CHAVE, v);
    else localStorage.removeItem(CHAVE);
  } catch { /* sem armazenamento: vale só nesta visita */ }
  ouvintes.forEach((f) => f());
}

export const useConsentimento = (): Consentimento =>
  useSyncExternalStore((fn) => { ouvintes.add(fn); return () => { ouvintes.delete(fn); }; }, () => atual, () => null);
