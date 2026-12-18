import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, TriangleAlert } from 'lucide-react';
import { AShape, Btn, Container, LocPill, Reveal, Section, SectionHead } from '@/components/site/ui';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { imagemSegura, rico } from '@/conteudo/Rico';
import { wa } from '@/components/site/constants';
import { HeroBackdrop } from '@/components/3d/Parallax';
import { cn } from '@/lib/utils';

const HeroSection = () => {
  const h = useBloco('inicio.hero');
  const foto = imagemSegura(h.foto);
  return (
    <section className="relative overflow-hidden bg-d7-bg pb-20 pt-[112px] sm:pb-24 sm:pt-[136px]">
      <HeroBackdrop />
      <AShape className="-bottom-10 -right-16 h-[240px] w-[200px] opacity-10 sm:h-[440px] sm:w-[380px] sm:opacity-30" />
      <Container className="relative z-[1]">
        <div className={'grid items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10'}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <LocPill />
          <h1 className={'mb-5 max-w-[860px] text-[38px] font-extrabold leading-[1.05] tracking-[-0.025em] sm:text-6xl lg:text-[54px] [&_em]:not-italic [&_em]:text-d7-orange'}>
            {rico(h.titulo)}
          </h1>
          <p className="mb-8 max-w-[720px] text-[17px] text-d7-soft sm:text-xl">{rico(h.texto)}</p>
          <div className="flex flex-wrap gap-3">
            <Btn href={wa(h.botao1_msg)}>
              {h.botao1} <ArrowRight />
            </Btn>
            <Btn variant="line" href="#planos">{h.botao2}</Btn>
          </div>
          {h.prova && <p className="mt-6 text-[15px] text-d7-muted">{h.prova}</p>}
        </motion.div>
        {foto && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative mx-auto w-full max-w-[520px] lg:max-w-none"
          >
            <img
              src={foto}
              alt={h.foto_alt || ''}
              width={1400}
              height={933}
              className="aspect-[4/3] w-full rounded-3xl border border-d7-line object-cover shadow-[0_30px_80px_-30px_rgb(var(--d7-orange)/0.45)]"
            />
            {h.selo1 && <span className="absolute -left-2 top-5 rounded-full border border-d7-line bg-d7-card/90 px-4 py-2 text-sm font-semibold backdrop-blur sm:-left-5"><span className="mr-2 inline-block h-2 w-2 rounded-full bg-d7-orange" />{h.selo1}</span>}
            {h.selo2 && <span className="absolute -right-2 bottom-5 rounded-full border border-d7-line bg-d7-card/90 px-4 py-2 text-sm font-semibold backdrop-blur sm:-right-5"><span className="mr-2 inline-block h-2 w-2 rounded-full bg-d7-orange" />{h.selo2}</span>}
          </motion.div>
        )}
        </div>
      </Container>
    </section>

  );
};

export const DoresSection = () => {
  const d = useBloco('inicio.dores');
  return (
    <Section alt>
      <SectionHead eyebrow={d.eyebrow} title={rico(d.titulo)} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {d.dores.map((t: string, i: number) => (
          <Reveal key={i} delay={(i % 3) * 0.05}>
            <div className="flex h-full items-start gap-3.5 rounded-xl border border-d7-line bg-d7-card p-5 text-base text-d7-soft">
              <TriangleAlert className="mt-0.5 h-[22px] w-[22px] shrink-0 text-d7-orange" />
              <span>{t}</span>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mt-7 text-center text-lg [&_em]:not-italic [&_em]:text-d7-orange-t">{rico(d.fechamento)}</p>
    </Section>
  );
};

export default HeroSection;
