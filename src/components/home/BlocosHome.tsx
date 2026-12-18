import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { Container, Eyebrow, Reveal } from '@/components/site/ui';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { rico } from '@/conteudo/Rico';
import { iconeDe } from '@/conteudo/icones';
import { cn } from '@/lib/utils';

/** Números grandes logo depois do topo (vêm de inicio.hero.numeros). */
export const NumerosGrandes = () => {
  const h = useBloco('inicio.hero');
  const itens = h.numeros as { v: string; l: string }[];
  return (
    <section className="border-y border-d7-line bg-d7-bg2">
      <Container className="grid grid-cols-2 gap-y-8 py-10 sm:py-12 lg:grid-cols-4">
        {itens.map((s, i) => (
          <Reveal key={i} delay={i * 0.06} className={cn('px-2 text-center', i > 0 && 'lg:border-l lg:border-d7-line')}>
            <b className="block whitespace-nowrap text-[36px] font-extrabold leading-none tracking-tight text-d7-orange-t sm:text-[48px]">{rico(s.v)}</b>
            <span className="mt-2 block text-[15px] text-d7-soft">{s.l}</span>
          </Reveal>
        ))}
      </Container>
    </section>
  );
};

const Palavra = ({ p, i, total, progresso }: { p: { t: string; destaque: boolean }; i: number; total: number; progresso: MotionValue<number> }) => {
  const opacidade = useTransform(progresso, [i / total, (i + 1) / total], [0.18, 1]);
  return (
    <motion.span style={{ opacity: opacidade }} className={cn(p.destaque && 'text-d7-orange')}>
      {p.t}{' '}
    </motion.span>
  );
};

/** Frase grande: as palavras acendem conforme a pessoa rola. O trecho entre *asteriscos* fica laranja. */
export const FraseAcende = () => {
  const c = useBloco('inicio.frase');
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const palavras: { t: string; destaque: boolean }[] = [];
  String(c.frase || '').split('*').forEach((pedaco, k) => {
    pedaco.split(/\s+/).filter(Boolean).forEach((t) => palavras.push({ t, destaque: k % 2 === 1 }));
  });
  return (
    <section className="bg-d7-bg py-20 sm:py-28">
      <Container>
        <p ref={ref} className="mx-auto max-w-[980px] text-center text-[30px] font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-[56px]">
          {palavras.map((p, i) => <Palavra key={i} p={p} i={i} total={palavras.length} progresso={scrollYProgress} />)}
        </p>
      </Container>
    </section>
  );
};

/** Como funciona: no computador a ilustração fica parada ao lado e troca conforme o passo que está na tela. */
export const PassosRolagem = () => {
  const c = useBloco('inicio.passos');
  const passos = c.passos as { icone: string; t: string; d: string }[];
  const [ativo, setAtivo] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (e.isIntersecting) setAtivo(Number((e.target as HTMLElement).dataset.i));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    refs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, [passos.length]);

  return (
    <section id="como" className="scroll-mt-20 bg-d7-bg2 py-14 sm:py-20">
      <Container>
        <div className="mb-10 max-w-[720px]">
          <Eyebrow>{c.eyebrow}</Eyebrow>
          <h2 className="text-[30px] font-extrabold leading-tight tracking-tight sm:text-[42px] [&_em]:not-italic [&_em]:text-d7-orange">{rico(c.titulo)}</h2>
        </div>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="hidden lg:block">
            <div className="sticky top-28 flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-d7-line bg-d7-card">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgb(var(--d7-orange)/0.18),transparent_60%)]" />
              {passos.map((p, i) => {
                const Icone = iconeDe(p.icone);
                return (
                  <div
                    key={i}
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-0 flex flex-col items-center justify-center gap-6 transition-all duration-500',
                      i === ativo ? 'scale-100 opacity-100' : 'scale-90 opacity-0',
                    )}
                  >
                    <Icone className="h-40 w-40 text-d7-orange" strokeWidth={1.2} />
                    <span className="text-sm font-semibold uppercase tracking-[0.12em] text-d7-soft">
                      Passo {i + 1} de {passos.length}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <ol className="space-y-6 lg:space-y-0">
            {passos.map((p, i) => {
              const Icone = iconeDe(p.icone);
              return (
                <li
                  key={i}
                  data-i={i}
                  ref={(el) => { refs.current[i] = el; }}
                  className={cn(
                    'flex gap-4 rounded-2xl border border-d7-line bg-d7-card p-6 transition-opacity duration-500 lg:min-h-[52vh] lg:flex-col lg:justify-center lg:border-0 lg:bg-transparent lg:p-0',
                    i === ativo ? 'lg:opacity-100' : 'lg:opacity-30',
                  )}
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-d7-orange/15 text-d7-orange-t lg:hidden">
                    <Icone className="h-6 w-6" />
                  </span>
                  <div>
                    <span className="mb-2 block text-sm font-semibold uppercase tracking-[0.1em] text-d7-orange-t">Passo {i + 1}</span>
                    <h3 className="mb-2 text-[22px] font-bold leading-snug sm:text-[30px]">{p.t}</h3>
                    <p className="text-[16px] text-d7-soft sm:text-lg">{p.d}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
    </section>
  );
};
