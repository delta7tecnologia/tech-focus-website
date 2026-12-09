import React from 'react';
import { Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Reveal, Section, SectionHead } from '@/components/site/ui';
import { MoreLink } from '@/components/site/cards';
import { wa } from '@/components/site/constants';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { rico } from '@/conteudo/Rico';

export type Pergunta = { id: string; question: string; answer: string };

/** Usadas só se o painel ainda não tiver perguntas cadastradas. */
export const FAQ_PADRAO: Pergunta[] = [
  { id: 'p1', question: 'Vocês atendem presencialmente em Paragominas?', answer: 'Sim. Estamos na Rua Benedito Rocha, 406, no bairro Promissão 1, e atendemos empresas em toda Paragominas e região. Fora daqui, atendemos remotamente em todo o Brasil.' },
  { id: 'p2', question: 'Tem fidelidade nos planos mensais?', answer: 'Os planos têm vigência mínima combinada na proposta, com aviso prévio para cancelamento. Conversamos antes para achar o formato certo para sua empresa.' },
  { id: 'p3', question: 'Minha empresa tem mais de 10 computadores. Como fica?', answer: 'Montamos uma proposta personalizada pelo número de computadores, servidores e filiais. Peça o diagnóstico gratuito e enviamos o valor.' },
  { id: 'p4', question: 'Posso contratar só um serviço, sem plano mensal?', answer: 'Pode. Todos os serviços do catálogo podem ser contratados avulsos ou por projeto.' },
];

/** Perguntas cadastradas no painel (Admin > FAQ). */
export const useFaqs = () =>
  useQuery({
    queryKey: ['faqs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('faqs')
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as Pergunta[];
    },
  });

export const FaqList = ({ items }: { items: Pergunta[] }) => (
  <div className="mx-auto max-w-[900px]">
    {items.map((f) => (
      <details key={f.id} className="group border-t border-d7-line last:border-b">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[17px] font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
          {f.question}
          <Plus className="h-5 w-5 shrink-0 text-d7-muted transition-transform group-open:rotate-45 group-open:text-d7-orange-t" />
        </summary>
        <p className="whitespace-pre-line pb-5 text-d7-soft">{f.answer}</p>
      </details>
    ))}
  </div>
);

const FAQSection = ({ limit = 6 }: { limit?: number }) => {
  const t = useBloco('inicio.faq');
  const { data: faqs } = useFaqs();
  const lista = (faqs && faqs.length > 0 ? faqs : FAQ_PADRAO).slice(0, limit);
  const temMais = (faqs?.length ?? 0) > limit;

  return (
    <Section id="faq">
      <SectionHead eyebrow={t.eyebrow} title={rico(t.titulo)} />
      <Reveal>
        <FaqList items={lista} />
      </Reveal>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-center">
        {temMais && <MoreLink to="/faq">{t.link}</MoreLink>}
        <a
          href={wa(t.whats_msg)}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-d7-soft hover:text-d7-fg"
        >
          {t.whats}
        </a>
      </div>
    </Section>
  );
};

export default FAQSection;
