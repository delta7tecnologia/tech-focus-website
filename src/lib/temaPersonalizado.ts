// Tema personalizado do site: o admin escolhe poucas cores (destaque, fundo e texto de cada modo)
// e o resto da paleta (cartões, linhas, textos secundários) é calculado a partir delas.
// A configuração fica em site_conteudo (chave "tema.config"). Sem configuração, vale o visual padrão do site.

export type ModoTema = 'visitante' | 'claro' | 'escuro';

export interface CoresModo {
  fundo: string; // #rrggbb
  texto: string; // #rrggbb
}

export interface ConfigTema {
  versao: 1;
  preset?: string;
  /** visitante = cada pessoa escolhe (ou segue o aparelho); claro/escuro = fixa para todos. */
  modo: ModoTema;
  acento: string;
  escuro: CoresModo;
  claro: CoresModo;
}

export const CHAVE_TEMA = 'tema.config';

type RGB = [number, number, number];

const HEX = /^#[0-9a-fA-F]{6}$/;
export const hexValido = (v: unknown): v is string => typeof v === 'string' && HEX.test(v);

export const hexParaRgb = (hex: string): RGB => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
export const rgbParaHex = (c: RGB) => '#' + c.map((n) => clamp(n).toString(16).padStart(2, '0')).join('');

/** Mistura a com b; t=0 devolve a, t=1 devolve b. */
const mistura = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t].map(clamp) as RGB;

const luz = (c: RGB) => {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};

/** Razão de contraste WCAG entre duas cores (1 a 21). */
export const contraste = (a: RGB | string, b: RGB | string): number => {
  const x = luz(typeof a === 'string' ? hexParaRgb(a) : a);
  const y = luz(typeof b === 'string' ? hexParaRgb(b) : b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

const BRANCO: RGB = [255, 255, 255];
const PRETO: RGB = [0, 0, 0];

/** Clareia (ou escurece) a cor até atingir o contraste mínimo contra o fundo. */
const comContraste = (cor: RGB, fundo: RGB, minimo: number, direcao: RGB): RGB => {
  let c = cor;
  for (let i = 0; i < 12 && contraste(c, fundo) < minimo; i++) c = mistura(c, direcao, 0.12);
  return c;
};

const canais = (c: RGB) => c.join(' ');

/** Paleta completa (variáveis --d7-*) de um modo, em canais "r g b". */
export function paleta(modo: 'escuro' | 'claro', cfg: ConfigTema): Record<string, string> {
  const cores = cfg[modo];
  const bg = hexParaRgb(cores.fundo);
  const fg = hexParaRgb(cores.texto);
  const acento = hexParaRgb(cfg.acento);
  const escuro = modo === 'escuro';

  const laranja = escuro ? acento : mistura(acento, PRETO, 0.08);
  const laranjaD = mistura(laranja, PRETO, escuro ? 0.1 : 0.14);
  const laranjaT = escuro ? comContraste(acento, bg, 4.5, BRANCO) : comContraste(mistura(acento, PRETO, 0.08), bg, 4.5, PRETO);

  const k = escuro
    ? { bg2: 0.022, card2: 0.026, line: 0.116, line2: 0.185, soft: 0.81, muted: 0.556, card: 0.047 }
    : { bg2: 0.039, card2: 0.017, line: 0.087, line2: 0.177, soft: 0.757, muted: 0.632, card: 0 };
  const card = escuro ? mistura(bg, fg, k.card) : BRANCO;
  const muted = mistura(bg, fg, k.muted);

  return {
    '--d7-bg': canais(bg),
    '--d7-bg2': canais(mistura(bg, fg, k.bg2)),
    '--d7-card': canais(card),
    '--d7-card2': canais(mistura(bg, fg, k.card2)),
    '--d7-line': canais(mistura(bg, fg, k.line)),
    '--d7-line2': canais(mistura(bg, fg, k.line2)),
    '--d7-soft': canais(mistura(bg, fg, k.soft)),
    '--d7-muted': canais(muted),
    '--d7-fg': canais(fg),
    '--d7-orange': canais(laranja),
    '--d7-orange-d': canais(laranjaD),
    '--d7-orange-t': canais(laranjaT),
    '--d7-ember': canais(mistura(bg, acento, escuro ? 0.1 : 0.07)),
    '--d7-sky': canais(escuro ? mistura(bg, fg, 0.62) : mistura(bg, fg, 0.76)),
    '--d7-sky-d': canais(escuro ? mistura(bg, fg, 0.45) : mistura(bg, fg, 0.85)),
    '--d7-sky-t': canais(escuro ? mistura(bg, fg, 0.7) : mistura(bg, fg, 0.76)),
    '--d7-check': canais(escuro ? mistura(bg, fg, 0.6) : mistura(bg, fg, 0.68)),
    '--d7-grid': canais(muted),
  };
}

const hsl = (c: RGB): string => {
  const [r, g, b] = c.map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return `${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
};

/** Variáveis dos componentes padrão (botões, janelas, tabelas) usadas no Admin e na Área Técnica. */
export function variaveisPadrao(modo: 'escuro' | 'claro', cfg: ConfigTema): Record<string, string> {
  const p = paleta(modo, cfg);
  const rgb = (n: string) => p[n].split(' ').map(Number) as RGB;
  const bg = rgb('--d7-bg');
  const fg = rgb('--d7-fg');
  const card = rgb('--d7-card');
  const laranja = rgb('--d7-orange');
  const textoNoAcento: RGB = contraste(BRANCO, laranja) >= 2.5 ? BRANCO : [17, 24, 39];
  return {
    '--background': hsl(bg),
    '--foreground': hsl(fg),
    '--card': hsl(card),
    '--card-foreground': hsl(fg),
    '--popover': hsl(card),
    '--popover-foreground': hsl(fg),
    '--primary': hsl(laranja),
    '--primary-foreground': hsl(textoNoAcento),
    '--secondary': hsl(rgb('--d7-card2')),
    '--secondary-foreground': hsl(fg),
    '--muted': hsl(rgb('--d7-card2')),
    '--muted-foreground': hsl(rgb('--d7-muted')),
    '--accent': hsl(rgb('--d7-card2')),
    '--accent-foreground': hsl(fg),
    '--border': hsl(rgb('--d7-line')),
    '--input': hsl(rgb('--d7-line2')),
    '--ring': hsl(laranja),
  };
}

const bloco = (seletor: string, vars: Record<string, string>) =>
  `${seletor}{${Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';')}}`;

/** CSS que sobrescreve as cores do site. Os seletores são mais específicos que os do index.css. */
export function gerarCss(cfg: ConfigTema): string {
  const e = paleta('escuro', cfg);
  const c = paleta('claro', cfg);
  const pe = variaveisPadrao('escuro', cfg);
  const pc = variaveisPadrao('claro', cfg);
  return [
    bloco("html:root[data-site-theme='dark']", e),
    bloco("html:root[data-site-theme='light']", c),
    bloco("html:root.tema-restrito[data-site-theme='dark']", pe),
    bloco("html:root.tema-restrito[data-site-theme='light']", pc),
    bloco("html:root[data-site-theme='dark'] .dark", pe),
  ].join('\n');
}

export interface Preset {
  id: string;
  nome: string;
  cfg: Omit<ConfigTema, 'versao' | 'modo' | 'preset'>;
}

export const PRESETS: Preset[] = [
  { id: 'grafite', nome: 'Grafite e laranja', cfg: { acento: '#f97316', escuro: { fundo: '#0d0f12', texto: '#f5f6f8' }, claro: { fundo: '#f6f7f9', texto: '#0f172a' } } },
  { id: 'marinho', nome: 'Azul-marinho', cfg: { acento: '#f97316', escuro: { fundo: '#0b1220', texto: '#ffffff' }, claro: { fundo: '#f3f6fb', texto: '#0f172a' } } },
  { id: 'verde', nome: 'Verde', cfg: { acento: '#16a34a', escuro: { fundo: '#0c1210', texto: '#f2f7f4' }, claro: { fundo: '#f4f8f5', texto: '#10231a' } } },
  { id: 'azul', nome: 'Azul', cfg: { acento: '#2563eb', escuro: { fundo: '#0b0f17', texto: '#f1f5fb' }, claro: { fundo: '#f5f8fc', texto: '#0f1b2d' } } },
  { id: 'roxo', nome: 'Roxo', cfg: { acento: '#7c3aed', escuro: { fundo: '#100e17', texto: '#f5f3fa' }, claro: { fundo: '#f7f5fb', texto: '#1c1530' } } },
  { id: 'vermelho', nome: 'Vermelho', cfg: { acento: '#dc2626', escuro: { fundo: '#120d0d', texto: '#f9f4f4' }, claro: { fundo: '#faf5f5', texto: '#2a1212' } } },
];

export const configPadrao = (): ConfigTema => ({ versao: 1, preset: 'grafite', modo: 'visitante', ...PRESETS[0].cfg });

/** Aceita só uma configuração bem formada; qualquer outra coisa vira "sem tema personalizado". */
export function normalizarConfig(v: unknown): ConfigTema | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, any>;
  if (!hexValido(o.acento)) return null;
  for (const m of ['escuro', 'claro']) {
    if (!o[m] || !hexValido(o[m].fundo) || !hexValido(o[m].texto)) return null;
  }
  const modo: ModoTema = o.modo === 'claro' || o.modo === 'escuro' ? o.modo : 'visitante';
  return {
    versao: 1,
    preset: typeof o.preset === 'string' ? o.preset : undefined,
    modo,
    acento: o.acento.toLowerCase(),
    escuro: { fundo: o.escuro.fundo.toLowerCase(), texto: o.escuro.texto.toLowerCase() },
    claro: { fundo: o.claro.fundo.toLowerCase(), texto: o.claro.texto.toLowerCase() },
  };
}

export interface AvisoContraste { onde: string; texto: string }

/** Avisos de leitura difícil: texto sobre fundo e texto branco sobre botões na cor de destaque. */
export function avisosContraste(cfg: ConfigTema): AvisoContraste[] {
  const out: AvisoContraste[] = [];
  (['escuro', 'claro'] as const).forEach((m) => {
    const r = contraste(cfg[m].texto, cfg[m].fundo);
    if (r < 4.5) out.push({ onde: `Modo ${m}`, texto: `Texto e fundo muito parecidos (contraste ${r.toFixed(1)}:1; o ideal é 4,5:1 ou mais).` });
  });
  const botao = contraste(BRANCO, hexParaRgb(cfg.acento));
  if (botao < 2.5) out.push({ onde: 'Cor de destaque', texto: `Texto branco sobre botões dessa cor fica difícil de ler (contraste ${botao.toFixed(1)}:1). Escolha uma cor mais escura.` });
  return out;
}
