import { CircleUserRound } from 'lucide-react';
import Link from 'next/link';
import { recomecarDemonstracao, trocarPerfil } from '@/app/acoes/sessao';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { BotaoMenu } from '@/componentes/crm/MenuRecolhivel';
import { Navegacao, type AvisosDoMenu } from '@/componentes/crm/Navegacao';
import { Logo } from '@/componentes/marca/Logo';
import { Botao } from '@/componentes/ui/Botao';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { PERFIS, type Perfil } from '@/dominio/perfil';

const SO_ABERTO = 'lg:group-data-[menu=fechado]/menu:hidden';

function Perfil({ perfil, loja, className }: { perfil: Perfil; loja: string; className?: string }) {
  const { nome, papel } = PERFIS[perfil];
  return (
    <Dialogo titulo={`${nome}: ${papel.toLowerCase()}`} botao={<><CircleUserRound aria-hidden className="size-5 shrink-0" /><span className={`text-left ${SO_ABERTO}`}><span className="block leading-tight">{nome}</span><span className="hidden text-xs font-normal text-texto-suave lg:block">{loja}</span></span></>} rotuloBotao={`Perfil de ${nome}: opções`} variante="discreto" tamanho="compacto" className={className}>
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
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-borda bg-superficie px-4 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:border-r lg:border-b-0 lg:px-3 lg:py-4 print:hidden">
        <div className="flex items-center justify-between lg:group-data-[menu=fechado]/menu:justify-center">
          <Link href="/painel" aria-label="Encaixe, ir para o painel" className={`lg:px-3 ${SO_ABERTO}`}><Logo /></Link>
          <div className="hidden lg:block"><BotaoMenu /></div>
        </div>
        <Navegacao forma="lateral" avisos={avisos} className="mt-6 hidden lg:flex" />
        <Perfil perfil={perfil} loja={loja} className="lg:mt-auto lg:min-h-12 lg:justify-start lg:group-data-[menu=fechado]/menu:justify-center" />
      </header>
      <Navegacao forma="rodape" avisos={avisos} className="fixed inset-x-0 bottom-0 z-20 h-16 border-t border-borda bg-superficie lg:hidden print:hidden" />
    </>
  );
}
