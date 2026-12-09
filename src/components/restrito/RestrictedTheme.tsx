import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTemaSite } from '@/components/site/tema';

/** Rotas restritas (Admin, Área Técnica e editores de proposta). */
const RESTRITAS = [/^\/admin(\/|$)/, /^\/area-tecnica\/?$/, /^\/propostas\//];

/**
 * Nas áreas restritas, aplica no <html> o tema claro/escuro escolhido no site (a classe `dark`
 * e o atributo do tema). Assim janelas, menus e avisos, que abrem fora da página, seguem o mesmo
 * tema. O site público e as páginas de assinatura continuam como estão.
 */
const RestrictedTheme = () => {
  const { pathname } = useLocation();
  const { tema } = useTemaSite();
  const ativo = RESTRITAS.some((r) => r.test(pathname));
  useLayoutEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('font-inter', ativo);
    if (!ativo) {
      html.classList.remove('dark', 'tema-restrito');
      return;
    }
    html.dataset.siteTheme = tema;
    html.classList.toggle('dark', tema === 'dark');
    html.classList.add('tema-restrito');
    return () => { delete html.dataset.siteTheme; };
  }, [ativo, tema]);
  return null;
};

export default RestrictedTheme;
