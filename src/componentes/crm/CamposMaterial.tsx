import type { ReactNode } from 'react';
import { Selecao } from '@/componentes/ui/Selecao';
import { ESTILO, TAMPO, usaCor } from '@/dominio/materiais';
import { ROTULO_ACABAMENTO } from '@/dominio/rotulos';
import type { Acabamento, Desenho, Estilo, Tampo } from '@/esquemas/espaco';
import { EscolhaCor, EscolhaMadeira } from './EscolhaCor';

export type Materiais = Pick<Desenho, 'acabamento' | 'cor' | 'madeira' | 'tampo' | 'estilo'>;
const nomes = <T extends string>(lista: Record<T, { nome: string }>) => Object.fromEntries(Object.entries<{ nome: string }>(lista).map(([k, v]) => [k, v.nome]));

/** Escolher um estilo já troca os materiais pelos que combinam. Depois, cada um pode mudar sozinho. */
export function CamposMaterial({ valor: v, comTampo, origens = {}, aoMudar }: { valor: Materiais; comTampo: boolean; /** De onde veio cada escolha. */ origens?: Partial<Record<keyof Materiais, ReactNode>>; aoMudar: (m: Partial<Materiais>) => void }) {
  return (
    <div className="grid gap-4">
      <Selecao rotulo="Estilo" required opcoes={nomes(ESTILO)} ajuda={origens.estilo ?? ESTILO[v.estilo].descricao} value={v.estilo} onChange={(e) => { const estilo = e.target.value as Estilo; aoMudar({ estilo, ...ESTILO[estilo].materiais }); }} />
      <div className={comTampo ? 'grid grid-cols-2 gap-3' : ''}>
        <Selecao rotulo="Acabamento" required ajuda={origens.acabamento} opcoes={ROTULO_ACABAMENTO} value={v.acabamento} onChange={(e) => aoMudar({ acabamento: e.target.value as Acabamento })} />
        {comTampo && <Selecao rotulo="Tampo" required ajuda={origens.tampo} opcoes={nomes(TAMPO)} value={v.tampo} onChange={(e) => aoMudar({ tampo: e.target.value as Tampo })} />}
      </div>
      {usaCor(v.acabamento) && <EscolhaCor valor={v.cor} ajuda={origens.cor} aoMudar={(cor) => aoMudar({ cor })} />}
      {v.acabamento === 'madeirado' && <EscolhaMadeira valor={v.madeira} ajuda={origens.madeira} aoMudar={(madeira) => aoMudar({ madeira })} />}
    </div>
  );
}
