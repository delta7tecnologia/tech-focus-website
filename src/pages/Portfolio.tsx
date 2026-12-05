import React from 'react';
import { Download, MessageCircle } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import SeoBloco from '@/conteudo/SeoBloco';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { imagemSegura, linkSeguro, rico } from '@/conteudo/Rico';
import ClientsSection from '@/components/ClientsSection';
import { Btn, DiagnosticoCta, PageHero, PublicPage, Reveal, Section, SectionHead, Tag } from '@/components/site/ui';
import { LINKS, wa } from '@/components/site/constants';

const Portfolio = () => {
  const h = useBloco('portfolio.hero');
  const pj = useBloco('portfolio.projetos');
  const pdf = linkSeguro(LINKS.catalogoPdf);
  return (
  <PublicPage>
    <SeoBloco
      secao="portfolio.seo"
      jsonLd={{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Portfólio Delta7 Tecnologia',
        url: 'https://delta7tecnologia.com.br/portfolio',
        description: 'Cases de sucesso e projetos executados pela Delta7 Tecnologia em infraestrutura, nuvem, segurança e suporte de TI.',
        isPartOf: { '@type': 'WebSite', name: 'Delta7 Tecnologia', url: 'https://delta7tecnologia.com.br' },
      }}
    />
    <PageHero
      compact
      crumbs={[{ label: 'Portfólio' }]}
      eyebrow={h.eyebrow}
      title={rico(h.titulo)}
      lead={rico(h.texto)}
      actions={
        <>
          {pdf && <Btn href={pdf} external={/^https?:/.test(pdf)}><Download /> {h.botao1}</Btn>}
          <Btn variant="line" href={wa(h.msg)}><MessageCircle /> {h.botao2}</Btn>
        </>
      }
    />
    <Section alt>
      <SectionHead eyebrow={pj.eyebrow} title={rico(pj.titulo)} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {(pj.itens as Record<string, string>[]).map((p, i) => (
          <Reveal key={i} delay={(i % 3) * 0.05} className="h-full">
            <article className="h-full overflow-hidden rounded-2xl border border-d7-line bg-d7-card">
              {imagemSegura(p.foto) && <img src={imagemSegura(p.foto)!} alt={p.titulo} loading="lazy" className="aspect-[16/9] w-full object-cover" />}
              <div className="p-6">
              {p.area && <Tag>{p.area}</Tag>}
              <h3 className="mb-1 mt-3 text-xl font-bold">{p.titulo}</h3>
              <p className="mb-3 font-semibold text-d7-orange-t">{p.cliente}</p>
              <p className="text-d7-soft">{rico(p.desc)}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
    <ClientsSection />
    <DiagnosticoCta />
  </PublicPage>
  );
};

export default Portfolio;
