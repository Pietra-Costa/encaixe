'use client';

import { cva } from 'class-variance-authority';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ITENS = [['/atendimento', 'Atendimento'], ['/funil', 'Funil'], ['/clientes', 'Clientes']] as const;
const estiloItem = cva('flex h-full items-center border-b-4 border-t-4 border-t-transparent px-3 font-semibold', {
  variants: { atual: { true: 'border-b-marca', false: 'border-b-transparent text-texto-suave hover:text-texto' } },
});

export function Navegacao({ className = '' }: { className?: string }) {
  const caminho = usePathname();
  return (
    <nav aria-label="Principal" className={`flex ${className}`}>
      {ITENS.map(([href, nome]) => {
        const atual = caminho.startsWith(href);
        return <Link key={href} href={href} aria-current={atual ? 'page' : undefined} className={estiloItem({ atual })}>{nome}</Link>;
      })}
    </nav>
  );
}
