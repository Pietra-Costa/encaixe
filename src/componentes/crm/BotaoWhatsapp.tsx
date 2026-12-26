'use client';

import { Botao } from '@/componentes/ui/Botao';

/** RN-35: prepara a mensagem. Quem escolhe o contato e envia é a pessoa. */
export function BotaoWhatsapp({ texto, caminho }: { texto: string; caminho: string }) {
  return <Botao variante="secundario" tamanho="compacto" onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${new URL(caminho, location.origin).href}`)}`, '_blank', 'noopener')}>Abrir no WhatsApp</Botao>;
}
