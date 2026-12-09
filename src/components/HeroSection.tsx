import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, TriangleAlert } from 'lucide-react';
import { AShape, Btn, Container, LocPill, Reveal, Section, SectionHead, Stats } from '@/components/site/ui';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { rico } from '@/conteudo/Rico';
import { wa } from '@/components/site/constants';
import { HeroBackdrop } from '@/components/3d/Parallax';
import { HeroStage, usaCena3D } from '@/components/3d/HeroStage';
import { cn } from '@/lib/utils';
import { PainelStatus } from '@/components/site/destaques';

const HeroSection = () => {
  const h = useBloco('inicio.hero');
  const d = useBloco('inicio.dores');
  const cena3d = React.useMemo(() => usaCena3D(), []);
  return (
  <>
    <section className="relative overflow-hidden bg-d7-bg pb-20 pt-[112px] sm:pb-24 sm:pt-[136px]">
      <HeroBackdrop />
      <AShape className="-bottom-10 -right-16 h-[240px] w-[200px] opacity-25 sm:h-[440px] sm:w-[380px] sm:opacity-95" />
      <Container className="relative z-[1]">
        <div className={cn('grid items-center gap-6', cena3d && 'lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-4')}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <LocPill />
          <h1 className={cn('mb-5 max-w-[860px] text-[38px] font-extrabold leading-[1.05] tracking-[-0.025em] sm:text-6xl [&_em]:not-italic [&_em]:text-d7-orange', cena3d ? 'lg:text-[54px]' : 'lg:text-[64px]')}>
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
        {cena3d && (
          <div className="relative order-first lg:order-none">
            <HeroStage className="h-[340px] sm:h-[420px] lg:h-[620px] lg:-mx-8 [mask-image:radial-gradient(ellipse_72%_70%_at_50%_50%,#000_58%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_72%_70%_at_50%_50%,#000_58%,transparent_100%)]" />
            <PainelStatus className="absolute -bottom-2 left-1/2 z-[2] w-[min(340px,92%)] -translate-x-1/2 lg:bottom-4 lg:left-0 lg:translate-x-0" />
          </div>
        )}
        </div>
        <Stats items={h.numeros} />
      </Container>
    </section>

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
  </>
  );
};

export default HeroSection;
