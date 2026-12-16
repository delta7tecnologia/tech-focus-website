import { ArrowRight, DatabaseBackup, Headphones, Server, Stethoscope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal, Section, SectionHead } from './ui';

const ITENS = [
  { slug: 'diagnostico-gratis', icon: Stethoscope, t: 'Diagnóstico gratuito', d: 'Descubra o que está em risco na TI da sua empresa, sem custo e sem compromisso.', destaque: true },
  { slug: 'suporte', icon: Headphones, t: 'Suporte de TI mensal', d: 'Chamados ilimitados, antivírus, backup e monitoramento a partir de R$ 225/mês.' },
  { slug: 'backup', icon: DatabaseBackup, t: 'Backup em nuvem', d: 'Cópia diária automática e criptografada, com monitoramento 24/7.' },
  { slug: 'servidores', icon: Server, t: 'Servidores Dell e VPS', d: 'Locação, compra ou VPS, com instalação e suporte da equipe.' },
];

/** Atalhos da home para as páginas de venda. */
const OfertasHome = () => (
  <Section>
    <SectionHead eyebrow="Comece por aqui" title="Escolha o que a sua empresa precisa agora" />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {ITENS.map((i, k) => (
        <Reveal key={i.slug} delay={k * 0.05} className="h-full">
          <Link
            to={`/oferta/${i.slug}`}
            className={`group flex h-full flex-col rounded-2xl border p-6 transition-colors hover:border-d7-orange ${i.destaque ? 'border-2 border-d7-orange bg-d7-card' : 'border-d7-line bg-d7-card'}`}
          >
            <i.icon className="mb-3 h-7 w-7 text-d7-orange-t" aria-hidden="true" />
            <h3 className="mb-1.5 text-lg font-bold">{i.t}</h3>
            <p className="mb-4 text-[15px] text-d7-soft">{i.d}</p>
            <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-d7-orange-t">
              Ver oferta <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </Reveal>
      ))}
    </div>
  </Section>
);

export default OfertasHome;
