import { ACABAMENTOS, FERRAGENS, type Desenho, type Loja, type Modulo } from '@/esquemas/espaco';
import type { Degrau, Troca } from './degraus';
import { temTampo } from './lista';
import { nomeDoAcabamento, TAMPO } from './materiais';
import { custoDoModulo, precoCalculado } from './preco';

export * from './degraus';

/** Diferença entre dois níveis é o quanto o móvel muda de cara. O MDF colorido mantém a cor da laca. */
const NIVEL = { branco: 0, madeirado: 4, colorido: 5, vidro: 7, laca: 8 } as const;
const subconjuntos = <T>(lista: T[]): T[][] => lista.reduce<T[][]>((s, x) => [...s, ...s.map((p) => [...p, x])], [[]]);

/**
 * RN-41: testa todas as combinações e devolve os degraus de preço, do mais barato ao original.
 * O mesmo pedido sempre gera o mesmo resultado.
 */
export function degrausDaTrena(original: Desenho, loja: Loja, protegidos: string[]): Degrau[] {
  const protege = new Set(protegidos.slice(0, 2)), total = (custo: number) => Math.round(precoCalculado(custo, loja));
  const retiraveis = original.modulos.filter((m) => m.opcional && !protege.has(m.id)).slice(0, 4);
  const trocaveis = protege.has('gavetas') ? [] : original.modulos.filter((m) => m.interior === 'gavetas' && m.tipo !== 'comoda' && m.tipo !== 'cama').slice(0, 4);
  const acabamentos = ACABAMENTOS.filter((a) => a === original.acabamento || (!protege.has('acabamento') && NIVEL[a] < NIVEL[original.acabamento]));
  const ferragens = FERRAGENS.filter((f) => f === original.ferragem || (!protege.has('ferragem') && f === 'simples'));

  const tampos = original.tampo !== 'granito' && !protege.has('tampo') && original.modulos.some(temTampo) ? [original.tampo, 'granito' as const] : [original.tampo];

  const opcoes: { preco: number; distancia: number; ordem: number; montar: () => Desenho }[] = [];
  for (const acabamento of acabamentos) for (const ferragem of ferragens) for (const tampo of tampos) {
    const jeito = { acabamento, ferragem, tampo, estilo: original.estilo };
    const custos = new Map(original.modulos.map((m) => [m.id, { normal: custoDoModulo(m, jeito, loja.precos), portas: custoDoModulo({ ...m, interior: 'portas' }, jeito, loja.precos) }]));
    for (const retirados of subconjuntos(retiraveis)) for (const viram of subconjuntos(trocaveis)) {
      if (viram.some((m) => retirados.includes(m))) continue;
      const fora = new Set(retirados.map((m) => m.id)), portas = new Set(viram.map((m) => m.id));
      if (fora.size === original.modulos.length) continue;
      let custo = 0;
      for (const m of original.modulos) if (!fora.has(m.id)) custo += custos.get(m.id)![portas.has(m.id) ? 'portas' : 'normal'];
      opcoes.push({
        preco: total(custo), ordem: opcoes.length,
        distancia: fora.size * 10 + (NIVEL[original.acabamento] - NIVEL[acabamento]) + (tampo === original.tampo ? 0 : 2) + portas.size * 3 + (ferragem === original.ferragem ? 0 : 2),
        montar: () => ({ ...original, ...jeito, modulos: original.modulos.filter((m) => !fora.has(m.id)).map((m): Modulo => (portas.has(m.id) ? { ...m, interior: 'portas' } : m)) }),
      });
    }
  }
  opcoes.sort((a, b) => a.preco - b.preco || a.distancia - b.distancia || a.ordem - b.ordem);
  const degraus: Degrau[] = [];
  let melhor = Infinity;
  // Preço igual não é outro degrau: fica a opção mais parecida com o pedido.
  for (const o of opcoes) if (o.distancia <= melhor && o.preco !== degraus.at(-1)?.preco) {
    melhor = o.distancia;
    const desenho = o.montar();
    degraus.push({ preco: o.preco, desenho, trocas: explicarTrocas(original, desenho, loja) });
  }
  return degraus;
}

/** Aplica uma troca de cada vez, então a soma das diferenças bate com a mudança total. */
export function explicarTrocas(de: Desenho, para: Desenho, loja: Loja): Troca[] {
  const preco = (d: Desenho) => precoCalculado(d.modulos.reduce((s, m) => s + custoDoModulo(m, d, loja.precos), 0), loja);
  const trocas: Troca[] = [];
  let atual = de;
  const passo = (texto: string, novo: Desenho) => { trocas.push({ texto, diferenca: Math.round(preco(novo)) - Math.round(preco(atual)) }); atual = novo; };
  for (const m of de.modulos) if (!para.modulos.some((x) => x.id === m.id)) passo(`Sem ${m.nome.toLowerCase()}`, { ...atual, modulos: atual.modulos.filter((x) => x.id !== m.id) });
  for (const m of para.modulos) {
    const antes = atual.modulos.find((x) => x.id === m.id);
    if (!antes) passo(`Com ${m.nome.toLowerCase()}`, { ...atual, modulos: [...atual.modulos, m] });
    else if (antes.interior !== m.interior) passo(`${m.nome}: ${m.interior === 'portas' ? 'portas no lugar de gavetas' : 'gavetas no lugar de portas'}`, { ...atual, modulos: atual.modulos.map((x) => (x.id === m.id ? m : x)) });
  }
  if (atual.acabamento !== para.acabamento || nomeDoAcabamento(atual) !== nomeDoAcabamento(para)) passo(`${nomeDoAcabamento(para)} no lugar de ${nomeDoAcabamento(atual).toLowerCase().replace('mdf', 'MDF')}`, { ...atual, acabamento: para.acabamento, cor: para.cor, madeira: para.madeira });
  if (atual.tampo !== para.tampo) passo(`Tampo de ${TAMPO[para.tampo].nome.toLowerCase()} no lugar de ${TAMPO[atual.tampo].nome.toLowerCase()}`, { ...atual, tampo: para.tampo });
  if (atual.ferragem !== para.ferragem) passo(para.ferragem === 'simples' ? 'Ferragem simples, sem amortecedor' : 'Ferragem com amortecedor', { ...atual, ferragem: para.ferragem });
  return trocas;
}
