import type { Canal, Mensagem } from '@/esquemas/espaco';
import { simples, type CampoLido, type Leitura, type Sugestao } from './leitura';

/** De onde saiu uma informação: a frase da pessoa, por onde chegou e o que ela tinha dito antes. */
export type Origem = { canal: Canal; trecho: string; incerta: boolean; antes: string[] };

const DUVIDA_ANTES = /\b(?:uns|umas|acho|talvez|quase|cerca de|em torno de|por volta de|mais ou menos|aproximadamente|deve(?:m)? (?:ter|dar|ser))\b/;
const DUVIDA_DEPOIS = /\b(?:mais ou menos|aproximad\w*|por ai|eu acho|acho|se nao me engano)\b/;
const ANTES = 30, DEPOIS = 26;

/** A frase em volta do trecho. Se for longa, só as palavras vizinhas. */
function frase(texto: string, inicio: number, fim: number): string {
  const de = [...texto.slice(0, inicio).matchAll(/[.!?;:](?=\s)|\n/g)].at(-1), ate = /[.!?;](?=\s|$)|\n/.exec(texto.slice(fim));
  let i = de ? de.index + 1 : 0, f = ate ? fim + ate.index : texto.length;
  if (inicio - i > ANTES) { const espaco = texto.indexOf(' ', inicio - ANTES); i = espaco >= 0 && espaco < inicio ? espaco : inicio; }
  // Frase longa: para na primeira vírgula ou na última palavra que couber.
  const virgula = /,(?=\s)/.exec(texto.slice(fim, fim + DEPOIS));
  if (f - fim > DEPOIS && virgula) return `${i > (de ? de.index + 1 : 0) ? '…' : ''}${texto.slice(i, fim + virgula.index).trim()}`;
  if (f - fim > DEPOIS) { const espaco = texto.lastIndexOf(' ', fim + DEPOIS); f = espaco > fim ? espaco : fim; }
  const cortou = { antes: i > (de ? de.index + 1 : 0), depois: f < (ate ? fim + ate.index : texto.length) };
  return `${cortou.antes ? '…' : ''}${texto.slice(i, f).trim()}${cortou.depois ? '…' : ''}`;
}
/** "uns 15 mil" e "3 metros, mais ou menos" são estimativas. */
function incerta(texto: string, inicio: number, fim: number): boolean {
  const t = simples(texto), antes = t.slice(Math.max(0, inicio - 32), inicio).split(/[.!?;\n]|,\s/).at(-1)!, depois = t.slice(fim, fim + 28).split(/[.!?;\n]/)[0]!;
  return DUVIDA_ANTES.test(antes) || DUVIDA_DEPOIS.test(depois);
}

/** RN-37 e RN-38. Sem mensagem que sustente o campo, não há origem. */
export function origemDe(leitura: Leitura, mensagens: Mensagem[], campo: CampoLido, valor?: Sugestao['valor']): Origem | undefined {
  const s = leitura.sugestoes.find((x) => x.campo === campo && (valor === undefined || x.valor === valor)), m = s && mensagens.find((x) => x.id === s.mensagemId);
  if (!s || !m) return undefined;
  const antes = leitura.conflitos.filter((c) => c.campo === campo).flatMap(({ descartado: d }) => mensagens.find((x) => x.id === d.mensagemId)?.texto.slice(d.inicio, d.fim).trim() ?? []);
  return { canal: m.canal, trecho: frase(m.texto, s.inicio, s.fim), incerta: incerta(m.texto, s.inicio, s.fim), antes: [...new Set(antes)] };
}
