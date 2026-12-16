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
