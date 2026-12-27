import Link from 'next/link';
import { Logo } from '@/componentes/marca/Logo';
import { BotaoLink } from '@/componentes/ui/Botao';

export function SecaoTopo({ dentroDoCrm }: { dentroDoCrm: boolean }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-borda bg-fundo px-5 sm:px-10">
      <Link href="/conheca" aria-label="Encaixe, início da apresentação"><Logo /></Link>
      {dentroDoCrm ? <BotaoLink href="/painel" variante="escolhido" tamanho="compacto">Voltar ao CRM</BotaoLink> : <BotaoLink href="#entrar" variante="escolhido" tamanho="compacto">Entrar no CRM</BotaoLink>}
    </header>
  );
}
