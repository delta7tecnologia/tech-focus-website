import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, TriangleAlert } from 'lucide-react';
import { AShape, Btn, Container, LocPill, Reveal, Section, SectionHead, Stats } from '@/components/site/ui';
import { DORES } from '@/components/site/catalogo';
import { wa } from '@/components/site/constants';

const HeroSection = () => (
  <>
    <section className="relative overflow-hidden bg-d7-bg pb-20 pt-[112px] sm:pb-24 sm:pt-[136px]">
      <AShape className="-bottom-10 -right-16 h-[240px] w-[200px] opacity-25 sm:h-[440px] sm:w-[380px] sm:opacity-95" />
      <Container className="relative z-[1]">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <LocPill />
          <h1 className="mb-5 max-w-[860px] text-[38px] font-extrabold leading-[1.05] tracking-[-0.025em] sm:text-6xl lg:text-[64px]">
            A TI da sua empresa <span className="text-d7-orange">funcionando</span>, sem dor de cabeça.
          </h1>
          <p className="mb-8 max-w-[720px] text-[17px] text-d7-soft sm:text-xl">
            Backup em nuvem, servidores VPS e servidores Dell para locação ou compra, além de suporte técnico,
            segurança e sistemas <b className="text-white">em um só lugar</b>. Planos de suporte a partir de{' '}
            <b className="text-white">R$ 225/mês</b>.
          </p>
          <div className="flex flex-wrap gap-3">
            <Btn href={wa('Olá! Quero agendar o diagnóstico de TI gratuito para minha empresa.')}>
              Quero um diagnóstico gratuito <ArrowRight />
            </Btn>
            <Btn variant="line" to="/solucoes">Ver catálogo completo</Btn>
          </div>
        </motion.div>
        <Stats
          items={[
            { v: '+10 anos', l: 'no mercado' },
            { v: '3h', l: 'SLA médio no local' },
            { v: '24/7', l: 'monitoramento' },
            { v: '4,9 ★', l: '52 avaliações no Google' },
          ]}
        />
      </Container>
    </section>

    <Section alt>
      <SectionHead eyebrow="Sua empresa passa por isso?" title="Cada hora com a TI parada é dinheiro perdido" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DORES.map((d, i) => (
          <Reveal key={d} delay={(i % 3) * 0.05}>
            <div className="flex h-full items-start gap-3.5 rounded-xl border border-d7-line bg-d7-card p-5 text-base text-d7-soft">
              <TriangleAlert className="mt-0.5 h-[22px] w-[22px] shrink-0 text-d7-orange" />
              <span>{d}</span>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mt-7 text-center text-lg">
        A Delta7 resolve isso com <span className="text-d7-orange-t">suporte contínuo e prevenção</span>, não só quando quebra.
      </p>
    </Section>
  </>
);

export default HeroSection;
