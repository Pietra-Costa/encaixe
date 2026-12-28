import type { Acabamento, Cor, Estilo, Madeira, Mensagem, Tampo, TipoAmbiente } from '@/esquemas/espaco';
import { lerNumeros } from './leituraNumeros';
import type { ItemPedido } from './projeto';

type Valores = { ambiente: TipoAmbiente; largura: number; altura: number; item: ItemPedido; cor: Cor; acabamento: Acabamento; madeira: Madeira; tampo: Tampo; estilo: Estilo; valor: number; prazo: string };
export type CampoLido = keyof Valores;
/** inicio e fim marcam o trecho na mensagem original (RN-37). */
export type Sugestao = { [C in CampoLido]: { campo: C; valor: Valores[C]; mensagemId: string; inicio: number; fim: number } }[CampoLido];
export type Leitura = { sugestoes: Sugestao[]; conflitos: { campo: CampoLido; descartado: Sugestao }[]; /** Mais de um ambiente possível: a loja escolhe, o sistema não chuta. */ duvida: TipoAmbiente[]; /** As duas larguras de um móvel em L: a loja diz qual desenhar. */ paredes: number[] };

/** Tira acentos sem mudar a posição das letras. */
export const simples = (t: string) => Array.from({ length: t.length }, (_, i) => t.charAt(i).normalize('NFD').charAt(0).toLowerCase() || ' ').join('');

const AMBIENTES: [TipoAmbiente, RegExp][] = [
  ['cozinha', /\b(?:co[zs]inha|cosina)s?\b/g],
  ['lavanderia', /\b(?:lavanderia|area de servico)\b/g],
  ['banheiro', /\b(?:banheiro|lavabo|gabinete da pia do banho)\b/g],
  ['escritorio', /\b(?:escritorio|home ?office|trabalho de casa)\b/g],
  ['quarto', /\b(?:quarto(?! (?:andar|piso|pavimento|bloco|dia|mes|lugar))|dormitorio|suite|closet|guarda[- ]?roupas?)\b/g],
  ['sala', /\b(?:sala|home theater|painel (?:de|da|pra|para) ?(?:a )?(?:tv|televisao))\b/g],
];
const ITENS: [ItemPedido, RegExp][] = [
  ['ilha', /\bilha\b/g],
  ['gavetas', /\b(?:gavet(?:a|as|ao|oes|oes|eiro|eiros|inhas?)|cesto)\b/g],
  ['torre', /\b(?:torre(?: quente| do forno| de forno)?|forno embutido)\b/g],
  ['espelho', /\bespelhos?\b/g],
  ['nicho', /\b(?:nichos?|estante|prateleiras?)\b/g],
  ['mesa', /\b(?:mesa de estudos?|escrivaninha|penteadeira)\b/g],
  ['comoda', /\bcomoda\b/g],
  ['cama', /\bcama\b/g],
  ['painel', /\bpainel\b/g],
];
const TONS: [Cor, RegExp][] = [
  ['verde', /\bverdes?(?:[- ](?:musgo|oliva|escuro|claro))?\b/g], ['azul', /\bazu(?:l|is)(?: marinho| petroleo)?\b/g], ['grafite', /\b(?:grafite|cinza|chumbo)\b/g],
  ['terracota', /\bterracota\b/g], ['areia', /\b(?:areia|bege|off ?white|creme|fendi)\b/g], ['rosa', /\b(?:rosa|rose)\b/g], ['preto', /\bpret[oa]\b/g],
];
const MATERIAIS: [Acabamento, RegExp][] = [
  ['colorido', /\bmdf colorido\b/g], ['vidro', /\b(?:vidro refletivo|portas? de vidro)\b/g], ['laca', /\blac(?:a|as|ad[oa])\b/g], ['madeirado', /\b(?:a?madeirad[oa]|tom de madeira|cor de madeira|carvalho(?: claro)?|freijo|nogueira)\b/g], ['branco', /\b(?:mdf branco|branc[oa]s?)\b/g],
];
const TONS_DE_MADEIRA: [Madeira, RegExp][] = [['carvalho', /\bcarvalho(?: claro)?\b/g], ['freijo', /\bfreijo\b/g], ['nogueira', /\bnogueira\b/g]];
const PEDRAS: [Tampo, RegExp][] = [['granito', /\bgranito\b/g], ['quartzo', /\bquartzo\b/g], ['marmore', /\bmarmore\b/g], ['madeira', /\b(?:tampo|bancada) de madeira\b/g]];
const JEITOS: [Estilo, RegExp][] = [['moderno', /\bmodern[oa]s?\b/g], ['classico', /\b(?:classic[oa]s?|provencal|moldura)\b/g], ['industrial', /\bindustrial\b/g], ['minimalista', /\b(?:minimalista|clean|sem puxador)\b/g], ['rustico', /\b(?:rustic[oa]s?|fazenda|ripad[oa]s?)\b/g]];
const MESES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/** "não quero ilha" nega; "não pode faltar ilha" e "não abro mão da ilha" pedem. */
export function negado(t: string, inicio: number): boolean {
  const antes = t.slice(Math.max(0, inicio - 32), inicio).split(/[.!?;,\n]|\bmas\b|\bso\b/).at(-1) ?? '';
  if (/nao (?:pode|podem|deve) faltar|nao abro mao|nao vivo sem|nao (?:esquec|abr)/.test(antes)) return false;
  return /\b(?:nao|sem|nem|tira|tirar|dispenso|nada de)\b/.test(antes);
}

const DE_APARENCIA: CampoLido[] = ['cor', 'acabamento'];
/** "puxador preto" e "a geladeira é preta" não dão cor ao móvel. */
export const DE_OUTRA_COISA = /\b(?:puxador(?:es)?|geladeira|fogao|cooktop|forno|coifa|torneira|cuba|pia|parede|piso|chao|teto|azulejos?|sofa|bancada|tampo|granito|marmore|quartzo|pedra|eletrodomesticos?|metais)(?: (?:e|eh|sao|de|em|cor|na|bem|toda?|tem))*\s*$/;
/** "março" sem cedilha se confunde com o nome Marco. */
const ehMes = (original: string, t: string, i: number) => !/\b(?:rua|avenida|av)\b[^.!?\n]{0,16}$/.test(t.slice(0, i)) && (original.charAt(i + 3) === 'ç' || original.charAt(i + 3) === 'Ç' || /\b(?:em|ate|para|pra|de|desde|inicio|meados|fim|final)\s+$/.test(t.slice(0, i)));

/** O quanto a pessoa quer este ambiente: 2 pediu, 1 citou, 0 é só a casa em volta. */
export function forca(t: string, inicio: number): 0 | 1 | 2 {
  const antes = t.slice(Math.max(0, inicio - 48), inicio).split(/[.!?;\n]|, |\bmas\b/).at(-1)!;
  if (/\b(?:integrad[ao]|conjugad[ao]|abert[ao]|junto|ao lado|perto|colad[ao]|divide|encostad[ao]|passagem)\b[^,]*$/.test(antes)) return 0;
  if (/\b(?:quer(?:o|ia|emos|iamos)|precis(?:o|a|amos|ava)|gostaria|planejar|orcamento|orcar|fazer|fazem|montar|reformar|cotar|cotacao|quanto (?:fica|custa|sai))\b/.test(antes)) return 2;
  return /\b(?:moro|(?:apartamento|ape|apto|casa|kitnet|imovel) (?:com|tem|de))\b/.test(antes) ? 0 : 1;
}

/** RN-55 e RN-57: só regras próprias, e o que não está escrito não aparece. */
export function lerConversa(mensagens: Mensagem[], agora: Date): Leitura {
  const outras = new Map<string, number>();
  const achados: Sugestao[] = [];
  for (const m of mensagens) {
    if (m.autor !== 'cliente') continue;
    const t = simples(m.texto);
    const guardar = <C extends CampoLido>(campo: C, valor: Valores[C], inicio: number, fim: number) => achados.push({ campo, valor, mensagemId: m.id, inicio, fim } as Sugestao);
    const procurar = <C extends CampoLido>(campo: C, lista: [Valores[C], RegExp][]) => {
      for (const [valor, regra] of lista) for (const a of t.matchAll(regra)) if (!negado(t, a.index) && !(DE_APARENCIA.includes(campo) && DE_OUTRA_COISA.test(t.slice(0, a.index)))) guardar(campo, valor, a.index, a.index + a[0].length);
    };
    procurar('ambiente', AMBIENTES); procurar('item', ITENS); procurar('cor', TONS); procurar('acabamento', MATERIAIS); procurar('madeira', TONS_DE_MADEIRA); procurar('tampo', PEDRAS); procurar('estilo', JEITOS);

    for (const { campo, valor, inicio, fim } of lerNumeros(t)) {
      if (campo === 'outraParede') outras.set(m.id, valor); else guardar(campo, valor, inicio, fim);
    }
    for (const a of t.matchAll(new RegExp(`\\b(?:${MESES.join('|')})\\b`, 'g'))) {
      const hoje = new Date(agora.getTime() - 3 * 3_600_000), mes = MESES.indexOf(a[0]);
      if (a[0] === 'marco' && !ehMes(m.texto, t, a.index)) continue;
      guardar('prazo', `${hoje.getUTCFullYear() + (mes < hoje.getUTCMonth() ? 1 : 0)}-${String(mes + 1).padStart(2, '0')}-01`, a.index, a.index + a[0].length);
    }
  }
  // Entre os ambientes citados, ficam só os que a pessoa mais quis. Se sobrar mais de um, é dúvida.
  const texto = new Map(mensagens.map((m) => [m.id, simples(m.texto)])), quanto = (s: Sugestao) => (s.campo === 'ambiente' ? forca(texto.get(s.mensagemId)!, s.inicio) : 2);
  const maior = Math.max(...achados.filter((s) => s.campo === 'ambiente').map(quanto)), fortes = achados.filter((s) => s.campo !== 'ambiente' || quanto(s) === maior);
  const leitura = resolver(fortes, mensagens), largura = leitura.sugestoes.find((s) => s.campo === 'largura'), outra = largura && outras.get(largura.mensagemId);
  return { ...leitura, paredes: outra && outra !== largura.valor ? [Number(largura.valor), outra] : [] };
}

/** RN-38: vale o trecho mais recente. O valor anterior aparece como conflito. */
function resolver(achados: Sugestao[], mensagens: Mensagem[]): Omit<Leitura, 'paredes'> {
  const ordem = new Map(mensagens.map((m, i) => [m.id, i])), porCampo = new Map<string, Sugestao>(), conflitos: Leitura['conflitos'] = [];
  achados.sort((a, b) => ordem.get(a.mensagemId)! - ordem.get(b.mensagemId)! || a.inicio - b.inicio);
  for (const s of achados) {
    const chave = s.campo === 'item' ? `item-${s.valor}` : s.campo, anterior = porCampo.get(chave);
    // Na mesma mensagem, o primeiro ambiente é o assunto; os seguintes costumam ser contexto.
    if (anterior && s.campo === 'ambiente' && anterior.mensagemId === s.mensagemId) continue;
    if (anterior && anterior.valor !== s.valor) conflitos.push({ campo: s.campo, descartado: anterior });
    if (!anterior || anterior.valor !== s.valor) porCampo.set(chave, s);
  }
  const lista = [...porCampo.values()], branco = lista.find((s) => s.campo === 'acabamento' && s.valor === 'branco'), cor = lista.find((s) => s.campo === 'cor');
  // Uma cor pede laca. Branco e cor: vale a mensagem mais recente ou, na mesma, o que veio primeiro.
  const vence = (a: Sugestao, b: Sugestao) => (a.mensagemId === b.mensagemId ? a.inicio < b.inicio : ordem.get(a.mensagemId)! > ordem.get(b.mensagemId)!);
  const semSobra = branco && cor ? lista.filter((s) => s !== (vence(branco, cor) ? cor : branco)) : lista;
  const ambientes = [...new Set(achados.flatMap((s) => (s.campo === 'ambiente' ? [s.valor] : [])))];
  return { duvida: ambientes.length > 1 ? ambientes : [], sugestoes: semSobra.sort((a, b) => ordem.get(a.mensagemId)! - ordem.get(b.mensagemId)! || a.inicio - b.inicio), conflitos };
}

export const pegar = <C extends CampoLido>(l: Leitura, campo: C): Valores[C] | undefined => l.sugestoes.find((s) => s.campo === campo)?.valor as Valores[C] | undefined;
/** Os materiais citados, prontos para montar. Uma cor sem material vira laca. */
export function pegarMateriais(l: Leitura) {
  const cor = pegar(l, 'cor'), madeira = pegar(l, 'madeira'), dito = pegar(l, 'acabamento');
  const acabamento = cor && dito !== 'colorido' ? 'laca' as const : dito ?? (madeira ? 'madeirado' as const : undefined);
  return { acabamento, cor, madeira, tampo: pegar(l, 'tampo'), estilo: pegar(l, 'estilo') };
}
export const pegarItens = (l: Leitura): ItemPedido[] => l.sugestoes.flatMap((s) => (s.campo === 'item' ? [s.valor] : []));

export const ROTULO_ITEM: Record<ItemPedido, string> = {
  ilha: 'Ilha', gavetas: 'Gavetas', torre: 'Torre do forno', espelho: 'Espelho', nicho: 'Nichos', mesa: 'Mesa de estudo', comoda: 'Cômoda', cama: 'Cama', painel: 'Painel de TV',
};
/** RN-40 */
export function perguntaPara(falta: 'ambiente' | 'largura' | 'altura', nome: string): string {
  const primeiro = nome.split(' ')[0];
  if (falta === 'ambiente') return `${primeiro}, qual ambiente você quer planejar primeiro?`;
  return falta === 'altura'
    ? `${primeiro}, você consegue medir a altura da parede, do chão ao teto? Assim fecho o seu projeto.`
    : `${primeiro}, quanto a parede tem de ponta a ponta? Pode ser uma medida aproximada.`;
}
