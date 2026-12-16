import { definirConsentimento } from '@/lib/consentimento';
import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, MessageCircle, ArrowUp, Settings, ArrowUpRight } from 'lucide-react';
import { CONTATO, wa } from '@/components/site/constants';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { imagemSegura, linkSeguro, rico, troca } from '@/conteudo/Rico';
import { useTemaSite } from '@/components/site/tema';

const colTitle = 'mb-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-d7-muted';
const linkCls = 'block py-1 text-[15px] text-d7-soft transition-colors hover:text-d7-fg';

const FLink = ({ href: bruto, children }: { href: string; children: React.ReactNode }) => {
  const href = linkSeguro(bruto) ?? '/';
  return /^(https?:|mailto:|tel:)/i.test(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${linkCls} inline-flex items-center gap-1`}>
      {children} {href.startsWith('http') && <ArrowUpRight className="h-3.5 w-3.5 text-d7-orange-t" />}
    </a>
  ) : href.includes('#') ? (
    <a href={href} className={linkCls}>{children}</a>
  ) : (
    <Link to={href} className={linkCls}>{children}</Link>
  );
};

const Coluna = ({ titulo, itens }: { titulo: string; itens: { nome: string; link: string }[] }) =>
  itens.length ? (
    <div>
      <h3 className={colTitle}>{titulo}</h3>
      {itens.map((l, i) => <FLink key={i} href={l.link}>{l.nome}</FLink>)}
    </div>
  ) : null;

const Footer = () => {
  const ano = new Date().getFullYear();
  const r = useBloco('geral.rodape');
  const marca = useBloco('geral.marca');
  const { tema } = useTemaSite();
  const logo = imagemSegura(tema === 'light' ? marca.logo_claro || 'padrao:logo-escuro' : 'padrao:logo');
  return (
    <footer className="border-t border-d7-line bg-d7-bg font-inter text-d7-fg">
      <div className="mx-auto max-w-[1180px] px-4 pb-8 pt-14 sm:px-6">
        {/* CTA */}
        <div className="mb-12 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-d7-orange/40 bg-d7-card px-6 py-6 sm:px-8">
          <h2 className="text-[22px] font-bold sm:text-[28px] [&_em]:not-italic [&_em]:text-d7-orange-t">{rico(r.cta_titulo)}</h2>
          <a
            href={wa(r.cta_msg)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-[10px] bg-d7-orange px-6 py-3.5 font-semibold transition-colors hover:bg-d7-orange-d sm:w-auto"
          >
            <MessageCircle className="h-[18px] w-[18px]" /> {r.cta_botao}
          </a>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.2fr]">
          <div className="sm:col-span-2 lg:col-span-1">
            {logo && <img src={logo} alt={marca.logo_alt} width={420} height={160} loading="lazy" className="mb-3 h-14 w-auto" />}
            <p className="mb-4 max-w-xs text-sm text-d7-muted">{rico(r.descricao)}</p>
            <div className="flex gap-2.5">
              {[
                { href: CONTATO.facebookUrl, label: 'Facebook', icon: <Facebook /> },
                { href: CONTATO.instagramUrl, label: 'Instagram', icon: <Instagram /> },
                { href: CONTATO.linkedinUrl, label: 'LinkedIn', icon: <Linkedin /> },
              ].filter((s) => linkSeguro(s.href)).map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="grid h-10 w-10 place-items-center rounded-lg border border-d7-line bg-d7-card text-d7-soft transition-colors hover:border-d7-orange/50 hover:text-d7-orange-t [&_svg]:h-[18px] [&_svg]:w-[18px]"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          <Coluna titulo={r.col_solucoes} itens={r.solucoes} />
          <Coluna titulo={r.col_empresa} itens={r.empresa} />
          <Coluna titulo={r.col_sistemas} itens={r.sistemas} />

          <div>
            <h3 className={colTitle}>{r.col_contato}</h3>
            <a href={wa()} target="_blank" rel="noopener noreferrer" className={linkCls}>WhatsApp {CONTATO.whatsapp}</a>
            <a href={`mailto:${CONTATO.email}`} className={`${linkCls} break-all`}>{CONTATO.email}</a>
            <p className="py-1 text-[15px] text-d7-soft">{CONTATO.enderecoCompleto}</p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-d7-line pt-6 text-[13px] text-d7-muted md:flex-row">
          <p>{troca(r.copyright, { ano })}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link to="/politica-privacidade" className="hover:text-d7-fg">Política de Privacidade</Link>
            <Link to="/termos-uso" className="hover:text-d7-fg">Termos de Uso</Link>
            <button type="button" onClick={() => definirConsentimento(null)} className="hover:text-d7-fg">Cookies</button>
            <Link to="/admin/login" className="inline-flex items-center gap-1 opacity-60 hover:text-d7-fg hover:opacity-100">
              <Settings className="h-3.5 w-3.5" /> Admin
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="grid h-9 w-9 place-items-center rounded-full border border-d7-line2 text-d7-soft hover:border-d7-orange hover:text-d7-orange-t"
              aria-label="Voltar ao topo"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
