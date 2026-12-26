import { BotaoLink } from '@/componentes/ui/Botao';

export default function NaoEncontrada() {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-start px-6">
      <h1 className="text-4xl font-bold">Esta página não existe.</h1>
      <p className="mt-3 text-lg">O endereço pode ter mudado ou estar incompleto.</p>
      <BotaoLink href="/" className="mt-6">Ir para o início</BotaoLink>
    </main>
  );
}
