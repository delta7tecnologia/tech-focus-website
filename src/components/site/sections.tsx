// Seções reaproveitadas entre a página inicial e as páginas internas.
// Textos editáveis em Admin > Conteúdo do site > Blocos que aparecem em várias páginas.
import React from 'react';
import {
  Calculator, Cloud, LayoutDashboard, MessageCircle, Server, Package, ShoppingCart, TrendingUp, CircleCheck,
} from 'lucide-react';
import { Btn, Reveal, Section, SectionHead } from './ui';
import { FeatureCard } from './cards';
import { LINKS, wa } from './constants';
import { cn } from '@/lib/utils';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { rico } from '@/conteudo/Rico';
import { iconeDe } from '@/conteudo/icones';

export const CarrosChefe = ({ id = 'nuvem' }: { id?: string }) => {
  const c = useBloco('blocos.carros');
  return (
    <Section id={id}>
      <SectionHead eyebrow={c.eyebrow} title={rico(c.titulo)} sub={rico(c.sub)} />
      <div className="grid gap-[22px] lg:grid-cols-2">
        <Reveal>
          <FeatureCard
            icon={<Cloud />}
            tag={c.backup_tag}
            title={c.backup_titulo}
            desc={rico(c.backup_desc)}
            items={c.backup_itens}
            idealIcon={<LayoutDashboard />}
            ideal={c.backup_ideal ? rico(c.backup_ideal) : undefined}
            actions={
              <>
                <Btn to={LINKS.orcamentoBackup}><Calculator /> {c.backup_botao1}</Btn>
                <Btn variant="line" to="/backup-nuvem">{c.backup_botao2}</Btn>
              </>
            }
          />
        </Reveal>
        <Reveal delay={0.08}>
          <FeatureCard
            icon={<Server />}
            tone="sky"
            tag={c.vps_tag}
            tagTone="sky"
            title={c.vps_titulo}
            desc={rico(c.vps_desc)}
            items={c.vps_itens}
            idealIcon={<Server />}
            ideal={c.vps_ideal ? rico(c.vps_ideal) : undefined}
            actions={
              <>
                <Btn variant="sky" to={LINKS.orcamentoVps}><Calculator /> {c.vps_botao1}</Btn>
                <Btn variant="line" href={wa(c.vps_msg)}>{c.vps_botao2}</Btn>
              </>
            }
          />
        </Reveal>
      </div>
    </Section>
  );
};

export const ServidoresDell = ({ alt = true }: { alt?: boolean }) => {
  const c = useBloco('blocos.servidores_dell');
  return (
    <Section id="servidores" alt={alt}>
      <SectionHead eyebrow={c.eyebrow} title={rico(c.titulo)} sub={rico(c.sub)} />
      <div className="grid gap-[22px] lg:grid-cols-2">
        <Reveal>
          <FeatureCard
            icon={<Package />}
            tone="ember"
            tag={c.loc_tag}
            title={c.loc_titulo}
            desc={rico(c.loc_desc)}
            items={c.loc_itens}
            idealIcon={<TrendingUp />}
            ideal={c.loc_ideal ? rico(c.loc_ideal) : undefined}
            actions={
              <>
                <Btn to={LINKS.orcamentoServidores}><Calculator /> {c.loc_botao1}</Btn>
                <Btn variant="line" href={wa(c.loc_msg)}><MessageCircle /> {c.loc_botao2}</Btn>
                <Btn variant="line" to="/locacao-servidores">{c.loc_botao3}</Btn>
              </>
            }
          />
        </Reveal>
        <Reveal delay={0.08}>
          <FeatureCard
            icon={<ShoppingCart />}
            tone="ember"
            tag={c.venda_tag}
            tagTone="blue"
            title={c.venda_titulo}
            desc={rico(c.venda_desc)}
            items={c.venda_itens}
            idealIcon={<Server />}
            ideal={c.venda_ideal ? rico(c.venda_ideal) : undefined}
            actions={<Btn href={wa(c.venda_msg)}><MessageCircle /> {c.venda_botao}</Btn>}
          />
        </Reveal>
      </div>
    </Section>
  );
};

export const PlanosSuporte = ({ alt = true, id = 'planos', titulo }: { alt?: boolean; id?: string; titulo?: string }) => {
  const c = useBloco('blocos.planos');
  const planos = c.planos as { nome: string; faixa: string; preco: string; destaque?: boolean }[];
  return (
    <Section id={id} alt={alt}>
      <SectionHead eyebrow={c.eyebrow} title={rico(titulo ?? c.titulo)} sub={rico(c.sub)} />
      <div className={cn('mx-auto grid max-w-[1000px] gap-7 md:gap-5', planos.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2')}>
        {planos.map((p, i) => (
          <Reveal key={i} delay={i * 0.06}>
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
              <p className={cn('mt-5 text-xs font-bold uppercase tracking-[0.06em]', p.destaque ? 'text-slate-500' : 'text-d7-muted')}>{c.prefixo}</p>
              <p className="mb-5 mt-1 flex items-baseline gap-1">
                <small className="text-[17px] font-bold">R$</small>
                <b className="text-[46px] font-extrabold leading-none tracking-tight">{p.preco}</b>
                <span className={p.destaque ? 'text-slate-500' : 'text-d7-muted'}>/mês</span>
              </p>
              <ul className="mb-6 grid gap-2.5 text-[15px]">
                {(c.itens as string[]).map((it, j) => (
                  <li key={j} className="flex items-start gap-2.5">
                    <CircleCheck className={cn('mt-0.5 h-[18px] w-[18px] shrink-0', p.destaque ? 'text-d7-orange' : 'text-d7-check')} />
                    {it}
                  </li>
                ))}
              </ul>
              <Btn variant={p.destaque ? 'orange' : 'muted'} className="mt-auto w-full" href={wa(`Olá! Quero contratar o plano de suporte ${p.nome} (${p.faixa}).`)}>
                {c.botao}
              </Btn>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <Btn to={LINKS.orcamentoSuporte}><Calculator /> {c.simular}</Btn>
      </div>
      <p className="mt-5 text-center text-d7-muted">
        {c.rodape}{' '}
        <a href={wa('Olá! Tenho mais de 10 equipamentos e quero uma proposta personalizada de suporte.')} target="_blank" rel="noopener noreferrer" className="font-semibold text-d7-orange-t">
          {c.rodape_link}
        </a>
      </p>
    </Section>
  );
};

export const ComoFunciona = ({ alt = false, bloco = 'blocos.como_funciona' }: { alt?: boolean; bloco?: string }) => {
  const c = useBloco(bloco);
  const poucos = (c.passos as unknown[]).length <= 3;
  return (
    <Section alt={alt}>
      <SectionHead eyebrow={c.eyebrow} title={rico(c.titulo)} />
      <ol className={cn('grid gap-x-4 gap-y-8 text-center', poucos ? 'mx-auto max-w-[900px] sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6')}>
        {(c.passos as Record<string, string>[]).map((p, i) => {
          const Icon = iconeDe(p.icone);
          return (
            <li key={i} className="list-none">
              <Reveal delay={i * 0.05}>
                <div className="relative mx-auto mb-3.5 grid h-[72px] w-[72px] place-items-center rounded-2xl bg-d7-ember text-d7-orange-t [&_svg]:h-7 [&_svg]:w-7">
                  <Icon />
                  <b className="absolute -right-2 -top-2 grid h-[26px] w-[26px] place-items-center rounded-full bg-d7-orange text-[13px] text-white">{i + 1}</b>
                </div>
                <h3 className="mb-1.5 text-base font-bold">{p.t}</h3>
                <p className="text-sm text-d7-soft">{p.d}</p>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </Section>
  );
};
