import { CircleUserRound } from 'lucide-react';
import Link from 'next/link';
import { recomecarDemonstracao, trocarPerfil } from '@/app/acoes/sessao';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { Navegacao, type AvisosDoMenu } from '@/componentes/crm/Navegacao';
import { Logo } from '@/componentes/marca/Logo';
import { Botao } from '@/componentes/ui/Botao';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { PERFIS, type Perfil } from '@/dominio/perfil';

function Perfil({ perfil, className }: { perfil: Perfil; className?: string }) {
  const { nome, papel } = PERFIS[perfil];
  return (
    <Dialogo titulo={`${nome}: ${papel.toLowerCase()}`} botao={<><CircleUserRound aria-hidden className="size-5" />{nome}</>} rotuloBotao={`Perfil de ${nome}: opções`} variante="inverso" tamanho="compacto" className={className}>
      <form action={trocarPerfil}><Botao type="submit" variante="secundario">Trocar de perfil</Botao></form>
      <h3 className="mt-6 font-bold">Recomeçar a demonstração</h3>
      <p className="mt-1 mb-3 text-texto-suave">Apaga o que você mudou e traz de volta os clientes de exemplo. Só afeta a sua cópia.</p>
      <FormularioAcao acao={recomecarDemonstracao} textoBotao="Apagar minhas mudanças e recomeçar" variante="perigo" irPara="/painel" />
    </Dialogo>
  );
}

export function SecaoMenu({ perfil, loja, avisos }: { perfil: Perfil; loja: string; avisos: AvisosDoMenu }) {
  return (
    <>
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between bg-inverso px-4 text-sobre-inverso [--foco:var(--marca)] lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:px-3 lg:py-5">
        <Link href="/painel" aria-label="Encaixe, ir para o painel" className="lg:px-3"><Logo /></Link>
        <Navegacao forma="lateral" avisos={avisos} className="mt-8 hidden lg:flex" />
        <p className="mt-auto hidden px-3 pb-2 text-sm lg:block">{loja}</p>
        <Perfil perfil={perfil} className="lg:justify-start" />
      </header>
      <Navegacao forma="rodape" avisos={avisos} className="fixed inset-x-0 bottom-0 z-20 h-16 bg-inverso [--foco:var(--marca)] lg:hidden print:hidden" />
    </>
  );
}
