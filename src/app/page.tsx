import type { Metadata } from 'next';
import { SecaoConversaEmCena } from '@/secoes/SecaoConversaEmCena';
import { SecaoEntrada } from '@/secoes/SecaoEntrada';

// Só a entrada e a apresentação levam a prévia do Encaixe. O link do cliente é da loja.
export const metadata: Metadata = { openGraph: { title: 'Encaixe, o CRM da loja de planejados', description: 'A conversa do cliente vira projeto 3D e proposta.', images: ['/previa.jpg'], locale: 'pt_BR', type: 'website' } };

export default function PaginaEntrada() {
  return (
    <main className="flex flex-col-reverse lg:grid lg:grid-cols-[minmax(36rem,47%)_1fr]">
      <SecaoEntrada />
      <SecaoConversaEmCena />
    </main>
  );
}
