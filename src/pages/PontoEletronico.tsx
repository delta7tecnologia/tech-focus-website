import React from 'react';
import {
  ExternalLink, MessageCircle, Smartphone, MapPin, ScanFace, FileText, BellRing, BarChart3, Scale, Users, ShieldCheck, Clock,
} from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { Btn, CheckList, DiagnosticoCta, PageHero, PublicPage, Reveal, Section, SectionHead, Stats } from '@/components/site/ui';
import { FeatureGrid } from '@/components/site/cards';
import { LINKS, wa } from '@/components/site/constants';

const WHATS = wa('Olá! Tenho interesse no Ponto Eletrônico da Delta7.');

const PontoEletronico = () => (
  <PublicPage>
    <SEOHead
      title="Ponto Eletrônico Online | Delta7 Tecnologia"
      description="Ponto eletrônico pelo celular com reconhecimento facial, cerca virtual, espelho de ponto, AFD e banco de horas, conforme a Portaria 671. Solução Delta7 para sua empresa."
    />
    <PageHero
      crumbs={[{ label: 'Soluções', href: '/solucoes' }, { label: 'Ponto Eletrônico' }]}
      eyebrow="Ponto Eletrônico Delta7"
      title={<>Controle de ponto <em>pelo celular</em>, dentro da lei.</>}
      lead={<>Seus colaboradores batem o ponto pelo celular e o RH acompanha a jornada em tempo real, com <b>reconhecimento facial, cerca virtual e AFD</b> conforme a Portaria 671.</>}
      actions={
        <>
          <Btn href={WHATS}><MessageCircle /> Solicitar proposta</Btn>
          <Btn variant="line" href={LINKS.ponto}><ExternalLink /> Acessar Sistema</Btn>
        </>
      }
    >
      <Stats items={[{ v: 'Celular', l: 'registro de qualquer lugar autorizado' }, { v: 'Facial', l: 'contra fraudes' }, { v: 'Portaria 671', l: 'espelho de ponto e AFD' }, { v: 'Tempo real', l: 'jornada no painel do RH' }]} />
    </PageHero>

    <Section alt>
      <SectionHead eyebrow="Recursos" title="Tudo o que sua empresa precisa para controlar a jornada" sub="Plataforma completa hospedada na infraestrutura segura da Delta7." />
      <FeatureGrid
        items={[
          { icon: <Smartphone />, t: 'Registro pelo celular', d: 'Aplicativo e web: o colaborador bate o ponto de qualquer lugar autorizado.' },
          { icon: <MapPin />, t: 'Cerca virtual', d: 'O registro só acontece dentro das áreas permitidas pela empresa.' },
          { icon: <ScanFace />, t: 'Reconhecimento facial', d: 'Validação por foto no momento do registro, contra fraudes.' },
          { icon: <FileText />, t: 'Espelho de ponto e AFD', d: 'Relatórios e arquivos no padrão exigido pela legislação.' },
          { icon: <BellRing />, t: 'Alertas e justificativas', d: 'Avisos de atrasos, faltas e horas extras, com ajustes aprovados pelo gestor.' },
          { icon: <BarChart3 />, t: 'Banco de horas', d: 'Visão de jornada, atrasos, horas extras e banco de horas por equipe.' },
        ]}
      />
    </Section>

    <Section>
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: <Scale />, l: 'Portaria 671 e CLT' },
            { icon: <ShieldCheck />, l: 'Menos fraudes e passivos' },
            { icon: <Users />, l: 'Gestão por equipe' },
            { icon: <Clock />, l: 'Implantação assistida' },
          ].map((c) => (
            <div key={c.l} className="rounded-[14px] border border-d7-line bg-d7-card p-6 text-center">
              <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-xl bg-d7-ember text-d7-orange-t [&_svg]:h-7 [&_svg]:w-7">{c.icon}</span>
              <b className="font-semibold">{c.l}</b>
            </div>
          ))}
        </div>
        <Reveal>
          <SectionHead align="left" className="mb-6" eyebrow="Por que Delta7" title="Conformidade legal e tranquilidade para o RH" />
          <CheckList
            className="mb-7"
            items={[
              'Conformidade com a Portaria MTP 671/2021 e a CLT',
              'Redução de fraudes e passivos trabalhistas',
              'Aprovação de ajustes pelo gestor em poucos cliques',
              'Exportação para a folha de pagamento',
              'Suporte técnico Delta7 incluído',
              'Implantação e treinamento da equipe',
            ]}
          />
          <div className="flex flex-wrap gap-3">
            <Btn href={WHATS}><MessageCircle /> Falar com especialista</Btn>
            <Btn variant="line" href={LINKS.ponto}><ExternalLink /> Acessar Sistema</Btn>
          </div>
        </Reveal>
      </div>
    </Section>

    <DiagnosticoCta />
  </PublicPage>
);

export default PontoEletronico;
