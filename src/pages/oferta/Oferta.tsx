import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, MessageCircle, ShieldCheck, XCircle, Calculator, MapPin, Star, Headphones } from 'lucide-react';
import { Btn, Container, Eyebrow, PublicPage, Reveal, Section, SectionHead } from '@/components/site/ui';
import { PlanosSuporte } from '@/components/site/sections';
import Testimonials from '@/components/Testimonials';
import { CONTATO, wa } from '@/components/site/constants';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { rico } from '@/conteudo/Rico';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { evento } from '@/lib/rastreamento';
import { BarraFixa, FundoAnimado, PainelDiagnostico } from './efeitos';
import { FaixaTecnologias } from '@/components/site/destaques';
import { OFERTAS, ofertaPorSlug, type Oferta } from './ofertas';

/** "31/12/2026 23:59" → Date (null se inválida). */
export function lerPrazo(t: string): Date | null {
  const m = String(t || '').match(/^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] ?? 23), Number(m[5] ?? 59), 59);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function partesContagem(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

/** Origem do anúncio (utm) para a equipe saber de onde o contato veio. */
function origem(): string {
  try {
    const q = new URLSearchParams(window.location.search);
    const partes = ['utm_source', 'utm_campaign'].map((k) => q.get(k)).filter(Boolean);
    return partes.length ? partes.join(' / ') : '';
  } catch {
    return '';
  }
}

const p2 = (n: number) => String(n).padStart(2, '0');

const useCampanha = () => {
  const c = useBloco('geral.campanha');
  const prazo = useMemo(() => lerPrazo(c.prazo), [c.prazo]);
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    if (!prazo) return;
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, [prazo]);
  const restante = prazo ? prazo.getTime() - agora : null;
  const vencida = restante !== null && restante <= 0;
  const vagas = /^\d+$/.test(String(c.vagas || '').trim()) ? Number(c.vagas) : null;
  const ativa = !!c.ativo && !!String(c.texto || '').trim() && !vencida;
  return { ativa, texto: String(c.texto || '').trim(), restante, vagas };
};

const FaixaCampanha = () => {
  const c = useCampanha();
  if (!c.ativa) return null;
  const t = c.restante !== null ? partesContagem(c.restante) : null;
  return (
    <div className="border-b border-d7-orange/30 bg-d7-orange text-white" role="status">
      <Container className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 py-2.5 text-center text-sm font-semibold">
        <span>{c.texto}</span>
        {t && (
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="h-4 w-4" aria-hidden="true" />
            Termina em {t.d > 0 && `${t.d}d `}{p2(t.h)}:{p2(t.m)}:{p2(t.s)}
          </span>
        )}
        {c.vagas !== null && <span>{c.vagas === 1 ? 'Resta 1 vaga' : `Restam ${c.vagas} vagas`}</span>}
      </Container>
    </div>
  );
};

const FormContato = ({ oferta, aberto, onClose }: { oferta: Oferta; aberto: boolean; onClose: () => void }) => {
  const [nome, setNome] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [equip, setEquip] = useState('');
  const campo = 'w-full rounded-lg border border-d7-line2 bg-d7-card2 px-3 py-2.5 text-[15px] text-d7-fg placeholder:text-d7-muted focus:border-d7-orange focus:outline-none focus:ring-2 focus:ring-d7-orange/40';
  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const o = origem();
    const linhas = [
      oferta.msg,
      '',
      `Nome: ${nome.trim()}`,
      empresa.trim() ? `Empresa: ${empresa.trim()}` : '',
      equip.trim() ? `Equipamentos: ${equip.trim()}` : '',
      `Página: ${oferta.nome}${o ? ` (origem: ${o})` : ''}`,
    ].filter((x, i) => x !== '' || i === 1);
    evento('Lead', { content_name: oferta.nome });
    window.open(wa(linhas.join('\n')), '_blank', 'noopener,noreferrer');
    onClose();
  };
  return (
    <Dialog open={aberto} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md border-d7-line bg-d7-card text-d7-fg">
        <DialogHeader>
          <DialogTitle>Falar com a Delta7 no WhatsApp</DialogTitle>
          <DialogDescription className="text-d7-soft">Conte rapidinho sobre a sua empresa. A conversa abre no WhatsApp já com essas informações.</DialogDescription>
        </DialogHeader>
        <form onSubmit={enviar} className="space-y-3">
          <label className="block text-sm font-medium">Seu nome
            <input required value={nome} onChange={(e) => setNome(e.target.value)} className={`${campo} mt-1`} autoComplete="name" maxLength={80} />
          </label>
          <label className="block text-sm font-medium">Empresa
            <input value={empresa} onChange={(e) => setEmpresa(e.target.value)} className={`${campo} mt-1`} autoComplete="organization" maxLength={80} />
          </label>
          <label className="block text-sm font-medium">Quantos computadores tem hoje?
            <select value={equip} onChange={(e) => setEquip(e.target.value)} className={`${campo} mt-1`}>
              <option value="">Prefiro informar na conversa</option>
              <option>Até 3</option><option>4 a 6</option><option>7 a 10</option><option>Mais de 10</option>
            </select>
          </label>
          <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-d7-wa px-5 py-3 font-semibold text-white hover:bg-green-700">
            <MessageCircle className="h-5 w-5" /> Continuar no WhatsApp
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const Confianca = () => (
  <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-d7-soft">
    <li className="inline-flex items-center gap-2"><Star className="h-4 w-4 fill-d7-orange text-d7-orange" /> {CONTATO.googleNota} no Google · {CONTATO.googleTotal} avaliações</li>
    <li className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-d7-orange-t" /> Equipe em Paragominas</li>
    <li className="inline-flex items-center gap-2"><Headphones className="h-4 w-4 text-d7-orange-t" /> Monitoramento 24/7</li>
  </ul>
);

/** Textos da página: o que foi editado em Admin > Conteúdo > Páginas de venda, ou o padrão de ofertas.ts. */
function useOfertaEditavel(base: Oferta): Oferta {
  const c = useBloco(`oferta.${base.slug}`);
  return useMemo(() => {
    const s = (v: unknown, d: string) => (typeof v === 'string' && v.trim() ? v : d);
    const lista = (v: unknown, d: string[]) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()) as string[] : d);
    const itens = <T extends Record<string, string>>(v: unknown, d: T[]): T[] => (Array.isArray(v) ? (v as T[]) : d);
    return {
      ...base,
      selo: s(c.selo, base.selo), titulo: s(c.titulo, base.titulo), sub: s(c.sub, base.sub), cta: s(c.cta, base.cta), msg: s(c.msg, base.msg),
      dores: lista(c.dores, base.dores), depois: lista(c.depois, base.depois),
      inclui: itens(c.inclui, base.inclui), passos: itens(c.passos, base.passos), faq: itens(c.faq, base.faq),
    };
  }, [c, base]);
}

const Oferta = () => {
  const { slug } = useParams();
  const base = ofertaPorSlug(slug);
  const o = useOfertaEditavel(base);
  const camp = useCampanha();
  const [form, setForm] = useState(false);
  const abrir = () => { evento('Contact', { content_name: o.nome }); setForm(true); };

  useEffect(() => {
    const antes = document.title;
    document.title = `${o.nome} em Paragominas | Delta7 Tecnologia`;
    return () => { document.title = antes; };
  }, [o.nome]);

  return (
    <PublicPage>
      <div className="pt-[72px]"><FaixaCampanha /></div>
      <BarraFixa texto={`${o.nome}: ${camp.ativa && camp.texto ? camp.texto : 'sem custo e sem compromisso'}`} cta={o.cta} onClick={abrir} />

      {/* Topo: promessa + cartão de ação */}
      <section className="relative border-b border-d7-line bg-d7-bg py-12 sm:py-[72px]">
        <FundoAnimado />
        <Container className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal>
            <Eyebrow>{o.selo}</Eyebrow>
            <h1 className="d7-onda mb-5 text-[34px] font-extrabold leading-[1.08] tracking-tight sm:text-[48px] [&_em]:not-italic [&_em]:text-d7-orange-t">{rico(o.titulo)}</h1>
            <p className="mb-7 max-w-[56ch] text-lg text-d7-soft">{o.sub}</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={abrir} className="d7-anel d7-brilho inline-flex items-center justify-center gap-2.5 rounded-[10px] bg-d7-orange px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-d7-orange-d focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-d7-orange-t focus-visible:ring-offset-2 focus-visible:ring-offset-d7-bg">
                {o.cta} <ArrowRight className="h-5 w-5" />
              </button>
              {o.simulador && <Btn to={o.simulador.to} variant="line"><Calculator /> {o.simulador.texto}</Btn>}
            </div>
            <Confianca />
          </Reveal>
          <Reveal delay={0.08} className="rounded-2xl border border-d7-orange/40 bg-d7-card p-6 shadow-[0_20px_50px_rgb(var(--d7-shadow)/0.25)] sm:p-7">
            <h2 className="mb-1 text-xl font-bold">O que você recebe</h2>
            <p className="mb-4 text-sm text-d7-muted">{camp.ativa && camp.texto ? camp.texto : 'Sem compromisso para começar.'}</p>
            <ul className="mb-6 grid gap-3">
              {o.inclui.slice(0, 5).map((i) => (
                <li key={i.t} className="flex items-start gap-2.5 text-[15px]">
                  <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0 text-d7-check" />
                  <span><b>{i.t}.</b> <span className="text-d7-soft">{i.d}</span></span>
                </li>
              ))}
            </ul>
            <button type="button" onClick={abrir} className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-d7-wa px-5 py-3 font-semibold text-white hover:bg-green-700">
              <MessageCircle className="h-5 w-5" /> Chamar no WhatsApp
            </button>
            <p className="mt-3 text-center text-xs text-d7-muted">Resposta da equipe em horário comercial · {CONTATO.local}</p>
          </Reveal>
        </Container>
      </section>

      <FaixaTecnologias />

      {/* Antes x depois */}
      <Section alt>
        <SectionHead eyebrow="Reconhece alguma?" title={<>Ou a TI trabalha <em className="not-italic text-d7-orange-t">por você</em>, ou você trabalha por ela</>} />
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal className="rounded-2xl border border-d7-line bg-d7-card p-6 sm:p-7">
            <h3 className="mb-4 text-lg font-bold">Hoje, talvez</h3>
            <ul className="grid gap-3">
              {o.dores.map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-[15px] text-d7-soft"><XCircle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-red-500" />{t}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.06} className="rounded-2xl border-2 border-d7-orange bg-d7-card p-6 sm:p-7">
            <h3 className="mb-4 text-lg font-bold">Com a Delta7</h3>
            <ul className="grid gap-3">
              {o.depois.map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-[15px]"><CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0 text-d7-check" />{t}</li>
              ))}
            </ul>
          </Reveal>
        </div>
        <div className="mt-8 text-center">
          <button type="button" onClick={abrir} className="inline-flex items-center gap-2.5 rounded-[10px] bg-d7-orange px-6 py-3.5 font-bold text-white hover:bg-d7-orange-d">{o.cta} <ArrowRight className="h-5 w-5" /></button>
        </div>
      </Section>

      {/* O diagnóstico por dentro */}
      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>Por dentro</Eyebrow>
            <h2 className="mb-4 text-[28px] font-extrabold leading-tight sm:text-4xl">O que a equipe olha na sua empresa</h2>
            <p className="mb-6 text-[17px] text-d7-soft">Em vez de achismo, uma checagem por área, com o resultado explicado em linguagem simples e a lista do que fazer primeiro.</p>
            <button type="button" onClick={abrir} className="d7-anel inline-flex items-center gap-2.5 rounded-[10px] bg-d7-orange px-6 py-3.5 font-bold text-white hover:bg-d7-orange-d">{o.cta} <ArrowRight className="h-5 w-5" /></button>
          </Reveal>
          <Reveal delay={0.08}><PainelDiagnostico /></Reveal>
        </div>
      </Section>

      {/* O que está incluído */}
      <Section alt>
        <SectionHead eyebrow="O que está incluso" title="Tudo explicado, sem letra miúda" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {o.inclui.map((i, k) => (
            <Reveal key={i.t} delay={(k % 3) * 0.05} className="h-full rounded-xl border border-d7-line bg-d7-card p-5">
              <h3 className="mb-1.5 flex items-center gap-2 font-bold"><CheckCircle2 className="h-5 w-5 text-d7-orange-t" />{i.t}</h3>
              <p className="text-[15px] text-d7-soft">{i.d}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      {o.planos && <PlanosSuporte alt />}

      {/* Como funciona */}
      <Section alt={!o.planos}>
        <SectionHead eyebrow="Como funciona" title="Do primeiro contato à proposta em 3 passos" />
        <ol className="grid gap-5 md:grid-cols-3">
          {o.passos.map((p, i) => (
            <Reveal key={p.t} delay={i * 0.06} className="relative rounded-2xl border border-d7-line bg-d7-card p-6">
              <span className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-d7-orange text-lg font-extrabold text-white">{i + 1}</span>
              <h3 className="mb-1.5 text-lg font-bold">{p.t}</h3>
              <p className="text-[15px] text-d7-soft">{p.d}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      <Testimonials />

      {/* Sem risco */}
      <Section>
        <Reveal className="mx-auto flex max-w-3xl flex-col items-center gap-4 rounded-2xl border border-d7-line bg-d7-card p-8 text-center sm:flex-row sm:text-left">
          <ShieldCheck className="h-14 w-14 shrink-0 text-d7-orange-t" aria-hidden="true" />
          <div>
            <h2 className="mb-1.5 text-2xl font-extrabold">Sem custo e sem compromisso para começar</h2>
            <p className="text-d7-soft">Você conversa com a equipe, recebe a avaliação e a proposta por escrito e só segue se fizer sentido para o seu negócio. Zero pressão.</p>
          </div>
        </Reveal>
      </Section>

      {/* Perguntas */}
      <Section alt id="perguntas">
        <SectionHead eyebrow="Dúvidas frequentes" title="Perguntas antes de chamar" />
        <div className="mx-auto grid max-w-3xl gap-3">
          {o.faq.map((f) => (
            <details key={f.q} className="d7-faq group rounded-xl border border-d7-line bg-d7-card p-5 open:border-d7-orange/50">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {f.q}<span className="text-xl text-d7-orange-t transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-d7-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </Section>

      {/* Fechamento */}
      <section className="border-t border-d7-line bg-d7-bg py-16 pb-28 text-center sm:py-20 sm:pb-20">
        <Container>
          <h2 className="mx-auto mb-4 max-w-3xl text-[30px] font-extrabold leading-tight sm:text-[42px]">Pronto para ter a TI <em className="not-italic text-d7-orange-t">funcionando</em>, sem dor de cabeça?</h2>
          <p className="mx-auto mb-7 max-w-xl text-lg text-d7-soft">Chame a equipe agora. É rápido, é grátis para começar e a conversa é com gente de Paragominas.</p>
          <button type="button" onClick={abrir} className="d7-anel d7-brilho inline-flex items-center gap-2.5 rounded-[10px] bg-d7-orange px-7 py-4 text-lg font-bold text-white hover:bg-d7-orange-d">{o.cta} <ArrowRight className="h-5 w-5" /></button>
          <nav aria-label="Outras ofertas" className="mt-10 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-d7-muted">
            {OFERTAS.filter((x) => x.slug !== o.slug).map((x) => (
              <Link key={x.slug} to={`/oferta/${x.slug}`} className="hover:text-d7-fg hover:underline">{x.nome}</Link>
            ))}
          </nav>
        </Container>
      </section>

      {/* Barra fixa no celular */}
      <div className="fixed inset-x-0 bottom-0 z-[55] border-t border-d7-line bg-d7-bg/95 p-3 pr-[84px] backdrop-blur lg:hidden">
        <button type="button" onClick={abrir} className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-d7-orange px-4 py-3 font-bold text-white">
          {o.cta}
        </button>
      </div>

      <FormContato oferta={o} aberto={form} onClose={() => setForm(false)} />
    </PublicPage>
  );
};

export default Oferta;
