import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Home, MessageCircle, HelpCircle, ArrowLeft, SearchX } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { AShape, Btn, Container, PublicPage } from '@/components/site/ui';
import { wa } from '@/components/site/constants';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname);
  }, [location.pathname]);

  const quickLinks = [
    { label: 'Soluções de TI', href: '/solucoes' },
    { label: 'Backup em Nuvem', href: '/backup-nuvem' },
    { label: 'Ponto Eletrônico', href: '/ponto-eletronico' },
    { label: 'Locação de Servidores', href: '/locacao-servidores' },
    { label: 'Portfólio', href: '/portfolio' },
    { label: 'Links Úteis', href: '/links-uteis' },
  ];

  return (
    <PublicPage>
      <SEOHead
        title="Página não encontrada (404) | Delta7 Tecnologia"
        description="A página que você procura não existe ou foi movida. Use as opções abaixo para continuar navegando no site da Delta7 Tecnologia."
        noindex
      />
      <section className="relative overflow-hidden pb-24 pt-[128px]">
        <AShape className="-bottom-10 -right-16 h-[260px] w-[220px] opacity-20 sm:h-[380px] sm:w-[330px] sm:opacity-60" />
        <Container className="relative z-[1] max-w-3xl text-center">
          <div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-2xl bg-d7-ember text-d7-orange-t">
            <SearchX className="h-10 w-10" />
          </div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.08em] text-d7-orange-t">Erro 404</p>
          <h1 className="mb-4 text-4xl font-extrabold md:text-6xl">Página não encontrada</h1>
          <p className="mx-auto mb-2 max-w-xl text-lg text-d7-soft">
            A página que você tentou acessar não existe, foi movida ou está temporariamente indisponível.
          </p>
          <p className="mb-10 break-all font-mono text-sm text-d7-muted">{location.pathname}</p>
          <div className="mb-12 flex flex-col justify-center gap-3 sm:flex-row">
            <Btn to="/"><Home /> Voltar ao início</Btn>
            <Btn variant="line" to="/faq"><HelpCircle /> Ver FAQ</Btn>
            <Btn variant="line" href={wa('Olá! Não encontrei uma página no site da Delta7.')}><MessageCircle /> Falar com a Delta7</Btn>
          </div>
          <div className="border-t border-d7-line pt-8">
            <p className="mb-4 text-sm font-semibold">Talvez você esteja procurando por:</p>
            <div className="flex flex-wrap justify-center gap-2">
              {quickLinks.map((l) => (
                <Link key={l.href} to={l.href} className="rounded-full border border-d7-line2 bg-d7-card2 px-4 py-2 text-sm text-d7-soft transition-colors hover:border-d7-orange hover:text-white">
                  {l.label}
                </Link>
              ))}
            </div>
            <button
              type="button"
              onClick={() => window.history.back()}
              className="mt-8 inline-flex items-center gap-2 text-sm text-d7-muted transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" /> Voltar à página anterior
            </button>
          </div>
        </Container>
      </section>
    </PublicPage>
  );
};

export default NotFound;
