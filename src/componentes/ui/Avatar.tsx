/** Iniciais de uma pessoa. O nome inteiro fica para quem passa o mouse ou usa leitor de tela. */
export function Avatar({ iniciais, nome, decorativo, className = '' }: { iniciais: string; nome: string; /** O nome já está escrito ao lado. */ decorativo?: boolean; className?: string }) {
  return <span {...(decorativo ? { 'aria-hidden': true } : { role: 'img', 'aria-label': nome, title: nome })} className={`inline-grid size-7 shrink-0 place-items-center rounded-full border border-superficie bg-avatar text-xs font-semibold text-texto ${className}`}>{iniciais}</span>;
}
