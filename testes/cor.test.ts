import { describe, expect, it } from 'vitest';
import { CONTRASTE_MINIMO, contraste, textoSobre } from '@/dominio/cor';

const HEX = { branco: '#FFFFFF', grafite: '#1E2326', preto: '#000000' };

describe('contraste', () => {
  it('mede os pares da identidade', () => {
    expect(contraste('#1E2326', '#F5C400')).toBeCloseTo(9.65, 1);
    expect(contraste('#C23424', '#F4F5F2')).toBeGreaterThanOrEqual(CONTRASTE_MINIMO);
  });
  it('recusa cor inválida', () => expect(() => contraste('vermelho', '#FFFFFF')).toThrow('Cor inválida'));
});

describe('textoSobre', () => {
  it('usa branco no vinho da Prado e grafite no amarelo', () => {
    expect(textoSobre('#6E2436')).toBe('branco');
    expect(textoSobre('#F5C400')).toBe('grafite');
  });
  it('é legível sobre qualquer cor que a loja escolher', () => {
    const passos = [0, 51, 102, 128, 153, 204, 255].map((n) => n.toString(16).padStart(2, '0'));
    for (const r of passos) for (const g of passos) for (const b of passos) {
      const fundo = `#${r}${g}${b}`;
      expect(contraste(fundo, HEX[textoSobre(fundo)]), fundo).toBeGreaterThanOrEqual(CONTRASTE_MINIMO);
    }
  });
});
