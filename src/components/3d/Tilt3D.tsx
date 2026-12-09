import React from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useFinePointer, usePrefersReducedMotion } from './hooks';

/**
 * Inclina o conteúdo em 3D acompanhando o mouse, com brilho que segue o cursor.
 * Em telas de toque ou com "reduzir movimento" ligado, vira só um contêiner (sem efeito).
 */
export const Tilt3D = ({
  children, className, max = 7, scale = 1.02, glare = true,
}: {
  children: React.ReactNode; className?: string; max?: number; scale?: number; glare?: boolean;
}) => {
  const fino = useFinePointer();
  const reduz = usePrefersReducedMotion();

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const hover = useMotionValue(0);
  const mola = { stiffness: 220, damping: 22, mass: 0.6 };
  const sx = useSpring(px, mola);
  const sy = useSpring(py, mola);
  const sh = useSpring(hover, { stiffness: 180, damping: 24 });

  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const escala = useTransform(sh, [0, 1], [1, scale]);
  const gx = useTransform(sx, (v) => v * 100);
  const gy = useTransform(sy, (v) => v * 100);
  const brilho = useMotionTemplate`radial-gradient(380px circle at ${gx}% ${gy}%, rgba(255,255,255,0.07), transparent 62%)`;

  if (!fino || reduz) return <div className={cn('h-full', className)}>{children}</div>;

  const mover = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const entrar = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') hover.set(1);
  };
  const sair = () => {
    px.set(0.5);
    py.set(0.5);
    hover.set(0);
  };

  return (
    <div
      className={cn('h-full [perspective:1000px]', className)}
      onPointerMove={mover}
      onPointerEnter={entrar}
      onPointerLeave={sair}
    >
      <motion.div className="relative h-full [transform-style:preserve-3d]" style={{ rotateX, rotateY, scale: escala }}>
        {children}
        {glare && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl"
            style={{ background: brilho, opacity: sh }}
          />
        )}
      </motion.div>
    </div>
  );
};

export default Tilt3D;
