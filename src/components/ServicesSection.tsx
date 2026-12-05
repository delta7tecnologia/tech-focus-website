import React from 'react';
import { CarrosChefe, ServidoresDell } from '@/components/site/sections';
import { Reveal, Section, SectionHead } from '@/components/site/ui';
import { ServiceCard, MoreLink } from '@/components/site/cards';
import { CATALOGO } from '@/components/site/catalogo';

const DESTAQUES = ['suporte', 'monitoramento', 'firewall', 'ponto', 'redes', 'lgpd'];

/** Página inicial: carros-chefe, servidores Dell e destaques do catálogo. */
const ServicesSection = () => (
  <>
    <CarrosChefe />
    <ServidoresDell />
    <Section id="services">
      <SectionHead
        eyebrow="Catálogo"
        title="Tudo o que a TI da sua empresa precisa"
        sub="Suporte, segurança, redes, sistemas e gestão de pessoas. Peça o orçamento direto no WhatsApp."
      />
      <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
        {DESTAQUES.map((id, i) => {
          const s = CATALOGO.find((c) => c.id === id)!;
          return (
            <Reveal key={id} delay={(i % 3) * 0.05}>
              <ServiceCard s={s} />
            </Reveal>
          );
        })}
      </div>
      <p className="mt-8 text-center">
        <MoreLink to="/solucoes">Ver os {CATALOGO.length} produtos e serviços</MoreLink>
      </p>
    </Section>
  </>
);

export default ServicesSection;
