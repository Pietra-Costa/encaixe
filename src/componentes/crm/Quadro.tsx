import { Miniatura } from '@/componentes/movel/Miniatura';
import type { Desenho } from '@/esquemas/espaco';

/** A imagem do projeto, ou a parede vazia esperando por ele. */
export function Quadro({ movel, vazio = 'Sem projeto ainda', className = '' }: { movel?: { desenho: Desenho; largura: number }; vazio?: string; className?: string }) {
  return movel
    ? <Miniatura desenho={movel.desenho} largura={movel.largura} className={`w-full ${className}`} />
    : <div className={`grid w-full place-items-center border-b border-dashed border-borda-campo bg-superficie-suave px-3 text-center text-sm text-texto-suave ${className}`}>{vazio}</div>;
}
