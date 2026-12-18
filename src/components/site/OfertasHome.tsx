import { ArrowRight, DatabaseBackup, Fingerprint, LayoutGrid, Server } from 'lucide-react';
import { Reveal, Section, SectionHead } from './ui';

const ITENS = [
  { to: '/lp/backup.html', icon: DatabaseBackup, t: 'Backup em nuvem', d: 'Cópia diária dos arquivos, criptografada, guardada fora da empresa. A partir de R$ 149/mês.', destaque: false, link: 'Ver o backup' },
  { to: '/oferta/servidores', icon: Server, t: 'Servidores Dell e VPS', d: 'Locação, compra ou VPS, com instalação e suporte da equipe.', destaque: false, link: 'Ver os servidores' },
  { to: '/ponto-eletronico', icon: Fingerprint, t: 'Ponto eletrônico', d: 'Ponto pelo celular, com reconhecimento facial, dentro da Portaria 671.', destaque: false, link: 'Ver o ponto' },
  { to: '/solucoes', icon: LayoutGrid, t: 'Todos os serviços', d: 'Redes, firewall, monitoramento, LGPD e o catálogo completo da Delta7.', destaque: false, link: 'Ver todos' },
];

/** Outros serviços, em cartões curtos, no fim da página inicial. */
const OfertasHome = () => (
  <Section>
    <SectionHead eyebrow="Além do suporte" title="Outros serviços da Delta7" />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {ITENS.map((i, k) => (
        <Reveal key={i.to} delay={k * 0.05} className="h-full">
          <a
            href={i.to}
            className={`group flex h-full flex-col rounded-2xl border p-6 transition-colors hover:border-d7-orange ${i.destaque ? 'border-2 border-d7-orange bg-d7-card' : 'border-d7-line bg-d7-card'}`}
          >
            <i.icon className="mb-3 h-7 w-7 text-d7-orange-t" aria-hidden="true" />
            <h3 className="mb-1.5 text-lg font-bold">{i.t}</h3>
            <p className="mb-4 text-[15px] text-d7-soft">{i.d}</p>
            <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-d7-orange-t">
              {i.link} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </a>
        </Reveal>
      ))}
    </div>
  </Section>
);

export default OfertasHome;
