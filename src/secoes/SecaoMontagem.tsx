'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { enviarMensagem } from '@/app/acoes/atendimento';
import { confirmarMontagem } from '@/app/acoes/projeto';
import { ConversaLida } from '@/componentes/crm/ConversaLida';
import { CamposMaterial, type Materiais } from '@/componentes/crm/CamposMaterial';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { OrigemDoCampo } from '@/componentes/crm/OrigemDoCampo';
import { VisorProjeto } from '@/componentes/movel/VisorProjeto';
import { AreaTexto } from '@/componentes/ui/AreaTexto';
import { Aviso } from '@/componentes/ui/Aviso';
import { Botao } from '@/componentes/ui/Botao';
import { Campo } from '@/componentes/ui/Campo';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { Marcador } from '@/componentes/ui/Marcador';
import { Selecao } from '@/componentes/ui/Selecao';
import { formatarMes } from '@/dominio/datas';
import { formatarMedida, formatarMoeda, lerMedida, lerMoeda } from '@/dominio/formato';
import { pegar, pegarItens, pegarMateriais, perguntaPara, ROTULO_ITEM, type CampoLido, type Leitura, type Sugestao } from '@/dominio/leitura';
import { FAIXA, foraDaFaixa } from '@/dominio/medidas';
import { desenharMontagem, PROVISORIA } from '@/dominio/montagem';
import { emLista } from '@/dominio/naoDesenho';
import { temTampo } from '@/dominio/lista';
import { origemDe } from '@/dominio/origem';
import { situacaoDosItens, type ItemPedido } from '@/dominio/projeto';
import { ROTULO_AMBIENTE } from '@/dominio/rotulos';
import type { Ambiente, Canal, Mensagem, TipoAmbiente } from '@/esquemas/espaco';

type Props = { pedidoId: string; cliente: { id: string; nome: string; canal: Canal; naoContatar: boolean }; mensagens: Mensagem[]; leitura: Leitura; ambiente?: Pick<Ambiente, 'id' | 'tipo' | 'largura' | 'altura'>; valorAtual?: number };
const ITENS: Record<TipoAmbiente, ItemPedido[]> = { cozinha: ['ilha', 'gavetas', 'torre'], quarto: ['espelho', 'comoda', 'mesa', 'cama'], sala: ['painel', 'nicho'], banheiro: ['gavetas', 'espelho'], lavanderia: [], escritorio: ['gavetas'] };

const nomes = (l: ItemPedido[]) => l.map((i) => ROTULO_ITEM[i].toLowerCase()).join(', ');

/** RN-37 a RN-40: sugere a partir da conversa, mostra de onde tirou e só salva quando a loja confirma. */
export function SecaoMontagem({ pedidoId, cliente, mensagens, leitura, ambiente, valorAtual }: Props) {
  const router = useRouter(), nome = cliente.nome.split(' ')[0]!;
  // O que a loja mediu vale mais do que o que a pessoa disse.
  const conhecida = (m: 'largura' | 'altura') => (ambiente?.[m]?.origem === 'loja' ? ambiente[m].valor : pegar(leitura, m)) ?? (ambiente?.[m]?.origem === 'provisoria' ? undefined : ambiente?.[m]?.valor);
  const texto = (mm?: number) => (mm ? formatarMedida(mm) : '');
  const lido = pegar(leitura, 'ambiente');
  const [tipo, setTipo] = useState<TipoAmbiente>(ambiente?.tipo ?? lido ?? 'cozinha');
  const duvida = ambiente ? [] : leitura.duvida, [escolheu, setEscolheu] = useState(duvida.length === 0);
  const escolher = (t: TipoAmbiente) => { setTipo(t); setEscolheu(true); };
  const [largura, setLargura] = useState(texto(conhecida('largura'))), [altura, setAltura] = useState(texto(conhecida('altura')));
  const paredes = ambiente ? [] : leitura.paredes, [mediu, setMediu] = useState(paredes.length === 0), medir = (t: string) => { setLargura(t); setMediu(true); };
  const [itens, setItens] = useState<ItemPedido[]>(pegarItens(leitura));
  const [materiais, setMateriais] = useState<Materiais>(() => { const { acabamento, cor, madeira, tampo, estilo } = desenharMontagem({ tipo: 'cozinha', itens: [], ...pegarMateriais(leitura) }); return { acabamento, cor, madeira, tampo, estilo }; });
  const valorLido = pegar(leitura, 'valor') ?? valorAtual, [valor, setValor] = useState(valorLido ? formatarMoeda(valorLido) : '');
  const prazo = pegar(leitura, 'prazo'), [comPrazo, setComPrazo] = useState(true);
  const [rodada, setRodada] = useState(0), [erro, setErro] = useState(''), [salvando, iniciar] = useTransition();

  const mmLargura = lerMedida(largura) ?? undefined, mmAltura = lerMedida(altura) ?? undefined;
  const erroLargura = largura && !mmLargura ? 'Tente 3,20 m ou 320 cm' : mmLargura && foraDaFaixa('largura', mmLargura) ? `Use ${FAIXA.largura.texto}` : undefined;
  const erroAltura = altura && !mmAltura ? 'Tente 2,60 m ou 260 cm' : mmAltura && foraDaFaixa('altura', mmAltura) ? `Use ${FAIXA.altura.texto}` : undefined;
  const erroValor = valor && lerMoeda(valor) === null ? 'Tente 15.000 ou 15 mil' : undefined;
  const L = erroLargura ? undefined : mmLargura, A = erroAltura ? undefined : mmAltura, itensUsados = useMemo(() => itens.filter((i) => ITENS[tipo].includes(i)), [itens, tipo]);
  const desenho = useMemo(() => desenharMontagem({ tipo, largura: L, altura: A, itens: itensUsados, ...materiais }), [tipo, L, A, itensUsados, materiais]);

  const { mudam, inclusos, naoCabem } = useMemo(() => situacaoDosItens({ tipo, largura: L ?? PROVISORIA.largura[tipo], altura: A ?? PROVISORIA.altura, itens: itensUsados }, ITENS[tipo]), [tipo, L, A, itensUsados]);
  const confirmar = () => iniciar(async () => {
    try {
      const r = await confirmarMontagem({ pedidoId, ambienteId: ambiente?.id, tipo, largura: L, altura: A, itens: itensUsados, ...materiais, valor: valor ? lerMoeda(valor) ?? undefined : undefined, prazo: comPrazo ? prazo : undefined });
      if (r.ok) router.push(`/pedidos/${pedidoId}/projeto?ambiente=${r.id}`); else setErro(r.erro);
    } catch { setErro('Não foi possível salvar. Confira a internet e tente de novo.'); }
  });
  const perguntar = (falta: 'largura' | 'altura') => !cliente.naoContatar && (
    <Dialogo titulo={`Perguntar para ${nome}`} botao={`Perguntar para ${nome}`} rotuloBotao={`Perguntar a ${falta} para ${nome}`} variante="secundario" tamanho="compacto" className="mt-2">
      <FormularioAcao acao={enviarMensagem} ocultos={{ clienteId: cliente.id, canal: cliente.canal }} textoBotao="Enviar pergunta"><AreaTexto rotulo="Mensagem" name="texto" required rows={3} defaultValue={perguntaPara(falta, cliente.nome)} /></FormularioAcao>
    </Dialogo>
  );
  const achou = leitura.sugestoes.length;
  // A origem só aparece enquanto o campo guarda o que a pessoa disse. Se a loja mudar, ela some.
  const origem = (campo: CampoLido, atual: Sugestao['valor'] | null | undefined) => { const o = atual == null ? undefined : origemDe(leitura, mensagens, campo, atual); return o && <OrigemDoCampo origem={o} />; };
  const daMedida = (m: 'largura' | 'altura', atual?: number) => (ambiente?.[m]?.origem === 'loja' && ambiente[m].valor === atual ? 'Conferida pela loja.' : origem(m, atual));
  const origens = Object.fromEntries((['estilo', 'acabamento', 'tampo', 'cor', 'madeira'] as const).map((c) => [c, origem(c, materiais[c])]));
  if (materiais.acabamento === 'madeirado' && origens.madeira) delete origens.acabamento;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[15rem_minmax(0,1fr)_18rem] 2xl:grid-cols-[19rem_minmax(0,1fr)_21rem]">
      <div className="min-w-0 lg:col-start-1 xl:col-start-2">
        <VisorProjeto desenho={desenho} largura={L ?? PROVISORIA.largura[tipo]} altura={A ?? PROVISORIA.altura} montagem={rodada} titulo={`${ROTULO_AMBIENTE[tipo]} de ${cliente.nome}`} className="h-[44dvh] min-h-72 rounded-cartao lg:h-[calc(100dvh-13rem)]" />
        <Botao variante="discreto" tamanho="compacto" onClick={() => setRodada(rodada + 1)} className="mt-1">Montar de novo</Botao>
      </div>

      <section aria-labelledby="titulo-mensagens" className="min-w-0 lg:col-start-1 xl:row-start-1 xl:max-h-[calc(100dvh-7rem)] xl:overflow-y-auto">
        <h2 id="titulo-mensagens" className="mb-3 text-xl font-bold">O que {nome} escreveu</h2>
        {mensagens.length ? <ConversaLida mensagens={mensagens} sugestoes={leitura.sugestoes} rodada={rodada} /> : <p className="text-texto-suave">Nenhuma mensagem ainda.</p>}
      </section>

      <section aria-labelledby="titulo-lido" className="lg:col-start-2 lg:row-span-2 lg:row-start-1 xl:col-start-3 xl:row-span-1">
        <h2 id="titulo-lido" className="text-xl font-bold">{achou ? 'O que entendi da conversa' : 'Conte como vai ser'}</h2>
        <p className="mb-4 text-texto-suave">{achou ? 'Confira cada item. O que não mostra a frase da pessoa é sugestão minha. Nada é salvo antes de você confirmar.' : 'Não achei detalhes nas mensagens. Preencha o que souber.'}</p>
        <div className="grid gap-4">
          {!escolheu && (
            <Aviso titulo={`Li ${emLista(duvida.map((t) => ROTULO_AMBIENTE[t].toLowerCase()))}. Qual vamos montar primeiro?`}>
              <span className="mt-2 flex flex-wrap gap-2">{duvida.map((t) => <Botao key={t} variante="secundario" tamanho="compacto" onClick={() => escolher(t)}>{ROTULO_AMBIENTE[t]}</Botao>)}</span>
            </Aviso>
          )}
          <Selecao rotulo="Ambiente" required ajuda={origem('ambiente', tipo)} opcoes={ROTULO_AMBIENTE} value={tipo} onChange={(e) => escolher(e.target.value as TipoAmbiente)} />
          {!mediu && (
            <Aviso titulo={`Li duas paredes: ${emLista(paredes.map((l) => formatarMedida(l)))}. Qual vamos desenhar?`}>
              <span className="mt-2 flex flex-wrap gap-2">{paredes.map((l) => <Botao key={l} variante="secundario" tamanho="compacto" onClick={() => medir(formatarMedida(l))}>{formatarMedida(l)}</Botao>)}</span>
            </Aviso>
          )}
          <div className="grid grid-cols-2 items-start gap-3">
            <div><Campo rotulo="Largura" required ajuda={daMedida('largura', L)} placeholder="3,20 m" value={largura} onChange={(e) => medir(e.target.value)} erro={erroLargura ?? (largura ? undefined : 'Falta a largura')} />{!largura && perguntar('largura')}</div>
            <div><Campo rotulo="Altura" required ajuda={daMedida('altura', A)} placeholder="2,60 m" value={altura} onChange={(e) => setAltura(e.target.value)} erro={erroAltura ?? (altura ? undefined : 'Falta a altura')} />{!altura && perguntar('altura')}</div>
          </div>
          {mudam.length > 0 && (
            <fieldset><legend className="mb-1 font-semibold">Incluir no projeto</legend><div className="grid">{mudam.map((i) => <Marcador key={i} rotulo={ROTULO_ITEM[i]} ajuda={itens.includes(i) && origem('item', i)} checked={itens.includes(i)} onChange={(e) => setItens(e.target.checked ? [...itens, i] : itens.filter((x) => x !== i))} />)}</div></fieldset>
          )}
          {inclusos.length > 0 && <p className="text-texto-suave">Já vem no projeto: {nomes(inclusos)}.</p>}
          {naoCabem.some((i) => itens.includes(i)) && <Aviso titulo={`Não cabe nesta parede: ${nomes(naoCabem.filter((i) => itens.includes(i)))}`} />}
          <CamposMaterial valor={materiais} comTampo={desenho.modulos.some(temTampo)} origens={origens} aoMudar={(m) => setMateriais({ ...materiais, ...m })} />
          <Campo rotulo="Quanto quer gastar" ajuda={origem('valor', valor ? lerMoeda(valor) : undefined)} placeholder="15 mil" value={valor} onChange={(e) => setValor(e.target.value)} erro={erroValor} />
          {prazo && <Marcador rotulo={`Prazo: ${formatarMes(prazo)}`} ajuda={origem('prazo', prazo)} checked={comPrazo} onChange={(e) => setComPrazo(e.target.checked)} />}
          {(!L || !A) && <p className="text-texto-suave">Vou desenhar com {!L && `${formatarMedida(PROVISORIA.largura[tipo])} de largura`}{!L && !A && ' e '}{!A && `${formatarMedida(PROVISORIA.altura)} de altura`} até a medida certa chegar. A proposta só sai com as duas.</p>}
          {erro && <Aviso tom="alerta" titulo={erro} />}
          <div className="sticky bottom-16 z-10 -mx-4 border-t border-borda bg-fundo px-4 py-3 lg:bottom-0 lg:mx-0 lg:px-0"><Botao tamanho="grande" larguraTotal carregando={salvando} disabled={!escolheu || !mediu || Boolean(erroLargura || erroAltura || erroValor)} onClick={confirmar}>{escolheu && !mediu ? 'Escolha a parede acima' : escolheu ? 'Usar este projeto' : 'Escolha o ambiente acima'}</Botao></div>
        </div>
      </section>
    </div>
  );
}
