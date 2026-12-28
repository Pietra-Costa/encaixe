import { cva } from 'class-variance-authority';
import { ArrowLeft, SendHorizontal } from 'lucide-react';
import { enviarMensagem, responderComoCliente } from '@/app/acoes/atendimento';
import { CampoResposta } from '@/componentes/crm/CampoResposta';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { RespostasProntas } from '@/componentes/crm/RespostasProntas';
import { Aviso } from '@/componentes/ui/Aviso';
import { BotaoLink } from '@/componentes/ui/Botao';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { EstadoVazio } from '@/componentes/ui/EstadoVazio';
import { BotaoGaveta } from '@/componentes/ui/Gaveta';
import { RolagemNoFim } from '@/componentes/ui/RolagemNoFim';
import { Selecao } from '@/componentes/ui/Selecao';
import { acharCliente } from '@/dominio/base';
import { conversaDe, pedidoAtual } from '@/dominio/conversa';
import { diaDe, formatarDia, formatarHora } from '@/dominio/datas';
import { passoPrincipal } from '@/dominio/painel';
import { propostaVisivel, ROTULO_PROPOSTA, situacaoProposta } from '@/dominio/proposta';
import { mensagemDeRetomada } from '@/dominio/retomada';
import { ROTULO_AUTOR, ROTULO_CANAL } from '@/dominio/rotulos';
import type { Espaco } from '@/esquemas/espaco';

const estiloBalao = cva('max-w-[82%] rounded-cartao px-4 py-2.5', {
  variants: { lado: { cliente: 'justify-self-start rounded-bl-sm bg-superficie-suave', loja: 'justify-self-end rounded-br-sm bg-marca-suave' } },
});
const CANAIS_DE_TEXTO = { whatsapp: ROTULO_CANAL.whatsapp, instagram: ROTULO_CANAL.instagram, facebook: ROTULO_CANAL.facebook, email: ROTULO_CANAL.email };
const RESPOSTAS = { antes: ['A parede tem 2,60 m de altura', 'Pode me mandar uma ideia de valor?', 'Vou medir e já te falo'], depois: ['Gostei! Podemos conversar?', 'Ficou um pouco acima do que eu queria', 'Dá para trocar a cor?'] };

/** RN-36, RN-61 e RN-65. O dia e o canal aparecem uma vez, só quando mudam. */
export function SecaoConversa({ espaco, clienteId, agora, className = '' }: { espaco: Espaco; clienteId: string; agora: Date; className?: string }) {
  const cliente = acharCliente(espaco, clienteId), conversa = conversaDe(espaco, clienteId), pedido = pedidoAtual(espaco, clienteId), nome = cliente.nome.split(' ')[0]!;
  const hoje = diaDe(agora), passo = pedido && passoPrincipal(espaco, pedido);
  const ultimoCanal = conversa.findLast((m) => m.canal in CANAIS_DE_TEXTO)?.canal ?? (cliente.whatsapp ? 'whatsapp' : 'email');
  const proposta = pedido && propostaVisivel(espaco, pedido.id);
  return (
    <section aria-labelledby="titulo-conversa" className={`min-w-0 flex-col bg-superficie ${className}`}>
      <div className="flex h-16 shrink-0 items-center gap-2 border-b border-borda px-3 sm:px-6">
        <BotaoLink href="/atendimento" variante="discreto" tamanho="icone" aria-label="Voltar para a lista" className="lg:hidden"><ArrowLeft aria-hidden className="size-5" /></BotaoLink>
        <div className="mr-auto min-w-0">
          <h2 id="titulo-conversa" className="truncate text-lg leading-tight font-bold">{cliente.nome}</h2>
          {pedido && <p className="truncate text-sm text-texto-suave">{ROTULO_PROPOSTA[situacaoProposta(espaco, pedido, agora)]}</p>}
        </div>
        {pedido && passo?.texto === 'Montar projeto' && conversa.length > 0 && <BotaoLink href={passo.href} tamanho="compacto"><span className="sm:hidden">Montar</span><span className="hidden sm:inline">Montar projeto</span></BotaoLink>}
        <BotaoGaveta rotulo="Detalhes" />
      </div>
      <RolagemNoFim chave={`${clienteId}-${conversa.length}`} rotulo={`Conversa com ${cliente.nome}`} className="min-h-0 flex-1 px-4 py-5 sm:px-6">
        <div className="mx-auto max-w-3xl">
          {conversa.length === 0 && <EstadoVazio titulo="Nenhuma mensagem ainda">Escreva a primeira abaixo ou simule uma mensagem do cliente.</EstadoVazio>}
          <ol className="grid gap-1.5">
            {conversa.map((m, i) => {
              const dia = diaDe(new Date(m.data)), anterior = conversa[i - 1], mudou = !anterior || anterior.canal !== m.canal || diaDe(new Date(anterior.data)) !== dia;
              return (
                <li key={m.id} className={`grid ${!mudou && anterior.autor !== m.autor ? 'mt-2.5' : ''}`}>
                  {mudou && <p className={`mb-3 justify-self-center text-sm text-texto-suave ${i ? 'mt-5' : ''}`}>{formatarDia(dia, hoje)}, {ROTULO_CANAL[m.canal]}</p>}
                  <div className={estiloBalao({ lado: m.autor === 'cliente' ? 'cliente' : 'loja' })}>
                    <p className="wrap-anywhere whitespace-pre-wrap">{m.texto}</p>
                    {m.propostaId && pedido && <BotaoLink href={`/pedidos/${m.pedidoId ?? pedido.id}/proposta`} variante="secundario" tamanho="compacto" className="my-1.5">Ver proposta</BotaoLink>}
                    <p className="mt-0.5 text-xs text-texto-suave">{m.autor === 'cliente' ? '' : `${ROTULO_AUTOR[m.autor]}, `}{formatarHora(m.data)}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </RolagemNoFim>
      <div className="px-3 pb-3 sm:px-6">
        <div className="mx-auto max-w-3xl">
          {cliente.naoContatar ? (
            <Aviso tom="alerta" titulo="Este cliente pediu para não receber contato." />
          ) : (
            <FormularioAcao key={clienteId} acao={enviarMensagem} ocultos={{ clienteId }} textoBotao="Enviar" icone={<SendHorizontal aria-hidden className="size-5" />} limparAoSalvar enviarComEnter className="flex flex-wrap items-center justify-between gap-2 rounded-cartao border border-borda-campo p-2 focus-within:outline-2 focus-within:outline-foco [&>[role=alert]]:w-full">
              <CampoResposta nome={nome} sugestao={mensagemDeRetomada(espaco, clienteId, agora)} />
              <Selecao rotulo="Responder por" rotuloOculto semBorda name="canal" required opcoes={CANAIS_DE_TEXTO} defaultValue={ultimoCanal} />
            </FormularioAcao>
          )}
          <div className="mt-1 flex flex-wrap items-center justify-center text-sm text-texto-suave">
            <p>Canais simulados: nada sai do sistema.</p>
            <Dialogo titulo="Responder como cliente" botao="Responder como cliente" variante="discreto" tamanho="compacto">
              <FormularioAcao acao={responderComoCliente} ocultos={{ clienteId }} textoBotao="Receber esta mensagem">
                <Aviso titulo="Isto é uma simulação">Use para ver o que acontece quando {cliente.nome} responde.</Aviso>
                <RespostasProntas opcoes={proposta?.enviadaEm ? RESPOSTAS.depois : RESPOSTAS.antes} />
                <Selecao rotulo="Chega por" name="canal" required opcoes={CANAIS_DE_TEXTO} defaultValue={ultimoCanal} />
              </FormularioAcao>
            </Dialogo>
          </div>
        </div>
      </div>
    </section>
  );
}
