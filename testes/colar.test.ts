import { describe, expect, it } from 'vitest';
import { colarConversa, EXEMPLO_DE_CONVERSA, lerColagem } from '@/dominio/colar';
import { conversaDe, esperandoDesde } from '@/dominio/conversa';
import { lerConversa, pegar, pegarItens, pegarMateriais } from '@/dominio/leitura';
import { AGORA, contexto, novoEspaco } from './apoio';

const resumo = (t: string) => lerColagem(t).falas.map((f) => [f.autor, f.texto]);

describe('RN-77: ler uma conversa colada', () => {
  it('entende os formatos do WhatsApp', () => {
    const esperado = [['Bia', 'oi'], ['Loja', 'olá: tudo bem?']];
    expect(resumo('20/12/2026 14:02 - Bia: oi\n20/12/2026 14:03 - Loja: olá: tudo bem?')).toEqual(esperado);
    expect(resumo('\u200e[20/12/2026, 14:02:11] Bia: oi\n[20/12/26, 14:03:00] Loja: olá: tudo bem?')).toEqual(esperado);
    expect(resumo('[14:02, 20/12/2026] Bia: oi\n[14:03, 20/12/2026] Loja: olá: tudo bem?')).toEqual(esperado);
    expect(resumo('Bia: oi\nLoja: olá: tudo bem?')).toEqual(esperado);
  });
  it('junta quebras de linha e ignora avisos e mídias', () => {
    expect(resumo('20/12/2026 14:00 - As mensagens são protegidas com criptografia\n20/12/2026 14:02 - Bia: oi\ntudo bem?\n20/12/2026 14:03 - Bia: <Mídia oculta>')).toEqual([['Bia', 'oi\ntudo bem?']]);
  });
  it('texto solto é do cliente, e medida não vira nome', () => {
    expect(resumo('Quero uma cozinha\nLargura: 3,20 m\nAltura: 2,60 m')).toEqual([[null, 'Quero uma cozinha\nLargura: 3,20 m\nAltura: 2,60 m']]);
    expect(lerColagem('  \n ').falas).toEqual([]);
  });
  it('data impossível não derruba a leitura', () => expect(lerColagem('45/19/2026 14:02 - Bia: oi').falas).toEqual([{ autor: 'Bia', texto: 'oi', data: undefined }]));
});

describe('guardar a conversa', () => {
  const dados = { texto: EXEMPLO_DE_CONVERSA, canal: 'whatsapp' as const, nome: 'Júlia Prates', autorCliente: 'Júlia Prates' };
  it('cria o cliente, e as mensagens já montam a cozinha certa', () => {
    const e = novoEspaco(), pedidoId = colarConversa(e, contexto(), dados), c = e.clientes.at(-1)!, conversa = conversaDe(e, c.id), l = lerConversa(conversa, AGORA);
    expect(conversa.map((m) => m.autor)).toEqual(['cliente', 'rute', 'cliente', 'cliente', 'cliente']);
    expect(conversa.every((m) => m.pedidoId === pedidoId)).toBe(true);
    expect([pegar(l, 'ambiente'), pegar(l, 'largura'), pegar(l, 'altura'), pegar(l, 'valor')]).toEqual(['cozinha', 3600, 2700, 1_800_000]);
    expect(pegarMateriais(l)).toMatchObject({ acabamento: 'madeirado', madeira: 'nogueira', tampo: 'granito', estilo: 'rustico' });
    expect(pegarItens(l)).toEqual(expect.arrayContaining(['ilha', 'gavetas']));
    expect(esperandoDesde(e, c.id)).toBeDefined();
  });
  it('colar de novo não repete as mensagens', () => {
    const e = novoEspaco();
    colarConversa(e, contexto(), dados);
    const clienteId = e.clientes.at(-1)!.id, antes = e.mensagens.length;
    colarConversa(e, contexto(), { ...dados, clienteId });
    expect(e.mensagens).toHaveLength(antes);
  });
  it('pede o nome e quem é o cliente', () => {
    expect(() => colarConversa(novoEspaco(), contexto(), { ...dados, autorCliente: undefined })).toThrow('quem é o cliente');
    expect(() => colarConversa(novoEspaco(), contexto(), { texto: 'oi', canal: 'whatsapp' })).toThrow('nome');
  });
});
