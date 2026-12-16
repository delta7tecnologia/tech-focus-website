// Aplica o tema escolhido no painel Admin > Temas: injeta as cores no site e fixa o modo, se o admin quiser.
import { useEffect, useMemo } from 'react';
import { useTemaConfig, useTemaDatas } from '@/conteudo/ConteudoProvider';
import { ajusteDe, cfgDaOcasiao, datasPadrao, gerarCss, ocasiaoAtiva } from '@/lib/temaPersonalizado';
import { definirModoForcado } from './tema';

const ID = 'd7-tema-custom';

const TemaPersonalizado = () => {
  const base = useTemaConfig();
  const datas = useTemaDatas();
  const hoje = new Date().toDateString();
  // Dentro do período de uma data comemorativa ligada, as cores dela valem no lugar do tema base.
  const cfg = useMemo(() => {
    const oc = ocasiaoAtiva(datas, new Date());
    return oc ? cfgDaOcasiao(oc, ajusteDe(datas ?? datasPadrao(), oc.id), base) : base;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, datas, hoje]);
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
