import React from 'react';
import { MessageCircle } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { FaqList, useFaqs, type Pergunta } from '@/components/FAQSection';
import { Btn, PageHero, PublicPage, Reveal, Section } from '@/components/site/ui';
import { wa } from '@/components/site/constants';

type PerguntaCat = Pergunta & { category?: string | null };

/** Usadas só se o painel ainda não tiver perguntas cadastradas. */
const PADRAO: PerguntaCat[] = [
  { id: 's1', category: 'Suporte técnico', question: 'Vocês atendem presencialmente em Paragominas?', answer: 'Sim. Estamos na Rua Benedito Rocha, 406, no bairro Promissão 1, e atendemos empresas em toda Paragominas e região. Fora daqui, atendemos remotamente em todo o Brasil.' },
  { id: 's2', category: 'Suporte técnico', question: 'Qual o tempo de atendimento?', answer: 'Nosso SLA médio de atendimento no local é de 3 horas, acompanhado em painel e relatório mensal. Chamados remotos costumam ser atendidos ainda mais rápido.' },
  { id: 's3', category: 'Suporte técnico', question: 'Posso contratar só um serviço, sem plano mensal?', answer: 'Pode. Todos os serviços do catálogo podem ser contratados avulsos, por hora técnica ou por projeto.' },
  { id: 'n1', category: 'Nuvem e backup', question: 'O backup em nuvem é seguro?', answer: 'Sim. Os dados são criptografados antes do envio, ficam em servidores no Brasil (LGPD) e cada backup é monitorado 24/7 pela equipe Delta7.' },
  { id: 'n2', category: 'Nuvem e backup', question: 'Em quanto tempo consigo restaurar meus dados?', answer: 'Arquivos individuais voltam em minutos e servidores completos em poucas horas, conforme o volume. A restauração é assistida pela Delta7.' },
  { id: 'n3', category: 'Nuvem e backup', question: 'Consigo fazer um orçamento de nuvem sem falar com ninguém?', answer: 'Sim. Nas páginas de orçamento de Backup em Nuvem e de Servidores VPS você monta o plano, vê o valor na hora e baixa a proposta em PDF.' },
  { id: 'c1', category: 'Comercial e contratos', question: 'Tem fidelidade nos planos mensais?', answer: 'Os planos têm vigência mínima combinada na proposta, com aviso prévio para cancelamento. Conversamos antes para achar o formato certo para sua empresa.' },
  { id: 'c2', category: 'Comercial e contratos', question: 'Minha empresa tem mais de 10 computadores. Como fica?', answer: 'Montamos uma proposta personalizada pelo número de computadores, servidores e filiais. Peça o diagnóstico gratuito e enviamos o valor.' },
];

const FAQ = () => {
  const { data } = useFaqs();
  const lista: PerguntaCat[] = data && data.length > 0 ? (data as PerguntaCat[]) : PADRAO;

  const grupos = lista.reduce<{ nome: string; itens: PerguntaCat[] }[]>((acc, p) => {
    const nome = p.category?.trim() || 'Geral';
    const g = acc.find((x) => x.nome === nome);
    if (g) g.itens.push(p);
    else acc.push({ nome, itens: [p] });
    return acc;
  }, []);

  return (
    <PublicPage>
      <SEOHead
        title="Perguntas Frequentes (FAQ) | Delta7 Tecnologia"
        description="Tire suas dúvidas sobre suporte técnico, backup em nuvem, servidores, segurança, LGPD e contratos de TI com a Delta7 Tecnologia."
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: lista.map((p) => ({
            '@type': 'Question',
            name: p.question,
            acceptedAnswer: { '@type': 'Answer', text: p.answer },
          })),
        }}
      />
      <PageHero
        compact
        crumbs={[{ label: 'FAQ' }]}
        eyebrow="Dúvidas"
        title={<>Perguntas <em>frequentes</em></>}
        lead="Respostas sobre suporte, nuvem, segurança e como trabalhamos."
      />
      <Section alt>
        <div className="grid gap-12">
          {grupos.map((g) => (
            <Reveal key={g.nome}>
              {grupos.length > 1 && (
                <h2 className="mx-auto mb-2 max-w-[900px] text-sm font-semibold uppercase tracking-[0.08em] text-d7-orange-t">{g.nome}</h2>
              )}
              <FaqList items={g.itens} />
            </Reveal>
          ))}
        </div>
        <div className="mx-auto mt-14 max-w-[900px] rounded-2xl border border-d7-orange/40 bg-d7-card p-7 text-center">
          <h2 className="mb-2 text-2xl font-bold">Não encontrou sua resposta?</h2>
          <p className="mb-5 text-d7-soft">Nossa equipe responde rapidinho pelo WhatsApp.</p>
          <Btn href={wa('Olá! Tenho uma dúvida sobre os serviços da Delta7.')}><MessageCircle /> Falar com a Delta7</Btn>
        </div>
      </Section>
    </PublicPage>
  );
};

export default FAQ;
