import type { Desenho } from '@/esquemas/espaco';
import { temTampo } from './lista';
import { nomeDoAcabamento, TAMPO } from './materiais';

export type Passo = { texto: string; depois: Desenho };

/** O que muda de um desenho para outro, uma troca de cada vez. Não conhece preço nem custo. */
export function passosEntre(de: Desenho, para: Desenho): Passo[] {
  const passos: Passo[] = [];
  let atual = de;
  const passo = (texto: string, depois: Desenho) => { passos.push({ texto, depois }); atual = depois; };
  for (const m of de.modulos) if (!para.modulos.some((x) => x.id === m.id)) passo(`Sem ${m.nome.toLowerCase()}`, { ...atual, modulos: atual.modulos.filter((x) => x.id !== m.id) });
  for (const m of para.modulos) {
    const antes = atual.modulos.find((x) => x.id === m.id);
    if (!antes) passo(`Com ${m.nome.toLowerCase()}`, { ...atual, modulos: [...atual.modulos, m] });
    else if (antes.interior !== m.interior) passo(`${m.nome}: ${m.interior === 'portas' ? 'portas no lugar de gavetas' : 'gavetas no lugar de portas'}`, { ...atual, modulos: atual.modulos.map((x) => (x.id === m.id ? m : x)) });
  }
  if (atual.acabamento !== para.acabamento || nomeDoAcabamento(atual) !== nomeDoAcabamento(para)) passo(`${nomeDoAcabamento(para)} no lugar de ${nomeDoAcabamento(atual).toLowerCase().replace('mdf', 'MDF')}`, { ...atual, acabamento: para.acabamento, cor: para.cor, madeira: para.madeira });
  if (atual.tampo !== para.tampo) passo(`Tampo de ${TAMPO[para.tampo].nome.toLowerCase()} no lugar de ${TAMPO[atual.tampo].nome.toLowerCase()}`, { ...atual, tampo: para.tampo });
  if (atual.ferragem !== para.ferragem) passo(para.ferragem === 'simples' ? 'Ferragem simples, sem amortecedor' : 'Ferragem com amortecedor', { ...atual, ferragem: para.ferragem });
  return passos;
}

/** O que as duas versões têm em comum, para o cliente saber o que não perde. */
export function iguaisEntre(de: Desenho, para: Desenho): string[] {
  const moveis = para.modulos.filter((m) => de.modulos.some((x) => x.id === m.id && x.interior === m.interior)).map((m) => m.nome);
  const materiais = [nomeDoAcabamento(de) === nomeDoAcabamento(para) && nomeDoAcabamento(para), de.tampo === para.tampo && para.modulos.some(temTampo) && `Tampo de ${TAMPO[para.tampo].nome.toLowerCase()}`, de.ferragem === para.ferragem && (para.ferragem === 'simples' ? 'Ferragem simples' : 'Ferragem com amortecedor')];
  return [...moveis, ...materiais.filter((x) => x !== false)];
}
