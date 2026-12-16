import { describe, expect, it } from 'vitest';
import { PRESETS, avisosContraste, configPadrao, contraste, gerarCss, normalizarConfig, paleta } from './temaPersonalizado';

describe('tema personalizado', () => {
  it('padrão reproduz o fundo e o laranja atuais do modo escuro', () => {
    const p = paleta('escuro', configPadrao());
    expect(p['--d7-bg']).toBe('13 15 18');
    expect(p['--d7-orange']).toBe('249 115 22');
    expect(p['--d7-fg']).toBe('245 246 248');
  });
  it('gera CSS com os dois modos e as áreas restritas', () => {
    const css = gerarCss(configPadrao());
    expect(css).toContain("html:root[data-site-theme='dark']{--d7-bg:13 15 18");
    expect(css).toContain("html:root[data-site-theme='light']");
    expect(css).toContain('tema-restrito');
    expect(css).toContain('--primary:');
  });
  it('rejeita configuração mal formada', () => {
    expect(normalizarConfig(null)).toBeNull();
    expect(normalizarConfig({ acento: 'vermelho' })).toBeNull();
    expect(normalizarConfig({ ...configPadrao(), acento: '#FF0000' })?.acento).toBe('#ff0000');
    expect(normalizarConfig({ ...configPadrao(), modo: 'xx' })?.modo).toBe('visitante');
  });
  it('avisa contraste ruim e aceita os modelos prontos', () => {
    const ruim = { ...configPadrao(), escuro: { fundo: '#222222', texto: '#2a2a2a' }, acento: '#ffff00' };
    expect(avisosContraste(ruim).length).toBe(2);
    PRESETS.forEach((p) => expect(avisosContraste({ ...configPadrao(), ...p.cfg })).toEqual([]));
    expect(contraste('#000000', '#ffffff')).toBeCloseTo(21, 0);
  });
  it('texto de destaque continua legível em todos os modelos', () => {
    PRESETS.forEach((p) => {
      const c = { ...configPadrao(), ...p.cfg };
      (['escuro', 'claro'] as const).forEach((m) => {
        const pal = paleta(m, c);
        const t = pal['--d7-orange-t'].split(' ').map(Number);
        const bg = pal['--d7-bg'].split(' ').map(Number);
        expect(contraste(t as any, bg as any)).toBeGreaterThanOrEqual(4.4);
      });
    });
  });
});

import { OCASIOES, datasPadrao, normalizarDatas, ocasiaoAtiva, pascoa } from './temaPersonalizado';
describe('datas comemorativas', () => {
  const dia = (s: string) => ocasiaoAtiva({ ...datasPadrao(), automatico: true }, new Date(`${s}T12:00:00`))?.id ?? null;
  it('calcula a Páscoa', () => {
    expect(pascoa(2026).getMonth()).toBe(3); expect(pascoa(2026).getDate()).toBe(5);
    expect(pascoa(2027).getDate()).toBe(28);
  });
  it('acha a data certa', () => {
    expect(dia('2026-12-16')).toBe('natal');
    expect(dia('2026-12-30')).toBe('anonovo');
    expect(dia('2027-01-01')).toBe('anonovo');
    expect(dia('2026-05-05')).toBe('maes'); // 2º domingo de maio de 2026 = 10/05
    expect(dia('2026-08-09')).toBe('pais'); // 2º domingo de agosto de 2026 = 09/08
    expect(dia('2026-11-27')).toBe('blackfriday');
    expect(dia('2026-10-08')).toBe('criancas');
    expect(dia('2026-10-20')).toBe('outubrorosa');
    expect(dia('2026-02-17')).toBe('carnaval'); // Carnaval 2026 = 14 a 18/02
    expect(dia('2026-07-15')).toBeNull();
  });
  it('respeita desligar, forçar e período personalizado', () => {
    const d = new Date('2026-12-16T12:00:00');
    expect(ocasiaoAtiva(datasPadrao(), d)).toBeNull();
    expect(ocasiaoAtiva({ ...datasPadrao(), automatico: true, itens: { natal: { ativo: false } } }, d)).toBeNull();
    expect(ocasiaoAtiva({ ...datasPadrao(), automatico: false }, d)).toBeNull();
    expect(ocasiaoAtiva({ ...datasPadrao(), forcar: 'pais' }, d)?.id).toBe('pais');
    expect(ocasiaoAtiva({ ...datasPadrao(), automatico: true, itens: { natal: { ativo: true, inicio: '12-20', fim: '12-26' } } }, d)).toBeNull();
  });
  it('normaliza e todas as paletas têm bom contraste de texto', () => {
    expect(normalizarDatas({ forcar: 'xx', itens: { natal: { ativo: true, inicio: 'abc' } } })?.forcar).toBeNull();
    OCASIOES.forEach((o) => expect(avisosContraste({ ...configPadrao(), ...o.cfg })).toEqual([]));
  });
});

import { AMBIENTES, svgEnfeite } from './temaPersonalizado';
describe('ambiente das datas', () => {
  it('toda data tem ambiente e enfeite válido', () => {
    OCASIOES.forEach((o) => {
      const a = AMBIENTES[o.id];
      expect(a, o.id).toBeTruthy();
      expect(a.particulas.length).toBeGreaterThan(0);
      if (a.enfeite) expect(svgEnfeite(a.enfeite, a.coresEnfeite)).toContain('<svg');
    });
  });
});
