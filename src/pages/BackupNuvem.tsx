import React from 'react';
import {
  Calculator, ExternalLink, MessageCircle, RefreshCw, Lock, Database, Cloud, BellRing, FileCheck2,
  HardDrive, Flame, Bug, ShieldAlert, Settings2, Activity, LifeBuoy,
} from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { Btn, CheckList, DiagnosticoCta, PageHero, PublicPage, Reveal, Section, SectionHead, Stats } from '@/components/site/ui';
import { FeatureGrid } from '@/components/site/cards';
import { LINKS, wa } from '@/components/site/constants';

const WHATS = wa('Olá! Tenho interesse no Backup em Nuvem da Delta7.');

const BackupNuvem = () => (
  <PublicPage>
    <SEOHead
      title="Backup em Nuvem para Empresas | Delta7 Tecnologia"
      description="Backup em nuvem gerenciado pela Delta7: automático, diário, criptografado, em servidores no Brasil (LGPD) e monitorado 24/7. Simule seu plano online."
    />
    <PageHero
      crumbs={[{ label: 'Soluções', href: '/solucoes' }, { label: 'Backup em Nuvem' }]}
      eyebrow="Backup em Nuvem Delta7"
      title={<>Seus dados <em>protegidos</em>, mesmo no pior dia da sua empresa.</>}
      lead={<>Se o servidor queimar, for roubado ou pegar <b>ransomware</b>, sua empresa volta a funcionar. Backup profissional, automático, criptografado e monitorado 24/7 pela equipe Delta7.</>}
      actions={
        <>
          <Btn href={LINKS.orcamentoBackup} external={false}><Calculator /> Simular meu plano</Btn>
          <Btn variant="line" href={LINKS.backup}><ExternalLink /> Acessar Sistema</Btn>
        </>
      }
    >
      <Stats items={[{ v: 'Diário', l: 'backup automático' }, { v: '24/7', l: 'monitoramento' }, { v: 'LGPD', l: 'servidores no Brasil' }, { v: '4,9 ★', l: '52 avaliações no Google' }]} />
    </PageHero>

    <Section alt>
      <SectionHead eyebrow="O risco é real" title="Perder os dados é perder a empresa" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: <Bug />, t: 'Vírus e ransomware sequestrando os arquivos' },
          { icon: <HardDrive />, t: 'HD externo que ninguém lembra de trocar' },
          { icon: <Flame />, t: 'Servidor na empresa sujeito a roubo, queda de energia e incêndio' },
          { icon: <ShieldAlert />, t: 'Nunca ter testado se o backup restaura' },
        ].map((d) => (
          <div key={d.t} className="flex h-full items-start gap-3.5 rounded-xl border border-d7-line bg-d7-card p-5 text-d7-soft [&_svg]:mt-0.5 [&_svg]:h-[22px] [&_svg]:w-[22px] [&_svg]:shrink-0 [&_svg]:text-d7-orange">
            {d.icon}<span>{d.t}</span>
          </div>
        ))}
      </div>
    </Section>

    <Section>
      <SectionHead eyebrow="Recursos" title="Backup profissional, sem dor de cabeça" sub="Plataforma gerenciada de ponta a ponta pela equipe Delta7." />
      <FeatureGrid
        items={[
          { icon: <RefreshCw />, t: 'Backup automático', d: 'Agendamentos diários, incrementais e completos, sem ninguém precisar lembrar.' },
          { icon: <Lock />, t: 'Criptografia de ponta a ponta', d: 'Os dados são cifrados antes do envio e continuam protegidos no armazenamento.' },
          { icon: <Database />, t: 'Servidores, VMs e bancos', d: 'Servidores físicos, máquinas virtuais, bancos de dados e pastas de arquivos.' },
          { icon: <Cloud />, t: 'Servidores no Brasil', d: 'Armazenamento redundante em território nacional, adequado à LGPD.' },
          { icon: <BellRing />, t: 'Monitoramento 24/7', d: 'A Delta7 acompanha cada backup e age na hora se algum falhar.' },
          { icon: <FileCheck2 />, t: 'Testes de restauração', d: 'Validamos periodicamente que os dados voltam íntegros quando você precisar.' },
        ]}
      />
    </Section>

    <Section alt>
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <SectionHead align="left" className="mb-6" eyebrow="Portal do cliente" title="Acompanhe tudo pelo celular ou computador" />
          <CheckList
            className="mb-7"
            items={[
              'Status de cada backup em tempo real',
              'Histórico dos últimos 30 dias',
              'Espaço usado e disponível',
              'Resumo semanal por e-mail',
              'Restauração assistida pela equipe Delta7',
              'Retenção diária, semanal e mensal',
            ]}
            cols={2}
          />
          <div className="flex flex-wrap gap-3">
            <Btn href={LINKS.backup}><ExternalLink /> Acessar Sistema</Btn>
            <Btn variant="line" href={WHATS}><MessageCircle /> Falar com especialista</Btn>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="rounded-2xl border border-d7-line bg-d7-card p-5 shadow-[0_20px_60px_rgba(0,0,0,0.35)]" aria-hidden="true">
            <div className="mb-4 flex items-center justify-between text-sm text-d7-muted">
              <b className="text-base text-white">backup.delta7tecnologia.com.br</b>
              <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-d7-check"><span className="h-2 w-2 rounded-full bg-d7-check" />Protegido</span>
            </div>
            <div className="mb-4 grid grid-cols-3 gap-2.5">
              {[{ l: 'Servidores', v: '3' }, { l: 'Último backup', v: '02:14' }, { l: 'Sucesso', v: '30/30' }].map((c) => (
                <div key={c.l} className="rounded-[10px] border border-d7-line bg-d7-card2 p-3">
                  <span className="block text-xs text-d7-muted">{c.l}</span>
                  <b className="text-lg sm:text-xl">{c.v}</b>
                </div>
              ))}
            </div>
            <div className="mb-2 grid grid-cols-[repeat(15,1fr)] gap-1 sm:grid-cols-[repeat(30,1fr)]">
              {Array.from({ length: 30 }).map((_, i) => <i key={i} className="aspect-square rounded-[3px] bg-d7-check/85" />)}
            </div>
            <small className="text-xs text-d7-muted">Últimos 30 dias</small>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-d7-card2"><i className="block h-full w-[62%] bg-gradient-to-r from-d7-orange to-d7-orange-t" /></div>
            <small className="text-xs text-d7-muted">620 GB de 1 TB usados</small>
          </div>
        </Reveal>
      </div>
    </Section>

    <Section>
      <SectionHead eyebrow="Como funciona" title="Protegido em 4 passos" />
      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: <Calculator />, t: 'Simule o plano', d: 'Escolha o espaço e o que proteger e veja o valor na hora.' },
          { icon: <Settings2 />, t: 'A Delta7 configura', d: 'Instalamos, configuramos e fazemos o primeiro backup completo.' },
          { icon: <Activity />, t: 'Monitoramos 24/7', d: 'Cada backup é acompanhado e você recebe o resumo semanal.' },
          { icon: <LifeBuoy />, t: 'Restauração rápida', d: 'Se algo acontecer, a equipe Delta7 restaura com você.' },
        ].map((p, i) => (
          <li key={p.t} className="list-none text-center">
            <div className="relative mx-auto mb-3.5 grid h-[72px] w-[72px] place-items-center rounded-2xl bg-d7-ember text-d7-orange-t [&_svg]:h-7 [&_svg]:w-7">
              {p.icon}
              <b className="absolute -right-2 -top-2 grid h-[26px] w-[26px] place-items-center rounded-full bg-d7-orange text-[13px] text-white">{i + 1}</b>
            </div>
            <h3 className="mb-1.5 font-bold">{p.t}</h3>
            <p className="text-[15px] text-d7-soft">{p.d}</p>
          </li>
        ))}
      </ol>
      <div className="mt-10 flex justify-center">
        <Btn href={LINKS.orcamentoBackup} external={false}><Calculator /> Simular meu plano agora</Btn>
      </div>
    </Section>

    <DiagnosticoCta />
  </PublicPage>
);

export default BackupNuvem;
