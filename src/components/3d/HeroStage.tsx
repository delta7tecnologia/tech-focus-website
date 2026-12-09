import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { aparelhoLeve, pode3D } from './hooks';

// A cena 3D (Three.js) é carregada à parte para não pesar o resto do site.
const HeroScene = lazy(() => import('./HeroScene'));

class Contencao extends React.Component<{ children: React.ReactNode }, { erro: boolean }> {
  state = { erro: false };
  static getDerivedStateFromError() {
    return { erro: true };
  }
  componentDidCatch(e: unknown) {
    console.warn('Cena 3D indisponível, mantendo o visual simples.', e);
  }
  render() {
    return this.state.erro ? null : this.props.children;
  }
}

/** Decide uma vez se este navegador roda a cena 3D (WebGL e sem "reduzir movimento"). */
export const usaCena3D = () => (typeof window === 'undefined' ? false : pode3D());

/** Palco do hero: rack 3D que acompanha o mouse. Se não houver WebGL, não ocupa espaço. */
export const HeroStage = ({ className }: { className?: string }) => {
  const caixa = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [visivel, setVisivel] = useState(true);
  const [leve] = useState(() => aparelhoLeve());

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  // Pausa a animação quando o hero sai da tela.
  useEffect(() => {
    const el = caixa.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([en]) => setVisivel(en.isIntersecting), { threshold: 0.02 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={caixa} aria-hidden="true" className={cn('pointer-events-none relative', className)}>
      <Contencao>
        <Suspense fallback={null}>
          <HeroScene pointer={pointer} ativo={visivel} leve={leve} />
        </Suspense>
      </Contencao>
    </div>
  );
};

export default HeroStage;
