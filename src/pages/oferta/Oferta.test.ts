import { describe, expect, it } from 'vitest';
import { lerPrazo, partesContagem } from './Oferta';
import { OFERTAS, ofertaPorSlug } from './ofertas';

describe('páginas de venda', () => {
  it('lê o prazo no formato do painel', () => {
    const d = lerPrazo('31/12/2026 18:30')!;
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([2026, 11, 31, 18, 30]);
    expect(lerPrazo('31/12/2026')!.getHours()).toBe(23);
    expect(lerPrazo('')).toBeNull();
    expect(lerPrazo('amanhã')).toBeNull();
  });
  it('contagem regressiva', () => {
    expect(partesContagem(90061000)).toEqual({ d: 1, h: 1, m: 1, s: 1 });
    expect(partesContagem(-5)).toEqual({ d: 0, h: 0, m: 0, s: 0 });
  });
  it('ofertas têm slug único e cai na primeira se não existir', () => {
    expect(new Set(OFERTAS.map((o) => o.slug)).size).toBe(OFERTAS.length);
    expect(ofertaPorSlug('xx').slug).toBe('diagnostico-gratis');
    OFERTAS.forEach((o) => { expect(o.dores.length).toBeGreaterThan(2); expect(o.faq.length).toBeGreaterThan(2); });
  });
});
