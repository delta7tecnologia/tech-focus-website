import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { Btn, DiagnosticoCta, PageHero, PublicPage, Reveal, Section, SectionHead } from '@/components/site/ui';
import { ServiceCard } from '@/components/site/cards';
import { ComoFunciona, PlanosSuporte } from '@/components/site/sections';
import { CATALOGO, CATEGORIAS, type Categoria } from '@/components/site/catalogo';
import { cn } from '@/lib/utils';
import { wa } from '@/components/site/constants';

type Filtro = 'todos' | Categoria;

const Solucoes = () => {
  const location = useLocation();
  const [filtro, setFiltro] = useState<Filtro>('todos');

  // /solucoes#suporte, #nuvem, #seguranca... abre o catálogo já filtrado
  useEffect(() => {
    const h = location.hash.replace('#', '') as Filtro;
    if (CATEGORIAS.some((c) => c.id === h)) {
      setFiltro(h);
      requestAnimationFrame(() => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }));
    }
  }, [location.hash]);

  const lista = filtro === 'todos' ? CATALOGO : CATALOGO.filter((s) => s.cat === filtro);

  return (
    <PublicPage>
      <SEOHead
        title="Soluções de TI para Empresas | Delta7 Tecnologia"
        description="Catálogo completo da Delta7: backup em nuvem, servidores VPS e Dell, suporte de TI mensal, monitoramento 24/7, segurança, LGPD, redes, ponto eletrônico, sistemas e atendimento com IA."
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
        eyebrow="Catálogo Delta7"
        title={<>Tudo o que a TI da sua empresa precisa, <em>em um só lugar</em>.</>}
        lead={<>Nuvem, servidores, suporte, segurança, sistemas e gestão de pessoas. Escolha o que sua empresa precisa e <b>peça o orçamento direto no WhatsApp</b>.</>}
        actions={
          <>
            <Btn href={wa('Olá! Quero agendar o diagnóstico de TI gratuito para minha empresa.')}>Quero um diagnóstico gratuito <ArrowRight /></Btn>
            <Btn variant="line" href="#catalogo" external={false}>Ver catálogo</Btn>
          </>
        }
      />

      <Section id="catalogo" alt>
        <SectionHead eyebrow="Produtos e serviços" title={`${CATALOGO.length} soluções para sua empresa`} />
        <div role="group" aria-label="Filtrar soluções" className="-mt-2 mb-8 flex flex-wrap justify-center gap-2">
          {CATEGORIAS.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={filtro === c.id}
              onClick={() => setFiltro(c.id)}
              className={cn(
                'rounded-full border px-4 py-2 text-sm font-semibold transition-colors',
                filtro === c.id ? 'border-d7-orange bg-d7-orange text-white' : 'border-d7-line2 bg-d7-card2 text-d7-soft hover:text-white',
              )}
            >
              {c.nome}
            </button>
          ))}
        </div>
        <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((s, i) => (
            <Reveal key={s.id} delay={(i % 3) * 0.04} className="h-full">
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
