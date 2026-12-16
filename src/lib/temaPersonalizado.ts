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

// ───────── Datas comemorativas ─────────
// Cada data tem um período e uma paleta. Dentro do período (e com a data ligada) o site troca de cores
// sozinho e volta ao tema normal depois. O modo (claro/escuro/visitante) continua o do tema base.

export const CHAVE_DATAS = 'tema.datas';

export interface OcasiaoDef {
  id: string;
  nome: string;
  emoji: string;
  /** Período padrão no ano informado: [início, fim] como 'AAAA-MM-DD'. */
  periodo: (ano: number) => [string, string];
  cfg: Omit<ConfigTema, 'versao' | 'modo' | 'preset'>;
  /** Texto do período para mostrar no painel. */
  descricao: string;
}

const p2 = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const somaDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export function pascoa(ano: number): Date {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia);
}

/** n-ésimo dia da semana (0 = domingo) do mês (1 a 12). */
const enesimo = (ano: number, mes: number, diaSemana: number, n: number) => {
  const primeiro = new Date(ano, mes - 1, 1);
  const desloc = (diaSemana - primeiro.getDay() + 7) % 7;
  return new Date(ano, mes - 1, 1 + desloc + 7 * (n - 1));
};

const fixo = (ini: string, fim: string) => (ano: number): [string, string] => {
  const virada = fim < ini;
  return [`${ano}-${ini}`, `${virada ? ano + 1 : ano}-${fim}`];
};

export const OCASIOES: OcasiaoDef[] = [
  { id: 'carnaval', nome: 'Carnaval', emoji: '🎭', descricao: 'Sábado a quarta de cinzas', periodo: (a) => { const p = pascoa(a); return [iso(somaDias(p, -51)), iso(somaDias(p, -46))]; }, cfg: { acento: '#c026d3', escuro: { fundo: '#130d16', texto: '#f8f3fa' }, claro: { fundo: '#faf5fb', texto: '#2a1230' } } },
  { id: 'pascoa', nome: 'Páscoa', emoji: '🐰', descricao: 'Semana da Páscoa', periodo: (a) => { const p = pascoa(a); return [iso(somaDias(p, -7)), iso(somaDias(p, 1))]; }, cfg: { acento: '#b45309', escuro: { fundo: '#150f0b', texto: '#faf4ee' }, claro: { fundo: '#faf6f1', texto: '#2b1a0e' } } },
  { id: 'maes', nome: 'Dia das Mães', emoji: '💐', descricao: 'Dez dias até o 2º domingo de maio', periodo: (a) => { const d = enesimo(a, 5, 0, 2); return [iso(somaDias(d, -10)), iso(d)]; }, cfg: { acento: '#db2777', escuro: { fundo: '#150d11', texto: '#fbf3f6' }, claro: { fundo: '#fcf5f8', texto: '#2d0f1d' } } },
  { id: 'pais', nome: 'Dia dos Pais', emoji: '👔', descricao: 'Dez dias até o 2º domingo de agosto', periodo: (a) => { const d = enesimo(a, 8, 0, 2); return [iso(somaDias(d, -10)), iso(d)]; }, cfg: { acento: '#1d4ed8', escuro: { fundo: '#0b0f18', texto: '#f1f5fb' }, claro: { fundo: '#f4f7fc', texto: '#0f1b33' } } },
  { id: 'independencia', nome: 'Independência', emoji: '🇧🇷', descricao: '1º a 7 de setembro', periodo: fixo('09-01', '09-07'), cfg: { acento: '#16a34a', escuro: { fundo: '#0b130e', texto: '#f2f8f4' }, claro: { fundo: '#f3f9f5', texto: '#0f2a1a' } } },
  { id: 'criancas', nome: 'Dia das Crianças', emoji: '🧸', descricao: '5 a 12 de outubro', periodo: fixo('10-05', '10-12'), cfg: { acento: '#0891b2', escuro: { fundo: '#0a1214', texto: '#f0f8fa' }, claro: { fundo: '#f2fafc', texto: '#0c2a33' } } },
  { id: 'outubrorosa', nome: 'Outubro Rosa', emoji: '🎀', descricao: 'Outubro inteiro', periodo: fixo('10-01', '10-31'), cfg: { acento: '#db2777', escuro: { fundo: '#150d11', texto: '#fbf3f6' }, claro: { fundo: '#fcf5f8', texto: '#2d0f1d' } } },
  { id: 'blackfriday', nome: 'Black Friday', emoji: '🏷️', descricao: 'Quinta antes da Black Friday até a Cyber Monday', periodo: (a) => { const bf = somaDias(enesimo(a, 11, 4, 4), 1); return [iso(somaDias(bf, -1)), iso(somaDias(bf, 3))]; }, cfg: { acento: '#ca8a04', escuro: { fundo: '#09090a', texto: '#f7f7f5' }, claro: { fundo: '#f5f5f2', texto: '#141412' } } },
  { id: 'novembroazul', nome: 'Novembro Azul', emoji: '💙', descricao: 'Novembro inteiro', periodo: fixo('11-01', '11-30'), cfg: { acento: '#2563eb', escuro: { fundo: '#0b0f17', texto: '#f1f5fb' }, claro: { fundo: '#f5f8fc', texto: '#0f1b2d' } } },
  { id: 'natal', nome: 'Natal', emoji: '🎄', descricao: '1º a 26 de dezembro', periodo: fixo('12-01', '12-26'), cfg: { acento: '#dc2626', escuro: { fundo: '#0f1410', texto: '#f6f3ee' }, claro: { fundo: '#f7f5f0', texto: '#1a2a1c' } } },
  { id: 'anonovo', nome: 'Ano Novo', emoji: '🎆', descricao: '27 de dezembro a 2 de janeiro', periodo: fixo('12-27', '01-02'), cfg: { acento: '#ca8a04', escuro: { fundo: '#0e0d0a', texto: '#faf7ef' }, claro: { fundo: '#faf8f2', texto: '#241d08' } } },
];

export interface AjusteOcasiao {
  ativo: boolean;
  /** 'MM-DD'; vazio = período padrão. */
  inicio?: string;
  fim?: string;
  acento?: string;
  escuro?: CoresModo;
  claro?: CoresModo;
  /** Mensagem do cartão de boas-vindas; vazio = mensagem padrão; só espaços = sem cartão. */
  mensagem?: string;
  /** false = sem efeitos animados e sem enfeite no topo. */
  efeitos?: boolean;
}

export interface ConfigDatas {
  versao: 1;
  /** Liga/desliga a troca automática. */
  automatico: boolean;
  /** Fixa uma data agora, mesmo fora do período (id) — serve para testar ou estender. */
  forcar: string | null;
  itens: Record<string, AjusteOcasiao>;
}

// Nunca configurado = desligado, para o site não mudar de cara sozinho antes de o admin ligar.
export const datasPadrao = (): ConfigDatas => ({ versao: 1, automatico: false, forcar: null, itens: {} });

const MMDD = /^\d{2}-\d{2}$/;

export function normalizarDatas(v: unknown): ConfigDatas | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, any>;
  const itens: Record<string, AjusteOcasiao> = {};
  for (const def of OCASIOES) {
    const a = o.itens?.[def.id];
    if (!a || typeof a !== 'object') continue;
    const cores = (c: any): CoresModo | undefined => (c && hexValido(c.fundo) && hexValido(c.texto) ? { fundo: c.fundo.toLowerCase(), texto: c.texto.toLowerCase() } : undefined);
    itens[def.id] = {
      ativo: a.ativo === true,
      inicio: typeof a.inicio === 'string' && MMDD.test(a.inicio) ? a.inicio : undefined,
      fim: typeof a.fim === 'string' && MMDD.test(a.fim) ? a.fim : undefined,
      acento: hexValido(a.acento) ? a.acento.toLowerCase() : undefined,
      escuro: cores(a.escuro),
      claro: cores(a.claro),
      mensagem: typeof a.mensagem === 'string' ? a.mensagem.slice(0, 220) : undefined,
      efeitos: a.efeitos === false ? false : undefined,
    };
  }
  return {
    versao: 1,
    automatico: o.automatico !== false,
    forcar: typeof o.forcar === 'string' && OCASIOES.some((d) => d.id === o.forcar) ? o.forcar : null,
    itens,
  };
}

/** Cada data vem ligada; o interruptor geral (automatico) é que decide se a troca acontece. */
export const ajusteDe = (cfg: ConfigDatas, id: string): AjusteOcasiao => cfg.itens[id] ?? { ativo: true };

/** Período efetivo (considera datas personalizadas) para o ano, como [início, fim] 'AAAA-MM-DD'. */
export function periodoDe(def: OcasiaoDef, ajuste: AjusteOcasiao, ano: number): [string, string] {
  if (ajuste.inicio && ajuste.fim) return fixo(ajuste.inicio, ajuste.fim)(ano);
  return def.periodo(ano);
}

/** Paleta da data (com ajustes do admin) no formato de tema base. */
export function cfgDaOcasiao(def: OcasiaoDef, ajuste: AjusteOcasiao, base: ConfigTema | null): ConfigTema {
  return {
    versao: 1,
    modo: base?.modo ?? 'visitante',
    preset: undefined,
    acento: ajuste.acento ?? def.cfg.acento,
    escuro: ajuste.escuro ?? def.cfg.escuro,
    claro: ajuste.claro ?? def.cfg.claro,
  };
}

/** Qual data comemorativa vale em `hoje` (a primeira da lista que bater), ou null. */
export function ocasiaoAtiva(cfg: ConfigDatas | null, hoje: Date): OcasiaoDef | null {
  const c = cfg ?? datasPadrao();
  if (c.forcar) return OCASIOES.find((d) => d.id === c.forcar) ?? null;
  if (!c.automatico) return null;
  const dia = iso(hoje);
  for (const def of OCASIOES) {
    const aj = ajusteDe(c, def.id);
    if (!aj.ativo) continue;
    for (const ano of [hoje.getFullYear(), hoje.getFullYear() - 1]) {
      const [ini, fim] = periodoDe(def, aj, ano);
      if (dia >= ini && dia <= fim) return def;
    }
  }
  return null;
}

// ───────── Ambiente (o que aparece na tela além das cores) ─────────

export interface Ambiente {
  /** Emojis (ou cores #hex = confete) que caem, sobem ou flutuam pela tela. */
  particulas: string[];
  movimento: 'cai' | 'sobe';
  /** Enfeite pendurado no topo, abaixo do menu. */
  enfeite: 'luzes' | 'bandeirinhas' | null;
  coresEnfeite: string[];
  emoji: string;
  titulo: string;
  mensagem: string;
  /** Enfeite sobre o logo do menu. */
  chapeu?: 'natal';
}

export const AMBIENTES: Record<string, Ambiente> = {
  carnaval: { particulas: ['#c026d3', '#f59e0b', '#22c55e', '#38bdf8', '#ef4444', '🎭', '🎉'], movimento: 'cai', enfeite: 'bandeirinhas', coresEnfeite: ['#c026d3', '#f59e0b', '#22c55e', '#38bdf8'], emoji: '🎭', titulo: 'Bom Carnaval!', mensagem: 'A Delta7 deseja um Carnaval seguro e cheio de alegria. Seus sistemas e backups continuam monitorados durante a folia.' },
  pascoa: { particulas: ['🥚', '🐰', '🐣', '🌷'], movimento: 'cai', enfeite: null, coresEnfeite: [], emoji: '🐰', titulo: 'Feliz Páscoa!', mensagem: 'Que a Páscoa traga renovação e momentos em família. Equipe Delta7.' },
  maes: { particulas: ['🌸', '🌷', '💐', '🌺'], movimento: 'cai', enfeite: null, coresEnfeite: [], emoji: '💐', titulo: 'Feliz Dia das Mães!', mensagem: 'A Delta7 homenageia todas as mães, em especial as que fazem empresas acontecer.' },
  pais: { particulas: ['⭐', '💙', '👔', '🏆'], movimento: 'cai', enfeite: null, coresEnfeite: [], emoji: '👔', titulo: 'Feliz Dia dos Pais!', mensagem: 'A Delta7 deseja um ótimo Dia dos Pais a todos os pais, clientes e parceiros.' },
  independencia: { particulas: ['#16a34a', '#facc15', '#2563eb', '#16a34a', '#facc15', '🇧🇷'], movimento: 'cai', enfeite: 'bandeirinhas', coresEnfeite: ['#16a34a', '#facc15', '#2563eb', '#ffffff'], emoji: '🇧🇷', titulo: 'Viva o 7 de Setembro!', mensagem: 'A Delta7 celebra a Independência do Brasil com tecnologia a serviço de quem empreende.' },
  criancas: { particulas: ['🎈', '🧸', '🎈', '⭐'], movimento: 'sobe', enfeite: 'bandeirinhas', coresEnfeite: ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#a855f7'], emoji: '🎈', titulo: 'Feliz Dia das Crianças!', mensagem: 'Que o dia seja de muita brincadeira. Um abraço de toda a equipe Delta7.' },
  outubrorosa: { particulas: ['🎀', '🌸', '💗'], movimento: 'cai', enfeite: null, coresEnfeite: [], emoji: '🎀', titulo: 'Outubro Rosa', mensagem: 'Prevenção salva vidas. Faça seus exames e incentive quem você ama a se cuidar.' },
  blackfriday: { particulas: ['🏷️', '💸', '%'], movimento: 'cai', enfeite: null, coresEnfeite: [], emoji: '🏷️', titulo: 'Black Friday Delta7', mensagem: 'Condições especiais em backup, servidores e suporte. Fale com a gente no WhatsApp e peça seu orçamento.' },
  novembroazul: { particulas: ['💙', '🎗️', '⭐'], movimento: 'cai', enfeite: null, coresEnfeite: [], emoji: '🎗️', titulo: 'Novembro Azul', mensagem: 'A saúde do homem também precisa de atenção. Cuide-se e faça seus exames em dia.' },
  natal: { particulas: ['❄️', '❄️', '❄️', '⭐', '🎄'], movimento: 'cai', enfeite: 'luzes', coresEnfeite: ['#ef4444', '#22c55e', '#facc15', '#38bdf8'], emoji: '🎄', titulo: 'Feliz Natal!', mensagem: 'A Delta7 deseja um Natal iluminado e um {ano} cheio de conquistas.', chapeu: 'natal' },
  anonovo: { particulas: ['#facc15', '#fde68a', '#f59e0b', '✨', '🎆', '#ffffff'], movimento: 'sobe', enfeite: 'luzes', coresEnfeite: ['#facc15', '#fde68a', '#f59e0b', '#ffffff'], emoji: '🎆', titulo: 'Feliz {ano}!', mensagem: 'Que o novo ano traga mais estabilidade, segurança e crescimento para o seu negócio. Conte com a Delta7.' },
};

/** Tile SVG (repete na horizontal) do enfeite pendurado: fio com lâmpadas ou bandeirinhas. */
export function svgEnfeite(tipo: 'luzes' | 'bandeirinhas', cores: string[]): string {
  const W = 64, N = 3;
  const cor = (i: number) => cores[i % cores.length] || '#f97316';
  let corpo = '';
  for (let a = 0; a < N; a++) {
    const x0 = a * W;
    corpo += `<path d="M${x0} 6Q${x0 + 32} 22 ${x0 + W} 6" fill="none" stroke="#6b7280" stroke-width="1.6"/>`;
    if (tipo === 'luzes') {
      const x = x0 + 32;
      corpo += `<rect x="${x - 2.5}" y="13" width="5" height="4" rx="1" fill="#4b5563"/><path d="M${x} 16c-5 0-6 8-6 11a6 6 0 0 0 12 0c0-3-1-11-6-11z" fill="${cor(a)}"/><circle cx="${x}" cy="27" r="9" fill="${cor(a)}" opacity=".22"/>`;
    } else {
      [[12, 10.9], [32, 14], [52, 10.9]].forEach(([dx, y], k) => {
        const x = x0 + dx;
        corpo += `<polygon points="${x - 6.5},${y - 0.5} ${x + 6.5},${y - 0.5} ${x},${y + 15}" fill="${cor(a * 3 + k)}"/>`;
      });
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W * N}" height="48" viewBox="0 0 ${W * N} 48">${corpo}</svg>`;
}
