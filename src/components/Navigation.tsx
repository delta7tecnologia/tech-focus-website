import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu, X, ChevronDown, MessageCircle, Headset, LayoutGrid, Cloud, Clock, Server, Wrench,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import logo from '@/assets/site/logo-delta7-dell.png';
import { LINKS, wa } from '@/components/site/constants';

type Leaf = { name: string; href: string; desc: string; icon: React.ReactNode };

const solucoes: Leaf[] = [
  { name: 'Visão geral', href: '/solucoes', desc: 'Todas as soluções Delta7', icon: <LayoutGrid /> },
  { name: 'Suporte Gerenciado', href: '/solucoes#suporte', desc: 'Suporte, monitoramento e segurança', icon: <Wrench /> },
  { name: 'Backup em Nuvem', href: '/backup-nuvem', desc: 'Seus dados protegidos todos os dias', icon: <Cloud /> },
  { name: 'Ponto Eletrônico', href: '/ponto-eletronico', desc: 'Jornada pelo celular, dentro da lei', icon: <Clock /> },
  { name: 'Locação de Servidores', href: '/locacao-servidores', desc: 'Servidores Dell por mensalidade', icon: <Server /> },
];

const links: { name: string; href: string }[] = [
  { name: 'Links Úteis', href: '/links-uteis' },
  { name: 'Área Técnica', href: '/area-tecnica' },
  { name: 'Contato', href: '/#contact' },
];

/** Link interno (rota) ou âncora com # (recarrega e rola até a seção). */
const NavLink = ({ href, className, children, onClick }: { href: string; className?: string; children: React.ReactNode; onClick?: () => void }) =>
  href.includes('#') ? (
    <a href={href} className={className} onClick={onClick}>{children}</a>
  ) : (
    <Link to={href} className={className} onClick={onClick}>{children}</Link>
  );

const Navigation = () => {
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const dropRef = useRef<HTMLDivElement>(null);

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
  const solActive = solucoes.some((s) => location.pathname === s.href.split('#')[0]);
  const item = 'rounded-lg px-3 py-2 text-[15px] font-medium text-d7-soft transition-colors hover:bg-d7-card hover:text-white';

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
        <Link to="/" className="shrink-0" aria-label="Delta7 Tecnologia, início">
          <img src={logo} alt="Delta7 Soluções em Tecnologia" width={420} height={160} className="h-10 w-auto sm:h-11" />
        </Link>

        {/* Desktop */}
        <div className="ml-auto hidden items-center gap-1 lg:flex">
          <Link to="/" className={cn(item, isActive('/') && 'text-white')}>Início</Link>
          <div className="relative" ref={dropRef} onMouseLeave={() => setDrop(false)}>
            <button
              type="button"
              className={cn(item, 'inline-flex items-center gap-1', (solActive || drop) && 'text-white')}
              aria-expanded={drop}
              aria-haspopup="true"
              onClick={() => setDrop((v) => !v)}
              onMouseEnter={() => setDrop(true)}
            >
              Soluções <ChevronDown className={cn('h-4 w-4 transition-transform', drop && 'rotate-180')} />
            </button>
            {drop && (
              <div className="absolute left-1/2 top-full w-[400px] -translate-x-1/2 pt-2">
                <div className="rounded-2xl border border-d7-line bg-d7-card p-2 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                  {solucoes.map((s) => (
                    <NavLink key={s.name} href={s.href} className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-d7-card2" onClick={() => setDrop(false)}>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-d7-ember text-d7-orange-t [&_svg]:h-[18px] [&_svg]:w-[18px]">{s.icon}</span>
                      <span>
                        <span className="block text-sm font-semibold text-white">{s.name}</span>
                        <span className="block text-[13px] text-d7-muted">{s.desc}</span>
                      </span>
                    </NavLink>
                  ))}
                </div>
              </div>
            )}
          </div>
          {links.map((l) => (
            <NavLink key={l.name} href={l.href} className={cn(item, isActive(l.href) && 'text-white')}>{l.name}</NavLink>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2 lg:ml-3">
          <a
            href={LINKS.portalChamados}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-[10px] border border-d7-orange/40 px-3.5 py-2 text-sm font-semibold text-d7-orange-t transition-colors hover:bg-d7-orange/10 xl:inline-flex"
          >
            <Headset className="h-4 w-4" /> Portal
          </a>
          <a
            href={wa('Olá! Vim pelo site da Delta7 e gostaria de falar com um especialista.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[10px] bg-d7-orange px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-d7-orange-d sm:px-4"
            aria-label="Fale conosco pelo WhatsApp"
          >
            <MessageCircle className="h-[18px] w-[18px]" />
            <span className="hidden sm:inline">Fale conosco</span>
          </a>
          <button
            type="button"
            className="grid h-[42px] w-[42px] place-items-center rounded-[10px] border border-d7-line2 bg-d7-card2 text-white lg:hidden"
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
          <Link to="/" className="block rounded-lg px-3 py-3 text-base font-medium text-white hover:bg-d7-card" onClick={() => setOpen(false)}>Início</Link>
          <p className="px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-[0.08em] text-d7-orange-t">Soluções</p>
          {solucoes.map((s) => (
            <NavLink key={s.name} href={s.href} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] text-d7-soft hover:bg-d7-card hover:text-white [&_svg]:h-[18px] [&_svg]:w-[18px] [&_svg]:text-d7-orange-t" onClick={() => setOpen(false)}>
              {s.icon}{s.name}
            </NavLink>
          ))}
          <div className="my-2 border-t border-d7-line" />
          {links.map((l) => (
            <NavLink key={l.name} href={l.href} className="block rounded-lg px-3 py-3 text-base font-medium text-white hover:bg-d7-card" onClick={() => setOpen(false)}>{l.name}</NavLink>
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
