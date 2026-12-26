import type { Acabamento, Cor, Desenho, Estilo, Ferragem, Madeira, Modulo, Projeto, Tampo, TipoAmbiente } from '@/esquemas/espaco';

import { ESTILO } from './materiais';

export type ItemPedido = 'ilha' | 'gavetas' | 'torre' | 'espelho' | 'nicho' | 'mesa' | 'comoda' | 'cama' | 'painel';
export type Entrada = { tipo: TipoAmbiente; largura: number; altura: number; itens?: ItemPedido[]; acabamento?: Acabamento; cor?: Cor; ferragem?: Ferragem; madeira?: Madeira; tampo?: Tampo; estilo?: Estilo };

export const LARGURA_MINIMA: Record<TipoAmbiente, number> = { cozinha: 1200, quarto: 1000, sala: 1200, banheiro: 500, lavanderia: 800, escritorio: 1000 };

type Novo = Omit<Modulo, 'id' | 'posicao' | 'parede' | 'opcional'> & Partial<Pick<Modulo, 'parede' | 'opcional'>> & { posicao: number };

/** Divide um trecho em partes próximas do tamanho ideal, sem sobrar nem faltar milímetro. */
export function dividir(total: number, ideal: number): number[] {
  const n = Math.max(1, Math.round(total / ideal)), base = Math.floor(total / n);
  return Array.from({ length: n }, (_, i) => (i === n - 1 ? total - base * (n - 1) : base));
}
function emLinha(inicio: number, larguras: number[], fazer: (i: number, n: number) => Omit<Novo, 'posicao' | 'largura'>): Novo[] {
  let x = inicio;
  return larguras.map((largura, i) => { const m = { ...fazer(i, larguras.length), largura, posicao: x }; x += largura; return m; });
}

const MODELOS: Record<TipoAmbiente, (L: number, A: number, tem: (i: ItemPedido) => boolean) => Novo[]> = {
  cozinha(L, A, tem) {
    const torre = tem('torre') || L >= 2800 ? 640 : 0, partes = dividir(L - torre, 860), n = partes.length;
    const pia = Math.floor((n - 1) / 2), alto = Math.min(750, A - 1500);
    const lista: Novo[] = torre ? [{ nome: 'Torre do forno', tipo: 'torre', posicao: 0, largura: torre, altura: Math.min(2200, A), profundidade: 600, interior: 'portas', opcional: !tem('torre') }] : [];
    lista.push(...emLinha(torre, partes, (i) => ({
      nome: i === n - 1 && n > 1 ? 'Gavetões do cooktop' : i === pia ? 'Balcão da pia' : 'Balcão', tipo: 'balcao', altura: 870, profundidade: 600,
      interior: i === n - 1 && n > 1 ? 'gavetas' : 'portas', equipamento: i === pia ? 'pia' : i === n - 1 ? 'cooktop' : undefined,
    })));
    if (alto >= 300) lista.push(...emLinha(torre, partes, (i) => ({ nome: i === n - 1 && n > 1 ? 'Aéreo da coifa' : 'Armário aéreo', tipo: 'aereo', altura: alto, profundidade: 350, interior: 'portas', opcional: i < 2 && n > 1 })));
    if (tem('ilha')) { const w = Math.max(1000, Math.min(1700, L - 900)); lista.push({ nome: 'Ilha', tipo: 'ilha', parede: 'centro', posicao: Math.round((L - w) / 2), largura: w, altura: 900, profundidade: 900, interior: 'portas', opcional: true }); }
    return lista;
  },
  quarto(L, A, tem) {
    const cama = tem('cama'), comoda = tem('comoda') || tem('mesa') || tem('gavetas') ? 900 : 0, lado = comoda && L >= 2000 ? comoda : 0;
    const roupas = dividir(L - lado, 1000), alto = Math.min(2400, A - 50);
    const lista = emLinha(0, roupas, (i) => ({ nome: 'Guarda-roupa', tipo: 'guarda_roupa', altura: alto, profundidade: 600, interior: 'portas', equipamento: tem('espelho') && i === Math.floor((roupas.length - 1) / 2) ? 'espelho' : undefined }));
    if (lado) lista.push(tem('mesa')
      ? { nome: 'Mesa de estudo', tipo: 'mesa', posicao: L - lado, largura: lado, altura: 750, profundidade: 550, interior: 'aberto', opcional: true }
      : { nome: 'Cômoda', tipo: 'comoda', posicao: L - lado, largura: lado, altura: 850, profundidade: 480, interior: 'gavetas', opcional: true });
    if (cama) lista.push({ nome: 'Cama com gavetas', tipo: 'cama', parede: 'centro', posicao: Math.max(0, Math.round((L - 1100) / 2)), largura: Math.min(1100, L), altura: 450, profundidade: 1950, interior: 'gavetas', opcional: true });
    return lista;
  },
  sala(L, A, tem) {
    const nicho = tem('nicho') || L >= 3200 ? Math.min(600, Math.floor(L / 4)) : 0, painel = L - nicho;
    const lista: Novo[] = [{ nome: 'Painel da TV', tipo: 'painel_tv', posicao: 0, largura: painel, altura: Math.min(1900, A - 500), profundidade: 40, interior: 'aberto' }];
    lista.push(...emLinha(0, dividir(painel, 1100), (i) => ({ nome: 'Rack', tipo: 'rack', altura: 420, profundidade: 400, interior: i % 2 ? 'portas' : 'gavetas' })));
    if (nicho) lista.push({ nome: 'Estante de nichos', tipo: 'nicho', posicao: painel, largura: nicho, altura: Math.min(2300, A - 50), profundidade: 350, interior: 'aberto', opcional: true });
    return lista;
  },
  banheiro(L, A, tem) {
    const armario = L >= 1500 ? 400 : 0, partes = dividir(L - armario, 800);
    const lista = emLinha(0, partes, (i) => ({ nome: i === 0 ? 'Gabinete da cuba' : 'Gaveteiro', tipo: 'balcao' as const, altura: 850, profundidade: 480, interior: i === 0 && !tem('gavetas') ? 'portas' as const : 'gavetas' as const, equipamento: i === 0 ? 'cuba' as const : undefined }));
    lista.push({ nome: 'Espelheira', tipo: 'aereo', posicao: 0, largura: L - armario, altura: Math.max(300, Math.min(750, A - 1500)), profundidade: 150, interior: 'portas', equipamento: 'espelho', opcional: true });
    if (armario) lista.push({ nome: 'Armário alto', tipo: 'nicho', posicao: L - armario, largura: armario, altura: Math.min(2100, A - 50), profundidade: 350, interior: 'portas', opcional: true });
    return lista;
  },
  lavanderia(L, A) {
    const lava = L >= 1250 ? 650 : 0, partes = dividir(L - lava, 800), alto = Math.min(750, A - 1500);
    const lista = emLinha(0, partes, (i) => ({ nome: i === 0 ? 'Balcão do tanque' : 'Balcão', tipo: 'balcao' as const, altura: 870, profundidade: 600, interior: 'portas' as const, equipamento: i === 0 ? 'tanque' as const : undefined }));
    if (lava) lista.push({ nome: 'Vão da lavadora', tipo: 'balcao', posicao: L - lava, largura: lava, altura: 870, profundidade: 600, interior: 'aberto', equipamento: 'lavadora' });
    if (alto >= 300) lista.push(...emLinha(0, dividir(L, 850), (i) => ({ nome: 'Armário aéreo', tipo: 'aereo', altura: alto, profundidade: 350, interior: 'portas', opcional: i > 0 })));
    return lista;
  },
  escritorio(L, A, tem) {
    const gav = L >= 1600 || tem('gavetas') ? 500 : 0, alto = Math.min(450, A - 1500);
    const lista: Novo[] = [{ nome: 'Mesa de trabalho', tipo: 'mesa', posicao: 0, largura: L - gav, altura: 750, profundidade: 650, interior: 'aberto' }];
    if (gav) lista.push({ nome: 'Gaveteiro', tipo: 'comoda', posicao: L - gav, largura: gav, altura: 750, profundidade: 600, interior: 'gavetas', opcional: !tem('gavetas') });
    if (alto >= 250) lista.push(...emLinha(0, dividir(L, 1100), (i) => ({ nome: i % 2 ? 'Nicho' : 'Armário aéreo', tipo: i % 2 ? 'nicho' : 'aereo', altura: alto, profundidade: 320, interior: i % 2 ? 'aberto' : 'portas', opcional: true })));
    return lista;
  },
};

/** Parte de um modelo do ambiente e ajusta os módulos às medidas e ao que foi pedido. */
export function montarProjeto({ tipo, largura, altura, itens = [], acabamento, cor, ferragem = 'amortecida', madeira, tampo, estilo }: Entrada): Projeto {
  const L = Math.max(largura, LARGURA_MINIMA[tipo]), A = Math.max(altura, 2000);
  const modulos = MODELOS[tipo](L, A, (i) => itens.includes(i)).map((m, i): Modulo => ({ id: `m${i + 1}`, parede: 'fundo', opcional: false, ...m }));
  // Nomes repetidos ganham número, para a pessoa saber qual está trocando.
  const nomes = modulos.map((m) => m.nome);
  modulos.forEach((m, i) => { if (nomes.filter((n) => n === nomes[i]).length > 1) m.nome += ` ${nomes.slice(0, i + 1).filter((n) => n === nomes[i]).length}`; });
  // No máximo quatro opcionais, para a trena continuar rápida.
  let opcionais = 0;
  for (const m of [...modulos].reverse()) if (m.opcional && ++opcionais > 4) m.opcional = false;
  // Sem escolha explícita, vale o que combina com o estilo pedido.
  const doEstilo = estilo ? ESTILO[estilo].materiais : {};
  const desenho: Desenho = {
    modulos, acabamento: acabamento ?? (cor ? 'laca' : doEstilo.acabamento ?? 'madeirado'), cor: cor ?? doEstilo.cor ?? 'verde', ferragem,
    madeira: madeira ?? doEstilo.madeira ?? 'freijo', tampo: tampo ?? doEstilo.tampo ?? 'quartzo', estilo: estilo ?? 'moderno',
  };
  return { ...desenho, original: structuredClone(desenho) };
}

/** Suspensos ficam acima do balcão: no vão entre os dois cabem mãos e panelas. */
export const elevacao = (m: Modulo) => (m.tipo === 'aereo' || (m.tipo === 'nicho' && m.altura < 700) ? 1450 : m.tipo === 'painel_tv' ? 500 : m.tipo === 'rack' ? 180 : 0);

/** Distância da parede do fundo, em milímetros. O 3D e a planta usam a mesma. */
export const recuo = (m: Modulo) => (m.tipo === 'ilha' ? 1550 : m.tipo === 'cama' ? 1150 : 0);

/** Módulos que se encostam na mesma altura não podem se sobrepor nem sair da parede. */
export function problemasDoProjeto(modulos: Modulo[], largura: number): string[] {
  const erros: string[] = [], fundo = modulos.filter((m) => m.parede === 'fundo' && m.tipo !== 'painel_tv');
  for (const m of modulos) if (m.posicao + m.largura > largura) erros.push(`${m.nome} passa da parede`);
  fundo.forEach((a, i) => fundo.slice(i + 1).forEach((b) => {
    const ladoALado = a.posicao + a.largura <= b.posicao || b.posicao + b.largura <= a.posicao;
    const empilhado = elevacao(a) >= elevacao(b) + b.altura || elevacao(b) >= elevacao(a) + a.altura;
    if (!ladoALado && !empilhado) erros.push(`${a.nome} e ${b.nome} se sobrepõem`);
  }));
  // O painel fica atrás do rack, mas uma estante alta não passa na frente dele.
  for (const p of modulos.filter((m) => m.tipo === 'painel_tv')) for (const m of fundo) if (elevacao(m) === 0 && m.altura > 1000 && p.posicao < m.posicao + m.largura && m.posicao < p.posicao + p.largura) erros.push(`${p.nome} e ${m.nome} se sobrepõem`);
  return erros;
}
/** A versão pedida pelo cliente, com a cor e o estilo que ele escolheu depois. */
export const desenhoCompleto = (p: Projeto): Desenho => ({ ...semOriginal(p.original), cor: p.cor, madeira: p.madeira, estilo: p.estilo });
export const semOriginal = ({ modulos, acabamento, cor, ferragem, madeira, tampo, estilo }: Desenho): Desenho => ({ modulos, acabamento, cor, ferragem, madeira, tampo, estilo });

/** Os pedidos que deram origem ao desenho, para refazê-lo em outra medida. */
export function itensDoDesenho({ modulos }: Desenho): ItemPedido[] {
  const tem = (t: Modulo['tipo']) => modulos.some((m) => m.tipo === t);
  return [
    ...(['ilha', 'torre', 'nicho', 'mesa', 'comoda', 'cama'] as const).filter(tem),
    ...(tem('painel_tv') ? ['painel' as const] : []), ...(modulos.some((m) => m.interior === 'gavetas') ? ['gavetas' as const] : []), ...(modulos.some((m) => m.equipamento === 'espelho') ? ['espelho' as const] : []),
  ];
}
/** Separa os itens que mudam o desenho dos que já vêm no modelo e dos que não cabem nesta parede. */
export function situacaoDosItens(entrada: Entrada, possiveis: ItemPedido[]) {
  const outros = (i: ItemPedido) => (entrada.itens ?? []).filter((x) => x !== i);
  const forma = (itens: ItemPedido[]) => montarProjeto({ ...entrada, itens }).modulos.map((m) => ({ ...m, opcional: false }));
  const mudam = possiveis.filter((i) => JSON.stringify(forma(outros(i))) !== JSON.stringify(forma([...outros(i), i])));
  const presentes = itensDoDesenho(montarProjeto(entrada)), fixos = possiveis.filter((i) => !mudam.includes(i));
  return { mudam, inclusos: fixos.filter((i) => presentes.includes(i)), naoCabem: fixos.filter((i) => !presentes.includes(i)) };
}
export const refazerProjeto = (d: Desenho, tipo: TipoAmbiente, largura: number, altura: number): Projeto =>
  montarProjeto({ tipo, largura, altura, itens: itensDoDesenho(d), acabamento: d.acabamento, cor: d.cor, ferragem: d.ferragem, madeira: d.madeira, tampo: d.tampo, estilo: d.estilo });
