import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, ExternalLink, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Btn, CheckList, IconBox, Tag, cardCls } from './ui';
import { wa } from './constants';
import type { ItemCatalogo } from './catalogo';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { linkSeguro, rico, troca } from '@/conteudo/Rico';
import { Tilt3D } from '@/components/3d/Tilt3D';

/** Card do catálogo (grade de serviços). */
export const ServiceCard = ({ s, compact }: { s: ItemCatalogo; compact?: boolean }) => {
  const Icon = s.icon;
  const b = useBloco('servicos.catalogo');
  const extra = s.link ? linkSeguro(s.link.url) : null;
  return (
    <Tilt3D>
    <article className={cn(cardCls, 'flex h-full flex-col p-[22px] transition-[border-color] duration-150 hover:border-d7-orange/45 [transform-style:preserve-3d]')}>
      <div className="mb-3.5 flex items-start justify-between gap-2.5 [transform:translateZ(26px)]">
        <IconBox icon={<Icon />} />
        {s.selo && <Tag>{s.selo}</Tag>}
      </div>
      <h3 className="mb-1.5 text-[19px] font-bold leading-snug [transform:translateZ(16px)]">{s.titulo}</h3>
      <p className="mb-3.5 text-[15px] text-d7-soft">{s.desc}</p>
      {!compact && (
        <ul className="mb-3.5 grid gap-2">
          {s.itens.map((it, i) => (
            <li key={i} className="flex gap-2 text-sm text-slate-200">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-d7-check" />
              {it}
            </li>
          ))}
        </ul>
      )}
      {s.link && extra && (
        <a href={extra} target="_blank" rel="noopener noreferrer" className="mb-3.5 inline-flex items-center gap-1.5 break-all text-sm font-semibold text-d7-orange-t">
          <ExternalLink className="h-3.5 w-3.5" /> {s.link.texto}
        </a>
      )}
      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        <Btn size="sm" className="flex-auto whitespace-nowrap" href={wa(troca(b.botao_msg, { servico: s.titulo }))}>
          <MessageCircle /> {b.botao_whats}
        </Btn>
        {s.orcamento ? (
          <Btn size="sm" variant="line" className="flex-auto whitespace-nowrap" to={s.orcamento}>
            <Calculator /> {b.botao_simular}
          </Btn>
        ) : s.pagina ? (
          <Btn size="sm" variant="line" className="flex-auto whitespace-nowrap" to={s.pagina}>
            {b.botao_pagina}
          </Btn>
        ) : null}
      </div>
    </article>
    </Tilt3D>
  );
};

/** Card grande (carros-chefe e servidores Dell). */
export const FeatureCard = ({
  icon, tone = 'orange', tag, tagTone = 'orange', title, desc, items, ideal, idealIcon, actions,
}: {
  icon: React.ReactNode; tone?: 'orange' | 'sky' | 'ember'; tag?: string; tagTone?: 'orange' | 'sky' | 'blue';
  title: React.ReactNode; desc: React.ReactNode; items: string[]; ideal?: React.ReactNode; idealIcon?: React.ReactNode; actions: React.ReactNode;
}) => (
  <Tilt3D max={5}>
  <article
    className={cn(
      cardCls,
      'flex h-full flex-col p-6 [transform-style:preserve-3d] sm:p-[30px]',
      tone === 'orange' && 'border-d7-orange/50',
      tone === 'sky' && 'border-d7-sky/50',
    )}
  >
    <div className="mb-4 flex items-center gap-4 [transform:translateZ(30px)]">
      <IconBox icon={icon} tone={tone} size="lg" />
      <div>
        {tag && <Tag tone={tagTone}>{tag}</Tag>}
        <h3 className="mt-1 text-[24px] font-bold leading-tight">{title}</h3>
      </div>
    </div>
    <p className="mb-5 text-[17px] text-d7-soft">{desc}</p>
    <CheckList items={items} cols={2} className="mb-6" />
    {ideal && (
      <div className="mt-auto flex items-center gap-3.5 rounded-xl border border-d7-line bg-d7-card2 px-4 py-3.5 text-[15px] text-d7-soft [&_b]:text-white">
        <span className={cn('shrink-0 [&_svg]:h-6 [&_svg]:w-6', tone === 'sky' ? 'text-d7-sky-t' : 'text-d7-orange-t')}>{idealIcon}</span>
        <span>{ideal}</span>
      </div>
    )}
    <div className="mt-[18px] flex flex-wrap gap-2.5 [transform:translateZ(18px)] [&>*]:flex-[1_1_200px]">{actions}</div>
  </article>
  </Tilt3D>
);

export const MoreLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} className="inline-flex items-center gap-1.5 font-semibold text-d7-orange-t hover:text-orange-300">
    {children} <ArrowRight className="h-4 w-4" />
  </Link>
);

/** Grade de recursos (ícone + título + texto) das páginas de produto. */
export const FeatureGrid = ({ items }: { items: { icon: React.ReactNode; t: string; d: string }[] }) => (
  <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
    {items.map((f, i) => (
      <Tilt3D key={i} max={6}>
        <div className={cn(cardCls, 'h-full p-6 [transform-style:preserve-3d]')}>
          <IconBox icon={f.icon} className="mb-4 [transform:translateZ(24px)]" />
          <h3 className="mb-1.5 text-lg font-bold [transform:translateZ(14px)]">{f.t}</h3>
          <p className="text-[15px] text-d7-soft">{rico(f.d)}</p>
        </div>
      </Tilt3D>
    ))}
  </div>
);
