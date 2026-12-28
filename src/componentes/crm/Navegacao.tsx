'use client';

import { cva } from 'class-variance-authority';
import { CalendarDays, CirclePlay, Columns3, Ellipsis, LayoutDashboard, MessagesSquare, Package, Presentation, Store, Users, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { JanelaDialogo } from '@/componentes/ui/Dialogo';

/** Quantos itens pedem atenção em cada página. */
export type AvisosDoMenu = Record<string, { quantos: number; oque: string }>;
type Item = { href: string; nome: string; Icone: LucideIcon };
const DO_DIA: Item[] = [
  { href: '/painel', nome: 'Painel', Icone: LayoutDashboard }, { href: '/atendimento', nome: 'Atendimento', Icone: MessagesSquare },
  { href: '/funil', nome: 'Funil', Icone: Columns3 }, { href: '/clientes', nome: 'Clientes', Icone: Users },
];
const DA_OFICINA: Item[] = [
  { href: '/materiais', nome: 'Materiais', Icone: Package }, { href: '/agenda', nome: 'Agenda e equipe', Icone: CalendarDays }, { href: '/loja', nome: 'Minha loja', Icone: Store },
];
const SOBRE: Item[] = [{ href: '/conheca', nome: 'Conheça o Encaixe', Icone: Presentation }, { href: '/como-usar', nome: 'Como usar', Icone: CirclePlay }];
const estiloItem = cva('relative flex items-center font-semibold transition-colors', {
  variants: {
    forma: { lateral: 'min-h-11 gap-3 rounded-controle px-3 group-data-[menu=fechado]/menu:justify-center', rodape: 'min-w-0 flex-1 flex-col justify-center gap-0.5 text-xs', janela: 'gap-3 rounded-controle border border-borda px-4 py-3.5' },
    atual: { true: '', false: '' },
  },
  compoundVariants: [
    { forma: 'lateral', atual: true, className: 'bg-marca-suave' }, { forma: 'rodape', atual: true, className: 'text-texto [&>svg]:rounded-full [&>svg]:bg-marca [&>svg]:p-0.5' }, { forma: 'janela', atual: true, className: 'border-marca bg-marca-suave' },
    { forma: ['lateral', 'rodape'], atual: false, className: 'text-texto-suave hover:bg-superficie-suave hover:text-texto' }, { forma: 'janela', atual: false, className: 'hover:bg-superficie-suave' },
  ],
});
const ehAtual = (caminho: string, href: string) => caminho.startsWith(href) || (href === '/clientes' && caminho.startsWith('/pedidos'));

function Bolinha({ aviso, rodape }: { aviso?: AvisosDoMenu[string]; rodape: boolean }) {
  if (!aviso?.quantos) return null;
  return <span className={`rounded-full bg-alerta px-1.5 text-xs leading-5 text-sobre-estado tabular-nums ${rodape ? 'absolute top-1 left-[calc(50%+0.4rem)]' : 'ml-auto group-data-[menu=fechado]/menu:absolute group-data-[menu=fechado]/menu:top-0 group-data-[menu=fechado]/menu:right-0'}`}>{aviso.quantos}<span className="sr-only"> {aviso.oque}</span></span>;
}

/** No celular cabem cinco: o que é da oficina fica em "Mais". */
export function Navegacao({ forma, avisos, className = '' }: { forma: 'lateral' | 'rodape'; avisos: AvisosDoMenu; className?: string }) {
  const caminho = usePathname(), [mais, setMais] = useState(false), rodape = forma === 'rodape';
  const link = ({ href, nome, Icone }: Item, como: 'lateral' | 'rodape' | 'janela', aoIr?: () => void) => {
    const atual = ehAtual(caminho, href);
    return (
      <Link key={href} href={href} onClick={aoIr} aria-current={atual ? 'page' : undefined} title={como === 'lateral' ? nome : undefined} className={estiloItem({ forma: como, atual })}>
        <Icone aria-hidden className="size-5 shrink-0" />
        <span className={`max-w-full truncate ${como === 'lateral' ? 'group-data-[menu=fechado]/menu:sr-only' : ''}`}>{nome}</span>
        <Bolinha aviso={avisos[href]} rodape={como === 'rodape'} />
      </Link>
    );
  };
  return (
    <nav aria-label="Principal" className={`flex ${rodape ? '' : 'flex-col gap-1'} ${className}`}>
      {DO_DIA.map((i) => link(i, forma))}
      {rodape ? (
        <button type="button" aria-haspopup="dialog" onClick={() => setMais(true)} className={estiloItem({ forma, atual: DA_OFICINA.some((i) => ehAtual(caminho, i.href)) })}><Ellipsis aria-hidden className="size-5" />Mais<Bolinha aviso={DA_OFICINA.map((i) => avisos[i.href]).find((a) => a?.quantos)} rodape /></button>
      ) : <div className="mt-3 grid gap-1 border-t border-borda pt-3">{DA_OFICINA.map((i) => link(i, forma))}<div className="mt-2 grid gap-1 border-t border-borda pt-3">{SOBRE.map((i) => link(i, forma))}</div></div>}
      {mais && <JanelaDialogo titulo="Mais" aoFechar={() => setMais(false)}><div className="grid gap-2">{[...DA_OFICINA, ...SOBRE].map((i) => link(i, 'janela', () => setMais(false)))}</div></JanelaDialogo>}
    </nav>
  );
}
