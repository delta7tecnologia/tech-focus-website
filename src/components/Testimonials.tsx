import React from 'react';
import { Quote, Star } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Btn, Reveal, Section, SectionHead } from '@/components/site/ui';
import { MoreLink } from '@/components/site/cards';
import { CONTATO, LINKS } from '@/components/site/constants';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { rico } from '@/conteudo/Rico';

export interface Depoimento {
  id: string;
  client_name: string;
  company?: string | null;
  position?: string | null;
  content: string;
  rating?: number | null;
}

const iniciais = (nome: string) =>
  nome.split(' ').filter(Boolean).map((n) => n[0]).join('').slice(0, 2).toUpperCase();

export const TestimonialCard = ({ t }: { t: Depoimento }) => (
  <figure className="flex h-full flex-col rounded-2xl border border-d7-line bg-d7-card p-6">
    <div className="mb-3 flex items-center justify-between">
      <div className="flex gap-0.5" aria-label={`${t.rating || 5} de 5 estrelas`}>
        {[...Array(Math.min(5, t.rating || 5))].map((_, i) => (
          <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
        ))}
      </div>
      <Quote className="h-7 w-7 text-d7-orange/50" />
    </div>
    <blockquote className="mb-5 leading-relaxed text-d7-soft">“{t.content}”</blockquote>
    <figcaption className="mt-auto flex items-center gap-3 border-t border-d7-line pt-4">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-d7-orange font-bold text-white">
        {iniciais(t.client_name)}
      </span>
      <span>
        <b className="block font-semibold">{t.client_name}</b>
        {(t.position || t.company) && (
          <span className="text-sm text-d7-muted">
            {[t.position, t.company].filter(Boolean).join(' · ')}
          </span>
        )}
      </span>
    </figcaption>
  </figure>
);

export const GoogleRating = ({ className }: { className?: string }) => (
  <a
    href={LINKS.googleReviews}
    target="_blank"
    rel="noopener noreferrer"
    className={`inline-flex items-center gap-3 rounded-xl border border-d7-line bg-d7-card px-4 py-2.5 text-[13px] text-d7-soft transition-colors hover:border-d7-orange/45 ${className ?? ''}`}
  >
    <b className="text-[28px] text-white">{CONTATO.googleNota}</b>
    <span>
      <span className="block tracking-[1px] text-amber-400">★★★★★</span>
      {CONTATO.googleTotal} avaliações no Google
    </span>
  </a>
);

/** Depoimentos cadastrados no painel (Admin > Avaliações). */
const Testimonials = () => {
  const b = useBloco('inicio.depoimentos');
  const { data: testimonials = [] } = useQuery({
    queryKey: ['testimonials'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('testimonials')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(6);
      if (error) throw error;
      return data as Depoimento[];
    },
  });

  return (
    <Section id="depoimentos" alt>
      <SectionHead eyebrow={b.eyebrow} title={rico(b.titulo)} />
      <div className="mb-10 flex justify-center">
        <GoogleRating />
      </div>
      {testimonials.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.id} delay={(i % 3) * 0.06} className="h-full">
              <TestimonialCard t={t} />
            </Reveal>
          ))}
        </div>
      ) : (
        <p className="text-center text-d7-muted">{b.vazio}</p>
      )}
      <div className="mt-9 flex flex-wrap items-center justify-center gap-5">
        <MoreLink to="/depoimentos">{b.link}</MoreLink>
        <Btn variant="line" size="sm" href={LINKS.googleReviews}>{b.botao}</Btn>
      </div>
    </Section>
  );
};

export default Testimonials;
