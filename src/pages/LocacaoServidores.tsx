import React from 'react';
import { Calculator, MessageCircle, ShoppingCart } from 'lucide-react';
import { Btn, CheckList, DiagnosticoCta, PageHero, PublicPage, Reveal, Section, SectionHead } from '@/components/site/ui';
import { FeatureGrid, FeatureCard } from '@/components/site/cards';
import { LINKS, wa } from '@/components/site/constants';
import SeoBloco from '@/conteudo/SeoBloco';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { imagemSegura, rico } from '@/conteudo/Rico';
import { comIcone } from '@/conteudo/icones';
import { Tilt3D } from '@/components/3d/Tilt3D';

const LocacaoServidores = () => {
  const h = useBloco('locacao.hero');
  const inc = useBloco('locacao.incluso');
  const u = useBloco('locacao.usos');
  const p = useBloco('locacao.porque');
  const selo = imagemSegura(useBloco('geral.marca').selo_dell);
  return (
    <PublicPage>
      <SeoBloco secao="locacao.seo" />
      <PageHero
        rack3d
        crumbs={[{ label: 'Soluções', href: '/solucoes' }, { label: 'Locação de Servidores' }]}
        eyebrow={h.eyebrow}
        title={rico(h.titulo)}
        lead={rico(h.texto)}
        actions={
          <>
            <Btn to={LINKS.orcamentoServidores}><Calculator /> {h.botao1}</Btn>
            <Btn variant="line" href={wa(h.msg)}><MessageCircle /> {h.botao2}</Btn>
            <Btn variant="line" href="#comprar" external={false}>{h.botao3}</Btn>
          </>
        }
      >
        {(h.selo_texto || selo) && (
          <div className="mt-10 inline-flex items-center gap-4 rounded-2xl bg-white px-5 py-3.5 text-slate-900">
            {selo && <img src={selo} alt="Dell Expert Network" className="h-9 w-auto" />}
            <span className="border-l border-slate-200 pl-4 text-left">
              <span className="block text-[11px] uppercase tracking-wider text-slate-500">{h.selo_rotulo}</span>
              <b className="text-sm">{h.selo_texto}</b>
            </span>
          </div>
        )}
      </PageHero>

      <Section alt>
        <SectionHead eyebrow={inc.eyebrow} title={rico(inc.titulo)} sub={rico(inc.sub)} />
        <FeatureGrid items={comIcone(inc.itens as { icone: string; t: string; d: string }[])} />
      </Section>

      <Section>
        <SectionHead eyebrow={u.eyebrow} title={rico(u.titulo)} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {comIcone(u.itens as { icone: string; t: string; d: string }[]).map((x, i) => (
            <Tilt3D key={i} max={6}>
              <div className="h-full rounded-[14px] border border-d7-line bg-d7-card p-6 [transform-style:preserve-3d]">
                <span className="mb-3 block text-d7-orange-t [transform:translateZ(22px)] [&_svg]:h-7 [&_svg]:w-7">{x.icon}</span>
                <h3 className="mb-1 font-bold [transform:translateZ(12px)]">{x.t}</h3>
                <p className="text-sm text-d7-soft">{x.d}</p>
              </div>
            </Tilt3D>
          ))}
        </div>
      </Section>

      <Section alt>
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <Reveal>
            <SectionHead align="left" className="mb-6" eyebrow={p.eyebrow} title={rico(p.titulo)} />
            <CheckList className="mb-7" items={p.itens} />
            <Btn to={LINKS.orcamentoServidores}><Calculator /> {p.botao}</Btn>
          </Reveal>
          <div id="comprar" className="scroll-mt-24">
            <FeatureCard
              icon={<ShoppingCart />}
              tone="ember"
              tag={p.compra_tag}
              tagTone="blue"
              title={p.compra_titulo}
              desc={rico(p.compra_desc)}
              items={p.compra_itens}
              actions={<Btn href={wa(p.compra_msg)}><MessageCircle /> {p.compra_botao}</Btn>}
            />
          </div>
        </div>
      </Section>

      <DiagnosticoCta />
    </PublicPage>
  );
};

export default LocacaoServidores;
