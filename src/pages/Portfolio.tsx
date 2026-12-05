import React from 'react';
import { Download, MessageCircle } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import ClientsSection from '@/components/ClientsSection';
import { Btn, DiagnosticoCta, PageHero, PublicPage, Reveal, Section, SectionHead, Tag } from '@/components/site/ui';
import { wa } from '@/components/site/constants';

const PROJETOS = [
  { titulo: 'Modernização de Infraestrutura', cliente: 'Construnorte', area: 'Infraestrutura', desc: 'Atualização completa da infraestrutura de TI com servidores, rede e backup.' },
  { titulo: 'Sistema de Videoconferência', cliente: 'Escritório Jurídico', area: 'Comunicação', desc: 'Implantação de sistema para audiências online e reuniões virtuais.' },
  { titulo: 'Adequação à LGPD', cliente: 'Dinâmica Center', area: 'Segurança', desc: 'Consultoria e implantação de medidas para adequação à LGPD.' },
  { titulo: 'Backup e Segurança', cliente: 'Agrotec', area: 'Backup', desc: 'Implantação de backup seguro e proteção dos dados da empresa.' },
  { titulo: 'Automação de Processos', cliente: 'Evolução Contabilidade', area: 'Sistemas', desc: 'Automação de rotinas contábeis e financeiras.' },
  { titulo: 'Suporte Técnico 24h', cliente: 'Grupo Empresarial', area: 'Suporte', desc: 'Contrato de suporte técnico com atendimento 24 horas.' },
];

const Portfolio = () => (
  <PublicPage>
    <SEOHead
      title="Portfólio e Cases de Sucesso | Delta7 Tecnologia"
      description="Conheça os projetos e clientes da Delta7 Tecnologia: modernização de infraestrutura, adequação à LGPD, backup, automação e suporte de TI."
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
      eyebrow="Portfólio"
      title={<>Projetos que deixaram a TI dos clientes <em>funcionando</em>.</>}
      lead="Empresas do varejo, agronegócio, saúde, construção e serviços que contam com a Delta7."
      actions={
        <>
          <Btn href="/catalogo.pdf" external={false}><Download /> Baixar catálogo em PDF</Btn>
          <Btn variant="line" href={wa('Olá! Vi o portfólio da Delta7 e quero conversar sobre um projeto.')}><MessageCircle /> Conversar sobre um projeto</Btn>
        </>
      }
    />
    <Section alt>
      <SectionHead eyebrow="Projetos em destaque" title="Alguns dos nossos trabalhos" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {PROJETOS.map((p, i) => (
          <Reveal key={p.titulo} delay={(i % 3) * 0.05} className="h-full">
            <article className="h-full rounded-2xl border border-d7-line bg-d7-card p-6">
              <Tag>{p.area}</Tag>
              <h3 className="mb-1 mt-3 text-xl font-bold">{p.titulo}</h3>
              <p className="mb-3 font-semibold text-d7-orange-t">{p.cliente}</p>
              <p className="text-d7-soft">{p.desc}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
    <ClientsSection />
    <DiagnosticoCta />
  </PublicPage>
);

export default Portfolio;
