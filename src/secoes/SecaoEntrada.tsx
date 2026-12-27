import { Play } from 'lucide-react';
import { entrar } from '@/app/acoes/sessao';
import { Logo } from '@/componentes/marca/Logo';
import { Botao, BotaoLink } from '@/componentes/ui/Botao';
import { PERFIS } from '@/dominio/perfil';

export function SecaoEntrada() {
  return (
    <section className="peca-entrada relative z-10 -mt-10 flex flex-col justify-between gap-7 bg-marca px-6 pt-16 pb-8 text-texto sm:px-10 lg:mt-0 lg:min-h-dvh lg:py-12 lg:pr-32 lg:pl-16">
      <Logo tamanho="grande" umaCor />
      <div className="max-w-lg">
        <h1 className="text-[2.4rem] leading-[1.02] font-extrabold tracking-[-0.035em] sm:text-6xl lg:text-[clamp(2.75rem,3.9vw,4rem)]">
          <span className="block">A conversa entra.</span> <span className="block">O móvel aparece.</span>
        </h1>
        <p className="mt-4 text-lg sm:mt-5 sm:text-xl">
          O CRM da loja de planejados que junta as mensagens do cliente e as transforma em projeto 3D e proposta.
        </p>
        <form action={entrar} className="mt-6 sm:mt-8">
          <p id="escolha" className="mb-3 font-semibold">Quem está usando?</p>
          <div role="group" aria-labelledby="escolha" className="grid gap-3 sm:grid-cols-2">
            {Object.entries(PERFIS).map(([id, { nome, papel }]) => (
              <div key={id}>
                <Botao type="submit" name="perfil" value={id} variante="secundario" larguraTotal aria-describedby={`papel-${id}`}>
                  Entrar como {nome}
                </Botao>
                <p id={`papel-${id}`} className="mt-1.5 text-sm">{papel}</p>
              </div>
            ))}
          </div>
        </form>
        <BotaoLink href="/conheca" variante="escolhido" className="mt-6"><Play aria-hidden className="size-4" />Conheça o Encaixe em 2 minutos</BotaoLink>
      </div>
      <p className="text-sm">Demonstração com dados fictícios. Não precisa de senha.</p>
    </section>
  );
}
