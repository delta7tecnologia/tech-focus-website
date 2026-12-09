import React from 'react';
import { Calculator, ExternalLink, MessageCircle } from 'lucide-react';
import { Btn, CheckList, DiagnosticoCta, PageHero, PublicPage, Reveal, Section, SectionHead, Stats } from '@/components/site/ui';
import { FeatureGrid } from '@/components/site/cards';
import { LINKS, wa } from '@/components/site/constants';
import SeoBloco from '@/conteudo/SeoBloco';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { rico } from '@/conteudo/Rico';
import { comIcone } from '@/conteudo/icones';

const BackupNuvem = () => {
  const h = useBloco('backup.hero');
  const r = useBloco('backup.riscos');
  const f = useBloco('backup.recursos');
  const p = useBloco('backup.portal');
  const c = useBloco('backup.passos');
  return (
    <PublicPage>
      <SeoBloco secao="backup.seo" />
      <PageHero
        crumbs={[{ label: 'Soluções', href: '/solucoes' }, { label: 'Backup em Nuvem' }]}
        eyebrow={h.eyebrow}
        title={rico(h.titulo)}
        lead={rico(h.texto)}
        actions={
          <>
            <Btn to={LINKS.orcamentoBackup}><Calculator /> {h.botao1}</Btn>
            <Btn variant="line" href={LINKS.backup}><ExternalLink /> {h.botao2}</Btn>
          </>
        }
      >
        <Stats items={h.numeros} />
      </PageHero>

      <Section alt>
        <SectionHead eyebrow={r.eyebrow} title={rico(r.titulo)} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {comIcone(r.itens as { icone: string; t: string }[]).map((d, i) => (
            <div key={i} className="flex h-full items-start gap-3.5 rounded-xl border border-d7-line bg-d7-card p-5 text-d7-soft [&_svg]:mt-0.5 [&_svg]:h-[22px] [&_svg]:w-[22px] [&_svg]:shrink-0 [&_svg]:text-d7-orange">
              {d.icon}<span>{d.t}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow={f.eyebrow} title={rico(f.titulo)} sub={rico(f.sub)} />
        <FeatureGrid items={comIcone(f.itens as { icone: string; t: string; d: string }[])} />
      </Section>

      <Section alt>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <SectionHead align="left" className="mb-6" eyebrow={p.eyebrow} title={rico(p.titulo)} />
            <CheckList className="mb-7" items={p.itens} cols={2} />
            <div className="flex flex-wrap gap-3">
              <Btn href={LINKS.backup}><ExternalLink /> {p.botao1}</Btn>
              <Btn variant="line" href={wa(p.msg)}><MessageCircle /> {p.botao2}</Btn>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="rounded-2xl border border-d7-line bg-d7-card p-5 shadow-[0_20px_60px_rgba(0,0,0,0.35)]" aria-hidden="true">
              <div className="mb-4 flex items-center justify-between text-sm text-d7-muted">
                <b className="text-base text-d7-fg">{(LINKS.backup || '').replace(/^https?:\/\//, '').replace(/\/$/, '')}</b>
                <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-d7-check"><span className="h-2 w-2 rounded-full bg-d7-check" />Protegido</span>
              </div>
              <div className="mb-4 grid grid-cols-3 gap-2.5">
                {[{ l: 'Servidores', v: '3' }, { l: 'Último backup', v: '02:14' }, { l: 'Sucesso', v: '30/30' }].map((x) => (
                  <div key={x.l} className="rounded-[10px] border border-d7-line bg-d7-card2 p-3">
                    <span className="block text-xs text-d7-muted">{x.l}</span>
                    <b className="text-lg sm:text-xl">{x.v}</b>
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
        <SectionHead eyebrow={c.eyebrow} title={rico(c.titulo)} />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {comIcone(c.passos as { icone: string; t: string; d: string }[]).map((x, i) => (
            <li key={i} className="list-none text-center">
              <div className="relative mx-auto mb-3.5 grid h-[72px] w-[72px] place-items-center rounded-2xl bg-d7-ember text-d7-orange-t [&_svg]:h-7 [&_svg]:w-7">
                {x.icon}
                <b className="absolute -right-2 -top-2 grid h-[26px] w-[26px] place-items-center rounded-full bg-d7-orange text-[13px] text-white">{i + 1}</b>
              </div>
              <h3 className="mb-1.5 font-bold">{x.t}</h3>
              <p className="text-[15px] text-d7-soft">{x.d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex justify-center">
          <Btn to={LINKS.orcamentoBackup}><Calculator /> {c.botao}</Btn>
        </div>
      </Section>

      <DiagnosticoCta />
    </PublicPage>
  );
};

export default BackupNuvem;
