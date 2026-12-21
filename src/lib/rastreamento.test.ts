import { afterEach, describe, expect, it, vi } from 'vitest';
import { idGaValido, idPixelValido, iniciarGa, iniciarPixel, paginaVista } from './rastreamento';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('rastreamento', () => {
  it('valida os IDs antes de carregar qualquer script', () => {
    expect(idPixelValido('1234567890123456')).toBe(true);
    expect(idPixelValido('abc')).toBe(false);
    expect(idPixelValido('123"><script>')).toBe(false);
    expect(idGaValido('G-ABC123XYZ')).toBe(true);
    expect(idGaValido('UA-123')).toBe(false);
  });

  it('conta a página de entrada uma vez para o Pixel e para o GA', () => {
    const chamadasPixel: unknown[][] = [];
    const dataLayer: unknown[][] = [];
    vi.stubGlobal('document', { createElement: () => ({}), head: { appendChild: vi.fn() } });
    vi.stubGlobal('window', {
      dataLayer,
      fbq: (...args: unknown[]) => { chamadasPixel.push(args); },
    });

    iniciarPixel('1234567890123456');
    iniciarGa('G-ABC123XYZ');
    paginaVista('/oferta/diagnostico-gratis');

    expect(chamadasPixel).toEqual([
      ['init', '1234567890123456'],
      ['track', 'PageView'],
    ]);
    expect(dataLayer.filter((c) => c[0] === 'event' && c[1] === 'page_view')).toEqual([
      ['event', 'page_view', { page_path: '/oferta/diagnostico-gratis' }],
    ]);
  });
});
