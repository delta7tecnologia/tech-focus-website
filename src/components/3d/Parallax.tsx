import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';
import { usePrefersReducedMotion } from './hooks';

/**
 * Camada decorativa que se move em velocidade diferente do resto da página ao rolar.
 * speed > 0 sobe mais devagar que o conteúdo (fica "lá atrás"); speed < 0 desce.
 */
export const ParallaxLayer = ({
  speed = 0.2, className, children,
}: { speed?: number; className?: string; children?: React.ReactNode }) => {
  const { scrollY } = useScroll();
  const reduz = usePrefersReducedMotion();
  const y = useTransform(scrollY, (v) => (reduz ? 0 : v * -speed));
  return (
    <motion.div aria-hidden="true" className={cn('pointer-events-none absolute', className)} style={{ y }}>
      {children}
    </motion.div>
  );
};

/** Fundo em camadas do hero: piso em perspectiva + brilhos laranja e azul em profundidades diferentes. */
export const HeroBackdrop = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
    <ParallaxLayer speed={0.08} className="inset-x-0 bottom-0 h-[70%] [perspective:700px]">
      <div
        className="absolute inset-x-[-20%] bottom-[-10%] h-full origin-bottom [transform:rotateX(62deg)] opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56,189,248,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.16) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'linear-gradient(to top, #000 10%, transparent 85%)',
          WebkitMaskImage: 'linear-gradient(to top, #000 10%, transparent 85%)',
        }}
      />
    </ParallaxLayer>
    <ParallaxLayer speed={0.22} className="-right-24 top-10 h-[420px] w-[420px] rounded-full bg-d7-orange/20 blur-[110px]" />
    <ParallaxLayer speed={0.14} className="-left-32 top-[38%] h-[360px] w-[360px] rounded-full bg-d7-sky/15 blur-[110px]" />
  </div>
);
