import { HEX } from '@/dominio/materiais';
import { elevacao } from '@/dominio/projeto';
import type { Desenho } from '@/esquemas/espaco';
import { Frentes } from './Frentes';

/** Vista de frente dos mesmos módulos do 3D. Leve o bastante para listas e para impressão. */
export function Miniatura({ desenho, largura, className = '', titulo, centralizada = false }: { desenho: Desenho; largura: number; className?: string; titulo?: string; /** Em quadros altos, o móvel fica no meio em vez de encostado embaixo. */ centralizada?: boolean }) {
  const L = Math.max(largura, 2600), folga = 260, x0 = (L - largura) / 2, alto = L * 0.62 + 250, fundo = desenho.modulos.filter((m) => m.parede === 'fundo'), frente = desenho.modulos.filter((m) => m.parede === 'centro');
  const y0 = -Math.max(alto - 330, 2450);
  return (
    <svg viewBox={`${-folga} ${y0} ${L + folga * 2} ${-y0 + 330}`} preserveAspectRatio={centralizada ? 'xMidYMid meet' : 'xMidYMax meet'} role={titulo ? 'img' : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true} className={`block ${className}`}>
      <rect x={-9000} y={-9000} width={18000} height={9000} fill={HEX.parede} /><rect x={-9000} y={0} width={18000} height={9000} fill={HEX.piso} />
      {[...fundo].sort((a, b) => Number(b.tipo === 'painel_tv') - Number(a.tipo === 'painel_tv')).map((m) => <Frentes key={m.id} m={m} x={x0 + m.posicao} y={-elevacao(m) - m.altura} desenho={desenho} />)}
      <g transform="translate(0 190)">{frente.map((m) => <Frentes key={m.id} m={m} x={x0 + m.posicao} y={-m.altura} desenho={desenho} />)}</g>
    </svg>
  );
}
