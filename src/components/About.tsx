import React from 'react';
import { Clock, Smartphone, Activity, ShieldCheck } from 'lucide-react';
import dellLogo from '@/assets/dell-expert-network.png';
import foto1 from '@/assets/site/estrutura-1.webp';
import foto2 from '@/assets/site/estrutura-2.webp';
import foto3 from '@/assets/site/estrutura-3.webp';
import foto4 from '@/assets/site/estrutura-4.webp';
import { CheckList, Eyebrow, Reveal, Section } from '@/components/site/ui';
import { LINKS } from '@/components/site/constants';

const KPIS = [
  { icon: <Clock />, v: 'SLA 3h', l: 'média de atendimento no local' },
  { icon: <Smartphone />, v: 'App', l: 'chamados no celular' },
  { icon: <Activity />, v: '24/7', l: 'monitoramento de dispositivos' },
  { icon: <ShieldCheck />, v: 'Antivírus', l: 'gerenciado em todas as máquinas' },
];

const FOTOS = [
  { src: foto1, alt: 'Recepção da Delta7 com o logo na parede' },
  { src: foto2, alt: 'Recepção e estante da Delta7' },
  { src: foto3, alt: 'Sala técnica da Delta7 com bancadas de trabalho' },
  { src: foto4, alt: 'Bancada técnica da Delta7' },
];

/** Quem somos: Dell Expert Elite, números e a estrutura física em Paragominas. */
const About = () => (
  <Section id="about" alt>
    <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
      <Reveal>
        <img src={dellLogo} alt="Dell Expert Network" loading="lazy" className="mb-5 h-14 w-auto rounded-[10px] bg-white px-3 py-2" />
        <h2 className="mb-3 text-[28px] font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[40px]">
          A única Dell Expert Elite de Paragominas
        </h2>
        <p className="mb-5 text-[17px] text-d7-soft">
          Há mais de 10 anos ajudamos empresas do varejo, agronegócio, saúde e serviços a terem uma TI estável e
          segura. Você fala com quem está aqui, conhece a cidade e chega rápido.
        </p>
        <CheckList
          tone="orange"
          items={[
            'Atendimento presencial em toda Paragominas',
            'SLA acompanhado em painel e relatório mensal',
            'App mobile para abrir e acompanhar chamados',
            'Alerta automático de vulnerabilidades nos dispositivos',
          ]}
        />
      </Reveal>
      <div className="grid grid-cols-2 gap-4">
        {KPIS.map((k, i) => (
          <Reveal key={k.v} delay={i * 0.05}>
            <div className="h-full rounded-[14px] border border-d7-line bg-d7-card p-5 sm:p-6">
              <span className="mb-3.5 block text-d7-orange-t [&_svg]:h-[26px] [&_svg]:w-[26px]">{k.icon}</span>
              <b className="block text-[22px]">{k.v}</b>
              <span className="text-sm text-d7-soft">{k.l}</span>
            </div>
          </Reveal>
        ))}
      </div>
    </div>

    <div className="mb-[18px] mt-14 flex flex-wrap items-end justify-between gap-4">
      <div>
        <Eyebrow className="mb-1">Nossa estrutura</Eyebrow>
        <h3 className="text-[22px] font-bold">Escritório e sala técnica em Paragominas</h3>
      </div>
      <a href={LINKS.rota} target="_blank" rel="noopener noreferrer" className="font-semibold text-d7-orange-t">
        Venha nos visitar →
      </a>
    </div>
    <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
      {FOTOS.map((f) => (
        <img
          key={f.alt}
          src={f.src}
          alt={f.alt}
          loading="lazy"
          width={720}
          height={960}
          className="aspect-[4/3] w-full rounded-[14px] border border-d7-line object-cover"
        />
      ))}
    </div>
  </Section>
);

export default About;
