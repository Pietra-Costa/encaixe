import { cva } from 'class-variance-authority';
import { enviarMensagem, responderComoCliente } from '@/app/acoes/atendimento';
import { CampoResposta } from '@/componentes/crm/CampoResposta';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { RespostasProntas } from '@/componentes/crm/RespostasProntas';
import { SeloProposta } from '@/componentes/crm/Selos';
import { Aviso } from '@/componentes/ui/Aviso';
import { BotaoLink } from '@/componentes/ui/Botao';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { EstadoVazio } from '@/componentes/ui/EstadoVazio';
import { RolagemNoFim } from '@/componentes/ui/RolagemNoFim';
import { Selecao } from '@/componentes/ui/Selecao';
import { acharCliente } from '@/dominio/base';
import { conversaDe, pedidoAtual } from '@/dominio/conversa';
import { diaDe, formatarDia, formatarHora } from '@/dominio/datas';
import { passoPrincipal } from '@/dominio/painel';
import { propostaVisivel, situacaoProposta } from '@/dominio/proposta';
import { mensagemDeRetomada } from '@/dominio/retomada';
import { ROTULO_AUTOR, ROTULO_CANAL } from '@/dominio/rotulos';
import type { Espaco } from '@/esquemas/espaco';

const estiloBalao = cva('max-w-[85%] rounded-cartao px-3.5 py-2.5', {
  variants: { lado: { cliente: 'justify-self-start border border-borda bg-superficie', loja: 'justify-self-end bg-inverso text-sobre-inverso' } },
});
const CANAIS_DE_TEXTO = { whatsapp: ROTULO_CANAL.whatsapp, instagram: ROTULO_CANAL.instagram, facebook: ROTULO_CANAL.facebook, email: ROTULO_CANAL.email };
const RESPOSTAS = { antes: ['A parede tem 2,60 m de altura', 'Pode me mandar uma ideia de valor?', 'Vou medir e já te falo'], depois: ['Gostei! Podemos conversar?', 'Ficou um pouco acima do que eu queria', 'Dá para trocar a cor?'] };

/** RN-36, RN-61 e RN-65 */
export function SecaoConversa({ espaco, clienteId, agora, className = '' }: { espaco: Espaco; clienteId: string; agora: Date; className?: string }) {
  const cliente = acharCliente(espaco, clienteId), conversa = conversaDe(espaco, clienteId), pedido = pedidoAtual(espaco, clienteId);
  const hoje = diaDe(agora), passo = pedido && passoPrincipal(espaco, pedido);
  const ultimoCanal = conversa.findLast((m) => m.canal in CANAIS_DE_TEXTO)?.canal ?? (cliente.whatsapp ? 'whatsapp' : 'email');
  const proposta = pedido && propostaVisivel(espaco, pedido.id);
  const campoCanal = (rotulo: string, rotuloOculto = false) => <Selecao rotulo={rotulo} rotuloOculto={rotuloOculto} name="canal" required opcoes={CANAIS_DE_TEXTO} defaultValue={ultimoCanal} />;
  return (
    <section aria-labelledby="titulo-conversa" className={`min-w-0 flex-col ${className}`}>
      <div className="flex items-center gap-3 border-b border-borda bg-superficie px-4 py-3 sm:px-6">
        <BotaoLink href="/atendimento" variante="discreto" tamanho="compacto" className="-ml-3 lg:hidden">Voltar</BotaoLink>
        <div className="mr-auto flex min-w-0 flex-1 flex-col items-start gap-x-3 gap-y-1 sm:flex-row sm:items-center">
          <h2 id="titulo-conversa" className="text-xl font-bold">{cliente.nome}</h2>
          {pedido && <SeloProposta situacao={situacaoProposta(espaco, pedido, agora)} />}
        </div>
        <BotaoLink href={`/clientes/${clienteId}`} variante="secundario" tamanho="compacto" className="xl:hidden">Pasta</BotaoLink>
        {pedido && passo?.texto === 'Montar projeto' && conversa.length > 0 && <BotaoLink href={passo.href} tamanho="compacto"><span className="sm:hidden">Montar</span><span className="hidden sm:inline">Montar projeto</span></BotaoLink>}
      </div>
      <RolagemNoFim chave={`${clienteId}-${conversa.length}`} rotulo={`Conversa com ${cliente.nome}`} className="min-h-0 flex-1 px-4 py-5 sm:px-6">
        {conversa.length === 0 && <EstadoVazio titulo="Nenhuma mensagem ainda">Escreva a primeira abaixo ou simule uma mensagem do cliente.</EstadoVazio>}
        <ol className="grid gap-3">
          {conversa.map((m, i) => {
            const dia = diaDe(new Date(m.data)), anterior = conversa[i - 1];
            return (
              <li key={m.id} className="grid">
                {(!anterior || diaDe(new Date(anterior.data)) !== dia) && <p className="my-2 justify-self-center text-sm text-texto-suave">{formatarDia(dia, hoje)}</p>}
                <div className={estiloBalao({ lado: m.autor === 'cliente' ? 'cliente' : 'loja' })}>
                  <p className="break-words whitespace-pre-wrap">{m.texto}</p>
                  {m.propostaId && pedido && <BotaoLink href={`/pedidos/${m.pedidoId ?? pedido.id}/proposta`} variante="secundario" tamanho="compacto" className="my-1.5">Ver proposta</BotaoLink>}
                  <p className="mt-1 text-sm opacity-80">{m.autor === 'cliente' ? '' : `${ROTULO_AUTOR[m.autor]}, `}{ROTULO_CANAL[m.canal]}, {formatarHora(m.data)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </RolagemNoFim>
      <div className="border-t border-borda bg-superficie px-4 py-3 sm:px-6">
        {cliente.naoContatar ? (
          <Aviso tom="alerta" titulo="Este cliente pediu para não receber contato." />
        ) : (
          <FormularioAcao key={clienteId} acao={enviarMensagem} ocultos={{ clienteId }} textoBotao="Enviar" limparAoSalvar enviarComEnter className="grid grid-cols-[1fr_auto] gap-2 [&>[role=alert]]:col-span-2">
            <CampoResposta nome={cliente.nome.split(' ')[0]!} sugestao={mensagemDeRetomada(espaco, clienteId, agora)} className="col-span-2" />
            <div className="flex max-w-56">{campoCanal('Responder por', true)}</div>
          </FormularioAcao>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 text-sm text-texto-suave">
          <Dialogo titulo="Responder como cliente" botao="Responder como cliente" variante="discreto" tamanho="compacto" className="-ml-3">
            <FormularioAcao acao={responderComoCliente} ocultos={{ clienteId }} textoBotao="Receber esta mensagem">
              <Aviso titulo="Isto é uma simulação">Use para ver o que acontece quando {cliente.nome} responde.</Aviso>
              <RespostasProntas opcoes={proposta?.enviadaEm ? RESPOSTAS.depois : RESPOSTAS.antes} />
              {campoCanal('Chega por')}
            </FormularioAcao>
          </Dialogo>
          <p>Canais simulados: nada sai do sistema.</p>
        </div>
      </div>
    </section>
  );
}
