'use client';

import { aprovarProposta, pedirMudanca } from '@/app/acoes/proposta';
import { BotaoImprimir } from '@/componentes/crm/BotaoImprimir';
import { FolhaProposta } from '@/componentes/crm/FolhaProposta';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { PassosEntrega } from '@/componentes/crm/PassosEntrega';
import { AreaTexto } from '@/componentes/ui/AreaTexto';
import { Aviso } from '@/componentes/ui/Aviso';
import { Campo } from '@/componentes/ui/Campo';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { formatarValorExato } from '@/dominio/formato';
import type { VistaProposta } from '@/dominio/vista';

/** RN-42 e RN-50: o cliente decide aqui, sem criar conta. Depois acompanha a entrega no mesmo link. */
export function SecaoPropostaCliente({ vista: v, token }: { vista: VistaProposta; token: string }) {
  const vencida = v.situacao === 'vencida', mudar = (
    <Dialogo titulo={vencida ? 'Pedir atualização' : 'O que você quer mudar?'} botao={vencida ? 'Pedir atualização' : 'Pedir mudança'} variante={vencida ? 'principal' : 'secundario'} tamanho="grande">
      <FormularioAcao acao={pedirMudanca} ocultos={{ token }} textoBotao="Enviar para a loja"><AreaTexto rotulo="Mensagem" name="texto" required rows={4} maxLength={1000} defaultValue={vencida ? 'Ainda tenho interesse. Pode atualizar a proposta?' : undefined} placeholder={vencida ? undefined : 'Quero trocar a cor e tirar a torre'} /></FormularioAcao>
    </Dialogo>
  );
  const topo = v.situacao === 'aprovada' && v.entrega ? (
    <section aria-labelledby="titulo-andamento" className="border-b border-borda px-5 py-6 sm:px-8"><h2 id="titulo-andamento" className="mb-3 text-xl font-bold">Projeto aprovado. Acompanhe por aqui</h2><PassosEntrega entrega={v.entrega} /></section>
  ) : undefined;
  return (
    <FolhaProposta vista={v} topo={topo} acoes={({ completa, total }) => (
      <div className="grid gap-4 print:hidden">
        {v.mudanca && v.situacao !== 'aprovada' && <Aviso tom="sucesso" titulo="A loja recebeu o seu pedido">“{v.mudanca}” A resposta aparece neste mesmo link.</Aviso>}
        {vencida && <Aviso tom="alerta" titulo="Esta proposta venceu">Os valores podem ter mudado. Peça uma atualização, leva um toque.</Aviso>}
        {v.situacao === 'aprovada' && v.aprovacao && <Aviso tom="sucesso" titulo={`Aprovado por ${v.aprovacao.nome}`}>A loja já foi avisada e vai combinar a conferência das medidas.</Aviso>}
        {(v.situacao === 'aberta' || vencida) && (
          <div className="flex flex-wrap gap-3">
            {!vencida && (
              <Dialogo titulo="Aprovar o projeto" botao="Aprovar projeto" tamanho="grande">
                <FormularioAcao acao={aprovarProposta} ocultos={{ token, propostaId: v.id, completa: completa ? 'sim' : '' }} textoBotao={`Aprovar por ${formatarValorExato(total)}`}>
                  {v.completa && <p>Você escolheu a opção <strong>{completa ? 'Completa' : 'Essencial'}</strong>.</p>}
                  <p>Ao aprovar, a loja começa a preparar o seu projeto. Nada é cobrado agora.</p>
                  <Campo rotulo="Seu nome" name="nome" required maxLength={120} autoComplete="name" defaultValue={v.cliente} />
                </FormularioAcao>
              </Dialogo>
            )}
            {mudar}
          </div>
        )}
        <div className="-ml-4"><BotaoImprimir /></div>
      </div>
    )} />
  );
}
