import loja from '@dados/loja.json';
import { expect, it } from 'vitest';
import { conversaDaAna } from '@/dominio/apresentacao';
import type { Loja } from '@/esquemas/espaco';

it('a conversa da apresentação usa preços reais, cabe nos 15 mil e mantém a ilha', () => {
  const passos = conversaDaAna(loja as Loja), [parede, ilha, gavetas, ajustada] = passos;
  expect(ilha!.preco).toBeGreaterThan(parede!.preco);
  expect(gavetas!.desenho.modulos.some((m) => m.interior === 'gavetas')).toBe(true);
  expect(ajustada!.preco).toBeLessThanOrEqual(1_500_000);
  expect(ajustada!.desenho.modulos.some((m) => m.tipo === 'ilha')).toBe(true);
});
