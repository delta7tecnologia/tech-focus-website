// Aplica o tema escolhido no painel Admin > Temas: injeta as cores no site e fixa o modo, se o admin quiser.
import { useEffect, useMemo } from 'react';
import { useTemaConfig } from '@/conteudo/ConteudoProvider';
import { gerarCss } from '@/lib/temaPersonalizado';
import { definirModoForcado } from './tema';

const ID = 'd7-tema-custom';

const TemaPersonalizado = () => {
  const cfg = useTemaConfig();
  const css = useMemo(() => (cfg ? gerarCss(cfg) : ''), [cfg]);

  useEffect(() => {
    let el = document.getElementById(ID) as HTMLStyleElement | null;
    if (!css) { el?.remove(); return; }
    if (!el) {
      el = document.createElement('style');
      el.id = ID;
      document.head.appendChild(el);
    }
    el.textContent = css;
  }, [css]);

  const modo = cfg?.modo ?? 'visitante';
  useEffect(() => {
    definirModoForcado(modo === 'claro' ? 'light' : modo === 'escuro' ? 'dark' : null);
    return () => definirModoForcado(null);
  }, [modo]);

  return null;
};

export default TemaPersonalizado;
