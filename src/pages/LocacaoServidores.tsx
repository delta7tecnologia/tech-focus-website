import React from 'react';
import {
  Calculator, MessageCircle, Cpu, ShieldCheck, Wrench, HardDrive, Network, Activity, Layers, Database, Boxes, FolderTree, ShoppingCart,
} from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import dellLogo from '@/assets/dell-expert-network.png';
import { Btn, CheckList, DiagnosticoCta, PageHero, PublicPage, Reveal, Section, SectionHead } from '@/components/site/ui';
import { FeatureGrid, FeatureCard } from '@/components/site/cards';
import { LINKS, wa } from '@/components/site/constants';

const WHATS = wa('Olá! Tenho interesse na Locação de Servidores Dell da Delta7.');

const LocacaoServidores = () => (
  <PublicPage>
    <SEOHead
      title="Locação de Servidores Dell | Delta7 Tecnologia"
      description="Locação de servidores Dell PowerEdge com garantia oficial, instalação, migração e monitoramento 24/7 pela Delta7, a única Dell Expert Elite de Paragominas. Sem investimento inicial."
    />
    <PageHero
      crumbs={[{ label: 'Soluções', href: '/solucoes' }, { label: 'Locação de Servidores' }]}
      eyebrow="Servidores Dell"
      title={<>Servidor Dell novo na sua empresa, <em>por mensalidade</em>.</>}
      lead={<>Servidores Dell PowerEdge configurados e gerenciados pela Delta7. <b>Sem investimento inicial</b>, com garantia oficial Dell, peças e suporte inclusos.</>}
      actions={
        <>
          <Btn to={LINKS.orcamentoServidores}><Calculator /> Simular locação</Btn>
          <Btn variant="line" href={WHATS}><MessageCircle /> Quero alugar um servidor</Btn>
          <Btn variant="line" href="#comprar" external={false}>Prefiro comprar</Btn>
        </>
      }
    >
      <div className="mt-10 inline-flex items-center gap-4 rounded-2xl bg-white px-5 py-3.5 text-slate-900">
        <img src={dellLogo} alt="Dell Expert Network" className="h-9 w-auto" />
        <span className="border-l border-slate-200 pl-4 text-left">
          <span className="block text-[11px] uppercase tracking-wider text-slate-500">Parceiro oficial</span>
          <b className="text-sm">Única Dell Expert Elite de Paragominas</b>
        </span>
      </div>
    </PageHero>

    <Section alt>
      <SectionHead eyebrow="O que está incluso" title="Hardware Dell, gestão Delta7" sub="Você usa o servidor. A Delta7 cuida de todo o resto durante o contrato." />
      <FeatureGrid
        items={[
          { icon: <Cpu />, t: 'Dell PowerEdge de última geração', d: 'Servidores corporativos novos, dimensionados para a sua carga de trabalho.' },
          { icon: <ShieldCheck />, t: 'Garantia oficial Dell', d: 'Cobertura durante todo o contrato, com peças e substituição inclusas.' },
          { icon: <Wrench />, t: 'Instalação e migração', d: 'A equipe Delta7 implanta, configura e migra o seu ambiente atual.' },
          { icon: <HardDrive />, t: 'SSD/NVMe com redundância', d: 'Discos corporativos em RAID para desempenho e proteção contra falhas.' },
          { icon: <Network />, t: 'Gestão remota', d: 'Fontes e rede redundantes, com acesso de gerenciamento remoto do hardware.' },
          { icon: <Activity />, t: 'Monitoramento 24/7', d: 'Acompanhamento contínuo com SLA e alertas antes do problema parar a empresa.' },
        ]}
      />
    </Section>

    <Section>
      <SectionHead eyebrow="Usos" title="Para qualquer carga de trabalho" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: <Layers />, t: 'Virtualização', d: 'Consolide vários servidores em um só equipamento.' },
          { icon: <Database />, t: 'Bancos de dados', d: 'Desempenho de disco para bancos e sistemas pesados.' },
          { icon: <Boxes />, t: 'ERP e sistemas', d: 'Servidor dedicado para o sistema de gestão da empresa.' },
          { icon: <FolderTree />, t: 'Arquivos e usuários', d: 'Servidor de arquivos, impressão e controle de acesso.' },
        ].map((u) => (
          <div key={u.t} className="rounded-[14px] border border-d7-line bg-d7-card p-6">
            <span className="mb-3 block text-d7-orange-t [&_svg]:h-7 [&_svg]:w-7">{u.icon}</span>
            <h3 className="mb-1 font-bold">{u.t}</h3>
            <p className="text-sm text-d7-soft">{u.d}</p>
          </div>
        ))}
      </div>
    </Section>

    <Section alt>
      <div className="grid items-start gap-10 lg:grid-cols-2">
        <Reveal>
          <SectionHead align="left" className="mb-6" eyebrow="Por que locar" title="Mais inteligência financeira para a sua TI" />
          <CheckList
            className="mb-7"
            items={[
              'Sem investimento inicial em equipamento',
              'Custo mensal previsível, com nota fiscal',
              'Equipamento novo com garantia integral Dell',
              'Substituição em caso de falha sem custo adicional',
              'Atualização tecnológica ao fim do contrato',
              'Opção de hospedar no datacenter Delta7',
            ]}
          />
          <Btn to={LINKS.orcamentoServidores}><Calculator /> Montar minha configuração</Btn>
        </Reveal>
        <div id="comprar" className="scroll-mt-24">
          <FeatureCard
            icon={<ShoppingCart />}
            tone="ember"
            tag="Parceiro Dell Expert"
            tagTone="blue"
            title="Prefere comprar?"
            desc="Compre o servidor no tamanho certo, sem pagar a mais nem ficar sem desempenho. Entregamos instalado e pronto para usar."
            items={['Servidores Dell PowerEdge', 'Dimensionamento por especialista', 'Entrega instalada e configurada', 'Garantia oficial Dell', 'Desktops e notebooks Dell', 'Suporte e manutenção Delta7']}
            actions={<Btn href={wa('Olá! Quero comprar um servidor Dell.')}><MessageCircle /> Quero comprar um servidor</Btn>}
          />
        </div>
      </div>
    </Section>

    <DiagnosticoCta />
  </PublicPage>
);

export default LocacaoServidores;
