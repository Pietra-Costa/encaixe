import type { Modulo } from '@/esquemas/espaco';
import { elevacao, problemasDoProjeto } from './projeto';

const PASSO = 10;
const centro = (m: Modulo) => m.posicao + m.largura / 2;
const limitar = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max));
const seCruzam = (a: Modulo, b: Modulo) => elevacao(a) < elevacao(b) + b.altura && elevacao(b) < elevacao(a) + a.altura;

/** Leva um grupo para o outro lado de quem foi ultrapassado. Os ultrapassados ocupam o lugar que ficou vago. */
function levar(modulos: Modulo[], grupo: Modulo[], outros: Modulo[], destino: number, parede: number): Modulo[] | null {
  const lider = grupo[0]!, w = lider.largura, novoCentro = destino + w / 2, direita = destino > lider.posicao;
  const passados = outros.filter((m) => (direita ? centro(m) > centro(lider) && centro(m) < novoCentro + w / 2 : centro(m) < centro(lider) && centro(m) > novoCentro - w / 2));
  const mover = new Map<string, number>();
  if (passados.length) {
    for (const m of passados) mover.set(m.id, m.posicao + (direita ? -w : w));
    const fim = direita ? Math.max(...passados.map((m) => m.posicao + m.largura)) - w : Math.min(...passados.map((m) => m.posicao));
    for (const m of grupo) mover.set(m.id, fim);
  } else {
    const antes = Math.max(0, ...outros.filter((m) => centro(m) < centro(lider)).map((m) => m.posicao + m.largura)), depois = Math.min(parede, ...outros.filter((m) => centro(m) > centro(lider)).map((m) => m.posicao));
    for (const m of grupo) mover.set(m.id, limitar(destino, antes, depois - w));
  }
  const novos = modulos.map((m) => (mover.has(m.id) ? { ...m, posicao: mover.get(m.id)! } : m));
  return novos.every((m) => m.posicao >= 0) && !problemasDoProjeto(novos, parede).length ? novos : null;
}

/** Move um módulo ao longo da parede. Se não couber no destino, tudo fica como estava. */
export function moverModulo(modulos: Modulo[], id: string, destinoBruto: number, parede: number): Modulo[] {
  const m = modulos.find((x) => x.id === id);
  if (!m || m.tipo === 'painel_tv') return modulos;
  const destino = limitar(Math.round(destinoBruto / PASSO) * PASSO, 0, parede - m.largura);
  if (m.parede === 'centro') return modulos.map((x) => (x === m ? { ...x, posicao: destino } : x));
  const fundo = modulos.filter((x) => x.parede === 'fundo' && x !== m);
  // Primeiro tenta só o módulo. Se uma torre atrapalhar, leva junto o armário de cima ou o balcão de baixo.
  const coluna = [m, ...fundo.filter((x) => x.tipo !== 'painel_tv' && x.posicao === m.posicao && x.largura === m.largura)];
  return levar(modulos, [m], fundo.filter((x) => x.tipo !== 'painel_tv' && seCruzam(m, x)), destino, parede)
    ?? levar(modulos, coluna, fundo.filter((x) => !coluna.includes(x)), destino, parede) ?? modulos;
}
/** Devolve um módulo ao projeto: no lugar de antes ou no primeiro vão em que ele couber. */
export function recolocar(modulos: Modulo[], m: Modulo, parede: number): Modulo[] | null {
  const vaos = [m.posicao, 0, ...modulos.map((x) => x.posicao + x.largura)];
  for (const posicao of vaos) { const novos = [...modulos, { ...m, posicao }]; if (!problemasDoProjeto(novos, parede).length) return novos; }
  return null;
}
/** Mantém a arrumação feita à mão quando a trena troca a versão do projeto. */
export function manterArrumacao(modulos: Modulo[], posicoes: Map<string, number>, parede: number): Modulo[] {
  const novos = modulos.map((m) => ({ ...m, posicao: posicoes.get(m.id) ?? m.posicao }));
  return problemasDoProjeto(novos, parede).length ? modulos : novos;
}
