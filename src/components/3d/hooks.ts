import { useEffect, useState } from 'react';

const query = (q: string) =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(q) : null;

/** Acompanha uma media query (ex.: preferência por menos movimento). */
export function useMediaQuery(q: string) {
  const [match, setMatch] = useState(() => query(q)?.matches ?? false);
  useEffect(() => {
    const m = query(q);
    if (!m) return;
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [q]);
  return match;
}

export const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/** Mouse de verdade (com hover). Em telas de toque o tilt dos cards fica desligado. */
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)');

let webglCache: boolean | null = null;

/** Testa uma vez se o navegador consegue criar um contexto WebGL. */
export function webglDisponivel() {
  if (webglCache !== null) return webglCache;
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    webglCache = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webglCache = false;
  }
  return webglCache;
}

/** A cena 3D só roda com WebGL e sem a preferência "reduzir movimento". Use ?3d=1 na URL para forçar. */
export function pode3D() {
  const forca = typeof location !== 'undefined' && new URLSearchParams(location.search).get('3d') === '1';
  const reduz = query('(prefers-reduced-motion: reduce)')?.matches ?? false;
  const webgl = webglDisponivel();
  if (!webgl) console.info('[Delta7 3D] desligado: este navegador não tem WebGL (veja chrome://gpu).');
  else if (reduz && !forca) console.info('[Delta7 3D] desligado: "reduzir movimento" está ativo no sistema. Abra o site com ?3d=1 para ver mesmo assim.');
  return webgl && (forca || !reduz);
}

/** Aparelhos mais fracos ganham uma cena mais leve (menos partículas, menos pixels). */
export function aparelhoLeve() {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const pequena = query('(max-width: 767px)')?.matches ?? false;
  return pequena || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
}
