'use client';

import { useDeferredValue, useMemo, useState } from 'react';
import { enviarProposta, excluirRascunho, salvarProposta } from '@/app/acoes/proposta';
import { FolhaProposta } from '@/componentes/crm/FolhaProposta';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { SaidaSemSalvar } from '@/componentes/crm/SaidaSemSalvar';
import { AreaTexto } from '@/componentes/ui/AreaTexto';
import { Aviso } from '@/componentes/ui/Aviso';
import { Botao } from '@/componentes/ui/Botao';
import { Campo } from '@/componentes/ui/Campo';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { Marcador } from '@/componentes/ui/Marcador';
import { Selecao } from '@/componentes/ui/Selecao';
import { formatarMoeda, formatarPercentual, formatarValorExato, lerMoeda } from '@/dominio/formato';
import type { Perfil } from '@/dominio/perfil';
import { compararOpcoes, mostrarOpcao, somarPrecos, vender, type AmbienteBase } from '@/dominio/oferta';
import { emLista } from '@/dominio/naoDesenho';
import { ROTULO_CANAL } from '@/dominio/rotulos';
import type { DadosProposta } from '@/dominio/venda';
import type { VistaProposta } from '@/dominio/vista';
import type { Canal, Proposta } from '@/esquemas/espaco';

type Props = {
  pedidoId: string; perfil: Perfil; vista: VistaProposta; bases: AmbienteBase[]; completas?: AmbienteBase[]; inicial: DadosProposta;
  autorizacao?: Proposta['autorizacao']; temRascunho: boolean; descontoLivre: number; pendencias: string[]; canal: Canal; naoContatar: boolean; valorPretendido?: number;
  /** RN-90: o que o cliente pediu e o preço não inclui. */ fora: string[]; nome: string;
};
const TIPOS = { nenhum: 'Preço de tabela', desconto: 'Desconto', acrescimo: 'Acréscimo' };
const CANAIS_DE_ENVIO = Object.fromEntries(Object.entries(ROTULO_CANAL).filter(([c]) => !['link', 'ligacao', 'balcao'].includes(c)));
const lerNumero = (t: string) => Number(t.replace(',', '.'));
const foraDe = (t: string, max: number) => (t !== '' && Number.isInteger(Number(t)) && Number(t) >= 0 && Number(t) <= max ? undefined : `Use de 0 a ${max}`);

/** RN-20 a RN-30: a loja ajusta e vê, ao lado, exatamente o que o cliente vai receber. */
export function SecaoGerador({ pedidoId, perfil, vista, bases, completas, inicial, autorizacao, temRascunho, descontoLivre, pendencias, canal, naoContatar, fora, nome, valorPretendido }: Props) {
  const [ajuste, setAjuste] = useState(inicial.ajuste), [tipo, setTipo] = useState<keyof typeof TIPOS>(inicial.ajuste < 0 ? 'desconto' : inicial.ajuste > 0 ? 'acrescimo' : 'nenhum');
  const totalCom = (a: number) => somarPrecos(vender(bases, a)), tabela = totalCom(0);
  const [percentual, setPercentual] = useState(inicial.ajuste ? formatarPercentual(Math.abs(inicial.ajuste)).replace('%', '') : ''), [final, setFinal] = useState(formatarMoeda(totalCom(inicial.ajuste)));
  const [motivo, setMotivo] = useState(inicial.motivo ?? ''), [mensagem, setMensagem] = useState(inicial.mensagem), [porAmbiente, setPorAmbiente] = useState(inicial.mostrarPorAmbiente), [detalhes, setDetalhes] = useState(inicial.mostrarDetalhes ?? true), [querDuas, setQuerDuas] = useState(inicial.duasOpcoes ?? false);
  const [entrada, setEntrada] = useState(String(inicial.entrada)), [parcelas, setParcelas] = useState(String(inicial.parcelas));

  const aplicar = (a: number) => { setAjuste(a); setFinal(formatarMoeda(totalCom(a))); };
  function mudarTipo(t: keyof typeof TIPOS) { setTipo(t); if (t === 'nenhum') { setPercentual(''); aplicar(0); } else aplicar((t === 'desconto' ? -1 : 1) * (lerNumero(percentual) || 0)); }
  function mudarPercentual(t: string) { setPercentual(t); const n = lerNumero(t || '0'); if (Number.isFinite(n)) aplicar(tipo === 'acrescimo' ? n : -n); }
  function mudarFinal(t: string) {
    setFinal(t);
    const v = lerMoeda(t);
    if (!v) return;
    const a = (v / tabela - 1) * 100, zero = Math.abs(v - tabela) < 100;
    setAjuste(zero ? 0 : a); setTipo(zero ? 'nenhum' : a < 0 ? 'desconto' : 'acrescimo'); setPercentual(zero ? '' : formatarPercentual(Math.abs(a)).replace('%', ''));
  }

  const total = totalCom(ajuste), pEntrada = Math.min(100, Math.max(0, Math.round(Number(entrada)) || 0)), nParcelas = Math.min(24, Math.max(0, Math.round(Number(parcelas)) || 0));
  const duas = querDuas && Boolean(completas);
  const previa = useDeferredValue(useMemo<VistaProposta>(() => {
    const como = { porAmbiente, detalhes, entrada: pEntrada, parcelas: nParcelas };
    return { ...vista, mensagem, ...mostrarOpcao(vender(bases, ajuste), como), completa: duas && completas ? mostrarOpcao(vender(completas, ajuste), como) : undefined, diferencas: duas && completas ? compararOpcoes(completas, bases) : undefined };
  }, [vista, mensagem, bases, completas, ajuste, duas, porAmbiente, detalhes, pEntrada, nParcelas]));
  const dados = { pedidoId, ajuste: String(ajuste), motivo, mensagem, mostrarPorAmbiente: porAmbiente ? 'sim' : '', mostrarDetalhes: detalhes ? 'sim' : '', duasOpcoes: duas ? 'sim' : '', entrada, parcelas };
  const pedeNivaldo = -ajuste > descontoLivre + 1e-9, mesmoAjuste = ajuste === inicial.ajuste, liberado = !pedeNivaldo || perfil === 'nivaldo' || (mesmoAjuste && autorizacao === 'autorizada');
  const mudou = ajuste !== inicial.ajuste || motivo !== (inicial.motivo ?? '') || mensagem !== inicial.mensagem || porAmbiente !== inicial.mostrarPorAmbiente || detalhes !== (inicial.mostrarDetalhes ?? true) || querDuas !== (inicial.duasOpcoes ?? false) || entrada !== String(inicial.entrada) || parcelas !== String(inicial.parcelas);
  const avisoFora = `Este valor ainda não inclui: ${emLista(fora)}.`, avisou = mensagem.includes(avisoFora);
  const impedimento = pendencias.length ? null : naoContatar ? 'Este cliente pediu para não receber contato.' : null;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[24rem_minmax(0,1fr)]">
      <SaidaSemSalvar ativo={mudou} />
      <div className="grid content-start gap-5">
        <section aria-labelledby="titulo-preco" className="grid gap-3">
          <h2 id="titulo-preco" className="text-xl font-bold">Preço</h2>
          <p className="flex justify-between"><span className="text-texto-suave">Preço de tabela</span><span className="tabular-nums">{formatarValorExato(tabela)}</span></p>
          {valorPretendido !== undefined && <p className="flex justify-between"><span className="text-texto-suave">O cliente quer gastar</span><span className="tabular-nums">{formatarMoeda(valorPretendido)}</span></p>}
          <div className="grid grid-cols-2 gap-3">
            <Selecao rotulo="Ajuste" required opcoes={TIPOS} value={tipo} onChange={(e) => mudarTipo(e.target.value as keyof typeof TIPOS)} />
            <Campo rotulo="Quanto (%)" inputMode="decimal" disabled={tipo === 'nenhum'} value={percentual} onChange={(e) => mudarPercentual(e.target.value)} />
          </div>
          <Campo rotulo="Valor final" required inputMode="decimal" value={final} onChange={(e) => mudarFinal(e.target.value)} onBlur={() => setFinal(formatarMoeda(total))} ajuda="Digite quanto quer cobrar e eu calculo o ajuste." />
          {ajuste !== 0 && <Campo rotulo="Motivo do ajuste" required maxLength={200} value={motivo} onChange={(e) => setMotivo(e.target.value)} ajuda="Só a loja vê." />}
          {pedeNivaldo && !liberado && <Aviso tom={mesmoAjuste && autorizacao === 'recusada' ? 'alerta' : undefined} titulo={mesmoAjuste && autorizacao === 'recusada' ? 'O Nivaldo recusou este desconto' : mesmoAjuste && autorizacao === 'aguardando' ? 'Esperando o Nivaldo decidir' : 'Este desconto precisa do Nivaldo'}>Sozinha, você pode dar até {formatarPercentual(descontoLivre)}. Salve o rascunho e ele decide no painel. Para testar, entre como Nivaldo.</Aviso>}
        </section>
        <section aria-labelledby="titulo-pagamento" className="grid gap-3 border-t border-borda pt-5">
          <h2 id="titulo-pagamento" className="text-xl font-bold">Pagamento</h2>
          <div className="grid grid-cols-2 gap-3">
            <Campo rotulo="Entrada (%)" type="number" min={0} max={100} required erro={foraDe(entrada, 100)} value={entrada} onChange={(e) => setEntrada(e.target.value)} />
            <Campo rotulo="Parcelas" type="number" min={0} max={24} required erro={foraDe(parcelas, 24)} value={parcelas} onChange={(e) => setParcelas(e.target.value)} ajuda="0 é à vista" />
          </div>
        </section>
        <section aria-labelledby="titulo-mostrar" className="grid gap-1 border-t border-borda pt-5">
          <h2 id="titulo-mostrar" className="mb-1 text-xl font-bold">O que o cliente vê</h2>
          <Marcador rotulo="Valor de cada ambiente" checked={porAmbiente} onChange={(e) => setPorAmbiente(e.target.checked)} />
          <Marcador rotulo="Materiais e mão de obra" checked={detalhes} onChange={(e) => setDetalhes(e.target.checked)} />
          {completas
            ? <Marcador rotulo={`Também a versão completa, por ${formatarMoeda(somarPrecos(vender(completas, ajuste)))}`} checked={duas} onChange={(e) => setQuerDuas(e.target.checked)} />
            : <p className="text-sm text-texto-suave">Para oferecer duas opções, use a trena no projeto: esta vira a essencial e o pedido original, a completa.</p>}
          {detalhes && <p className="text-sm text-texto-suave">Os valores são de venda e somam o total. O custo da loja nunca aparece.</p>}
        </section>
        <AreaTexto rotulo="Mensagem para o cliente" required rows={4} maxLength={1500} value={mensagem} onChange={(e) => setMensagem(e.target.value)} className="border-t border-borda pt-5" />

        <div className="grid gap-3 border-t border-borda pt-5">
          {fora.length > 0 && (
            <Aviso tom="alerta" titulo={`O preço não inclui: ${emLista(fora)}`}>
              {nome} pediu na conversa, mas o 3D ainda não desenha.{avisou ? ' O aviso já está na mensagem.' : <Botao variante="secundario" tamanho="compacto" className="mt-2 flex" onClick={() => setMensagem(`${mensagem.trim()}\n\n${avisoFora}`.trim())}>Avisar na mensagem</Botao>}
            </Aviso>
          )}
          {pendencias.length > 0 && <Aviso tom="alerta" titulo="Antes de enviar">{pendencias.join('. ')}. Preencha na pasta do cliente.</Aviso>}
          {impedimento && <Aviso tom="alerta" titulo={impedimento} />}
          {!pendencias.length && !impedimento && liberado && (
            <Dialogo titulo="Enviar a proposta" botao={`Enviar proposta de ${formatarMoeda(total)}`} tamanho="grande" larguraTotal>
              <FormularioAcao acao={enviarProposta} ocultos={dados} textoBotao="Enviar agora" irPara={`/pedidos/${pedidoId}/proposta`}>
                <p>O cliente recebe um link com o projeto em 3D e pode aprovar ou pedir mudança por lá.</p>
                <Selecao rotulo="Enviar por" name="canal" required opcoes={CANAIS_DE_ENVIO} defaultValue={canal in CANAIS_DE_ENVIO ? canal : 'whatsapp'} />
                {fora.length > 0 && <Marcador rotulo={`${nome} sabe que o preço não inclui ${emLista(fora)}`} name="combinado" value="sim" required />}
                <p className="text-sm text-texto-suave">Envio simulado: a mensagem fica na conversa e o link funciona de verdade.</p>
              </FormularioAcao>
            </Dialogo>
          )}
          <div className="flex flex-wrap items-start gap-2">
            <FormularioAcao acao={salvarProposta} ocultos={dados} textoBotao={pedeNivaldo && !liberado ? 'Salvar e pedir ao Nivaldo' : 'Salvar rascunho'} variante="secundario" irPara={`/pedidos/${pedidoId}/proposta`} />
            {temRascunho && <Dialogo titulo="Excluir este rascunho?" botao="Excluir rascunho" variante="discreto"><FormularioAcao acao={excluirRascunho} ocultos={{ pedidoId }} textoBotao="Excluir rascunho" variante="perigo" irPara={`/pedidos/${pedidoId}/proposta`}><p>As versões já enviadas continuam valendo.</p></FormularioAcao></Dialogo>}
          </div>
        </div>
      </div>
      <section aria-label="Prévia do que o cliente recebe" className="min-w-0">
        <p className="mb-2 font-semibold">O cliente vai ver assim</p>
        <div className="overflow-hidden rounded-cartao border border-borda"><FolhaProposta vista={previa} /></div>
      </section>
    </div>
  );
}
