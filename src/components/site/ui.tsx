// Peças visuais das páginas públicas — identidade do Catálogo Delta7 (navy + laranja).
import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { CheckCircle2, MapPin, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import PageTransition from '@/components/PageTransition';
import Breadcrumbs from '@/components/Breadcrumbs';
import { CONTATO, wa } from './constants';
import { useBloco, useConteudoPronto } from '@/conteudo/ConteudoProvider';
import { rico } from '@/conteudo/Rico';
import { FaixaNatal, Neve } from '@/conteudo/Natal';
import { usePrefersReducedMotion } from '@/components/3d/hooks';
import { HeroStage, usaCena3D } from '@/components/3d/HeroStage';
import { HeroBackdrop } from '@/components/3d/Parallax';
import { useAplicaTemaSite } from './tema';

export const Container = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div className={cn('mx-auto w-full max-w-[1180px] px-4 sm:px-6', className)}>{children}</div>
);

/** Moldura de toda página pública: topo, conteúdo, rodapé e botão do WhatsApp. */
export const PublicPage = ({ children }: { children: React.ReactNode }) => {
  // Espera o conteúdo do painel (no máximo ~1,5 s) para não piscar o texto antigo.
  const pronto = useConteudoPronto();
  useAplicaTemaSite();
  if (!pronto) return <div className="min-h-screen bg-d7-bg" aria-busy="true" />;
  return (
    <PageTransition>
      <div className="relative min-h-screen bg-d7-bg font-inter text-d7-fg antialiased">
        <Neve />
        <Navigation />
        <main id="conteudo">{children}</main>
        <Footer />
        <WhatsAppButton />
        <FaixaNatal />
      </div>
    </PageTransition>
  );
};

export const Reveal = ({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) => (
  <motion.div
    className={className}
    style={{ transformPerspective: 900 }}
    initial={{ opacity: 0, y: 24, rotateX: 9 }}
    whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

export const Section = ({
  id, alt, className, children,
}: { id?: string; alt?: boolean; className?: string; children: React.ReactNode }) => (
  <section id={id} className={cn('scroll-mt-20 py-14 sm:py-20', alt ? 'bg-d7-bg2' : 'bg-d7-bg', className)}>
    <Container>{children}</Container>
  </section>
);

export const Eyebrow = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={cn('mb-2.5 block text-sm font-semibold uppercase tracking-[0.08em] text-d7-orange-t', className)}>{children}</span>
);

export const SectionHead = ({
  eyebrow, title, sub, align = 'center', className,
}: { eyebrow?: string; title: React.ReactNode; sub?: React.ReactNode; align?: 'center' | 'left'; className?: string }) => (
  <Reveal className={cn('mb-10', align === 'center' && 'mx-auto max-w-3xl text-center', className)}>
    {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
    <h2 className="mb-3 text-[28px] font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[40px]">{title}</h2>
    {sub && <p className="text-[17px] text-d7-soft">{sub}</p>}
  </Reveal>
);

type BtnVariant = 'orange' | 'line' | 'sky' | 'wa' | 'white' | 'muted';
const btnVariants: Record<BtnVariant, string> = {
  orange: 'bg-d7-orange text-white hover:bg-d7-orange-d',
  sky: 'bg-d7-sky text-white hover:bg-d7-sky-d',
  wa: 'bg-d7-wa text-white hover:bg-green-700',
  line: 'border border-d7-line2 bg-transparent text-d7-fg hover:bg-d7-card',
  white: 'bg-white text-d7-orange-d hover:bg-orange-50',
  muted: 'bg-d7-line text-d7-fg hover:bg-d7-line2',
};

export const Btn = ({
  href, to, variant = 'orange', size = 'md', className, children, external,
}: {
  href?: string; to?: string; variant?: BtnVariant; size?: 'sm' | 'md';
  className?: string; children: React.ReactNode; external?: boolean;
}) => {
  const cls = cn(
    'inline-flex items-center justify-center gap-2.5 rounded-[10px] text-center font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-d7-orange-t focus-visible:ring-offset-2 focus-visible:ring-offset-d7-bg [&_svg]:h-[18px] [&_svg]:w-[18px] [&_svg]:shrink-0',
    size === 'sm' ? 'px-4 py-2.5 text-sm' : 'px-[22px] py-[13px] text-[15px]',
    btnVariants[variant],
    className,
  );
  if (to) return <Link to={to} className={cls}>{children}</Link>;
  const isExternal = external ?? (href?.startsWith('http') ?? false);
  return (
    <a href={href} className={cls} {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  );
};

export const CheckList = ({
  items, cols = 1, className, tone = 'check',
}: { items: string[]; cols?: 1 | 2; className?: string; tone?: 'check' | 'orange' }) => (
  <ul className={cn('grid gap-x-5 gap-y-3', cols === 2 && 'sm:grid-cols-2', className)}>
    {items.map((it, i) => (
      <li key={i} className="flex items-start gap-2.5 text-[15px]">
        <CheckCircle2 className={cn('mt-0.5 h-[18px] w-[18px] shrink-0', tone === 'check' ? 'text-d7-check' : 'text-d7-orange-t')} />
        <span>{it}</span>
      </li>
    ))}
  </ul>
);

export const IconBox = ({
  icon, tone = 'ember', size = 'md', className,
}: { icon: React.ReactNode; tone?: 'ember' | 'orange' | 'sky'; size?: 'md' | 'lg'; className?: string }) => (
  <div
    className={cn(
      'grid shrink-0 place-items-center',
      size === 'lg' ? 'h-14 w-14 rounded-xl [&_svg]:h-7 [&_svg]:w-7' : 'h-[46px] w-[46px] rounded-[11px] [&_svg]:h-[23px] [&_svg]:w-[23px]',
      tone === 'ember' && 'bg-d7-ember text-d7-orange-t',
      tone === 'orange' && 'bg-d7-orange text-white',
      tone === 'sky' && 'bg-d7-sky text-white',
      className,
    )}
  >
    {icon}
  </div>
);

export const Tag = ({ children, tone = 'orange' }: { children: React.ReactNode; tone?: 'orange' | 'sky' | 'blue' | 'green' }) => (
  <span
    className={cn(
      'inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-semibold',
      tone === 'orange' && 'bg-d7-orange/15 text-d7-orange-t',
      tone === 'sky' && 'bg-d7-sky/15 text-d7-sky-t',
      tone === 'blue' && 'bg-d7-sky/15 text-d7-sky-t',
      tone === 'green' && 'bg-d7-check/15 text-d7-check',
    )}
  >
    {children}
  </span>
);

export const cardCls = 'rounded-2xl border border-d7-line bg-d7-card';

/** Formato "A" laranja do logo, usado no canto dos heros. Gira e sobe de leve ao rolar a página. */
export const AShape = ({ className }: { className?: string }) => {
  const { scrollY } = useScroll();
  const reduz = usePrefersReducedMotion();
  const y = useTransform(scrollY, [0, 700], reduz ? [0, 0] : [0, -90]);
  const rotateY = useTransform(scrollY, [0, 700], reduz ? [0, 0] : [-14, 16]);
  return (
    <motion.div
      aria-hidden="true"
      className={cn('pointer-events-none absolute bg-d7-orange', className)}
      style={{ clipPath: 'polygon(50% 0,100% 100%,78% 100%,50% 46%,22% 100%,0 100%)', y, rotateY, transformPerspective: 900 }}
    />
  );
};

export const LocPill = ({ children = CONTATO.local }: { children?: React.ReactNode }) => (
  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-d7-orange/35 bg-d7-orange/[0.08] px-4 py-1.5 text-[15px] text-d7-orange-t">
    <MapPin className="h-4 w-4" />
    {children}
  </div>
);

/** Topo das páginas internas. */
export const PageHero = ({
  eyebrow, title, lead, actions, children, compact, crumbs, rack3d,
}: {
  eyebrow?: React.ReactNode; title: React.ReactNode; lead?: React.ReactNode;
  actions?: React.ReactNode; children?: React.ReactNode; compact?: boolean;
  crumbs?: { label: string; href?: string }[]; rack3d?: boolean;
}) => {
  const cena = React.useMemo(() => !!rack3d && usaCena3D(), [rack3d]);
  return (
  <section className={cn('relative overflow-hidden bg-d7-bg pt-[104px]', compact ? 'pb-12' : 'pb-16 sm:pb-20')}>
    {cena && <HeroBackdrop />}
    <AShape className="-bottom-10 -right-16 h-[260px] w-[220px] opacity-10 sm:h-[380px] sm:w-[330px] sm:opacity-25" />
    <Container className="relative z-[1]">
      <div className={cn(cena && 'grid items-center gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]')}>
      <div>
      {crumbs && <Breadcrumbs items={crumbs} />}
      {eyebrow && <LocPill>{eyebrow}</LocPill>}
      <h1 className="mb-5 max-w-[860px] text-[34px] font-extrabold leading-[1.08] tracking-[-0.02em] sm:text-5xl lg:text-[56px] [&_em]:not-italic [&_em]:text-d7-orange">
        {title}
      </h1>
      {lead && <p className="mb-7 max-w-[720px] text-[17px] text-d7-soft sm:text-xl [&_b]:text-d7-fg">{lead}</p>}
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
      {cena && <HeroStage className="h-[320px] sm:h-[400px] lg:h-[520px] lg:-mx-8 [mask-image:radial-gradient(ellipse_72%_70%_at_50%_50%,#000_58%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_72%_70%_at_50%_50%,#000_58%,transparent_100%)]" />}
      </div>
      {children}
    </Container>
  </section>
  );
};

export const Stats = ({ items, className }: { items: { v: string; l: string }[]; className?: string }) => (
  <div className={cn('mt-12 grid max-w-[880px] grid-cols-2 gap-4 md:grid-cols-4', className)}>
    {items.map((s, i) => (
      <div key={i} className="rounded-xl border border-d7-line bg-d7-card px-5 py-4">
        <b className="block text-[26px] leading-tight text-d7-orange-t">{rico(s.v)}</b>
        <span className="text-sm text-d7-soft">{s.l}</span>
      </div>
    ))}
  </div>
);

/** Bloco laranja "Diagnóstico de TI gratuito" (catálogo, pág. 12). */
export const DiagnosticoCta = () => {
  const c = useBloco('blocos.diagnostico');
  return (
    <section className="border-y border-d7-line bg-d7-bg2 py-16 sm:py-[72px]">
      <Container className="grid items-center gap-9 lg:grid-cols-2">
        <Reveal>
          {c.selo && <span className="mb-2.5 block text-sm font-semibold uppercase tracking-[0.08em] text-d7-orange-t">{c.selo}</span>}
          <h2 className="mb-3.5 text-[30px] font-extrabold leading-[1.12] sm:text-[44px] [&_em]:not-italic [&_em]:text-d7-orange">{rico(c.titulo)}</h2>
          <p className="mb-5 text-lg text-d7-soft [&_a]:text-d7-orange-t">{rico(c.texto)}</p>
          <ul className="grid gap-2.5 font-medium">
            {c.itens.map((t: string, i: number) => (
              <li key={i} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-d7-orange-t" />
                {t}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1} className="rounded-[18px] border border-d7-orange/40 bg-d7-card p-7 shadow-[0_20px_50px_rgb(var(--d7-shadow)/0.25)]">
          <h3 className="text-xl font-bold">{c.card_titulo}</h3>
          <a href={wa(c.msg)} target="_blank" rel="noopener noreferrer" className="my-1 block text-[28px] font-extrabold text-d7-orange-t sm:text-[34px]">
            {CONTATO.whatsapp}
          </a>
          <p className="text-[15px] text-d7-soft">
            <a href={`mailto:${CONTATO.email}`} className="font-bold text-d7-orange-t">{CONTATO.email}</a>
          </p>
          {CONTATO.instagram && (
            <p className="text-[15px] text-d7-soft">
              Instagram{' '}
              <a href={CONTATO.instagramUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-d7-orange-t">
                {CONTATO.instagram}
              </a>
            </p>
          )}
          <p className="text-[15px] text-d7-soft">{CONTATO.rua}, {CONTATO.bairro}</p>
          <Btn variant="wa" className="mt-5 w-full" href={wa(c.msg)}>
            <MessageCircle />
            {c.botao}
          </Btn>
        </Reveal>
      </Container>
    </section>
  );
};
