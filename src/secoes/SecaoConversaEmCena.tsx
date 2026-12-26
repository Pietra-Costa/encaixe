import Image from 'next/image';

const MENSAGENS = [
  { canal: 'Instagram', texto: 'Quanto fica uma cozinha de 3,20 m?', posicao: 'top-[8%] left-[24%]' },
  { canal: 'WhatsApp', texto: 'Queria muito uma ilha', posicao: 'right-[6%] bottom-[13%]' },
  { canal: 'E-mail', texto: 'Tenho uns 15 mil', posicao: 'top-[21%] right-[6%]' },
];

/** Mostra a ideia do produto: os pedidos soltos e o móvel que nasce deles. */
export function SecaoConversaEmCena() {
  return (
    <section aria-label="Exemplo: a conversa da Ana virou uma cozinha" className="relative h-[36dvh] min-h-68 overflow-hidden lg:-ml-20 lg:h-dvh">
      <Image src="/cozinha-ana.webp" alt="Cozinha verde em 3D, com ilha de madeira ripada, feita com os módulos do Encaixe" fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover object-[52%_40%]" />
      {/* No celular, a cozinha aparece inteira, sem balões por cima. */}
      <ul className="hidden lg:block">
        {MENSAGENS.map(({ canal, texto, posicao }) => (
          <li key={canal} className={`absolute max-w-64 rounded-cartao rounded-bl-none bg-superficie px-4 py-2.5 ${posicao}`}>
            <span className="block text-sm text-texto-suave">{canal}</span>
            <span className="font-semibold">{texto}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
