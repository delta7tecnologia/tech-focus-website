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

/** Fundo em camadas do hero: piso em perspectiva e uma luz neutra suave atrás do rack. */
export const HeroBackdrop = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
    <ParallaxLayer speed={0.08} className="inset-x-0 bottom-0 h-[70%] [perspective:700px]">
      <div
        className="absolute inset-x-[-20%] bottom-[-10%] h-full origin-bottom [transform:rotateX(62deg)] opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgb(var(--d7-grid) / 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgb(var(--d7-grid) / 0.12) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'linear-gradient(to top, #000 10%, transparent 85%)',
          WebkitMaskImage: 'linear-gradient(to top, #000 10%, transparent 85%)',
        }}
      />
    </ParallaxLayer>
    <ParallaxLayer speed={0.12} className="-right-10 top-16 h-[520px] w-[620px] rounded-full bg-d7-muted/[0.09] blur-[120px]" />
  </div>
);
