import { lerMedida, lerMoeda } from './formato';

/** Um número entendido e o trecho de onde saiu. O texto já chega sem acento e em minúsculas. */
export type NumeroLido = { campo: 'valor' | 'largura' | 'altura' | 'outraParede'; valor: number; inicio: number; fim: number };

const PALAVRAS: Record<string, number> = {
  um: 1, dois: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19,
  vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100,
};
const PALAVRA = Object.keys(PALAVRAS).join('|'), EXTENSO = `(?:${PALAVRA})(?: e (?:${PALAVRA}))?`;
const porExtenso = (t: string) => t.split(' e ').reduce((soma, p) => soma + (PALAVRAS[p] ?? Number(p)), 0);

const LARGURA = 'largura|comprimento|comprid[oa]|parede|ponta a ponta', ALTURA = 'altura|alto|pe direito|teto', OUTRA = 'profundidade|fundo|televisao|tv|polegadas';
/** "geladeira de 70 cm" é o tamanho da geladeira, não o da parede. */
const OBJETO = /\b(?:geladeira|fogao|cooktop|forno|microondas|coifa|pia|cuba|cama|colchao|sofa|mesa|porta|janela|maquina(?: de lavar)?|lava ?loucas|televisao|tv|ilha|corredor)(?: (?:tem|mede|e|com|de|uns|umas|cerca|ocupa)| [a-z]+ (?:tem|mede|de))*\s*$/;
const FALA_DE_DINHEIRO = /\b(?:orcamento|gast(?:ar|o|aria)|investir|investimento|pagar|verba|budget|limite|maximo|ate|tenho|custar|valor|preco)\b[^.!?\n]{0,24}$/;
const OUTRO_NUMERO = /^\s*(?:mm|cm|m\b|metros?|x\b|por\b|anos?|dias?|mes|meses|filhos?|pessoas?|quartos?|de (?:largura|altura|parede|comprimento|profundidade))/;
const VALOR_MINIMO = 50_000;

const tem = (rotulos: string, onde: string) => new RegExp(`\\b(?:${rotulos})\\b`).test(onde);
/** Entre dois rótulos antes do número, vale o mais perto dele. */
function rotuloMaisPerto(antes: string): 'largura' | 'altura' | 'outra' | 'outraParede' {
  const posicao = (r: string) => [...antes.matchAll(new RegExp(`\\b(?:${r})\\b`, 'g'))].at(-1)?.index ?? -1, l = posicao(LARGURA), a = posicao(ALTURA), o = posicao(OUTRA);
  if (OBJETO.test(antes) || (o > l && o > a)) return 'outra';
  if (/\boutr[ao](?: (?:parede|lado))?(?: (?:tem|com|de|e|mede))*\s*$/.test(antes)) return 'outraParede';
  return a > l ? 'altura' : 'largura';
}
const larguraPossivel = (mm: number) => mm >= 400 && mm <= 12_000, alturaPossivel = (mm: number) => mm >= 1800 && mm <= 4500;

/** Guarda o que já foi entendido, para "15 mil" não virar medida depois. */
function caderno() {
  const lidos: NumeroLido[] = [], usados: [number, number][] = [];
  return {
    lidos,
    livre: (i: number, f: number) => !usados.some(([a, b]) => i < b && f > a),
    usar: (i: number, f: number) => { usados.push([i, f]); },
    guardar(campo: NumeroLido['campo'], valor: number, inicio: number, fim: number) { lidos.push({ campo, valor, inicio, fim }); usados.push([inicio, fim]); },
  };
}
type Caderno = ReturnType<typeof caderno>;

function lerDinheiro(t: string, c: Caderno) {
  const guardar = (centavos: number | null, i: number, f: number) => { if (centavos && centavos >= VALOR_MINIMO && c.livre(i, f)) c.guardar('valor', centavos, i, f); };
  // "5 mil de entrada" sozinha não é o orçamento. Com as parcelas, as duas somam.
  const entrada = /(r\$\s*)?(\d[\d.]*(?:,\d{1,2})?(?:\s*(?:mil|k)\b)?)(?:\s*reais)?\s*(?:de|na|como)\s+entrada\b|\bentrada\s*(?:de|:)?\s*(?:r\$\s*)?(\d[\d.]*(?:,\d{1,2})?(?:\s*(?:mil|k)\b)?)(?:\s*reais\b)?/.exec(t);
  const sinal = entrada && lerMoeda((entrada[2] ?? entrada[3])!.replace(/\.$/, ''));
  if (sinal) c.usar(entrada.index, entrada.index + entrada[0].length);
  // "10x de 800 reais", "12 vezes de R$ 1.250": o total é o que importa. Sem "de", "R$" ou "reais", não é parcela.
  for (const a of t.matchAll(/\b(\d{1,2})\s*(?:x|vezes|parcelas)\s*(?:(?:de|por)\s*)?(r\$\s*)?(\d[\d.]*(?:,\d{1,2})?)(\s*reais\b)?/g)) {
    const parcela = lerMoeda(a[3]!.replace(/\.$/, ''));
    if (parcela && (a[2] || a[4] || (/(?:x|vezes|parcelas)\s*de/.test(a[0]) && !OUTRO_NUMERO.test(t.slice(a.index + a[0].length))))) guardar(parcela * Number(a[1]) + (sinal || 0), a.index, a.index + a[0].length);
  }
  for (const a of t.matchAll(new RegExp(`\\b(${EXTENSO}) mil\\b`, 'g'))) guardar(porExtenso(a[1]!) * 100_000, a.index, a.index + a[0].length);
  // "R$ 15.000", "15 mil", "12k" e "9500 reais".
  for (const a of t.matchAll(/r\$\s*\d[\d.]*(?:,\d{1,2})?(?:\s*(?:mil|k)\b)?|\b\d[\d.]*(?:,\d+)?\s*(?:mil|k)\b|\b\d[\d.]*(?:,\d{2})?(?=\s*reais\b)/g)) {
    const trecho = a[0].replace(/\.$/, '');
    guardar(lerMoeda(trecho), a.index, a.index + trecho.length);
  }
  // "Meu orçamento é 15.000": número sem moeda só vale perto de uma palavra de dinheiro.
  for (const a of t.matchAll(/(?<![\d.,-])(?:\d{1,3}(?:\.\d{3})+|\d{4,6})(?![\d-]|[.,]\d)/g)) {
    const fim = a.index + a[0].length;
    if (FALA_DE_DINHEIRO.test(t.slice(Math.max(0, a.index - 48), a.index)) && !OUTRO_NUMERO.test(t.slice(fim))) guardar(lerMoeda(a[0]), a.index, fim);
  }
}

const DITO = '(\\d{1,2})(?: ?(?:metros?|mts?|m)(?: e)? ?| e )(\\d{2})';
/** "3,20 x 2,60" e "320x260". Só vira altura se couber em uma: "3x4" costuma ser a planta do cômodo. */
function lerPares(t: string, c: Caderno) {
  // "3m20 por 2m60" e "3 metros e 20 por 2 e 60".
  for (const a of t.matchAll(new RegExp(`(?<![\\d.,])${DITO}\\s*(?:x|por)\\s*${DITO}(?![\\d\\p{L}])`, 'gu'))) {
    const l = juntar(a[1]!, a[2]!), x = juntar(a[3]!, a[4]!), meio = a.index + a[0].search(/\s*(?:x|por)\s/);
    if (!l || !x || !larguraPossivel(l) || !c.livre(a.index, a.index + a[0].length)) continue;
    c.guardar('largura', l, a.index, meio);
    if (alturaPossivel(x)) c.guardar('altura', x, a.index + a[0].search(/(?<=(?:x|por)\s*)\d/), a.index + a[0].length); else c.usar(meio, a.index + a[0].length);
  }
  for (const a of t.matchAll(/(?<![\d.,])(\d{1,4}(?:[.,]\d{1,3})?)\s*(mm|cm|metros?|mts?|m)?\s*(?:x|por)\s*(\d{1,4}(?:[.,]\d{1,3})?)\s*(mm|cm|metros?|mts?|m)?(?![\d\p{L}])/gu)) {
    const inicio = a.index, fim = inicio + a[0].trimEnd().length;
    if (!c.livre(inicio, fim)) continue;
    const unidade = (u?: string) => u?.replace(/^mts?$/, 'm') ?? '', u2 = unidade(a[4]), u1 = unidade(a[2]) || u2;
    const l = lerMedida(a[1]! + u1), x = lerMedida(a[3]! + (u2 || u1)), inteiros = !/[.,]/.test(a[1]! + a[3]!) && a[1]!.length < 3;
    c.usar(inicio, fim);
    if (!l || !x || inteiros || !larguraPossivel(l)) continue;
    const segundo = a.index + a[0].indexOf(a[3]!, a[1]!.length), alturaPrimeiro = alturaPossivel(l) && tem(ALTURA, t.slice(Math.max(0, inicio - 16), inicio));
    if (alturaPrimeiro) { c.guardar('altura', l, inicio, inicio + a[1]!.length); if (larguraPossivel(x)) c.guardar('largura', x, segundo, fim); continue; }
    c.guardar('largura', l, inicio, inicio + a[1]!.length + (a[2] ? a[0].slice(a[1]!.length).indexOf(a[2]) + a[2].length : 0));
    if (alturaPossivel(x)) c.guardar('altura', x, segundo, fim);
  }
}

const METRO = '(?:metros?|mts?|m)', RESTO = `(\\d{2}|mei[oa]|${PALAVRA})`;
const FORMAS: [RegExp, (a: RegExpMatchArray) => number | null][] = [
  // "3 metros e 20", "3 metros e meio", "três metros e vinte"
  [new RegExp(`\\b(\\d{1,2}|${PALAVRA}) ?${METRO} e ${RESTO}(?: ?(?:cm|centimetros?))?(?![\\d\\p{L}])`, 'gu'), (a) => juntar(a[1]!, a[2]!)],
  // "3m20"
  [/\b(\d{1,2})m(\d{2})(?![\d\p{L}])/gu, (a) => juntar(a[1]!, a[2]!)],
  // "2 e 60 de altura": sem a palavra metro, só com o nome da medida ao lado
  [new RegExp(`\\b(\\d|um|dois|tres|quatro|cinco|seis) e ${RESTO}(?= de (?:${LARGURA}|${ALTURA})\\b)`, 'gu'), (a) => juntar(a[1]!, a[2]!)],
  [new RegExp(`(?<=\\b(?:${LARGURA}|${ALTURA})(?: (?:de|e|tem|com|uns))* )(\\d|um|dois|tres|quatro|cinco|seis) e ${RESTO}(?![\\d\\p{L}])`, 'gu'), (a) => juntar(a[1]!, a[2]!)],
  [new RegExp(`\\b(${PALAVRA}) metros?\\b`, 'g'), (a) => PALAVRAS[a[1]!]! * 1000],
  [/(?<![\d.,-])\d{1,4}(?:[.,]\d{1,3})?\s*(?:mm|cm|metros?|mts?|m)?(?![\d\p{L}²]|-\d)/gu, (a) => lerMedida(a[0].trim().replace(/mts?$/, 'm'))],
];
function juntar(metros: string, resto: string) {
  const centimetros = /^mei/.test(resto) ? 50 : porExtenso(resto);
  return centimetros < 10 ? null : Math.round(porExtenso(metros) * 1000 + centimetros * 10);
}

function lerMedidas(t: string, c: Caderno) {
  // Área não é medida de parede: "9m²", "60 m2", "12 metros quadrados".
  for (const a of t.matchAll(/\d+(?:[.,]\d+)?\s*(?:m\s?(?:²|2\b)|metros? quadrados?)/g)) c.usar(a.index, a.index + a[0].length);
  lerPares(t, c);
  const achadas: { inicio: number; fim: number; mm: number; exige: boolean }[] = [];
  for (const [regra, valor] of FORMAS) for (const a of t.matchAll(regra)) {
    const texto = a[0].trim(), inicio = a.index, fim = inicio + texto.length, mm = valor(a);
    if (!c.livre(inicio, fim) || achadas.some((x) => inicio < x.fim && fim > x.inicio)) continue;
    // Número solto, como em "dia 15", só conta com o nome da medida por perto.
    achadas.push({ inicio, fim, mm: mm ?? 0, exige: /^\d+$|^\d+[.,]\d$|^\d+[.,]\d{3}$/.test(texto) });
  }
  achadas.sort((a, b) => a.inicio - b.inicio).forEach(({ inicio, fim, mm, exige }, i) => {
    const antes = t.slice(Math.max(achadas[i - 1]?.fim ?? 0, inicio - 34), inicio).split(/[.!?;\n]/).at(-1)!;
    const depois = t.slice(fim, achadas[i + 1]?.inicio).split(/[.!?;,\n]| e /)[0]!.slice(0, 26);
    if (exige && !tem(`${LARGURA}|${ALTURA}`, `${antes} ${depois}`)) return;
    // O que vem logo depois manda: "2,60 de altura". Só então vale o que veio antes: "altura 2,60".
    const deLargura = /^\s*(?:de|na|no) (?:largura|comprimento|parede)\b/.test(depois);
    const nome = tem(OUTRA, depois) ? 'outra' : tem(ALTURA, depois) ? 'altura' : deLargura ? 'largura' : /^\s*(?:de|do|no|em) outr[ao]\b/.test(depois) ? 'outraParede' : rotuloMaisPerto(antes);
    if (nome === 'altura' && alturaPossivel(mm)) c.guardar('altura', mm, inicio, fim);
    if ((nome === 'largura' || nome === 'outraParede') && larguraPossivel(mm)) c.guardar(nome, mm, inicio, fim);
  });
}

/** Dinheiro primeiro, depois área, pares e medidas soltas. Cada trecho é usado uma vez só. */
export function lerNumeros(t: string): NumeroLido[] {
  const c = caderno();
  lerDinheiro(t, c); lerMedidas(t, c);
  return c.lidos;
}
