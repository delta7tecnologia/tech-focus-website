import React from 'react';
import { ExternalLink, MessageCircle } from 'lucide-react';
import { Btn, CheckList, DiagnosticoCta, PageHero, PublicPage, Reveal, Section, SectionHead, Stats } from '@/components/site/ui';
import { FeatureGrid } from '@/components/site/cards';
import { LINKS, wa } from '@/components/site/constants';
import SeoBloco from '@/conteudo/SeoBloco';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { rico } from '@/conteudo/Rico';
import { comIcone } from '@/conteudo/icones';

const PontoEletronico = () => {
  const h = useBloco('ponto.hero');
  const f = useBloco('ponto.recursos');
  const p = useBloco('ponto.porque');
  const WHATS = wa(h.msg);
  return (
    <PublicPage>
      <SeoBloco secao="ponto.seo" />
      <PageHero
        crumbs={[{ label: 'Soluções', href: '/solucoes' }, { label: 'Ponto Eletrônico' }]}
        eyebrow={h.eyebrow}
        title={rico(h.titulo)}
        lead={rico(h.texto)}
        actions={
          <>
            <Btn href={WHATS}><MessageCircle /> {h.botao1}</Btn>
            <Btn variant="line" href={LINKS.ponto}><ExternalLink /> {h.botao2}</Btn>
          </>
        }
      >
        <Stats items={h.numeros} />
      </PageHero>

      <Section alt>
        <SectionHead eyebrow={f.eyebrow} title={rico(f.titulo)} sub={rico(f.sub)} />
        <FeatureGrid items={comIcone(f.itens as { icone: string; t: string; d: string }[])} />
      </Section>

      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="grid grid-cols-2 gap-4">
            {comIcone(p.quadros as { icone: string; t: string }[]).map((c, i) => (
              <div key={i} className="rounded-[14px] border border-d7-line bg-d7-card p-6 text-center">
                <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-xl bg-d7-ember text-d7-orange-t [&_svg]:h-7 [&_svg]:w-7">{c.icon}</span>
                <b className="font-semibold">{c.t}</b>
              </div>
            ))}
          </div>
          <Reveal>
            <SectionHead align="left" className="mb-6" eyebrow={p.eyebrow} title={rico(p.titulo)} />
            <CheckList className="mb-7" items={p.itens} />
            <div className="flex flex-wrap gap-3">
              <Btn href={WHATS}><MessageCircle /> {p.botao1}</Btn>
              <Btn variant="line" href={LINKS.ponto}><ExternalLink /> {p.botao2}</Btn>
            </div>
          </Reveal>
        </div>
      </Section>

      <DiagnosticoCta />
    </PublicPage>
  );
};

export default PontoEletronico;
