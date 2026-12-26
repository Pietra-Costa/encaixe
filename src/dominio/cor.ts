/** Contraste mínimo adotado para texto (WCAG AA). */
export const CONTRASTE_MINIMO = 4.5;

const REFERENCIA = { branco: '#FFFFFF', grafite: '#1E2326', preto: '#000000' } as const;
export type CorDeTexto = keyof typeof REFERENCIA;

function luminancia(hex: string): number {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`Cor inválida: ${hex}`);
  const canal = (inicio: number) => {
    const v = parseInt(hex.slice(inicio, inicio + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5);
}

export function contraste(a: string, b: string): number {
  const [la, lb] = [luminancia(a), luminancia(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Escolhe um texto legível sobre qualquer cor de fundo. O preto cobre os tons médios. */
export function textoSobre(fundo: string): CorDeTexto {
  if (contraste(fundo, REFERENCIA.branco) >= CONTRASTE_MINIMO) return 'branco';
  if (contraste(fundo, REFERENCIA.grafite) >= CONTRASTE_MINIMO) return 'grafite';
  return 'preto';
}
