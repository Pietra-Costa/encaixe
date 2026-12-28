import type { Metadata } from 'next';
import { diaDe } from '@/dominio/datas';
import { SecaoAgenda, SecaoEquipe } from '@/secoes/SecaoAgenda';
import { carregar } from '@/servidor/espaco';

export const metadata: Metadata = { title: 'Agenda e equipe' };
const ehDia = (v: unknown): v is string => typeof v === 'string' && /^20\d{2}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

export default async function PaginaAgenda({ searchParams }: PageProps<'/agenda'>) {
  const { espaco, agora } = await carregar(), { inicio } = await searchParams;
  return (
    <main className="mx-auto grid grid-cols-1 max-w-7xl gap-8 px-4 py-6 sm:px-8 sm:py-8">
      <div><h1 className="text-2xl font-bold sm:text-3xl">Agenda e equipe</h1><p className="mt-1 text-texto-suave">Medições, entregas e montagens, com quem vai a cada casa.</p></div>
      <SecaoAgenda espaco={espaco} agora={agora} inicio={ehDia(inicio) ? inicio : diaDe(agora)} />
      <SecaoEquipe espaco={espaco} />
    </main>
  );
}
