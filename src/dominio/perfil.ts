export const PERFIS = {
  rute: { nome: 'Rute', papel: 'Atende e vende' },
  nivaldo: { nome: 'Nivaldo', papel: 'Dono, define preços' },
} as const;

export type Perfil = keyof typeof PERFIS;

export function ehPerfil(valor: unknown): valor is Perfil {
  return typeof valor === 'string' && Object.hasOwn(PERFIS, valor);
}
