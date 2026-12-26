import { SecaoConversaEmCena } from '@/secoes/SecaoConversaEmCena';
import { SecaoEntrada } from '@/secoes/SecaoEntrada';

export default function PaginaEntrada() {
  return (
    <main className="flex flex-col-reverse lg:grid lg:grid-cols-[minmax(36rem,47%)_1fr]">
      <SecaoEntrada />
      <SecaoConversaEmCena />
    </main>
  );
}
