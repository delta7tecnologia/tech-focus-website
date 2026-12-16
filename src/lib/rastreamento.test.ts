import { describe, expect, it } from 'vitest';
import { idGaValido, idPixelValido } from './rastreamento';
describe('rastreamento', () => {
  it('valida os IDs antes de carregar qualquer script', () => {
    expect(idPixelValido('1234567890123456')).toBe(true);
    expect(idPixelValido('abc')).toBe(false);
    expect(idPixelValido('123"><script>')).toBe(false);
    expect(idGaValido('G-ABC123XYZ')).toBe(true);
    expect(idGaValido('UA-123')).toBe(false);
  });
});
