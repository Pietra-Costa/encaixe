import { describe, expect, it } from 'vitest';
import { erroDoEmail, erroDoTelefone, formatarTelefone, mascararTelefone } from '@/dominio/contato';
import { diaDe, formatarDia, formatarEspera, momentoEm, somarDias } from '@/dominio/datas';
import { formatarMedida, lerMedida, lerMoeda } from '@/dominio/formato';
import { novoEspaco } from './apoio';

describe('medidas e valores digitados', () => {
  it.each([['3,20', 3200], ['3.2 m', 3200], ['320 cm', 3200], ['320', 3200], ['3200mm', 3200], ['3 metros', 3000], ['0', null], ['abc', null], ['300 m', null]])('lê %s', (t, v) => expect(lerMedida(t)).toBe(v));
  it.each([['15000', 1500000], ['R$ 15.000,00', 1500000], ['15 mil', 1500000], ['15k', 1500000], ['12,5 mil', 1250000], ['1.250.000', 125000000], ['quinze', null]])('lê %s', (t, v) => expect(lerMoeda(t)).toBe(v));
  it('mostra em metros', () => expect(formatarMedida(3200)).toBe('3,20 m'));
});

describe('datas no fuso da loja', () => {
  it('23h em Brasília ainda é o mesmo dia', () => expect(diaDe(new Date('2026-12-27T02:00:00Z'))).toBe('2026-12-26'));
  it('soma dias virando o ano', () => expect(somarDias('2026-12-30', 3)).toBe('2027-01-02'));
  it('converte a hora local', () => expect(momentoEm('2026-12-26', '23:59')).toBe('2026-12-27T02:59:00.000Z'));
  it('fala como gente', () => {
    expect(formatarDia('2026-12-25', '2026-12-26')).toBe('ontem');
    expect(formatarEspera('2026-12-26T15:00:00Z', new Date('2026-12-26T17:05:00Z'))).toBe('2 h');
  });
  it('a semente vale em qualquer data e nunca tem mensagem no futuro', () => {
    for (const quando of ['2027-02-28T03:30:00Z', '2026-12-28T11:00:00Z']) {
      const agora = new Date(quando);
      expect(novoEspaco(agora).mensagens.every((m) => Date.parse(m.data) <= agora.getTime())).toBe(true);
    }
  });
});

describe('telefone', () => {
  it.each([['', ''], ['1', '(1'], ['11', '(11'], ['119', '(11) 9'], ['1130000001', '(11) 3000-0001'], ['11900000001', '(11) 90000-0001'], ['+55 (11) 90000-0001', '(11) 90000-0001'], ['119000000019', '(11) 90000-0001'], ['abc', '']])('mascara %s', (t, v) => expect(mascararTelefone(t)).toBe(v));
  it.each([['(11) 90000-0001', true], ['(11) 3000-0001', true], ['', true], ['(11) 9000-0001', false], ['(01) 90000-0001', false], ['11', false]])('confere %s', (t, certo) => expect(!erroDoTelefone(t)).toBe(certo));
  it.each([['ana@email.com', true], ['ana@loja.com.br', true], ['', true], ['ana@', false], ['ana@email', false], ['ana.com', false]])('confere %s', (t, certo) => expect(!erroDoEmail(t)).toBe(certo));
  it.each([['11900000001', '(11) 90000-0001'], ['+55 11 3000 0001', '(11) 3000-0001'], ['123', '123']])('mostra %s', (t, v) => expect(formatarTelefone(t)).toBe(v));
});
