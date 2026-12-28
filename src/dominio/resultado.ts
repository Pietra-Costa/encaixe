/** Resposta de toda ação do servidor para a tela. */
export type Resultado =
  | { ok: true; id?: string }
  | { ok: false; erro: string; faltas?: string[]; duplicadoId?: string; precisaMotivo?: boolean; /** O que falta se resolve na tela da proposta. */ naProposta?: boolean };
