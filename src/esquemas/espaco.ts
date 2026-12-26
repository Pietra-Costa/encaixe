import { z } from 'zod';

export const CANAIS = ['instagram', 'facebook', 'whatsapp', 'email', 'ligacao', 'balcao', 'link'] as const;
export const ETAPAS = ['chegou', 'entendendo', 'projetando', 'proposta_enviada', 'em_conversa', 'fechado'] as const;
export const TIPOS_AMBIENTE = ['cozinha', 'quarto', 'sala', 'banheiro', 'lavanderia', 'escritorio'] as const;
export const IMOVEIS = ['casa', 'apartamento'] as const;
export const SITUACOES_IMOVEL = ['novo', 'em_obra', 'reforma'] as const;
export const AUTORES = ['rute', 'nivaldo', 'cliente', 'sistema'] as const;

const id = z.string().min(1);
const texto = z.string().trim().max(500);
const momento = z.iso.datetime();
const dia = z.iso.date();
const centavos = z.int().nonnegative();

const Medida = z.object({ valor: z.int().min(100).max(20_000), origem: z.enum(['provisoria', 'cliente', 'loja']) });

const Loja = z.object({
  nome: texto, corPrincipal: z.string(), corApoio: z.string(),
  diasRetorno: z.int().positive(), diasValidade: z.int().positive(),
});
const Cliente = z.object({
  id, nome: texto.min(1), whatsapp: texto.optional(), email: texto.optional(), canal: z.enum(CANAIS),
  cidade: texto.optional(), bairro: texto.optional(), preferenciaContato: texto.optional(),
  naoContatar: z.boolean().default(false),
});
const Ambiente = z.object({
  id, tipo: z.enum(TIPOS_AMBIENTE),
  largura: Medida.optional(), altura: Medida.optional(), profundidade: Medida.optional(),
  estilo: texto.optional(), naoPodeFaltar: z.array(texto).max(12).default([]), observacoes: texto.optional(),
});
const Pedido = z.object({
  id, clienteId: id, responsavel: z.enum(['rute', 'nivaldo']), parceiroId: id.optional(),
  canal: z.enum(CANAIS), etapa: z.enum(ETAPAS), criadoEm: momento,
  imovel: z.enum(IMOVEIS).optional(), situacao: z.enum(SITUACOES_IMOVEL).optional(),
  prazo: dia.optional(), valorPretendido: centavos.optional(), quemDecide: texto.optional(),
  ambientes: z.array(Ambiente).max(10),
  proximaAcao: z.object({ texto: texto.min(1), data: dia }).optional(),
});
const Proposta = z.object({
  id, pedidoId: id, versao: z.int().positive(),
  situacao: z.enum(['rascunho', 'enviada', 'aprovada', 'substituida']),
  total: centavos, enviadaEm: momento.optional(), venceEm: momento.optional(),
  aberturas: z.int().nonnegative().default(0),
  aprovacao: z.object({ nome: texto, data: momento }).optional(),
});
const Mensagem = z.object({
  id, clienteId: id, pedidoId: id.optional(), canal: z.enum(CANAIS), autor: z.enum(AUTORES),
  texto: z.string().trim().min(1).max(4000), data: momento,
});
const Evento = z.object({ id, clienteId: id, pedidoId: id.optional(), data: momento, autor: z.enum(AUTORES), canal: z.enum(CANAIS).optional(), texto });

export const EsquemaEspaco = z.object({
  loja: Loja,
  parceiros: z.array(z.object({ id, nome: texto, tipo: texto })),
  clientes: z.array(Cliente), pedidos: z.array(Pedido), propostas: z.array(Proposta),
  mensagens: z.array(Mensagem), eventos: z.array(Evento),
});

export type Espaco = z.infer<typeof EsquemaEspaco>;
export type Cliente = z.infer<typeof Cliente>;
export type Pedido = z.infer<typeof Pedido>;
export type Ambiente = z.infer<typeof Ambiente>;
export type Proposta = z.infer<typeof Proposta>;
export type Mensagem = z.infer<typeof Mensagem>;
export type Canal = (typeof CANAIS)[number];
export type Etapa = (typeof ETAPAS)[number];
export type TipoAmbiente = (typeof TIPOS_AMBIENTE)[number];
export type Autor = (typeof AUTORES)[number];
