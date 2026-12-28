import { vistaDaProposta } from '@/dominio/vista';
import { describe, expect, it } from 'vitest';
import { acharPedido, type ErroDeRegra } from '@/dominio/base';
import { salvarAmbiente } from '@/dominio/cadastro';
import { avancarEntrega } from '@/dominio/entrega';
import { confirmarMontagem } from '@/dominio/montagem';
import { moverPedido } from '@/dominio/funil';
import { moverModulo } from '@/dominio/arrumar';
import { basesCompletas, propostaVisivel, situacaoProposta, totalDaProposta, ultimaProposta } from '@/dominio/proposta';
import { aprovarProposta, decidirDesconto, enviarProposta, pedirMudanca, salvarProposta } from '@/dominio/venda';
import { AGORA, contexto, HOJE, novoEspaco } from './apoio';

const dados = { ajuste: 0, mensagem: 'Oi', mostrarPorAmbiente: true, entrada: 40, parcelas: 5 };
const envio = { canal: 'whatsapp' as const, token: 'token-novo-1234567890abcdef' };

describe('da conversa à aprovação, com a Ana', () => {
  it('percorre o caminho inteiro', () => {
    const e = novoEspaco(), pedidoId = 'p-ana', p = acharPedido(e, pedidoId);
    const montagem = { pedidoId, tipo: 'cozinha' as const, largura: 3200, itens: ['ilha' as const], cor: 'verde' as const, acabamento: 'laca' as const, valor: 1500000 };
    const ambienteId = confirmarMontagem(e, contexto(), montagem);
    expect(p).toMatchObject({ etapa: 'entendendo', valorPretendido: 1500000 });
    expect(p.ambientes[0]?.altura).toEqual({ valor: 2600, origem: 'provisoria' });
    salvarProposta(e, contexto(), { pedidoId, dados });
    expect(() => enviarProposta(e, contexto(), { pedidoId, ...envio })).toThrow('Ainda não dá');

    confirmarMontagem(e, contexto(), { ...montagem, ambienteId, altura: 2700 });
    expect(p.ambientes).toHaveLength(1);
    expect(p.etapa).toBe('projetando');
    enviarProposta(e, contexto(), { pedidoId, ...envio });
    expect(p).toMatchObject({ etapa: 'proposta_enviada', token: envio.token, proximaAcao: { texto: 'Retomar contato', data: '2026-12-29' } });
    expect(ultimaProposta(e, pedidoId)?.venceEm).toBe('2027-01-11T02:59:00.000Z');

    pedirMudanca(e, contexto('cliente'), { pedidoId, texto: 'Pode ser azul?' });
    expect(p).toMatchObject({ etapa: 'em_conversa', proximaAcao: { texto: 'Responder ao pedido de mudança', data: HOJE } });
    salvarProposta(e, contexto(), { pedidoId, dados });
    const v1 = propostaVisivel(e, pedidoId)!;
    enviarProposta(e, contexto(), { pedidoId, ...envio, token: 'outro' });
    expect(v1.situacao).toBe('substituida');
    expect(p.token).toBe(envio.token);

    expect(() => aprovarProposta(e, contexto('cliente'), { pedidoId, propostaId: v1.id, nome: 'Ana' })).toThrow('atualizou');
    const v2 = propostaVisivel(e, pedidoId)!;
    aprovarProposta(e, contexto('cliente'), { pedidoId, propostaId: v2.id, nome: 'Ana Ribeiro' });
    aprovarProposta(e, contexto('cliente'), { pedidoId, propostaId: v2.id, nome: 'Outra' });
    expect(v2.aprovacao?.nome).toBe('Ana Ribeiro');
    expect(p).toMatchObject({ etapa: 'fechado', entrega: { etapa: 'conferencia' } });
    expect(() => avancarEntrega(e, contexto(), { pedidoId })).toThrow('medidas conferidas');
  });
});

describe('preço e desconto', () => {
  it('RN-21 a RN-23: motivo obrigatório e limite da Rute', () => {
    const e = novoEspaco(), pedidoId = 'p-helena', salvar = (autor: 'rute' | 'nivaldo', ajuste: number) => { salvarProposta(e, contexto(autor), { pedidoId, dados: { ...dados, ajuste, motivo: 'Cliente antiga' } }); return ultimaProposta(e, pedidoId)!.autorizacao; };
    expect(() => salvarProposta(e, contexto(), { pedidoId, dados: { ...dados, ajuste: -3 } })).toThrow('motivo');
    expect(salvar('rute', -5)).toBe('dispensada');
    expect(salvar('rute', -8)).toBe('aguardando');
    expect(() => enviarProposta(e, contexto(), { pedidoId, ...envio })).toThrow('esperando o Nivaldo');
    expect(() => decidirDesconto(e, contexto('rute'), { pedidoId, autorizar: true })).toThrow('Nivaldo');
    decidirDesconto(e, contexto('nivaldo'), { pedidoId, autorizar: true });
    expect(salvar('rute', -8)).toBe('autorizada');
    expect(salvar('rute', -9)).toBe('aguardando');
    expect(salvar('nivaldo', -9)).toBe('autorizada');
  });
  it('RN-24: mudar a tabela muda o rascunho, não o que foi enviado', () => {
    const e = novoEspaco(), total = (id: string) => totalDaProposta(e, ultimaProposta(e, id)!), antes = [total('p-lucia'), total('p-rafael')];
    e.loja.precos.chapa.branco *= 2;
    expect(total('p-lucia')).toBe(antes[0]);
    expect(total('p-rafael')).toBeGreaterThan(antes[1]!);
  });
  it('RN-31: vencida não pode ser aprovada', () => expect(() => aprovarProposta(novoEspaco(), contexto('cliente'), { pedidoId: 'p-renata', propostaId: 'o-renata-1', nome: 'R' })).toThrow('venceu'));
  it('RN-26: o retrato não leva custo, margem nem motivo', () => expect(JSON.stringify(novoEspaco().propostas.map((x) => x.retrato))).not.toMatch(/margem|custo|motivo|precos/i));
});

describe('RN-68: duas opções', () => {
  const preparar = () => {
    const e = novoEspaco(), pedidoId = 'p-rafael', p = acharPedido(e, pedidoId), a = p.ambientes[0]!;
    p.ambientes = [a];
    a.projeto = { ...a.projeto!, tampo: 'granito', ferragem: 'simples' };
    salvarProposta(e, contexto(), { pedidoId, dados: { ...dados, duasOpcoes: true } });
    enviarProposta(e, contexto(), { pedidoId, ...envio });
    return { e, p, pedidoId, x: propostaVisivel(e, pedidoId)! };
  };
  it('a completa custa mais e, aprovada, vira o projeto do pedido', () => {
    const { e, p, pedidoId, x } = preparar(), total = x.retrato!.completa!.total;
    expect(total).toBeGreaterThan(x.retrato!.total);
    aprovarProposta(e, contexto('cliente'), { pedidoId, propostaId: x.id, nome: 'Rafael', completa: true });
    expect(totalDaProposta(e, x)).toBe(total);
    expect(p.ambientes[0]!.projeto).toMatchObject({ tampo: 'quartzo', ferragem: 'amortecida' });
    expect(x.retrato!.completa).toBeUndefined();
  });
  it('conta ao cliente o que muda e o que é igual, sem custo nem diferença de preço', () => {
    const { e, p, x } = preparar(), v = vistaDaProposta(e, p, x, contexto().agora), d = v.diferencas!;
    expect(d).toHaveLength(1);
    expect(d[0]!.mudam).toEqual(['Tampo de granito cinza no lugar de quartzo branco', 'Ferragem simples, sem amortecedor']);
    expect(d[0]!.iguais).toEqual(expect.arrayContaining(['Torre do forno', 'MDF branco']));
    expect(JSON.stringify(d)).not.toMatch(/custo|margem|diferenca/i);
  });
  it('a completa respeita o que foi arrastado', () => {
    const e = novoEspaco(), p = acharPedido(e, 'p-rafael'), a = p.ambientes[0]!;
    a.projeto = { ...a.projeto!, tampo: 'granito', modulos: moverModulo(a.projeto!.modulos, 'm1', 9999, a.largura!.valor) };
    const torre = basesCompletas(e, p)![0]!.desenho.modulos.find((m) => m.id === 'm1')!;
    expect(torre.posicao).toBe(a.largura!.valor - torre.largura);
  });
  it('a essencial mantém o projeto, e sem segunda opção não há o que escolher', () => {
    const { e, p, pedidoId, x } = preparar(), total = x.retrato!.total;
    aprovarProposta(e, contexto('cliente'), { pedidoId, propostaId: x.id, nome: 'Rafael' });
    expect([totalDaProposta(e, x), p.ambientes[0]!.projeto!.tampo]).toEqual([total, 'granito']);
    expect(() => aprovarProposta(novoEspaco(), contexto('cliente'), { pedidoId: 'p-lucia', propostaId: 'o-lucia-1', nome: 'L', completa: true })).toThrow('não está mais disponível');
  });
});

describe('depois', () => {
  it('RN-49 e RN-51: exige data e agenda a pós-venda', () => {
    const e = novoEspaco();
    expect(() => avancarEntrega(e, contexto(), { pedidoId: 'p-sonia' })).toThrow('data da entrega');
    avancarEntrega(e, contexto(), { pedidoId: 'p-sonia', data: '2027-01-05' });
    avancarEntrega(e, contexto(), { pedidoId: 'p-carla' });
    expect(acharPedido(e, 'p-carla').proximaAcao?.data).toBe('2027-01-02');
  });
  it('mudar a medida refaz o projeto e mantém as escolhas', () => {
    const e = novoEspaco(), a = () => acharPedido(e, 'p-rafael').ambientes[0]!, antes = a().projeto!;
    salvarAmbiente(e, contexto(), { pedidoId: 'p-rafael', id: a().id, dados: { tipo: 'cozinha', naoPodeFaltar: [], largura: { valor: 3500, conferida: false }, altura: { valor: 2600, conferida: true } } });
    expect(Math.max(...a().projeto!.modulos.map((m) => m.posicao + m.largura))).toBe(3500);
    expect(a().projeto!.acabamento).toBe(antes.acabamento);
  });
  it('os exemplos têm projeto e preço plausíveis', () => {
    const e = novoEspaco();
    expect(e.propostas.map((x) => [x.pedidoId, totalDaProposta(e, x) / 100, situacaoProposta(e, acharPedido(e, x.pedidoId), AGORA)])).toMatchInlineSnapshot(`
      [
        [
          "p-lucia",
          12845.54,
          "aberta",
        ],
        [
          "p-rafael",
          10483.27,
          "rascunho",
        ],
        [
          "p-beatriz",
          9949.85,
          "respondida",
        ],
        [
          "p-sonia",
          14316.76,
          "aprovada",
        ],
        [
          "p-carla",
          7461.98,
          "aprovada",
        ],
        [
          "p-renata",
          6621.59,
          "vencida",
        ],
        [
          "p-otavio",
          11524.52,
          "aprovada",
        ],
        [
          "p-simone",
          11137.8,
          "vencida",
        ],
        [
          "p-fabio",
          7461.98,
          "vencida",
        ],
        [
          "p-claudia",
          8603.08,
          "vencida",
        ],
      ]
    `);
  });
});

describe('envio e aprovação fora do caminho comum', () => {
  const pronta = (texto?: string) => {
    const e = novoEspaco(), pedidoId = 'p-ana';
    if (texto) e.mensagens.push({ id: 'm-teste', clienteId: 'ana', canal: 'whatsapp', autor: 'cliente', texto, data: AGORA.toISOString() });
    confirmarMontagem(e, contexto(), { pedidoId, tipo: 'cozinha', largura: 3200, altura: 2700, itens: [] });
    salvarProposta(e, contexto(), { pedidoId, dados });
    return { e, pedidoId };
  };
  it('RN-90: pedido fora do preço exige confirmação e fica no histórico', () => {
    const { e, pedidoId } = pronta('Quero uma cozinha em L');
    expect(() => enviarProposta(e, contexto(), { pedidoId, ...envio })).toThrow('não inclui cozinha em L');
    expect(ultimaProposta(e, pedidoId)?.situacao).toBe('rascunho');
    enviarProposta(e, contexto(), { pedidoId, ...envio, combinado: true });
    expect(e.eventos.some((x) => x.texto === 'Enviou a proposta. Fora do preço, já combinado: cozinha em L')).toBe(true);
  });
  it('RN-91: a loja registra o sim dado por telefone, sem fingir que foi o cliente', () => {
    const { e, pedidoId } = pronta();
    enviarProposta(e, contexto(), { pedidoId, ...envio });
    aprovarProposta(e, contexto('rute'), { pedidoId, propostaId: ultimaProposta(e, pedidoId)!.id, nome: 'Ana Ribeiro', canal: 'ligacao' });
    expect(acharPedido(e, pedidoId).etapa).toBe('fechado');
    expect(ultimaProposta(e, pedidoId)?.aprovacao).toMatchObject({ nome: 'Ana Ribeiro', canal: 'ligacao' });
    expect(e.eventos.find((x) => x.texto.startsWith('Registrou que Ana Ribeiro'))).toMatchObject({ autor: 'rute', canal: 'ligacao' });
  });
  it('ao recusar Fechado, aponta para a proposta só quando é lá que se resolve', () => {
    const recusa = (e: ReturnType<typeof novoEspaco>) => { try { moverPedido(e, contexto(), { pedidoId: 'p-ana', destino: 'fechado' }); } catch (erro) { return (erro as ErroDeRegra).detalhe; } };
    expect(recusa(novoEspaco())).toMatchObject({ naProposta: false });
    const { e, pedidoId } = pronta();
    enviarProposta(e, contexto(), { pedidoId, ...envio });
    expect(recusa(e)).toMatchObject({ naProposta: true, faltas: [expect.stringContaining('registre na proposta')] });
  });
});
