import React from 'react';
import { Star } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import SEOHead from '@/components/SEOHead';
import { TestimonialCard, GoogleRating, type Depoimento } from '@/components/Testimonials';
import { Btn, DiagnosticoCta, PageHero, PublicPage, Reveal, Section } from '@/components/site/ui';
import { LINKS } from '@/components/site/constants';

const Depoimentos = () => {
  const { data: testimonials = [], isLoading } = useQuery({
    queryKey: ['testimonials-page'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('testimonials')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Depoimento[];
    },
  });

  return (
    <PublicPage>
      <SEOHead
        title="Depoimentos de Clientes | Delta7 Tecnologia"
        description="Veja o que os clientes falam da Delta7 Tecnologia. Nota 4,9 de 5 com 52 avaliações no Google."
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'Delta7 Tecnologia',
          url: 'https://delta7tecnologia.com.br',
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: '4.9',
            bestRating: '5',
            ratingCount: Math.max(testimonials.length, 52),
          },
          review: testimonials.slice(0, 10).map((t) => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: t.client_name || 'Cliente' },
            reviewRating: { '@type': 'Rating', ratingValue: t.rating || 5, bestRating: 5 },
            reviewBody: t.content || '',
          })),
        }}
      />
      <PageHero
        compact
        crumbs={[{ label: 'Depoimentos' }]}
        eyebrow="Depoimentos"
        title={<>O que nossos <em>clientes</em> dizem.</>}
        lead="A satisfação de quem conta com a Delta7 todos os dias é o nosso melhor cartão de visita."
      >
        <GoogleRating className="mt-2" />
      </PageHero>
      <Section alt>
        {isLoading ? (
          <p className="py-10 text-center text-d7-muted">Carregando avaliações...</p>
        ) : testimonials.length === 0 ? (
          <p className="py-10 text-center text-d7-muted">Nenhuma avaliação disponível no momento.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t, i) => (
              <Reveal key={t.id} delay={(i % 3) * 0.05} className="h-full">
                <TestimonialCard t={t} />
              </Reveal>
            ))}
          </div>
        )}
        <div className="mt-12 rounded-2xl border border-d7-orange/40 bg-d7-card p-8 text-center">
          <div className="mb-2 flex justify-center gap-1">
            {[...Array(5)].map((_, i) => <Star key={i} className="h-7 w-7 fill-amber-400 text-amber-400" />)}
          </div>
          <h2 className="mb-1 text-2xl font-bold">4,9 de 5 no Google</h2>
          <p className="mb-6 text-d7-soft">52 avaliações de clientes no Google Maps.</p>
          <Btn href={LINKS.googleReviews}>Ver todas as avaliações no Google</Btn>
        </div>
      </Section>
      <DiagnosticoCta />
    </PublicPage>
  );
};

export default Depoimentos;
