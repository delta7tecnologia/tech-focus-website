import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, TriangleAlert } from 'lucide-react';
import { AShape, Btn, Container, LocPill, Reveal, Section, SectionHead, Stats } from '@/components/site/ui';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { rico } from '@/conteudo/Rico';
import { wa } from '@/components/site/constants';
import { HeroBackdrop } from '@/components/3d/Parallax';
import { cn } from '@/lib/utils';
import { PainelStatus } from '@/components/site/destaques';

const HeroSection = () => {
  const h = useBloco('inicio.hero');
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
            <Btn variant="line" to="/solucoes">{h.botao2}</Btn>
          </div>
        </motion.div>
        {/* Painel só no desktop: no celular não ocupa espaço antes do texto */}
        <PainelStatus className="hidden lg:block" />
        </div>
        <Stats items={h.numeros} />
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
