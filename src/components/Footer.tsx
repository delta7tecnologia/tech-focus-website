import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, MessageCircle, ArrowUp, Settings, ArrowUpRight } from 'lucide-react';
import logo from '@/assets/site/logo-delta7-dell.png';
import { CONTATO, LINKS, wa } from '@/components/site/constants';

const colTitle = 'mb-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-d7-muted';
const linkCls = 'block py-1 text-[15px] text-d7-soft transition-colors hover:text-white';

const FLink = ({ href, children }: { href: string; children: React.ReactNode }) =>
  href.startsWith('http') ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkCls}>{children}</a>
  ) : href.includes('#') ? (
    <a href={href} className={linkCls}>{children}</a>
  ) : (
    <Link to={href} className={linkCls}>{children}</Link>
  );

const Footer = () => {
  const ano = new Date().getFullYear();
  return (
    <footer className="border-t border-d7-line bg-d7-bg font-inter text-white">
      <div className="mx-auto max-w-[1180px] px-4 pb-8 pt-14 sm:px-6">
        {/* CTA */}
        <div className="mb-12 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-d7-orange/40 bg-d7-card px-6 py-6 sm:px-8">
          <h2 className="text-[22px] font-bold sm:text-[28px]">Pronto para ter uma TI que não para?</h2>
          <a
            href={wa('Olá! Vim pelo site e quero falar com um especialista da Delta7.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-[10px] bg-d7-orange px-6 py-3.5 font-semibold transition-colors hover:bg-d7-orange-d sm:w-auto"
          >
            <MessageCircle className="h-[18px] w-[18px]" /> Falar com um especialista
          </a>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.2fr]">
          <div className="sm:col-span-2 lg:col-span-1">
            <img src={logo} alt="Delta7 Soluções em Tecnologia" width={420} height={160} loading="lazy" className="mb-3 h-14 w-auto" />
            <p className="mb-4 max-w-xs text-sm text-d7-muted">
              TI para empresas em Paragominas e região, com atendimento remoto em todo o Brasil. Há mais de 10 anos.
            </p>
            <div className="flex gap-2.5">
              {[
                { href: 'https://www.facebook.com/delta7tecnologia', label: 'Facebook', icon: <Facebook /> },
                { href: CONTATO.instagramUrl, label: 'Instagram', icon: <Instagram /> },
                { href: 'https://www.linkedin.com/company/delta7tecnologia', label: 'LinkedIn', icon: <Linkedin /> },
              ].map((s) => (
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

          <div>
            <h3 className={colTitle}>Soluções</h3>
            <FLink href="/solucoes">Todas as soluções</FLink>
            <FLink href="/backup-nuvem">Backup em Nuvem</FLink>
            <FLink href="/ponto-eletronico">Ponto Eletrônico</FLink>
            <FLink href="/locacao-servidores">Locação de Servidores</FLink>
            <FLink href="/solucoes#suporte">Suporte Gerenciado</FLink>
          </div>

          <div>
            <h3 className={colTitle}>Empresa</h3>
            <FLink href="/#about">Quem somos</FLink>
            <FLink href="/portfolio">Portfólio</FLink>
            <FLink href="/depoimentos">Depoimentos</FLink>
            <FLink href="/video-institucional">Vídeo institucional</FLink>
            <FLink href="/links-uteis">Links úteis</FLink>
            <FLink href="/faq">Perguntas frequentes</FLink>
          </div>

          <div>
            <h3 className={colTitle}>Sistemas Delta7</h3>
            {[
              { name: 'Portal de Chamados', href: LINKS.portalChamados },
              { name: 'Ponto Eletrônico', href: LINKS.ponto },
              { name: 'Backup em Nuvem', href: LINKS.backup },
            ].map((s) => (
              <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" className={`${linkCls} inline-flex items-center gap-1`}>
                {s.name} <ArrowUpRight className="h-3.5 w-3.5 text-d7-orange-t" />
              </a>
            ))}
            <FLink href="/area-tecnica">Área Técnica</FLink>
          </div>

          <div>
            <h3 className={colTitle}>Contato</h3>
            <a href={wa()} target="_blank" rel="noopener noreferrer" className={linkCls}>WhatsApp {CONTATO.whatsapp}</a>
            <a href={`mailto:${CONTATO.email}`} className={`${linkCls} break-all`}>{CONTATO.email}</a>
            <p className="py-1 text-[15px] text-d7-soft">{CONTATO.enderecoCompleto}</p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-d7-line pt-6 text-[13px] text-d7-muted md:flex-row">
          <p>© {ano} Delta7 Soluções em Tecnologia. Todos os direitos reservados.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link to="/politica-privacidade" className="hover:text-white">Política de Privacidade</Link>
            <Link to="/termos-uso" className="hover:text-white">Termos de Uso</Link>
            <Link to="/admin/login" className="inline-flex items-center gap-1 opacity-60 hover:text-white hover:opacity-100">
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
