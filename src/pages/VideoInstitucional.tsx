import React from 'react';
import { Play } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { Btn, CheckList, DiagnosticoCta, PageHero, PublicPage, Reveal, Section } from '@/components/site/ui';
import { LINKS } from '@/components/site/constants';

const CARDS = [
  { t: 'Missão', texto: 'Fornecer soluções tecnológicas e suporte técnico de excelência, contribuindo para o crescimento e o sucesso dos nossos clientes.' },
  { t: 'Visão', texto: 'Ser reconhecida como a principal referência em soluções de TI da região, pela qualidade, confiabilidade e inovação.' },
  { t: 'Valores', itens: ['Excelência no atendimento', 'Confidencialidade e segurança', 'Inovação constante', 'Relacionamento duradouro'] },
  { t: 'Diferenciais', itens: ['Suporte técnico especializado', 'Atendimento personalizado', 'Soluções sob medida', 'Equipe qualificada'] },
];

const VideoInstitucional = () => (
  <PublicPage>
    <SEOHead
      title="Conheça a Delta7 Tecnologia | Vídeo Institucional"
      description="Assista ao vídeo institucional da Delta7 Tecnologia e conheça nossa história, missão, valores e diferenciais em soluções de TI."
    />
    <PageHero
      compact
      crumbs={[{ label: 'Vídeo Institucional' }]}
      eyebrow="Vídeo institucional"
      title={<>Conheça a <em>Delta7</em>.</>}
      lead="Nossa trajetória, nossa equipe e como cuidamos da TI das empresas de Paragominas e região."
    />
    <Section alt>
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,360px)_1fr]">
        <Reveal className="mx-auto w-full max-w-[360px]">
          <div className="aspect-[9/16] overflow-hidden rounded-2xl border border-d7-line bg-d7-card2 shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
            <iframe
              src={LINKS.videoEmbed}
              title="Vídeo institucional Delta7 Tecnologia"
              className="h-full w-full"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </Reveal>
        <div>
          <h2 className="mb-3 text-[28px] font-extrabold leading-tight sm:text-4xl">Mais de 10 anos cuidando da TI de empresas</h2>
          <p className="mb-6 text-[17px] text-d7-soft">
            Conheça nossa trajetória, missão e valores, e veja como a experiência da Delta7 pode transformar os processos da sua empresa.
          </p>
          <Btn variant="line" href={LINKS.video}><Play /> Assistir no YouTube</Btn>
        </div>
      </div>
    </Section>
    <Section>
      <div className="grid gap-5 sm:grid-cols-2">
        {CARDS.map((c, i) => (
          <Reveal key={c.t} delay={(i % 2) * 0.05} className="h-full">
            <div className="h-full rounded-2xl border border-d7-line bg-d7-card p-7">
              <h3 className="mb-3 text-xl font-bold text-d7-orange-t">{c.t}</h3>
              {c.texto ? <p className="text-d7-soft">{c.texto}</p> : <CheckList items={c.itens!} tone="orange" />}
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
    <DiagnosticoCta />
  </PublicPage>
);

export default VideoInstitucional;
