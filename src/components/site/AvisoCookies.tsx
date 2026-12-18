import { Link, useLocation } from 'react-router-dom';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { definirConsentimento, useConsentimento } from '@/lib/consentimento';
import { idGaValido, idPixelValido } from '@/lib/rastreamento';

/** Pede o consentimento para os cookies de medição antes de carregar Pixel/GA. Só aparece se houver ID configurado. */
const AvisoCookies = () => {
  const r = useBloco('geral.rastreamento');
  const escolha = useConsentimento();
  const { pathname } = useLocation();
  const medindo = idPixelValido(String(r.pixel_meta || '')) || idGaValido(String(r.ga4 || ''));
  const restrito = /^\/(admin|area-tecnica|propostas|assinar|validar)/.test(pathname);
  if (!medindo || restrito || escolha) return null;
  // Nas páginas de venda (quem chega de anúncio), o aviso fica compacto e acima da barra fixa, sem cobrir o botão principal.
  const oferta = pathname.startsWith('/oferta');
  // Em todo o site o aviso é compacto, pra não cobrir o botão principal no celular.
  const compacto = true;
  return (
    <div role="dialog" aria-label="Aviso de cookies" className={`fixed inset-x-3 z-[70] mx-auto max-w-3xl rounded-2xl border border-d7-line2 bg-d7-card text-d7-fg shadow-[0_12px_40px_rgb(var(--d7-shadow)/0.4)] sm:flex sm:items-center sm:gap-5 sm:p-5 flex items-center gap-3 p-3 ${oferta ? 'bottom-[84px] lg:bottom-3' : 'bottom-3'}`}>
      <p className={`flex-1 text-d7-soft sm:mb-0 ${compacto ? 'mb-0 text-xs sm:text-sm' : 'mb-3 text-sm'}`}>
        Usamos cookies para medir o site e os anúncios. Saiba mais na{' '}
        <Link to="/politica-privacidade" className="font-semibold text-d7-orange-t underline">Política de Privacidade</Link>.
      </p>
      <div className={`flex gap-2.5 ${compacto ? 'shrink-0 flex-col sm:flex-row' : ''}`}>
        <button type="button" onClick={() => definirConsentimento('recusado')} className="flex-1 rounded-[10px] border border-d7-line2 px-4 py-2.5 text-sm font-semibold hover:bg-d7-card2 sm:flex-none">
          Recusar
        </button>
        <button type="button" onClick={() => definirConsentimento('aceito')} className="flex-1 rounded-[10px] bg-d7-orange px-4 py-2.5 text-sm font-semibold text-white hover:bg-d7-orange-d sm:flex-none">
          Aceitar
        </button>
      </div>
    </div>
  );
};

export default AvisoCookies;
