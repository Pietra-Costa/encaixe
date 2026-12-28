import { BotaoCopiar } from '@/componentes/crm/BotaoCopiar';
import { BotaoWhatsapp } from '@/componentes/crm/BotaoWhatsapp';
import { FolhaProposta } from '@/componentes/crm/FolhaProposta';
import { SeloProposta } from '@/componentes/crm/Selos';
import { Aviso } from '@/componentes/ui/Aviso';
import { BotaoLink } from '@/componentes/ui/Botao';
import { diaDe, formatarData, formatarHora } from '@/dominio/datas';
import { formatarMoeda } from '@/dominio/formato';
import { situacaoProposta, totalDaProposta } from '@/dominio/proposta';
import { vistaDaProposta } from '@/dominio/vista';
import type { Espaco, Pedido, Proposta } from '@/esquemas/espaco';

const quando = (iso: string) => `${formatarData(diaDe(new Date(iso)))} às ${formatarHora(iso)}`;

/** A proposta já enviada: o que aconteceu com ela e o que fazer agora. */
export function SecaoAcompanhamento({ espaco, pedido: p, proposta: x, agora }: { espaco: Espaco; pedido: Pedido; proposta: Proposta; agora: Date }) {
  const caminho = `/p/${p.token}`, versoes = espaco.propostas.filter((y) => y.pedidoId === p.id && y.id !== x.id && y.enviadaEm).sort((a, b) => b.versao - a.versao);
  const vista = vistaDaProposta(espaco, p, x, agora);
  const fatos: [string, string][] = [
    ['Versão', String(x.versao)], ...(x.enviadaEm ? [['Enviada em', quando(x.enviadaEm)] as [string, string]] : []),
    ['Aberta pelo cliente', x.aberturas === 0 ? 'Ainda não' : x.aberturas === 1 ? '1 vez' : `${x.aberturas} vezes`],
    ...(x.venceEm && x.situacao !== 'aprovada' ? [['Vale até', formatarData(diaDe(new Date(x.venceEm)))] as [string, string]] : []), ...(x.motivo ? [['Motivo do ajuste', x.motivo] as [string, string]] : []),
  ];
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[24rem_minmax(0,1fr)]">
      <div className="grid content-start gap-5">
        <div><SeloProposta situacao={situacaoProposta(espaco, p, agora)} /><p className="mt-2 font-titulo text-4xl font-bold tabular-nums">{formatarMoeda(totalDaProposta(espaco, x))}</p></div>
        {x.aprovacao && <Aviso tom="sucesso" titulo={`Aprovada por ${x.aprovacao.nome}`}>{quando(x.aprovacao.data)}</Aviso>}
        {x.mudanca && <Aviso titulo="O cliente pediu uma mudança">“{x.mudanca.texto}”</Aviso>}
        <dl>{fatos.map(([r, v]) => <div key={r} className="flex justify-between gap-4 border-b border-borda py-2"><dt className="text-texto-suave">{r}</dt><dd className="min-w-0 text-right break-words">{v}</dd></div>)}</dl>
        {p.token && (
          <section aria-labelledby="titulo-link">
            <h2 id="titulo-link" className="text-xl font-bold">Link do cliente</h2>
            <p className="mb-3 text-texto-suave">Abra em uma aba anônima ou no celular para agir como cliente. O que ele fizer aparece aqui.</p>
            <div className="flex flex-wrap gap-2"><BotaoLink href={`${caminho}?previa=1`} target="_blank" tamanho="compacto">Ver como cliente</BotaoLink><BotaoCopiar caminho={caminho} /><BotaoWhatsapp caminho={caminho} texto={`Olá! Sua proposta da ${espaco.loja.nome} está aqui:`} /></div>
          </section>
        )}
        {x.situacao === 'enviada' && <div className="border-t border-borda pt-5"><BotaoLink href={`/pedidos/${p.id}/proposta?nova=1`} variante={x.mudanca || vista.situacao === 'vencida' ? 'principal' : 'secundario'}>Fazer nova versão</BotaoLink><p className="mt-2 text-texto-suave">{vista.situacao === 'vencida' ? 'Esta venceu e não pode mais ser aprovada.' : 'Esta continua valendo até você enviar a próxima.'} O link não muda.</p></div>}
        {versoes.length > 0 && <section><h2 className="text-xl font-bold">Versões anteriores</h2><ul>{versoes.map((y) => <li key={y.id} className="flex justify-between gap-3 border-b border-borda py-2"><span>Versão {y.versao}, {y.enviadaEm && formatarData(diaDe(new Date(y.enviadaEm)))}</span><span className="tabular-nums">{formatarMoeda(totalDaProposta(espaco, y))}</span></li>)}</ul></section>}
      </div>
      <section aria-label="O que o cliente recebeu" className="min-w-0 overflow-hidden rounded-cartao border border-borda"><FolhaProposta vista={vista} /></section>
    </div>
  );
}
