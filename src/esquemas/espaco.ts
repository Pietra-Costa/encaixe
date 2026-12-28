import { z } from 'zod';

export const CANAIS = ['instagram', 'facebook', 'whatsapp', 'email', 'ligacao', 'balcao', 'link'] as const;
export const ETAPAS = ['chegou', 'entendendo', 'projetando', 'proposta_enviada', 'em_conversa', 'fechado'] as const;
export const TIPOS_AMBIENTE = ['cozinha', 'quarto', 'sala', 'banheiro', 'lavanderia', 'escritorio'] as const;
export const IMOVEIS = ['casa', 'apartamento'] as const;
export const SITUACOES_IMOVEL = ['novo', 'em_obra', 'reforma'] as const;
export const ACABAMENTOS = ['branco', 'colorido', 'madeirado', 'vidro', 'laca'] as const;
export const MADEIRAS = ['freijo', 'carvalho', 'nogueira', 'cinza'] as const;
export const TAMPOS = ['granito', 'quartzo', 'marmore', 'madeira'] as const;
export const ESTILOS = ['moderno', 'classico', 'industrial', 'minimalista', 'rustico'] as const;
export const PAPEIS = ['venda', 'projeto', 'producao', 'montagem'] as const;
export const UNIDADES = ['chapa', 'un', 'par', 'm²'] as const;
export const CORES = ['verde', 'azul', 'grafite', 'terracota', 'areia', 'rosa', 'preto'] as const;
export const FERRAGENS = ['simples', 'amortecida'] as const;
export const TIPOS_MODULO = ['balcao', 'aereo', 'torre', 'ilha', 'guarda_roupa', 'comoda', 'cama', 'painel_tv', 'rack', 'nicho', 'mesa'] as const;
export const ETAPAS_ENTREGA = ['conferencia', 'producao', 'entrega', 'montagem', 'concluido'] as const;
export const MOTIVOS_PERDA = ['outra_loja', 'preco', 'demora', 'adiou', 'sumiu', 'outro'] as const;
/** O que a loja registra à mão no histórico. */
export const TIPOS_ANOTACAO = ['ligacao', 'visita', 'balcao', 'anotacao'] as const;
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
  /** Por metro quadrado. */
  chapa: z.object({ branco: centavos, colorido: centavos, madeirado: centavos, vidro: centavos, laca: centavos }),
  tampo: z.object({ granito: centavos, quartzo: centavos, marmore: centavos, madeira: centavos }),
  dobradica: z.object({ simples: centavos, amortecida: centavos }),
  corredica: z.object({ simples: centavos, amortecida: centavos }),
  puxador: centavos, hora: centavos,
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
  modulos: z.array(Modulo).min(1).max(16), acabamento: z.enum(ACABAMENTOS), cor: z.enum(CORES), madeira: z.enum(MADEIRAS),
  tampo: z.enum(TAMPOS), ferragem: z.enum(FERRAGENS), estilo: z.enum(ESTILOS),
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
  /** Venda que não aconteceu. A etapa continua a mesma, para poder reabrir. */
  perda: z.object({ motivo: z.enum(MOTIVOS_PERDA), detalhe: texto.optional(), valor: centavos.optional(), data: dia }).optional(),
  /** Quem cuida de cada parte. */
  equipe: z.partialRecord(z.enum(PAPEIS), id).default({}),
  /** Dia da visita para conferir as medidas. */
  medicao: dia.optional(),
  entrega: z.object({ etapa: z.enum(ETAPAS_ENTREGA), dataEntrega: dia.optional(), dataMontagem: dia.optional() }).optional(),
});
/** Partes do preço de venda. Somam o preço, e nada diz sobre custo ou margem. */
const Composicao = z.object({ chapas: centavos, tampo: centavos, ferragens: centavos, maoDeObra: centavos });
const AmbienteVendido = z.object({ id, tipo: z.enum(TIPOS_AMBIENTE), largura: z.int(), altura: z.int(), desenho: Desenho, preco: centavos, composicao: Composicao });
/** Cópia feita no envio: mudar preços ou a marca depois não altera o que o cliente recebeu (RN-24 e RN-32). */
const Retrato = z.object({
  loja: Loja.pick({ nome: true, corPrincipal: true, corApoio: true, contato: true }),
  cliente: texto, ambientes: z.array(AmbienteVendido), total: centavos,
  /** A versão completa, quando a loja oferece as duas. */
  completa: z.object({ ambientes: z.array(AmbienteVendido), total: centavos }).optional(),
});
const Proposta = z.object({
  id, pedidoId: id, versao: z.int().positive(),
  situacao: z.enum(['rascunho', 'enviada', 'aprovada', 'substituida']),
  /** Negativo é desconto. */
  ajuste: z.number().min(-90).max(100).default(0), motivo: texto.optional(),
  autorizacao: z.enum(['dispensada', 'aguardando', 'autorizada', 'recusada']).default('dispensada'),
  mensagem: z.string().max(1500), mostrarPorAmbiente: z.boolean().default(true),
  mostrarDetalhes: z.boolean().default(true), duasOpcoes: z.boolean().default(false),
  entrada: z.int().min(0).max(100).default(40), parcelas: z.int().min(0).max(24).default(5),
  retrato: Retrato.optional(), enviadaEm: momento.optional(), venceEm: momento.optional(),
  aberturas: z.int().nonnegative().default(0),
  mudanca: z.object({ texto: z.string().max(2000), data: momento }).optional(),
  aprovacao: z.object({ nome: texto, data: momento, completa: z.boolean().optional(), canal: z.enum(CANAIS).optional() }).optional(),
});
const Mensagem = z.object({
  id, clienteId: id, pedidoId: id.optional(), canal: z.enum(CANAIS), autor: z.enum(AUTORES),
  texto: z.string().trim().min(1).max(4000), data: momento, propostaId: id.optional(),
});
const Evento = z.object({ id, clienteId: id, pedidoId: id.optional(), data: momento, autor: z.enum(AUTORES), canal: z.enum(CANAIS).optional(), tipo: z.enum(TIPOS_ANOTACAO).optional(), texto });

const quantidade = z.number().min(0).max(100_000);
const Pessoa = z.object({ id, nome: texto.min(1), funcao: texto.min(1), papeis: z.array(z.enum(PAPEIS)).min(1), whatsapp: texto.optional() });
/** chave liga o item à lista de material dos projetos. */
const Material = z.object({ id, chave: texto, nome: texto.min(1), unidade: z.enum(UNIDADES), estoque: quantidade, minimo: quantidade, fornecedorId: id.optional() });
const Fornecedor = z.object({
  id, nome: texto.min(1), vende: texto, whatsapp: texto.optional(), email: texto.optional(), prazoDias: z.int().min(0).max(180),
  mensagens: z.array(z.object({ id, autor: z.enum(['loja', 'fornecedor']), texto: z.string().trim().min(1).max(4000), data: momento })).default([]),
});
const Compra = z.object({
  id, fornecedorId: id, situacao: z.enum(['pedida', 'recebida', 'cancelada']), criadaEm: momento, previsao: dia,
  itens: z.array(z.object({ chave: texto, nome: texto, unidade: z.enum(UNIDADES), quantidade: quantidade.positive() })).min(1),
});

export const EsquemaLoja = Loja;
export const EsquemaEspaco = z.object({
  loja: Loja,
  parceiros: z.array(z.object({ id, nome: texto, tipo: texto })),
  clientes: z.array(Cliente), pedidos: z.array(Pedido), propostas: z.array(Proposta),
  mensagens: z.array(Mensagem), eventos: z.array(Evento),
  equipe: z.array(Pessoa), materiais: z.array(Material), fornecedores: z.array(Fornecedor), compras: z.array(Compra),
  /** Vendas do caderno, de antes do Encaixe. Só alimentam os gráficos. */
  vendasAnteriores: z.array(z.object({ data: dia, canal: z.enum(CANAIS), valor: centavos })),
});

export type Espaco = z.infer<typeof EsquemaEspaco>;
export type Cliente = z.infer<typeof Cliente>;
export type Pedido = z.infer<typeof Pedido>;
export type Ambiente = z.infer<typeof Ambiente>;
export type Proposta = z.infer<typeof Proposta>;
export type Mensagem = z.infer<typeof Mensagem>;
export type MotivoPerda = (typeof MOTIVOS_PERDA)[number];
export type TipoAnotacao = (typeof TIPOS_ANOTACAO)[number];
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
export type Composicao = z.infer<typeof Composicao>;
export type Pessoa = z.infer<typeof Pessoa>;
export type Material = z.infer<typeof Material>;
export type Fornecedor = z.infer<typeof Fornecedor>;
export type Compra = z.infer<typeof Compra>;
export type Papel = (typeof PAPEIS)[number];
export type Unidade = (typeof UNIDADES)[number];
export type Madeira = (typeof MADEIRAS)[number];
export type Tampo = (typeof TAMPOS)[number];
export type Estilo = (typeof ESTILOS)[number];
export type Acabamento = (typeof ACABAMENTOS)[number];
export type Cor = (typeof CORES)[number];
export type Ferragem = (typeof FERRAGENS)[number];
export type EtapaEntrega = (typeof ETAPAS_ENTREGA)[number];
