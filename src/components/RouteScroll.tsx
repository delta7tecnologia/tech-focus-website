import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useConteudoPronto } from '@/conteudo/ConteudoProvider';

/** Reset navigation scroll; simulators start at their configuration, anchors keep their destination. */
export default function RouteScroll() {
  const { pathname, hash, key } = useLocation();
  const pronto = useConteudoPronto();

  useEffect(() => {
    if (!pronto) return;
    let frame = 0;
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scroll);
    });
    const scroll = () => {
      let target: HTMLElement | null = null;
      if (hash) {
        try {
          target = document.getElementById(decodeURIComponent(hash.slice(1)));
        } catch {
          target = null;
        }
      } else {
        target = document.querySelector<HTMLElement>('[data-navigation-start]');
      }
      if (target?.dataset.navigationReady === 'false') {
        observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-navigation-ready'] });
        return;
      }
      observer.disconnect();
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
      if (target) target.scrollIntoView({ block: 'start', behavior });
      else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    };
    frame = requestAnimationFrame(scroll);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [pathname, hash, key, pronto]);

  return null;
}