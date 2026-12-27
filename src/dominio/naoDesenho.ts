import type { Espaco, Mensagem, Pedido } from '@/esquemas/espaco';
import { conversaDe } from './conversa';
import { DE_OUTRA_COISA, forca, negado, simples } from './leitura';

const MOVEL = '(?:mesa|cozinha|bancada|balcao|guarda[- ]?roupas?|armarios?|closet|escrivaninha|movel|moveis)';
/** Pedidos comuns que ainda não têm módulo, material ou cor no 3D. */
const FORA_DO_3D: RegExp[] = [
  new RegExp(`\\b(?:${MOVEL} (?:planejad[oa]s? )?)?(?:em|no) (?:(?:formato|forma) (?:de )?)?[lu]\\b(?!['’])`, 'g'),
  new RegExp(`\\b${MOVEL} (?:planejad[oa]s? )?de canto\\b`, 'g'),
  /\b(?:tampo|bancada|mesa)(?: d[ao] \w+)? (?:de |em )?(?:vidro|inox|aco|porcelanato|corian|nanoglass|concreto|cimento(?: queimado)?)\b/g,
  /\bportas? (?:de correr|deslizantes?)\b/g,
  /\b(?:beliche|bicama|sapateira|cristaleira|adega|aparador|buffet|cabeceira|criado[- ]mudo|canto alemao|churrasqueira|lareira|mesa de jantar)\b/g,
];
const CORES_FORA = /\b(?:amarel[oa]s?|vermelh[oa]s?|laranja|rox[oa]s?|lilas|marrom|dourad[oa]s?|cor de vinho)\b/g;
const AMBIENTES_FORA = /\b(?:varanda(?: gourmet)?|sacada|area gourmet|garagem|hall(?: de entrada)?)\b/g;

/** Nas palavras do cliente, o que ele pediu e o 3D não mostra. O preço também não inclui. */
export function naoDesenho(mensagens: Mensagem[]): string[] {
  const achados = new Map<string, string>();
  for (const m of mensagens) {
    if (m.autor !== 'cliente') continue;
    const t = simples(m.texto), nesta: { inicio: number; trecho: string }[] = [];
    const procurar = (regra: RegExp, vale: (inicio: number) => boolean) => {
      for (const a of t.matchAll(regra)) if (!negado(t, a.index) && vale(a.index)) nesta.push({ inicio: a.index, trecho: m.texto.slice(a.index, a.index + a[0].length).replace(/ ([lu])$/, (_, x: string) => ` ${x.toUpperCase()}`) });
    };
    for (const regra of FORA_DO_3D) procurar(regra, () => true);
    procurar(CORES_FORA, (i) => !DE_OUTRA_COISA.test(t.slice(0, i)));
    // "Apartamento com varanda" é só a casa. "Quero planejar a varanda" é pedido.
    procurar(AMBIENTES_FORA, (i) => forca(t, i) === 2);
    for (const { trecho } of nesta.sort((a, b) => a.inicio - b.inicio)) if (!achados.has(simples(trecho))) achados.set(simples(trecho), trecho);
  }
  return [...achados.values()];
}

export const naoDesenhoDoPedido = (e: Espaco, p: Pedido) => naoDesenho(conversaDe(e, p.clienteId).filter((m) => !m.pedidoId || m.pedidoId === p.id));
export const emLista = (itens: string[]) => new Intl.ListFormat('pt-BR').format(itens);
