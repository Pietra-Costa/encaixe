import type { Canal, Espaco } from '@/esquemas/espaco';
import { acharCliente, ErroDeRegra, registrar, type Contexto } from './base';
import { criarCliente, criarPedido } from './cadastro';
import { ACAO_RESPONDER, pedidoAtual } from './conversa';
import { diaDe, momentoEm } from './datas';
import { ROTULO_CANAL } from './rotulos';

export type Fala = { autor: string | null; texto: string; data?: string };
const DATA = String.raw`(\d{1,2}\/\d{1,2}\/\d{2,4})`, HORA = String.raw`(\d{1,2}:\d{2})(?::\d{2})?`, QUEM = String.raw`\s*(?:[-–]\s*)?([^:]{1,60}):\s*(.*)$`;
const COM_DATA = new RegExp(String.raw`^\[?${DATA},?\s+${HORA}\]?${QUEM}`), DO_WHATSAPP_WEB = new RegExp(String.raw`^\[${HORA},\s*${DATA}\]${QUEM}`);
const SO_AVISO = new RegExp(String.raw`^\[?${DATA},?\s+${HORA}`), SO_NOME = /^(\p{Lu}[\p{L}.]*(?: [\p{L}.]+){0,3}|\+?\d[\d\s()-]{7,20}):\s+(\S.*)$/u;
/** "Largura: 3,20 m" é medida, não é o nome de alguém. */
const NAO_E_NOME = /^(largura|altura|comprimento|profundidade|medidas?|cor(es)?|valor|or[cç]amento|prazo|obs|observa|endere[cç]o|nome|telefone|bairro|cidade|parede|total)/i;
const IGNORAR = /^<?(m[ií]dia oculta|imagem ocultada|v[ií]deo omitido|[aá]udio ocultado|figurinha omitida|mensagem apagada|esta mensagem foi apagada)/i;

function lerData(data: string, hora: string): string | undefined {
  const [d, m, a] = data.split('/').map(Number) as [number, number, number], dia = `${a < 100 ? 2000 + a : a}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const t = Date.parse(`${dia}T${hora.padStart(5, '0')}:00-03:00`);
  return Number.isNaN(t) || diaDe(new Date(t)) !== dia ? undefined : momentoEm(dia, hora.padStart(5, '0'));
}

/** RN-77: entende o texto exportado ou copiado do WhatsApp, "Nome: mensagem" ou um texto solto. */
export function lerColagem(bruto: string): { falas: Fala[]; autores: string[] } {
  const linhas = bruto.replace(/[\u200e\u200f\ufeff]/g, '').replace(/\u202f/g, ' ').split(/\r?\n/).map((l) => l.trim());
  const soNomes = linhas.filter((l) => { const m = SO_NOME.exec(l); return m && !NAO_E_NOME.test(m[1]!); }).length >= 2, falas: Fala[] = [];
  let ignorando = false;
  for (const l of linhas) {
    if (!l) continue;
    const a = COM_DATA.exec(l), b = a ? null : DO_WHATSAPP_WEB.exec(l), c = a || b || !soNomes ? null : SO_NOME.exec(l);
    const nova: Fala | null = a ? { data: lerData(a[1]!, a[2]!), autor: a[3]!.trim(), texto: a[4]! } : b ? { data: lerData(b[2]!, b[1]!), autor: b[3]!.trim(), texto: b[4]! } : c && !NAO_E_NOME.test(c[1]!) ? { autor: c[1]!.trim(), texto: c[2]! } : null;
    if (nova) { ignorando = IGNORAR.test(nova.texto); if (!ignorando) falas.push(nova); continue; }
    if (SO_AVISO.test(l)) { ignorando = true; continue; }
    if (ignorando) continue;
    const ultima = falas.at(-1);
    if (ultima) ultima.texto += `\n${l}`; else falas.push({ autor: null, texto: l });
  }
  const validas = falas.map((f) => ({ ...f, texto: f.texto.trim().slice(0, 4000) })).filter((f) => f.texto).slice(-200);
  return { falas: validas, autores: [...new Set(validas.flatMap((f) => (f.autor ? [f.autor] : [])))] };
}
const pareceTelefone = (t: string) => /^\+?[\d\s()-]{8,}$/.test(t);

export type Colagem = { texto: string; canal: Canal; clienteId?: string; nome?: string; whatsapp?: string; autorCliente?: string };
/** Guarda as mensagens na conversa e devolve o pedido, pronto para montar. */
export function colarConversa(e: Espaco, ctx: Contexto, c: Colagem): string {
  const { falas, autores } = lerColagem(c.texto);
  if (!falas.length) throw new ErroDeRegra('Não achei nenhuma mensagem nesse texto.');
  if (autores.length && !autores.includes(c.autorCliente ?? '')) throw new ErroDeRegra('Diga quem é o cliente na conversa.');
  const nome = c.nome?.trim();
  if (!c.clienteId && !nome) throw new ErroDeRegra('Falta o nome do cliente.');
  const whatsapp = c.whatsapp ?? (c.autorCliente && pareceTelefone(c.autorCliente) ? c.autorCliente : undefined);
  const clienteId = c.clienteId ? acharCliente(e, c.clienteId).id : criarCliente(e, ctx, { cliente: { nome: nome!, canal: c.canal, whatsapp, naoContatar: false }, pedido: {}, ambientes: [], semContato: true });
  let p = pedidoAtual(e, clienteId);
  if (!p || p.etapa === 'fechado' || p.perda) { const id = criarPedido(e, ctx, { clienteId, dados: {}, ambientes: [] }); p = e.pedidos.find((x) => x.id === id)!; }
  const agora = ctx.agora.getTime();
  falas.forEach((f, i) => {
    const data = f.data && Date.parse(f.data) <= agora ? f.data : new Date(agora - (falas.length - i) * 1000).toISOString();
    // Colar de novo a mesma conversa não repete as mensagens.
    if (f.data && e.mensagens.some((m) => m.clienteId === clienteId && m.data === data && m.texto === f.texto)) return;
    e.mensagens.push({ id: ctx.novoId(), clienteId, pedidoId: p.id, canal: c.canal, autor: !f.autor || f.autor === c.autorCliente ? 'cliente' : ctx.autor, texto: f.texto, data });
  });
  p.proximaAcao = { texto: ACAO_RESPONDER, data: diaDe(ctx.agora) };
  registrar(e, ctx, { clienteId, pedidoId: p.id, canal: c.canal }, `Trouxe uma conversa: ${ROTULO_CANAL[c.canal]}`);
  return p.id;
}

export const EXEMPLO_DE_CONVERSA = `[22/12/2026, 09:12] Júlia Prates: Oi, bom dia! Vocês fazem cozinha planejada?
[22/12/2026, 09:20] Prado Planejados: Bom dia, Júlia! Fazemos sim. Como você imagina?
[22/12/2026, 09:26] Júlia Prates: Quero uma coisa mais rústica, com madeira nogueira e bancada de granito
[22/12/2026, 09:27] Júlia Prates: A parede tem 3,60 m e o pé direito é 2,70 m
[22/12/2026, 09:31] Júlia Prates: Não abro mão de gavetões e queria uma ilha, se couber. Consigo gastar uns 18 mil`;
