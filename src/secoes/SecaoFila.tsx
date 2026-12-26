import { cva } from 'class-variance-authority';
import { ClipboardPaste } from 'lucide-react';
import Link from 'next/link';
import { colarConversa } from '@/app/acoes/atendimento';
import { FormularioColar } from '@/componentes/crm/FormularioColar';
import { Avatar } from '@/componentes/ui/Avatar';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { acharCliente } from '@/dominio/base';
import { filaDeAtendimento, type ItemDaFila } from '@/dominio/conversa';
import { diaDe, formatarDia, formatarEspera } from '@/dominio/datas';
import { iniciais } from '@/dominio/equipe';
import { ROTULO_CANAL } from '@/dominio/rotulos';
import type { Espaco } from '@/esquemas/espaco';

const CANAIS_COM_TEXTO = { whatsapp: ROTULO_CANAL.whatsapp, instagram: ROTULO_CANAL.instagram, facebook: ROTULO_CANAL.facebook, email: ROTULO_CANAL.email };
const estiloItem = cva('flex items-center gap-3 rounded-controle px-3 py-2.5 transition-colors', {
  variants: { aberto: { true: 'bg-superficie-suave', false: 'hover:bg-superficie-suave' } },
});

function Grupo({ titulo, itens, espaco, agora, abertoId }: { titulo: string; itens: ItemDaFila[]; espaco: Espaco; agora: Date; abertoId?: string }) {
  if (!itens.length) return null;
  return (
    <section aria-label={titulo} className="mb-4">
      <h2 className="px-3 pb-1 font-sans text-sm font-semibold text-texto-suave">{titulo} <span className="font-normal tabular-nums">{itens.length}</span></h2>
      <ul>
        {itens.map(({ clienteId, ultima, esperaDesde }) => {
          const { nome } = acharCliente(espaco, clienteId);
          return (
            <li key={clienteId}>
              <Link href={`/atendimento?cliente=${clienteId}`} aria-current={abertoId === clienteId ? 'true' : undefined} className={estiloItem({ aberto: abertoId === clienteId })}>
                <Avatar iniciais={iniciais(nome)} nome={nome} decorativo className="size-10 text-sm" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate font-semibold">{nome}</span>
                    <span className={`shrink-0 text-sm tabular-nums ${esperaDesde ? 'font-semibold text-alerta' : 'text-texto-suave'}`}>
                      {esperaDesde ? <><span className="sr-only">espera há </span>{formatarEspera(esperaDesde, agora)}</> : ultima && formatarDia(diaDe(new Date(ultima.data)), diaDe(agora))}
                    </span>
                  </span>
                  <span className="block truncate text-sm text-texto-suave">{ultima?.texto ?? 'Ainda sem mensagens'}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** RN-64: quem espera vem primeiro, em um grupo próprio. */
export function SecaoFila({ espaco, agora, abertoId, className = '' }: { espaco: Espaco; agora: Date; abertoId?: string; className?: string }) {
  const fila = filaDeAtendimento(espaco), comum = { espaco, agora, abertoId };
  return (
    <section aria-labelledby="titulo-fila" className={`min-w-0 flex-col bg-superficie ${className}`}>
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 pr-3 pl-6">
        <h1 id="titulo-fila" className="text-xl font-bold">Atendimento</h1>
        <Dialogo titulo="Colar uma conversa" botao={<><ClipboardPaste aria-hidden className="size-4" />Colar</>} rotuloBotao="Colar conversa" variante="secundario" tamanho="compacto">
          <p className="mb-4 text-texto-suave">Conversou pelo celular? Cole aqui. O Encaixe guarda as mensagens e já monta o primeiro projeto.</p>
          <FormularioColar acao={colarConversa} loja={espaco.loja.nome} canais={CANAIS_COM_TEXTO} clientes={Object.fromEntries([...espaco.clientes].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).map((c) => [c.id, c.nome]))} />
        </Dialogo>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-2">
        <Grupo titulo="Esperando resposta" itens={fila.filter((f) => f.esperaDesde)} {...comum} />
        <Grupo titulo="Em dia" itens={fila.filter((f) => !f.esperaDesde)} {...comum} />
      </div>
    </section>
  );
}
