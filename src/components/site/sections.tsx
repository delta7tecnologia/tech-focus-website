// Seções reaproveitadas entre a página inicial e as páginas internas.
import React from 'react';
import {
  Calculator, Cloud, LayoutDashboard, MessageCircle, Server, Package, ShoppingCart, TrendingUp,
  MessageSquare, CalendarDays, Search, Wrench, CircleCheck, Star,
} from 'lucide-react';
import { Btn, Reveal, Section, SectionHead } from './ui';
import { FeatureCard } from './cards';
import { LINKS, wa } from './constants';
import { PLANOS_SUPORTE, PLANO_ITENS } from './catalogo';
import { cn } from '@/lib/utils';

export const CarrosChefe = ({ id = 'nuvem' }: { id?: string }) => (
  <Section id={id}>
    <SectionHead
      eyebrow="Nossos carros-chefe"
      title="Seus dados protegidos e seus sistemas sempre no ar"
      sub="Nuvem gerenciada de ponta a ponta pela equipe Delta7, com servidores no Brasil e monitoramento 24/7."
    />
    <div className="grid gap-[22px] lg:grid-cols-2">
      <Reveal>
        <FeatureCard
          icon={<Cloud />}
          tag="Mais vendido"
          title="Backup em Nuvem"
          desc="Se o servidor queimar, for roubado ou pegar ransomware, sua empresa volta a funcionar. Backup profissional, sem dor de cabeça."
          items={[
            'Backup automático diário, incremental e completo',
            'Criptografia de ponta a ponta',
            'Servidores, máquinas virtuais, bancos de dados e arquivos',
            'Servidores no Brasil, adequados à LGPD',
            'Equipe Delta7 monitora cada backup 24/7',
            'Testes periódicos de restauração',
          ]}
          idealIcon={<LayoutDashboard />}
          ideal={<><b>Portal do cliente:</b> acompanhe seus backups online em <a href={LINKS.backup} target="_blank" rel="noopener noreferrer" className="text-d7-orange-t underline">backup.delta7tecnologia.com.br</a></>}
          actions={
            <>
              <Btn to={LINKS.orcamentoBackup}><Calculator /> Simular orçamento</Btn>
              <Btn variant="line" to="/backup-nuvem">Conhecer o backup</Btn>
            </>
          }
        />
      </Reveal>
      <Reveal delay={0.08}>
        <FeatureCard
          icon={<Server />}
          tone="sky"
          tag="Alta performance"
          tagTone="sky"
          title="Servidores VPS"
          desc="Seu ERP, sistema ou banco de dados rodando na nuvem, acessível de qualquer lugar, sem comprar nem manter servidor físico."
          items={[
            'CPU, memória e disco dedicados',
            'Discos SSD/NVMe de alta velocidade',
            'Sistema Windows ou Linux',
            'Backup automático incluso',
            'Cresce junto com a sua empresa',
            'Migração e suporte feitos pela Delta7',
          ]}
          idealIcon={<Server />}
          ideal={<><b>Ideal para:</b> ERP, sistemas de gestão, banco de dados, acesso remoto de filiais e fazendas.</>}
          actions={
            <>
              <Btn variant="sky" to={LINKS.orcamentoVps}><Calculator /> Simular orçamento</Btn>
              <Btn variant="line" href={wa('Olá! Quero colocar meu servidor na nuvem com a Delta7.')}>Quero meu servidor na nuvem</Btn>
            </>
          }
        />
      </Reveal>
    </div>
  </Section>
);

export const ServidoresDell = ({ alt = true }: { alt?: boolean }) => (
  <Section id="servidores" alt={alt}>
    <SectionHead
      eyebrow="Servidores Dell"
      title="Alugue ou compre o servidor certo para sua empresa"
      sub="Hardware Dell com a gestão da Delta7, a única Dell Expert Elite de Paragominas."
    />
    <div className="grid gap-[22px] lg:grid-cols-2">
      <Reveal>
        <FeatureCard
          icon={<Package />}
          tone="ember"
          tag="Sem investimento inicial"
          title="Locação de Servidores"
          desc="Servidor Dell novo funcionando na sua empresa por uma mensalidade fixa. Você não imobiliza capital e a Delta7 cuida de tudo."
          items={[
            'Servidores Dell PowerEdge de última geração',
            'Garantia oficial Dell durante todo o contrato',
            'Instalação, configuração e migração inclusas',
            'Discos SSD/NVMe com redundância',
            'Monitoramento 24/7 com SLA',
            'Upgrade quando a empresa crescer',
          ]}
          idealIcon={<TrendingUp />}
          ideal={<><b>Por que locar:</b> custo mensal previsível, sem compra de equipamento e com peças e suporte inclusos.</>}
          actions={
            <>
              <Btn to={LINKS.orcamentoServidores}><Calculator /> Simular locação</Btn>
              <Btn variant="line" href={wa('Olá! Quero alugar um servidor Dell.')}><MessageCircle /> Quero alugar</Btn>
              <Btn variant="line" to="/locacao-servidores">Como funciona a locação</Btn>
            </>
          }
        />
      </Reveal>
      <Reveal delay={0.08}>
        <FeatureCard
          icon={<ShoppingCart />}
          tone="ember"
          tag="Parceiro Dell Expert"
          tagTone="blue"
          title="Venda de Servidores"
          desc="Compre o servidor no tamanho certo, sem pagar a mais nem ficar sem desempenho. Entregamos instalado e pronto para usar."
          items={[
            'Servidores Dell PowerEdge',
            'Dimensionamento feito por especialista',
            'Entrega instalada e configurada',
            'Garantia oficial Dell',
            'Desktops e notebooks Dell',
            'Suporte e manutenção pela Delta7',
          ]}
          idealIcon={<Server />}
          ideal={<><b>Ideal para:</b> ERP, banco de dados, servidor de arquivos e sistemas da empresa.</>}
          actions={<Btn href={wa('Olá! Quero comprar um servidor Dell.')}><MessageCircle /> Quero comprar um servidor</Btn>}
        />
      </Reveal>
    </div>
  </Section>
);

export const PlanosSuporte = ({ alt = true, id = 'planos' }: { alt?: boolean; id?: string }) => (
  <Section id={id} alt={alt}>
    <SectionHead
      eyebrow="Planos de suporte mensal"
      title="Um departamento de TI pelo preço de uma conta de luz"
      sub="Assinatura mensal com chamados ilimitados. Escolha pelo número de equipamentos. O valor final é confirmado após o diagnóstico do seu ambiente."
    />
    <div className="mx-auto grid max-w-[1000px] gap-7 md:grid-cols-3 md:gap-5">
      {PLANOS_SUPORTE.map((p, i) => (
        <Reveal key={p.nome} delay={i * 0.06}>
          <div
            className={cn(
              'relative flex h-full flex-col rounded-2xl px-6 py-7',
              p.destaque ? 'border-[3px] border-d7-orange bg-white text-slate-900' : 'border border-d7-line bg-d7-card',
            )}
          >
            {p.destaque && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-d7-orange px-3.5 py-1 text-xs font-bold tracking-wide text-white">
                MAIS ESCOLHIDO
              </span>
            )}
            <h3 className="text-[22px] font-bold">{p.nome}</h3>
            <p className={cn('text-[15px]', p.destaque ? 'text-slate-500' : 'text-d7-muted')}>{p.faixa}</p>
            <p className={cn('mt-5 text-xs font-bold uppercase tracking-[0.06em]', p.destaque ? 'text-slate-500' : 'text-d7-muted')}>A partir de</p>
            <p className="mb-5 mt-1 flex items-baseline gap-1">
              <small className="text-[17px] font-bold">R$</small>
              <b className="text-[46px] font-extrabold leading-none tracking-tight">{p.preco}</b>
              <span className={p.destaque ? 'text-slate-500' : 'text-d7-muted'}>/mês</span>
            </p>
            <ul className="mb-6 grid gap-2.5 text-[15px]">
              {PLANO_ITENS.map((it) => (
                <li key={it} className="flex items-start gap-2.5">
                  <CircleCheck className={cn('mt-0.5 h-[18px] w-[18px] shrink-0', p.destaque ? 'text-emerald-600' : 'text-d7-check')} />
                  {it}
                </li>
              ))}
            </ul>
            <Btn variant={p.destaque ? 'orange' : 'muted'} className="mt-auto w-full" href={wa(`Olá! Quero contratar o plano de suporte ${p.nome} (${p.faixa}).`)}>
              Contratar plano
            </Btn>
          </div>
        </Reveal>
      ))}
    </div>
    <div className="mt-8 flex justify-center">
      <Btn to={LINKS.orcamentoSuporte}><Calculator /> Simular o valor para minha empresa</Btn>
    </div>
    <p className="mt-5 text-center text-d7-muted">
      Mais de 10 equipamentos, servidores ou filiais?{' '}
      <a href={wa('Olá! Tenho mais de 10 equipamentos e quero uma proposta personalizada de suporte.')} target="_blank" rel="noopener noreferrer" className="font-semibold text-d7-orange-t">
        Peça uma proposta personalizada.
      </a>
    </p>
  </Section>
);

const PASSOS = [
  { icon: <MessageSquare />, t: 'Abertura do chamado', d: 'Pelo WhatsApp, site ou aplicativo.' },
  { icon: <CalendarDays />, t: 'Agendamento', d: 'Você escolhe o melhor horário.' },
  { icon: <Search />, t: 'Análise e orçamento', d: 'Diagnóstico feito por um técnico.' },
  { icon: <Wrench />, t: 'Execução', d: 'Atendimento no horário combinado.' },
  { icon: <CircleCheck />, t: 'Fechamento', d: 'Check-up pós-serviço.' },
  { icon: <Star />, t: 'Avaliação', d: 'Você avalia o atendimento.' },
];

export const ComoFunciona = ({ alt = false }: { alt?: boolean }) => (
  <Section alt={alt}>
    <SectionHead eyebrow="Como funciona" title="Do chamado à solução em 6 passos" />
    <ol className="grid grid-cols-2 gap-x-4 gap-y-8 text-center sm:grid-cols-3 lg:grid-cols-6">
      {PASSOS.map((p, i) => (
        <li key={p.t} className="list-none">
          <Reveal delay={i * 0.05}>
            <div className="relative mx-auto mb-3.5 grid h-[72px] w-[72px] place-items-center rounded-2xl bg-d7-ember text-d7-orange-t [&_svg]:h-7 [&_svg]:w-7">
              {p.icon}
              <b className="absolute -right-2 -top-2 grid h-[26px] w-[26px] place-items-center rounded-full bg-d7-orange text-[13px] text-white">{i + 1}</b>
            </div>
            <h3 className="mb-1.5 text-base font-bold">{p.t}</h3>
            <p className="text-sm text-d7-soft">{p.d}</p>
          </Reveal>
        </li>
      ))}
    </ol>
  </Section>
);

