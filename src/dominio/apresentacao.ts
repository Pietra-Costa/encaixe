import type { Canal, Desenho, Loja } from '@/esquemas/espaco';
import { precoDoDesenho } from './preco';
import { montarProjeto, type ItemPedido } from './projeto';
import { degrausDaTrena, versaoPara } from './trena';

/** Uma fala da Ana e o que ela muda na cozinha. `trecho` é a parte que o Encaixe marca. */
export type PassoDaConversa = { canal: Canal; antes: string; trecho: string; depois: string; efeito: string; desenho: Desenho; preco: number };

const LARGURA = 3200, ALTURA = 2600, VALOR_DA_ANA = 1_500_000;

/** A história da página de apresentação, feita com as mesmas regras de projeto, preço e trena do CRM. */
export function conversaDaAna(loja: Loja): PassoDaConversa[] {
  const montar = (itens: ItemPedido[]) => montarProjeto({ tipo: 'cozinha', largura: LARGURA, altura: ALTURA, itens, acabamento: 'laca', cor: 'verde', tampo: 'quartzo' });
  const pronto = (desenho: Desenho) => ({ desenho, preco: precoDoDesenho(desenho, loja) });
  const completa = montar(['ilha', 'gavetas']), justa = versaoPara(degrausDaTrena(completa, loja, ['ilha']), VALOR_DA_ANA);
  return [
    { canal: 'instagram', antes: 'Quanto fica uma ', trecho: 'cozinha de 3,20 m', depois: '?', efeito: 'A medida vira parede e armários', ...pronto(montar([])) },
    { canal: 'whatsapp', antes: 'Queria muito ', trecho: 'uma ilha', depois: ', sempre foi meu sonho', efeito: 'A ilha entra no projeto', ...pronto(montar(['ilha'])) },
    { canal: 'whatsapp', antes: 'E ', trecho: 'gavetas grandes', depois: ' perto do fogão', efeito: 'Os gavetões ficam ao lado do cooktop', ...pronto(completa) },
    { canal: 'email', antes: 'Tenho ', trecho: 'uns 15 mil', depois: ' para gastar', efeito: 'A trena ajusta o projeto e a ilha fica', desenho: justa!.degrau.desenho, preco: justa!.degrau.preco },
  ];
}
