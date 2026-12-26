/** Iniciais de uma pessoa. O nome inteiro fica para quem passa o mouse ou usa leitor de tela. */
export function Avatar({ iniciais, nome, className = '' }: { iniciais: string; nome: string; className?: string }) {
  return <span role="img" aria-label={nome} title={nome} className={`inline-grid size-7 shrink-0 place-items-center rounded-full border border-superficie bg-inverso text-xs font-semibold text-sobre-inverso ${className}`}>{iniciais}</span>;
}
