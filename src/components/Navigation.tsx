import { EnfeiteLogo } from '@/components/site/AmbienteData';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, MessageCircle, Headset } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LINKS, wa } from '@/components/site/constants';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { imagemSegura, linkSeguro } from '@/conteudo/Rico';
import { iconeDe } from '@/conteudo/icones';
import { BotaoTema, useTemaSite } from '@/components/site/tema';

/** Link interno (rota) ou âncora com # (recarrega e rola até a seção). */
const NavLink = ({ href: bruto, className, children, onClick }: { href: string; className?: string; children: React.ReactNode; onClick?: () => void }) => {
  const href = linkSeguro(bruto) ?? '/';
  if (/^(https?:|mailto:|tel:)/i.test(href))
    return <a href={href} className={className} onClick={onClick} target="_blank" rel="noopener noreferrer">{children}</a>;
  return href.includes('#') ? (
    <a href={href} className={className} onClick={onClick}>{children}</a>
  ) : (
    <Link to={href} className={className} onClick={onClick}>{children}</Link>
  );
};

const Navigation = () => {
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const dropRef = useRef<HTMLDivElement>(null);
  const m = useBloco('geral.menu');
  const marca = useBloco('geral.marca');
  const { tema } = useTemaSite();
  const logo = imagemSegura(tema === 'light' ? marca.logo_claro || 'padrao:logo-escuro' : 'padrao:logo');
  const solucoes = (m.solucoes_itens as Record<string, string>[]).map((s) => {
    const Icon = iconeDe(s.icone);
    return { name: s.nome, href: s.link, desc: s.desc, icon: <Icon /> };
  });
  const links = (m.links as Record<string, string>[]).map((l) => ({ name: l.nome, href: l.link }));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); setDrop(false); }, [location.pathname]);

  useEffect(() => {
    if (!drop) return;
    const onDoc = (e: MouseEvent) => { if (!dropRef.current?.contains(e.target as Node)) setDrop(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDrop(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [drop]);

  const isActive = (href: string) => !href.includes('#') && location.pathname === href;
  const solActive = solucoes.some((s) => location.pathname === String(s.href || '').split('#')[0]);
  const item = 'rounded-lg px-3 py-2 text-[15px] font-medium text-d7-soft transition-colors hover:bg-d7-card hover:text-d7-fg';

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 border-b font-inter backdrop-blur-md transition-colors',
        scrolled || open ? 'border-d7-line bg-d7-bg/95' : 'border-transparent bg-d7-bg/80',
      )}
    >
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:rounded-lg focus:bg-d7-orange focus:px-3 focus:py-2 focus:text-white">
        Pular para o conteúdo
      </a>
      <nav aria-label="Navegação principal" className="mx-auto flex h-[72px] max-w-[1180px] items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="relative shrink-0" aria-label="Delta7 Tecnologia, início">
          <EnfeiteLogo />
          {logo ? <img src={logo} alt={marca.logo_alt} width={420} height={160} className="h-10 w-auto sm:h-11" /> : <b className="text-xl">{marca.logo_alt}</b>}
        </Link>

        {/* Desktop */}
        <div className="ml-auto hidden items-center gap-1 lg:flex">
          <Link to="/" className={cn(item, isActive('/') && 'text-d7-fg')}>{m.inicio}</Link>
          <div className="relative" ref={dropRef} onMouseLeave={() => setDrop(false)}>
            <button
              type="button"
              className={cn(item, 'inline-flex items-center gap-1', (solActive || drop) && 'text-d7-fg')}
              aria-expanded={drop}
              aria-haspopup="true"
              onClick={() => setDrop((v) => !v)}
              onMouseEnter={() => setDrop(true)}
            >
              {m.solucoes} <ChevronDown className={cn('h-4 w-4 transition-transform', drop && 'rotate-180')} />
            </button>
            {drop && (
              <div className="absolute left-1/2 top-full w-[400px] -translate-x-1/2 pt-2">
                <div className="rounded-2xl border border-d7-line bg-d7-card p-2 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                  {solucoes.map((s, i) => (
                    <NavLink key={i} href={s.href} className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-d7-card2" onClick={() => setDrop(false)}>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-d7-ember text-d7-orange-t [&_svg]:h-[18px] [&_svg]:w-[18px]">{s.icon}</span>
                      <span>
                        <span className="block text-sm font-semibold text-d7-fg">{s.name}</span>
                        <span className="block text-[13px] text-d7-muted">{s.desc}</span>
                      </span>
                    </NavLink>
                  ))}
                </div>
              </div>
            )}
          </div>
          {links.map((l, i) => (
            <NavLink key={i} href={l.href} className={cn(item, isActive(l.href) && 'text-d7-fg')}>{l.name}</NavLink>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2 lg:ml-3">
          <a
            href={LINKS.portalChamados}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-[10px] border border-d7-orange/40 px-3.5 py-2 text-sm font-semibold text-d7-orange-t transition-colors hover:bg-d7-orange/10 xl:inline-flex"
          >
            <Headset className="h-4 w-4" /> {m.portal}
          </a>
          <a
            href={wa(m.fale_msg)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[10px] bg-d7-orange px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-d7-orange-d sm:px-4"
            aria-label={`${m.fale} pelo WhatsApp`}
          >
            <MessageCircle className="h-[18px] w-[18px]" />
            <span className="hidden sm:inline">{m.fale}</span>
          </a>
          <BotaoTema />
          <button
            type="button"
            className="grid h-[42px] w-[42px] place-items-center rounded-[10px] border border-d7-line2 bg-d7-card2 text-d7-fg lg:hidden"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile */}
      {open && (
        <div id="menu-mobile" className="max-h-[calc(100vh-72px)] overflow-y-auto border-t border-d7-line bg-d7-bg px-4 pb-6 pt-3 lg:hidden">
          <Link to="/" className="block rounded-lg px-3 py-3 text-base font-medium text-d7-fg hover:bg-d7-card" onClick={() => setOpen(false)}>{m.inicio}</Link>
          <p className="px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-[0.08em] text-d7-orange-t">{m.solucoes}</p>
          {solucoes.map((s, i) => (
            <NavLink key={i} href={s.href} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] text-d7-soft hover:bg-d7-card hover:text-d7-fg [&_svg]:h-[18px] [&_svg]:w-[18px] [&_svg]:text-d7-orange-t" onClick={() => setOpen(false)}>
              {s.icon}{s.name}
            </NavLink>
          ))}
          <div className="my-2 border-t border-d7-line" />
          {links.map((l, i) => (
            <NavLink key={i} href={l.href} className="block rounded-lg px-3 py-3 text-base font-medium text-d7-fg hover:bg-d7-card" onClick={() => setOpen(false)}>{l.name}</NavLink>
          ))}
          <a
            href={LINKS.portalChamados}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center justify-center gap-2 rounded-[10px] border border-d7-orange/40 px-4 py-3 font-semibold text-d7-orange-t"
          >
            <Headset className="h-[18px] w-[18px]" /> Portal de Chamados
          </a>
        </div>
      )}
    </header>
  );
};

export default Navigation;
