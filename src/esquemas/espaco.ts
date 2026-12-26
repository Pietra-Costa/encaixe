import { z } from 'zod';

export const CANAIS = ['instagram', 'facebook', 'whatsapp', 'email', 'ligacao', 'balcao', 'link'] as const;
export const ETAPAS = ['chegou', 'entendendo', 'projetando', 'proposta_enviada', 'em_conversa', 'fechado'] as const;
export const TIPOS_AMBIENTE = ['cozinha', 'quarto', 'sala', 'banheiro', 'lavanderia', 'escritorio'] as const;
export const IMOVEIS = ['casa', 'apartamento'] as const;
export const SITUACOES_IMOVEL = ['novo', 'em_obra', 'reforma'] as const;
export const ACABAMENTOS = ['branco', 'madeirado', 'laca'] as const;
export const CORES = ['verde', 'azul', 'grafite', 'terracota', 'areia', 'rosa', 'preto'] as const;
export const FERRAGENS = ['simples', 'amortecida'] as const;
export const TIPOS_MODULO = ['balcao', 'aereo', 'torre', 'ilha', 'guarda_roupa', 'comoda', 'cama', 'painel_tv', 'rack', 'nicho', 'mesa'] as const;
export const ETAPAS_ENTREGA = ['conferencia', 'producao', 'entrega', 'montagem', 'concluido'] as const;
export const AUTORES = ['rute', 'nivaldo', 'cliente', 'sistema'] as const;

const id = z.string().min(1);
const texto = z.string().trim().max(500);
const momento = z.iso.datetime();
const dia = z.iso.date();
const centavos = z.int().nonnegative();

const Medida = z.object({ valor: z.int().min(100).max(20_000), origem: z.enum(['provisoria', 'cliente', 'loja']) });

const cor = z.string().regex(/^#[0-9a-f]{6}$/i, 'Escolha uma cor válida.');
const porcento = z.number().min(0).max(90);
const Precos = z.object({
  chapa: z.object({ branco: centavos, madeirado: centavos, laca: centavos }),
  porta: z.object({ simples: centavos, amortecida: centavos }),
  gaveta: z.object({ simples: centavos, amortecida: centavos }),
  hora: centavos,
});
const Loja = z.object({
  nome: texto.min(1), corPrincipal: cor, corApoio: cor, contato: texto, textoProposta: texto,
  diasRetorno: z.int().positive(), diasValidade: z.int().positive(),
  margemPadrao: porcento, margemMinima: porcento, limiteDescontoRute: porcento, precos: Precos,
});
const Modulo = z.object({
  id, nome: texto, tipo: z.enum(TIPOS_MODULO), parede: z.enum(['fundo', 'centro']),
  posicao: z.int().nonnegative(), largura: z.int().positive(), altura: z.int().positive(), profundidade: z.int().positive(),
  interior: z.enum(['portas', 'gavetas', 'aberto']),
  equipamento: z.enum(['pia', 'cuba', 'tanque', 'cooktop', 'espelho', 'lavadora']).optional(),
  opcional: z.boolean().default(false),
});
const Desenho = z.object({
  modulos: z.array(Modulo).min(1).max(16), acabamento: z.enum(ACABAMENTOS), cor: z.enum(CORES), ferragem: z.enum(FERRAGENS),
});
export const EsquemaDesenho = Desenho;
/** original: o que o cliente pediu, para a trena sempre poder voltar. */
const Projeto = Desenho.extend({ original: Desenho });
const Cliente = z.object({
  id, nome: texto.min(1), whatsapp: texto.optional(), email: texto.optional(), canal: z.enum(CANAIS),
  cidade: texto.optional(), bairro: texto.optional(), preferenciaContato: texto.optional(),
  naoContatar: z.boolean().default(false),
});
const Ambiente = z.object({
  id, tipo: z.enum(TIPOS_AMBIENTE),
  largura: Medida.optional(), altura: Medida.optional(), profundidade: Medida.optional(),
  estilo: texto.optional(), naoPodeFaltar: z.array(texto).max(12).default([]), observacoes: texto.optional(),
  projeto: Projeto.optional(),
});
const Pedido = z.object({
  id, clienteId: id, responsavel: z.enum(['rute', 'nivaldo']), parceiroId: id.optional(),
  canal: z.enum(CANAIS), etapa: z.enum(ETAPAS), criadoEm: momento,
  imovel: z.enum(IMOVEIS).optional(), situacao: z.enum(SITUACOES_IMOVEL).optional(),
  prazo: dia.optional(), valorPretendido: centavos.optional(), quemDecide: texto.optional(),
  ambientes: z.array(Ambiente).max(10),
  proximaAcao: z.object({ texto: texto.min(1), data: dia }).optional(),
  token: z.string().optional(),
  entrega: z.object({ etapa: z.enum(ETAPAS_ENTREGA), dataEntrega: dia.optional(), dataMontagem: dia.optional() }).optional(),
});
const AmbienteVendido = z.object({ id, tipo: z.enum(TIPOS_AMBIENTE), largura: z.int(), altura: z.int(), desenho: Desenho, preco: centavos });
/** Cópia feita no envio: mudar preços ou a marca depois não altera o que o cliente recebeu (RN-24 e RN-32). */
const Retrato = z.object({
  loja: Loja.pick({ nome: true, corPrincipal: true, corApoio: true, contato: true }),
  cliente: texto, ambientes: z.array(AmbienteVendido), total: centavos,
});
const Proposta = z.object({
  id, pedidoId: id, versao: z.int().positive(),
  situacao: z.enum(['rascunho', 'enviada', 'aprovada', 'substituida']),
  /** Negativo é desconto. */
  ajuste: z.number().min(-90).max(100).default(0), motivo: texto.optional(),
  autorizacao: z.enum(['dispensada', 'aguardando', 'autorizada', 'recusada']).default('dispensada'),
  mensagem: z.string().max(1500), mostrarPorAmbiente: z.boolean().default(true),
  entrada: z.int().min(0).max(100).default(40), parcelas: z.int().min(0).max(24).default(5),
  retrato: Retrato.optional(), enviadaEm: momento.optional(), venceEm: momento.optional(),
  aberturas: z.int().nonnegative().default(0),
  mudanca: z.object({ texto: z.string().max(2000), data: momento }).optional(),
  aprovacao: z.object({ nome: texto, data: momento }).optional(),
});
const Mensagem = z.object({
  id, clienteId: id, pedidoId: id.optional(), canal: z.enum(CANAIS), autor: z.enum(AUTORES),
  texto: z.string().trim().min(1).max(4000), data: momento, propostaId: id.optional(),
});
const Evento = z.object({ id, clienteId: id, pedidoId: id.optional(), data: momento, autor: z.enum(AUTORES), canal: z.enum(CANAIS).optional(), texto });

export const EsquemaLoja = Loja;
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
export type Loja = z.infer<typeof Loja>;
export type TabelaDePrecos = z.infer<typeof Precos>;
export type Modulo = z.infer<typeof Modulo>;
export type Desenho = z.infer<typeof Desenho>;
export type Projeto = z.infer<typeof Projeto>;
export type Retrato = z.infer<typeof Retrato>;
export type AmbienteVendido = z.infer<typeof AmbienteVendido>;
export type Acabamento = (typeof ACABAMENTOS)[number];
export type Cor = (typeof CORES)[number];
export type Ferragem = (typeof FERRAGENS)[number];
export type EtapaEntrega = (typeof ETAPAS_ENTREGA)[number];
