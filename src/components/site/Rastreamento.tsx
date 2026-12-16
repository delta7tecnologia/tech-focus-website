import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { iniciarGa, iniciarPixel, paginaVista } from '@/lib/rastreamento';

/** Carrega Pixel/GA4 nas páginas públicas e conta cada troca de página. Não roda no Admin nem nas áreas restritas. */
const Rastreamento = () => {
  const r = useBloco('geral.rastreamento');
  const { pathname } = useLocation();
  const restrito = /^\/(admin|area-tecnica|propostas|assinar|validar)/.test(pathname);
  const primeira = useRef(true);

  useEffect(() => {
    if (restrito) return;
    iniciarPixel(String(r.pixel_meta || ''));
    iniciarGa(String(r.ga4 || ''));
  }, [restrito, r.pixel_meta, r.ga4]);

  useEffect(() => {
    if (restrito) return;
    // A primeira página já foi contada ao iniciar o pixel; as seguintes (navegação interna) contam aqui.
    if (primeira.current) { primeira.current = false; return; }
    paginaVista(pathname);
  }, [pathname, restrito]);

  return null;
};

export default Rastreamento;
