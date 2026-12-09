import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SeoBloco from '@/conteudo/SeoBloco';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { rico, troca } from '@/conteudo/Rico';
import { Btn, DiagnosticoCta, PageHero, PublicPage, Reveal, Section, SectionHead } from '@/components/site/ui';
import { ServiceCard } from '@/components/site/cards';
import { ComoFunciona, PlanosSuporte } from '@/components/site/sections';
import { useCategorias, useServicos, type Categoria } from '@/components/site/catalogo';
import { cn } from '@/lib/utils';
import { wa } from '@/components/site/constants';

type Filtro = 'todos' | Categoria;

const Solucoes = () => {
  const location = useLocation();
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const CATALOGO = useServicos();
  const CATEGORIAS = useCategorias(CATALOGO);
  const h = useBloco('solucoes.hero');

  // /solucoes#suporte, #nuvem, #seguranca... abre o catálogo já filtrado
  useEffect(() => {
    const h = location.hash.replace('#', '') as Filtro;
    if (CATEGORIAS.some((c) => c.id === h)) {
      setFiltro(h);
      requestAnimationFrame(() => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.hash]);

  const lista = filtro === 'todos' ? CATALOGO : CATALOGO.filter((s) => s.cat === filtro);

  return (
    <PublicPage>
      <SeoBloco
        secao="solucoes.seo"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          serviceType: 'Soluções de TI para empresas',
          provider: { '@type': 'LocalBusiness', name: 'Delta7 Tecnologia', url: 'https://delta7tecnologia.com.br' },
          areaServed: { '@type': 'Country', name: 'Brasil' },
          url: 'https://delta7tecnologia.com.br/solucoes',
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Produtos e serviços Delta7',
            itemListElement: CATALOGO.map((s) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name: s.titulo, description: s.desc },
            })),
          },
        }}
      />
      <PageHero
        crumbs={[{ label: 'Soluções' }]}
        eyebrow={h.eyebrow}
        title={rico(h.titulo)}
        lead={rico(h.texto)}
        actions={
          <>
            <Btn href={wa(h.botao1_msg)}>{h.botao1} <ArrowRight /></Btn>
            <Btn variant="line" href="#catalogo" external={false}>{h.botao2}</Btn>
          </>
        }
      />

      <Section id="catalogo" alt>
        <SectionHead eyebrow={h.eyebrow_lista} title={rico(troca(h.titulo_lista, { n: CATALOGO.length }))} />
        <div role="group" aria-label="Filtrar soluções" className="-mt-2 mb-8 flex flex-wrap justify-center gap-2">
          {CATEGORIAS.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={filtro === c.id}
              onClick={() => setFiltro(c.id)}
              className={cn(
                'rounded-full border px-4 py-2 text-sm font-semibold transition-colors',
                filtro === c.id ? 'border-d7-orange bg-d7-orange text-white' : 'border-d7-line2 bg-d7-card2 text-d7-soft hover:text-d7-fg',
              )}
            >
              {c.nome}
            </button>
          ))}
        </div>
        <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((s, i) => (
            <Reveal key={s.id + i} delay={(i % 3) * 0.04} className="h-full">
              <ServiceCard s={s} />
            </Reveal>
          ))}
        </div>
      </Section>

      <PlanosSuporte alt={false} />
      <ComoFunciona alt />
      <DiagnosticoCta />
    </PublicPage>
  );
};

export default Solucoes;
