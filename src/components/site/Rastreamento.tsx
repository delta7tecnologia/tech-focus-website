import { useEffect, useRef } from 'react';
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
  const primeira = useRef(true);

  useEffect(() => {
    if (restrito || !permitido) return;
    iniciarPixel(String(r.pixel_meta || ''));
    iniciarGa(String(r.ga4 || ''));
  }, [restrito, permitido, r.pixel_meta, r.ga4]);

  useEffect(() => {
    if (restrito || !permitido) return;
    // A primeira página já foi contada ao iniciar o pixel; as seguintes (navegação interna) contam aqui.
    if (primeira.current) { primeira.current = false; return; }
    paginaVista(pathname);
  }, [pathname, restrito, permitido]);

  return null;
};

export default Rastreamento;
