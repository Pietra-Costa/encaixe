import type { Acabamento, Desenho, Ferragem, Modulo, TabelaDePrecos, Tampo, Unidade } from '@/esquemas/espaco';
import { ESTILO, nomeDoAcabamento, TAMPO } from './materiais';

const HORAS: Record<Modulo['tipo'], number> = { balcao: 4, aereo: 3, torre: 6, ilha: 9, guarda_roupa: 8, comoda: 5, cama: 8, painel_tv: 5, rack: 4, nicho: 3, mesa: 4 };
const FATOR_FRENTE = { lisa: 1, moldura: 1.15, ripada: 1.25 } as const;
/** Chapa padrão de 2,75 por 1,84 m, com 15% de perda no corte. */
export const M2_POR_CHAPA = 5.06;
const PERDA = 1.15;

export const portasDoModulo = (m: Modulo) => (m.interior === 'portas' ? Math.max(1, Math.ceil(m.largura / 500)) : 0);
export const gavetasDoModulo = (m: Modulo) => (m.interior !== 'gavetas' ? 0 : m.altura < 300 ? 1 : m.altura < 550 ? 2 : 3);
export const temTampo = (m: Modulo) => m.tipo === 'balcao' || m.tipo === 'ilha';

export type Consumo = { corpo: number; frente: number; tampo: number; dobradicas: number; corredicas: number; puxadores: number; horas: number };
/** O que cada módulo gasta, em m², peças e horas. Custo, lista e estoque partem daqui. */
export function consumoDoModulo(m: Modulo, d: Pick<Desenho, 'estilo'>): Consumo {
  const L = m.largura / 1000, A = m.altura / 1000, P = m.profundidade / 1000, { frente: tipoDeFrente, puxador } = ESTILO[d.estilo];
  const tampo = temTampo(m) ? L * (P + 0.03) : 0;
  if (m.equipamento === 'lavadora') return { corpo: 0, frente: 0, tampo, dobradicas: 0, corredicas: 0, puxadores: 0, horas: 0 };
  const portas = portasDoModulo(m), gavetas = gavetasDoModulo(m), semCaixa = m.tipo === 'painel_tv' || m.tipo === 'mesa';
  return {
    corpo: m.tipo === 'painel_tv' ? 0 : m.tipo === 'mesa' ? L * P + 2 * A * P : 2 * A * P + 2 * L * P + L * A,
    frente: (semCaixa || m.interior !== 'aberto' ? L * (m.tipo === 'mesa' ? P : A) : 0) * FATOR_FRENTE[tipoDeFrente],
    tampo, dobradicas: portas * (m.altura > 1000 ? 4 : 2), corredicas: gavetas, puxadores: puxador === 'cava' ? 0 : portas + gavetas, horas: HORAS[m.tipo],
  };
}
export function consumoDoDesenho(d: Desenho): Consumo {
  const total: Consumo = { corpo: 0, frente: 0, tampo: 0, dobradicas: 0, corredicas: 0, puxadores: 0, horas: 0 };
  for (const m of d.modulos) { const c = consumoDoModulo(m, d); for (const k of Object.keys(total) as (keyof Consumo)[]) total[k] += c[k]; }
  return total;
}

export type ItemDaLista = { chave: string; nome: string; unidade: Unidade; quantidade: number };
const chaveDaFrente = (d: Desenho) => `chapa:${d.acabamento}${d.acabamento === 'madeirado' ? `:${d.madeira}` : d.acabamento === 'laca' || d.acabamento === 'colorido' ? `:${d.cor}` : ''}`;
const chapas = (m2: number) => Math.ceil((m2 * PERDA) / M2_POR_CHAPA);

/** Lista de compra de um pedido. Chapas são somadas antes de arredondar, porque a sobra de um móvel serve ao outro. */
export function listaDeMaterial(desenhos: Desenho[]): ItemDaLista[] {
  const itens = new Map<string, ItemDaLista>();
  const somar = (chave: string, nome: string, unidade: Unidade, quantidade: number) => {
    if (!quantidade) return;
    const atual = itens.get(chave);
    if (atual) atual.quantidade += quantidade; else itens.set(chave, { chave, nome, unidade, quantidade });
  };
  for (const d of desenhos) {
    const c = consumoDoDesenho(d), lento = d.ferragem === 'amortecida' ? ' com amortecedor' : ' simples';
    somar('chapa:branco', 'MDF branco', 'chapa', c.corpo);
    somar(chaveDaFrente(d), nomeDoAcabamento(d), 'chapa', c.frente);
    somar(`tampo:${d.tampo}`, `Tampo de ${TAMPO[d.tampo].nome.toLowerCase()}`, 'm²', c.tampo);
    somar(`dobradica:${d.ferragem}`, `Dobradiça${lento}`, 'un', c.dobradicas);
    somar(`corredica:${d.ferragem}`, `Corrediça${lento}`, 'par', c.corredicas);
    const { puxador } = ESTILO[d.estilo];
    somar(`puxador:${puxador}`, puxador === 'dourado' ? 'Puxador dourado' : 'Puxador preto', 'un', c.puxadores);
  }
  return [...itens.values()].map((i) => ({ ...i, quantidade: i.unidade === 'chapa' ? chapas(i.quantidade) : i.unidade === 'm²' ? Math.ceil(i.quantidade * 10) / 10 : i.quantidade }));
}
/** Quanto custa comprar uma unidade, pela tabela da loja. Item criado à mão não tem preço de tabela. */
export function custoUnitario(chave: string, t: TabelaDePrecos): number | undefined {
  const [grupo, tipo] = chave.split(':');
  switch (grupo) {
    case 'chapa': { const m2 = t.chapa[tipo as Acabamento]; return m2 === undefined ? undefined : Math.round(m2 * M2_POR_CHAPA); }
    case 'tampo': return t.tampo[tipo as Tampo];
    case 'dobradica': case 'corredica': return t[grupo][tipo as Ferragem];
    case 'puxador': return t.puxador;
    default: return undefined;
  }
}
export const formatarQuantidade = (n: number, u: Unidade) => `${n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${n === 1 ? u : { chapa: 'chapas', un: 'un', par: 'pares', 'm²': 'm²' }[u]}`;
