import type { Metadata } from 'next';
import Link from 'next/link';
import loja from '@dados/loja.json';
import { Logo } from '@/componentes/marca/Logo';
import { TemaLoja } from '@/componentes/marca/TemaLoja';
import { SecaoVitrine } from '@/secoes/SecaoVitrine';

export const metadata: Metadata = { title: 'Componentes' };

export default function PaginaComponentes() {
  return (
    <main>
      <header className="bg-inverso px-5 py-8 text-sobre-inverso sm:px-8">
        <Link href="/" aria-label="Encaixe, ir para o início"><Logo /></Link>
        <p className="mt-6 max-w-2xl font-titulo text-3xl leading-tight font-bold sm:text-4xl">As mesmas peças, em duas marcas.</p>
        <p className="mt-3 max-w-2xl">Os dois lados usam o mesmo código. Só os tokens de cor mudam.</p>
      </header>
      <div className="grid lg:grid-cols-2">
        <SecaoVitrine titulo="Encaixe" />
        <TemaLoja marca={loja} className="border-t border-borda lg:border-t-0 lg:border-l"><SecaoVitrine titulo={loja.nome} /></TemaLoja>
      </div>
    </main>
  );
}
