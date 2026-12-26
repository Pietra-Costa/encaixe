import { CORES_LACA, MADEIRA } from '@/dominio/materiais';
import type { Cor, Madeira } from '@/esquemas/espaco';

type Props<T extends string> = { rotulo: string; opcoes: Record<T, { nome: string; hex: string }>; valor: T; aoMudar: (v: T) => void };

function Amostras<T extends string>({ rotulo, opcoes, valor, aoMudar }: Props<T>) {
  return (
    <div role="group" aria-label={rotulo}>
      <p className="mb-1.5 font-semibold">{rotulo}: <span className="font-normal">{opcoes[valor].nome}</span></p>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(opcoes) as T[]).map((o) => (
          <button key={o} type="button" title={opcoes[o].nome} aria-label={opcoes[o].nome} aria-pressed={valor === o} onClick={() => aoMudar(o)} style={{ backgroundColor: opcoes[o].hex }} className="size-9 cursor-pointer rounded-controle border-2 border-superficie outline outline-borda-campo aria-pressed:outline-3 aria-pressed:outline-texto" />
        ))}
      </div>
    </div>
  );
}
export const EscolhaCor = ({ valor, aoMudar }: { valor: Cor; aoMudar: (c: Cor) => void }) => <Amostras rotulo="Cor" opcoes={CORES_LACA} valor={valor} aoMudar={aoMudar} />;
export const EscolhaMadeira = ({ valor, aoMudar }: { valor: Madeira; aoMudar: (m: Madeira) => void }) => <Amostras rotulo="Madeira" opcoes={MADEIRA} valor={valor} aoMudar={aoMudar} />;
