import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Rotas restritas que usam o tema escuro Delta7 (Admin, Área Técnica e editores de proposta). */
const RESTRITAS = [/^\/admin(\/|$)/, /^\/area-tecnica\/?$/, /^\/propostas\//];

/**
 * Liga a classe `dark` no <html> só nas áreas restritas. Assim janelas, menus e
 * avisos (que abrem fora da página) também ficam no tema escuro, e o site público
 * e as páginas de assinatura continuam como estão.
 */
const RestrictedTheme = () => {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    const ativo = RESTRITAS.some((r) => r.test(pathname));
    document.documentElement.classList.toggle('dark', ativo);
    document.documentElement.classList.toggle('font-inter', ativo);
  }, [pathname]);
  return null;
};

export default RestrictedTheme;
