// Peças novas da home: painel de monitoramento (ilustrativo) e faixa de tecnologias.
import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Calculator, Cloud, DatabaseBackup, Headset, Server, ShieldCheck } from 'lucide-react';
import { Container, IconBox, Reveal, Section, SectionHead, cardCls } from './ui';
import { LINKS } from './constants';
import { usePrefersReducedMotion } from '@/components/3d/hooks';
import { Tilt3D } from '@/components/3d/Tilt3D';

/** Cartão no estilo "painel de status". Os números são ilustrativos, não dados ao vivo. */
export const PainelStatus = ({ className = '' }: { className?: string }) => (
  <div className={className}>
  <Tilt3D max={5} glare={false}>
    <div className="rounded-2xl border border-d7-line bg-d7-card/90 p-4 shadow-[0_18px_50px_rgb(var(--d7-shadow)/0.25)] backdrop-blur [transform-style:preserve-3d]">
      <div className="mb-3 flex items-center justify-between gap-3 [transform:translateZ(20px)]">
        <span className="text-[13px] font-semibold text-d7-fg">Ambiente monitorado</span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-d7-ember px-2.5 py-0.5 text-xs font-semibold text-d7-orange-t">
          <span className="h-1.5 w-1.5 rounded-full bg-d7-orange-t" /> Operacional
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 text-[11px] text-d7-muted [transform:translateZ(12px)]">
        {[
          { i: <Activity />, v: '3h', l: 'técnico no local, em média' },
          { i: <DatabaseBackup />, v: 'Diário', l: 'backup verificado' },
          { i: <ShieldCheck />, v: '24/7', l: 'monitoramento' },
        ].map((m) => (
          <div key={m.l} className="rounded-xl border border-d7-line bg-d7-card2 p-2.5">
            <span className="mb-1 block text-d7-orange-t [&_svg]:h-4 [&_svg]:w-4">{m.i}</span>
            <b className="block text-[15px] text-d7-fg">{m.v}</b>
            {m.l}
          </div>
        ))}
      </div>
      <p className="mt-2.5 text-[11px] text-d7-muted">Exemplo ilustrativo de painel de acompanhamento.</p>
    </div>
  </Tilt3D>
  </div>
);

const TECNOLOGIAS = ['Dell PowerEdge', 'Proxmox VE', 'VMware', 'Zabbix', 'Grafana', 'pfSense', 'Wazuh', 'GLPI', 'Veeam', 'Linux', 'Windows Server'];

/** Faixa rolando devagar com as tecnologias que a Delta7 usa (para com "reduzir movimento"). */
export const FaixaTecnologias = () => {
  const reduz = usePrefersReducedMotion();
  const lista = reduz ? TECNOLOGIAS : [...TECNOLOGIAS, ...TECNOLOGIAS];
  return (
    <section aria-label="Tecnologias que usamos" className="border-y border-d7-line bg-d7-bg2 py-5">
      <Container>
        <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
          <ul className={reduz ? 'flex flex-wrap justify-center gap-x-8 gap-y-2' : 'd7-marquee flex w-max gap-10'}>
            {lista.map((t, i) => (
              <li key={`${t}-${i}`} aria-hidden={i >= TECNOLOGIAS.length ? true : undefined} className="list-none whitespace-nowrap text-[15px] font-semibold tracking-wide text-d7-muted">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
};

const SIMULADORES = [
  { icon: <Cloud />, t: 'Backup em Nuvem', d: 'Escolha o espaço e veja o valor mensal.', to: LINKS.orcamentoBackup },
  { icon: <Server />, t: 'Servidor VPS', d: 'Monte processador, memória e disco.', to: LINKS.orcamentoVps },
  { icon: <Calculator />, t: 'Locação de Servidor Dell', d: 'Configure o servidor e a modalidade.', to: LINKS.orcamentoServidores },
  { icon: <Headset />, t: 'Suporte de TI Mensal', d: 'Calcule pelo número de equipamentos.', to: LINKS.orcamentoSuporte },
];

/** Calculadoras em destaque: leva direto para as simulações de orçamento. */
export const SimuladoresDestaque = () => (
  <Section id="calculadoras" alt>
    <SectionHead eyebrow="Calculadoras" title="Simule o valor em poucos cliques" sub="Monte o serviço do seu jeito e veja uma estimativa na hora. A proposta final é confirmada pela equipe Delta7." />
    <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
      {SIMULADORES.map((x, i) => (
        <Reveal key={x.t} delay={i * 0.05}>
          <Tilt3D max={6}>
            <Link to={x.to} className={`${cardCls} group flex h-full flex-col p-6 transition-colors hover:border-d7-orange/50 [transform-style:preserve-3d]`}>
              <IconBox icon={x.icon} className="mb-4 [transform:translateZ(24px)]" />
              <h3 className="mb-1.5 text-lg font-bold [transform:translateZ(14px)]">{x.t}</h3>
              <p className="mb-4 text-[15px] text-d7-soft">{x.d}</p>
              <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-d7-orange-t">
                Simular <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </Tilt3D>
        </Reveal>
      ))}
    </div>
  </Section>
);
