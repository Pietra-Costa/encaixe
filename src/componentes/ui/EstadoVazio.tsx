import type { ReactNode } from 'react';

export function EstadoVazio({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="rounded-cartao bg-superficie-suave px-5 py-8 text-center">
      <p className="font-semibold">{titulo}</p>
      {children && <div className="mt-1 text-texto-suave">{children}</div>}
    </div>
  );
}
