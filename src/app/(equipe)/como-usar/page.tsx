import guia from '@dados/como-usar.json';
import type { Metadata } from 'next';
import { BotaoLink } from '@/componentes/ui/Botao';
import { VideoComPassos } from '@/componentes/ui/VideoComPassos';

export const metadata: Metadata = { title: 'Como usar' };

export default function PaginaComoUsar() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Como usar</h1>
          <p className="mt-1 text-texto-suave">Da primeira mensagem à venda fechada, em {Math.ceil(guia.duracao / 60)} minutos. Toque em um passo para ir direto a ele.</p>
        </div>
        <BotaoLink href="/atendimento">Começar pelo Atendimento</BotaoLink>
      </div>
      <VideoComPassos src="/como-usar/video.mp4" capa="/como-usar/capa.webp" legendas="/como-usar/legendas.vtt" titulo="Vídeo narrado: como usar o Encaixe" passos={guia.passos} />
    </main>
  );
}
