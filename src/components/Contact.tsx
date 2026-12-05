import React, { useState } from 'react';
import { MapPin, MessageCircle, Mail, Navigation as NavIcon, Clock, Send } from 'lucide-react';
import { Btn, Eyebrow, Reveal, Section } from '@/components/site/ui';
import { GoogleRating } from '@/components/Testimonials';
import { CONTATO, LINKS, wa } from '@/components/site/constants';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { imagemSegura, rico } from '@/conteudo/Rico';

const inputCls =
  'w-full rounded-[10px] border border-d7-line2 bg-d7-card2 px-3.5 py-3 text-[15px] text-white placeholder:text-slate-500 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-d7-orange';

/** Contato: endereço, mapa e um formulário que abre o WhatsApp com a mensagem pronta. */
const Contact = () => {
  const c = useBloco('inicio.contato');
  const mapa = imagemSegura(c.mapa);
  const [f, setF] = useState({ nome: '', empresa: '', telefone: '', mensagem: '' });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const texto = [
      c.form_msg,
      `Nome: ${f.nome}`,
      f.empresa ? `Empresa: ${f.empresa}` : null,
      f.telefone ? `Telefone: ${f.telefone}` : null,
      '',
      f.mensagem,
    ].filter((l): l is string => typeof l === 'string').join('\n');
    window.open(wa(texto), '_blank', 'noopener');
  };

  return (
    <Section id="contact" alt>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-start">
        <Reveal>
          <Eyebrow>{c.eyebrow}</Eyebrow>
          <h2 className="mb-6 text-[28px] font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[40px] [&_em]:not-italic [&_em]:text-d7-orange">
            {rico(c.titulo)}
          </h2>
          <ul className="mb-7 grid gap-4 text-base text-d7-soft [&_svg]:mt-0.5 [&_svg]:h-5 [&_svg]:w-5 [&_svg]:shrink-0 [&_svg]:text-d7-orange-t">
            <li className="flex gap-3">
              <MapPin />
              <span>{CONTATO.rua}<br />{CONTATO.bairro}<br />CEP {CONTATO.cep}</span>
            </li>
            <li className="flex gap-3">
              <MessageCircle />
              <a href={wa()} target="_blank" rel="noopener noreferrer" className="hover:text-white">WhatsApp {CONTATO.whatsapp}</a>
            </li>
            <li className="flex gap-3">
              <Mail />
              <a href={`mailto:${CONTATO.email}`} className="break-all hover:text-white">{CONTATO.email}</a>
            </li>
            <li className="flex gap-3">
              <Clock />
              <span>{CONTATO.horario}</span>
            </li>
          </ul>
          <div className="mb-7 flex flex-wrap items-stretch gap-3">
            <GoogleRating />
            <Btn href={LINKS.rota}><NavIcon /> {c.botao_rota}</Btn>
          </div>
          {mapa && <a
            href={LINKS.rota}
            target="_blank"
            rel="noopener noreferrer"
            className="relative block overflow-hidden rounded-2xl border border-d7-line"
            aria-label="Abrir a localização da Delta7 no Google Maps"
          >
            <img src={mapa} alt="Mapa com a localização da Delta7 em Paragominas" loading="lazy" width={1400} height={800} className="block w-full" />
            {c.mapa_selo && (
              <span className="absolute bottom-3.5 left-3.5 rounded-lg bg-d7-orange px-3.5 py-2 text-sm font-semibold">
                {c.mapa_selo}
              </span>
            )}
          </a>}
        </Reveal>

        <Reveal delay={0.08} className="rounded-2xl border border-d7-orange/45 bg-d7-card p-6 sm:p-7">
          <h3 className="mb-1 text-xl font-bold">{c.form_titulo}</h3>
          <p className="mb-5 text-[15px] text-d7-muted">{c.form_texto}</p>
          <form onSubmit={enviar} className="grid gap-3.5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-d7-soft">Nome *</span>
              <input className={inputCls} required value={f.nome} onChange={set('nome')} placeholder="Seu nome" autoComplete="name" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-d7-soft">Empresa</span>
              <input className={inputCls} value={f.empresa} onChange={set('empresa')} placeholder="Nome da empresa" autoComplete="organization" />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-sm font-semibold text-d7-soft">Telefone</span>
              <input className={inputCls} value={f.telefone} onChange={set('telefone')} placeholder="(91) 90000-0000" inputMode="tel" autoComplete="tel" />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-sm font-semibold text-d7-soft">Como podemos ajudar? *</span>
              <textarea className={`${inputCls} min-h-[120px] resize-y`} required value={f.mensagem} onChange={set('mensagem')} placeholder="Ex.: preciso de backup para o servidor e suporte para 8 computadores" />
            </label>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2.5 rounded-[10px] bg-d7-wa px-6 py-3.5 font-semibold text-white transition-colors hover:bg-green-700 sm:col-span-2"
            >
              <Send className="h-[18px] w-[18px]" /> {c.form_botao}
            </button>
          </form>
        </Reveal>
      </div>
    </Section>
  );
};

export default Contact;
