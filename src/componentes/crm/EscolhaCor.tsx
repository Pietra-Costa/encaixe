import { CORES_LACA, MADEIRA } from '@/dominio/materiais';
import type { ReactNode } from 'react';
import type { Cor, Madeira } from '@/esquemas/espaco';

type Props<T extends string> = { rotulo: string; opcoes: Record<T, { nome: string; hex: string }>; valor: T; aoMudar: (v: T) => void; ajuda?: ReactNode };

function Amostras<T extends string>({ rotulo, opcoes, valor, aoMudar, ajuda }: Props<T>) {
  return (
    <div role="group" aria-label={rotulo}>
      <p className="mb-1.5 font-semibold">{rotulo}: <span className="font-normal">{opcoes[valor].nome}</span></p>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(opcoes) as T[]).map((o) => (
          <button key={o} type="button" title={opcoes[o].nome} aria-label={opcoes[o].nome} aria-pressed={valor === o} onClick={() => aoMudar(o)} style={{ backgroundColor: opcoes[o].hex }} className="size-9 cursor-pointer rounded-controle border-2 border-superficie outline outline-borda-campo aria-pressed:outline-3 aria-pressed:outline-texto" />
        ))}
      </div>
      {ajuda && <p className="mt-1.5 text-sm break-words text-texto-suave">{ajuda}</p>}
    </div>
  );
}
export const EscolhaCor = ({ valor, aoMudar, ajuda }: Omit<Props<Cor>, 'rotulo' | 'opcoes'>) => <Amostras rotulo="Cor" opcoes={CORES_LACA} valor={valor} aoMudar={aoMudar} ajuda={ajuda} />;
export const EscolhaMadeira = ({ valor, aoMudar, ajuda }: Omit<Props<Madeira>, 'rotulo' | 'opcoes'>) => <Amostras rotulo="Madeira" opcoes={MADEIRA} valor={valor} aoMudar={aoMudar} ajuda={ajuda} />;
