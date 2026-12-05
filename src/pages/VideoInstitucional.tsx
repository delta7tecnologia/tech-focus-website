import React from 'react';
import { Play } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import SeoBloco from '@/conteudo/SeoBloco';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { imagemSegura, linkSeguro, rico } from '@/conteudo/Rico';
import { Btn, CheckList, DiagnosticoCta, PageHero, PublicPage, Reveal, Section } from '@/components/site/ui';
import { LINKS } from '@/components/site/constants';

const VideoInstitucional = () => {
  const c = useBloco('video.conteudo');
  return (
  <PublicPage>
    <SeoBloco secao="video.seo" />
    <PageHero
      compact
      crumbs={[{ label: 'Vídeo Institucional' }]}
      eyebrow={c.eyebrow}
      title={rico(c.titulo)}
      lead={rico(c.texto)}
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
          <h2 className="mb-3 text-[28px] font-extrabold leading-tight sm:text-4xl [&_em]:not-italic [&_em]:text-d7-orange">{rico(c.titulo2)}</h2>
          <p className="mb-6 text-[17px] text-d7-soft">{rico(c.texto2)}</p>
          {linkSeguro(LINKS.video) && <Btn variant="line" href={linkSeguro(LINKS.video)!}><Play /> {c.botao}</Btn>}
        </div>
      </div>
    </Section>
    <Section>
      <div className="grid gap-5 sm:grid-cols-2">
        {(c.cards as { t: string; texto?: string; itens?: string[] }[]).map((k, i) => (
          <Reveal key={i} delay={(i % 2) * 0.05} className="h-full">
            <div className="h-full rounded-2xl border border-d7-line bg-d7-card p-7">
              <h3 className="mb-3 text-xl font-bold text-d7-orange-t">{k.t}</h3>
              {k.texto?.trim() && <p className="text-d7-soft">{rico(k.texto)}</p>}
              {!!k.itens?.length && <CheckList items={k.itens} tone="orange" className={k.texto?.trim() ? 'mt-4' : ''} />}
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
    <DiagnosticoCta />
  </PublicPage>
  );
};

export default VideoInstitucional;
