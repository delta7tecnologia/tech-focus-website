import React from 'react';
import { CheckList, Eyebrow, Reveal, Section } from '@/components/site/ui';
import { LINKS } from '@/components/site/constants';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { imagemSegura, rico } from '@/conteudo/Rico';
import { iconeDe } from '@/conteudo/icones';
import GaleriaEquipe from '@/components/site/GaleriaEquipe';

/** Quem somos: Dell Expert Elite, números e a estrutura física em Paragominas. */
const About = () => {
  const c = useBloco('inicio.sobre');
  const marca = useBloco('geral.marca');
  const fotos = (c.fotos as { url: string; alt: string }[]).filter((f) => imagemSegura(f.url));
  const selo = imagemSegura(marca.selo_dell);
  return (
    <Section id="about" alt>
      <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          {selo && <img src={selo} alt="Dell Expert Network" loading="lazy" className="mb-5 h-14 w-auto rounded-[10px] bg-white px-3 py-2" />}
          <h2 className="mb-3 text-[28px] font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[40px] [&_em]:not-italic [&_em]:text-d7-orange">
            {rico(c.titulo)}
          </h2>
          <p className="mb-5 text-[17px] text-d7-soft">{rico(c.texto)}</p>
          <CheckList tone="orange" items={c.lista} />
        </Reveal>
        <div className="grid grid-cols-2 gap-4">
          {(c.numeros as Record<string, string>[]).map((k, i) => {
            const Icon = iconeDe(k.icone);
            return (
              <Reveal key={i} delay={i * 0.05}>
                <div className="h-full rounded-[14px] border border-d7-line bg-d7-card p-5 sm:p-6">
                  <span className="mb-3.5 block text-d7-orange-t [&_svg]:h-[26px] [&_svg]:w-[26px]"><Icon /></span>
                  <b className="block text-[22px]">{k.v}</b>
                  <span className="text-sm text-d7-soft">{k.l}</span>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>

      {fotos.length > 0 && (
        <>
          <div className="mb-[18px] mt-14 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow className="mb-1">{c.fotos_eyebrow}</Eyebrow>
              <h3 className="text-[22px] font-bold">{c.fotos_titulo}</h3>
            </div>
            <a href={LINKS.rota} target="_blank" rel="noopener noreferrer" className="font-semibold text-d7-orange-t">
              {c.fotos_link}
            </a>
          </div>
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            {fotos.map((f, i) => (
              <img
                key={i}
                src={imagemSegura(f.url)!}
                alt={f.alt || ''}
                loading="lazy"
                width={720}
                height={540}
                className="aspect-[4/3] w-full rounded-[14px] border border-d7-line object-cover"
              />
            ))}
          </div>
        </>
      )}

      <GaleriaEquipe />
    </Section>
  );
};

export default About;
