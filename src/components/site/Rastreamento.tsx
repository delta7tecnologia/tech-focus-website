import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { useConsentimento } from '@/lib/consentimento';
import { iniciarGa, iniciarPixel, paginaVista } from '@/lib/rastreamento';

/** Carrega Pixel/GA4 nas páginas públicas e conta cada troca de página. Não roda no Admin nem nas áreas restritas. */
const Rastreamento = () => {
  const r = useBloco('geral.rastreamento');
  const { pathname } = useLocation();
  const restrito = /^\/(admin|area-tecnica|propostas|assinar|validar)/.test(pathname);
  const consentimento = useConsentimento();
  const permitido = consentimento === 'aceito';

  useEffect(() => {
    if (restrito || !permitido) return;
    iniciarPixel(String(r.pixel_meta || ''));
    iniciarGa(String(r.ga4 || ''));
  }, [restrito, permitido, r.pixel_meta, r.ga4]);

  useEffect(() => {
    if (restrito || !permitido) return;
    // Conta a página de entrada, a navegação interna e a página atual quando o consentimento é dado.
    // O Pixel e o GA compartilham esta contagem para nenhum dos dois perder ou duplicar a primeira página.
    paginaVista(pathname);
  }, [pathname, restrito, permitido]);

  return null;
};

export default Rastreamento;
