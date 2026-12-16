// O que aparece na tela quando há uma data comemorativa ligada: enfeite pendurado no topo, efeitos caindo/subindo,
// cartão de boas-vindas e chapéu no logo. Tudo é decorativo (aria-hidden) e some com "reduzir movimento".
import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { rico, troca } from '@/conteudo/Rico';
import { svgEnfeite } from '@/lib/temaPersonalizado';
import { useOcasiaoAtiva } from './ocasiao';

const anoDaMensagem = () => {
  const d = new Date();
  return d.getMonth() === 0 ? d.getFullYear() : d.getFullYear() + 1;
};

const Particulas = ({ itens, sobe }: { itens: string[]; sobe: boolean }) => {
  const lista = useMemo(
    () => Array.from({ length: 24 }, (_, i) => {
      const g = itens[i % itens.length];
      return {
        g,
        confete: g.startsWith('#'),
        left: (i * 41 + (i % 3) * 7) % 100,
        tam: g.startsWith('#') ? 6 + ((i * 5) % 5) : 14 + ((i * 7) % 12),
        dur: 10 + ((i * 11) % 10),
        atraso: -((i * 13) % 20),
        giro: ((i * 47) % 120) - 60,
      };
    }),
    [itens],
  );
  return (
    <div aria-hidden="true" className="d7-particulas pointer-events-none fixed inset-0 z-[45] overflow-hidden">
      {lista.map((p, i) => (
        <i
          key={i}
          className={sobe ? 'd7-sobe' : 'd7-cai'}
          style={{
            left: `${p.left}%`,
            fontSize: p.confete ? undefined : p.tam,
            width: p.confete ? p.tam : undefined,
            height: p.confete ? p.tam * 1.7 : undefined,
            background: p.confete ? p.g : undefined,
            animationDuration: `${p.dur}s`,
            animationDelay: `${p.atraso}s`,
            ['--giro' as string]: `${p.giro}deg`,
          }}
        >
          {p.confete ? null : p.g}
        </i>
      ))}
    </div>
  );
};

const Cartao = ({ id, emoji, titulo, texto }: { id: string; emoji: string; titulo: string; texto: string }) => {
  const chave = `d7-data-cartao-${id}-${new Date().getFullYear()}`;
  const [fechado, setFechado] = useState(() => {
    try { return sessionStorage.getItem(chave) === '1'; } catch { return false; }
  });
  if (fechado) return null;
  return (
    <div role="note" className="fixed bottom-4 left-4 right-[88px] z-[61] mx-auto flex max-w-xl items-center gap-3 rounded-2xl border border-l-4 border-d7-line2 border-l-d7-orange bg-d7-card px-4 py-3 text-d7-fg shadow-[0_12px_30px_rgb(var(--d7-shadow)/0.3)] sm:right-24">
      <span className="text-3xl leading-none" aria-hidden="true">{emoji}</span>
      <span className="flex-1 text-sm sm:text-[15px]">
        <b className="block text-base">{titulo}</b>
        <span className="text-d7-soft">{rico(texto)}</span>
      </span>
      <button
        type="button"
        aria-label="Fechar mensagem"
        className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-d7-line"
        onClick={() => { setFechado(true); try { sessionStorage.setItem(chave, '1'); } catch { /* sem armazenamento */ } }}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

const AmbienteData = () => {
  const oc = useOcasiaoAtiva();
  const enfeite = useMemo(() => {
    const a = oc?.ambiente;
    if (!a?.enfeite) return '';
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(svgEnfeite(a.enfeite, a.coresEnfeite))}")`;
  }, [oc]);
  if (!oc) return null;
  const { ambiente: a, ajuste } = oc;
  const efeitos = ajuste.efeitos !== false;
  const vars = { ano: anoDaMensagem() };
  const msg = ajuste.mensagem === undefined ? a.mensagem : ajuste.mensagem.trim();
  return (
    <>
      {efeitos && enfeite && (
        <div
          aria-hidden="true"
          className={`d7-enfeite ${a.enfeite === 'luzes' ? 'd7-enfeite-luz' : ''} pointer-events-none fixed inset-x-0 top-[60px] z-40 h-12`}
          style={{ backgroundImage: enfeite }}
        />
      )}
      {efeitos && <Particulas itens={a.particulas} sobe={a.movimento === 'sobe'} />}
      {msg && <Cartao id={oc.def.id} emoji={a.emoji} titulo={troca(a.titulo, vars)} texto={troca(msg, vars)} />}
    </>
  );
};

/** Chapéu de Natal sobre o logo do menu. */
export const EnfeiteLogo = () => {
  const oc = useOcasiaoAtiva();
  if (!oc || oc.ajuste.efeitos === false || oc.ambiente.chapeu !== 'natal') return null;
  return (
    <svg aria-hidden="true" viewBox="0 0 40 34" className="pointer-events-none absolute -left-2 -top-3 h-7 w-8 -rotate-12 drop-shadow">
      <path d="M6 26C8 12 16 4 30 3c-2 6-2 12 2 20z" fill="#dc2626" />
      <path d="M3 25c4-4 28-4 34 0 1 4-2 7-5 6-8-3-16-3-24 0-4 1-6-2-5-6z" fill="#fff" />
      <circle cx="31" cy="5" r="4" fill="#fff" />
    </svg>
  );
};

export default AmbienteData;
