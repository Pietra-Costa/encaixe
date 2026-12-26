import Link from 'next/link';
import { trocarPerfil } from '@/app/acoes';
import { Logo } from '@/componentes/marca/Logo';
import { Botao } from '@/componentes/ui/Botao';
import { PERFIS, type Perfil } from '@/dominio/perfil';

export function SecaoCabecalho({ perfil }: { perfil: Perfil }) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-borda bg-superficie px-4 py-3 sm:px-8">
      <Link href="/atendimento" aria-label="Encaixe, ir para o atendimento"><Logo /></Link>
      <form action={trocarPerfil} className="flex items-center gap-3">
        <span className="hidden sm:inline">{PERFIS[perfil].nome}</span>
        <Botao type="submit" variante="secundario" tamanho="compacto">Trocar perfil</Botao>
      </form>
    </header>
  );
}
