'use client';

import { cva } from 'class-variance-authority';
import { Columns3, LayoutDashboard, MessagesSquare, Store, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ITENS = [
  { href: '/painel', nome: 'Painel', Icone: LayoutDashboard }, { href: '/atendimento', nome: 'Atendimento', Icone: MessagesSquare },
  { href: '/funil', nome: 'Funil', Icone: Columns3 }, { href: '/clientes', nome: 'Clientes', Icone: Users }, { href: '/loja', nome: 'Minha loja', Icone: Store },
] as const;
const estiloItem = cva('relative flex items-center font-semibold transition-colors', {
  variants: {
    forma: { lateral: 'gap-3 rounded-controle px-3 py-2.5', rodape: 'min-w-0 flex-1 flex-col justify-center gap-0.5 text-xs' },
    atual: { true: 'bg-marca text-texto', false: 'text-sobre-inverso hover:bg-inverso-suave' },
  },
  compoundVariants: [{ forma: 'rodape', atual: true, className: 'bg-inverso-suave text-marca' }],
});

export function Navegacao({ forma, esperando, className = '' }: { forma: 'lateral' | 'rodape'; esperando: number; className?: string }) {
  const caminho = usePathname();
  return (
    <nav aria-label="Principal" className={`flex ${forma === 'lateral' ? 'flex-col gap-1' : ''} ${className}`}>
      {ITENS.map(({ href, nome, Icone }) => {
        const atual = caminho.startsWith(href) || (href === '/clientes' && caminho.startsWith('/pedidos'));
        return (
          <Link key={href} href={href} aria-current={atual ? 'page' : undefined} className={estiloItem({ forma, atual })}>
            <Icone aria-hidden className="size-5 shrink-0" />
            <span className="truncate">{nome}</span>
            {href === '/atendimento' && esperando > 0 && (
              <span className={`rounded-full bg-alerta px-1.5 text-xs leading-5 text-sobre-estado tabular-nums ${forma === 'lateral' ? 'ml-auto' : 'absolute top-1 left-[calc(50%+0.4rem)]'}`}>{esperando}<span className="sr-only"> esperando resposta</span></span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
