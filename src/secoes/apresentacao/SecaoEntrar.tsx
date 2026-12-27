'use client';

import { useRef } from 'react';
import { entrar } from '@/app/acoes/sessao';
import { COM_MOVIMENTO, gsap, useGSAP } from '@/componentes/apresentacao/gsap';
import { Botao } from '@/componentes/ui/Botao';
import { PERFIS } from '@/dominio/perfil';

/** As duas peças do logo chegam de lados opostos e se encaixam. */
export function SecaoEntrar() {
  const alvo = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(COM_MOVIMENTO, () => {
      const linha = gsap.timeline({ defaults: { ease: 'power2.out', duration: 1 }, scrollTrigger: { trigger: alvo.current, start: 'top 75%', end: 'top 5%', scrub: 0.5 } });
      linha.from('[data-parte=esquerda]', { xPercent: -110 }, 0).from('[data-parte=direita]', { xPercent: 110 }, 0);
    });
  }, { scope: alvo });
  return (
    <section ref={alvo} id="entrar" aria-labelledby="titulo-entrar" className="flex min-h-[calc(100dvh-4rem)] scroll-mt-16 flex-col items-center justify-center overflow-hidden bg-marca px-5 pt-16 pb-20 text-center sm:px-10">
      <div aria-hidden className="relative aspect-[100/64] w-52 sm:w-80">
        <svg data-parte="esquerda" viewBox="0 0 100 64" className="absolute inset-0 fill-current will-change-transform"><path d="M0 0H44V20L62 12V52L44 44V64H0Z" /></svg>
        <svg data-parte="direita" viewBox="0 0 100 64" className="absolute inset-0 fill-current will-change-transform"><path d="M48 0H100V64H48V50.5L66 58.5V5.5L48 13.5Z" /></svg>
      </div>
      <h2 id="titulo-entrar" className="mt-10 text-4xl leading-[1.02] font-extrabold tracking-[-0.04em] sm:text-7xl">Entre e atenda.</h2>
      <p className="mt-4 max-w-xl text-lg sm:text-xl">O CRM já abre com clientes, projetos e vendas de exemplo. Responda, monte um móvel e envie a proposta. Não precisa de senha.</p>
      <form action={entrar} className="mt-8 grid w-full max-w-xl gap-4 sm:grid-cols-2">
        {Object.entries(PERFIS).map(([id, { nome, papel }], i) => (
          <div key={id}>
            <Botao type="submit" name="perfil" value={id} variante={i ? 'secundario' : 'escolhido'} tamanho="grande" larguraTotal aria-describedby={`conheca-${id}`}>Entrar como {nome}</Botao>
            <p id={`conheca-${id}`} className="mt-1.5 text-sm">{papel}</p>
          </div>
        ))}
      </form>
      <p className="mt-12 text-sm">Demonstração com loja e clientes fictícios. Os canais de mensagem são simulados.</p>
    </section>
  );
}
