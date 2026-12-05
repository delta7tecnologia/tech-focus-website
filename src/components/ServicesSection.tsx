import React from 'react';
import { CarrosChefe, ServidoresDell } from '@/components/site/sections';
import { Reveal, Section, SectionHead } from '@/components/site/ui';
import { ServiceCard, MoreLink } from '@/components/site/cards';
import { useServicos } from '@/components/site/catalogo';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { rico, troca } from '@/conteudo/Rico';

/** Página inicial: carros-chefe, servidores Dell e destaques do catálogo. */
const ServicesSection = () => {
  const servicos = useServicos();
  const c = useBloco('inicio.catalogo');
  const destaques = servicos.filter((s) => s.inicio);
  return (
    <>
      <CarrosChefe />
      <ServidoresDell />
      <Section id="services">
        <SectionHead eyebrow={c.eyebrow} title={rico(c.titulo)} sub={rico(c.sub)} />
        {destaques.length > 0 && (
          <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
            {destaques.map((s, i) => (
              <Reveal key={s.id + i} delay={(i % 3) * 0.05}>
                <ServiceCard s={s} />
              </Reveal>
            ))}
          </div>
        )}
        <p className="mt-8 text-center">
          <MoreLink to="/solucoes">{troca(c.link, { n: servicos.length })}</MoreLink>
        </p>
      </Section>
    </>
  );
};

export default ServicesSection;
