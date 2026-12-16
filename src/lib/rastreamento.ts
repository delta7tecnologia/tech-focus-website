// Pixel da Meta e Google Analytics 4. Só carregam se o ID estiver preenchido no Admin e for válido.
type Fn = (...a: unknown[]) => void;
declare global { interface Window { fbq?: Fn & { queue?: unknown[]; loaded?: boolean; callMethod?: Fn; push?: Fn; version?: string }; _fbq?: unknown; dataLayer?: unknown[]; gtag?: Fn } }

export const idPixelValido = (v: unknown): v is string => typeof v === 'string' && /^\d{8,20}$/.test(v.trim());
export const idGaValido = (v: unknown): v is string => typeof v === 'string' && /^G-[A-Z0-9]{4,15}$/.test(v.trim());

let pixelId = '';
let gaId = '';

function script(src: string) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

export function iniciarPixel(id: string) {
  if (!idPixelValido(id) || pixelId === id.trim() || typeof window === 'undefined') return;
  pixelId = id.trim();
  if (!window.fbq) {
    const f: any = function (...a: unknown[]) { f.callMethod ? f.callMethod(...a) : f.queue.push(a); };
    f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
    window.fbq = f;
    if (!window._fbq) window._fbq = f;
    script('https://connect.facebook.net/en_US/fbevents.js');
  }
  window.fbq!('init', pixelId);
  window.fbq!('track', 'PageView');
}

export function iniciarGa(id: string) {
  if (!idGaValido(id) || gaId === id.trim() || typeof window === 'undefined') return;
  gaId = id.trim();
  window.dataLayer = window.dataLayer || [];
  window.gtag = function (...a: unknown[]) { window.dataLayer!.push(a); } as Fn;
  script(`https://www.googletagmanager.com/gtag/js?id=${gaId}`);
  window.gtag('js', new Date());
  window.gtag('config', gaId, { send_page_view: false });
}

export function paginaVista(caminho: string) {
  if (pixelId) window.fbq?.('track', 'PageView');
  if (gaId) window.gtag?.('event', 'page_view', { page_path: caminho });
}

/** Evento de conversão: 'Lead' (formulário enviado) ou 'Contact' (clique para falar). */
export function evento(nome: 'Lead' | 'Contact', dados?: Record<string, string>) {
  if (pixelId) window.fbq?.('track', nome, dados);
  if (gaId) window.gtag?.('event', nome === 'Lead' ? 'generate_lead' : 'contact', dados);
}
