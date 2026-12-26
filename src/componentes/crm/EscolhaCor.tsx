import { CORES_LACA } from '@/dominio/materiais';
import type { Cor } from '@/esquemas/espaco';

export function EscolhaCor({ valor, aoMudar }: { valor: Cor; aoMudar: (c: Cor) => void }) {
  return (
    <div role="group" aria-label="Cor da laca" className="flex flex-wrap gap-1.5">
      {(Object.keys(CORES_LACA) as Cor[]).map((c) => (
        <button key={c} type="button" title={CORES_LACA[c].nome} aria-label={CORES_LACA[c].nome} aria-pressed={valor === c} onClick={() => aoMudar(c)} style={{ backgroundColor: CORES_LACA[c].hex }} className="size-9 cursor-pointer rounded-controle border-2 border-superficie outline outline-borda-campo aria-pressed:outline-3 aria-pressed:outline-texto" />
      ))}
    </div>
  );
}
