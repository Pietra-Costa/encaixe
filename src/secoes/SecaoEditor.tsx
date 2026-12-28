'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { medirTrena, precificar, salvarDesenho, type Precificacao } from '@/app/acoes/projeto';
import { CamposMaterial, type Materiais } from '@/componentes/crm/CamposMaterial';
import { SaidaSemSalvar } from '@/componentes/crm/SaidaSemSalvar';
import { Trena } from '@/componentes/crm/Trena';
import { VisorProjeto } from '@/componentes/movel/VisorProjeto';
import { Abas } from '@/componentes/ui/Abas';
import { Aviso } from '@/componentes/ui/Aviso';
import { Botao } from '@/componentes/ui/Botao';
import { Marcador } from '@/componentes/ui/Marcador';
import { Selecao } from '@/componentes/ui/Selecao';
import { itensProtegiveis, versaoPara, type Degrau, type Troca } from '@/dominio/degraus';
import { formatarMoeda } from '@/dominio/formato';
import { manterArrumacao, recolocar } from '@/dominio/arrumar';
import { temTampo } from '@/dominio/lista';
import { semOriginal } from '@/dominio/projeto';
import { ROTULO_FERRAGEM } from '@/dominio/rotulos';
import type { Desenho, Ferragem, Modulo, Projeto } from '@/esquemas/espaco';

type Props = { pedidoId: string; ambienteId: string; titulo: string; nome: string; projeto: Projeto; largura: number; altura: number; valorPretendido?: number; precoInicial: Precificacao; degrausIniciais: Degrau[]; protegidosIniciais: string[]; fechado: boolean };
const diferenca = (c: number) => `${c > 0 ? 'mais' : 'menos'} ${formatarMoeda(Math.abs(c))}`;

export function SecaoEditor({ pedidoId, ambienteId, titulo, nome, projeto, largura, altura, valorPretendido, precoInicial, degrausIniciais, protegidosIniciais, fechado }: Props) {
  const router = useRouter(), original = projeto.original;
  const [desenho, setDesenho] = useState<Desenho>(() => semOriginal(projeto)), [preco, setPreco] = useState(precoInicial), [salvo, setSalvo] = useState(true);
  const [degraus, setDegraus] = useState(degrausIniciais), [protegidos, setProtegidos] = useState(protegidosIniciais), [alvo, setAlvo] = useState(precoInicial.preco);
  const [trocas, setTrocas] = useState<Troca[] | null>(null), [naoCoube, setNaoCoube] = useState(false), [erro, setErro] = useState(''), [salvando, iniciar] = useTransition();
  const pedido = useRef(0), primeira = useRef(true);

  // O preço vem do servidor: a tabela e o custo não ficam no navegador.
  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    const vez = ++pedido.current;
    const espera = setTimeout(() => { precificar(desenho).then((p) => { if (p && vez === pedido.current) setPreco(p); }).catch(() => setErro('Não consegui atualizar o preço. Confira a internet.')); }, 180);
    return () => clearTimeout(espera);
  }, [desenho]);

  function puxar(valor: number, lista = degraus) {
    setAlvo(valor);
    const v = versaoPara(lista, valor);
    if (!v) return;
    setNaoCoube(!v.coube); setTrocas(v.degrau.trocas); setSalvo(false);
    // A trena muda o que custa. A cor, a madeira e a arrumação continuam como a pessoa deixou.
    setDesenho((d) => ({ ...v.degrau.desenho, cor: d.cor, madeira: d.madeira, modulos: manterArrumacao(v.degrau.desenho.modulos, new Map(d.modulos.map((m) => [m.id, m.posicao])), largura) })); setPreco((p) => ({ ...p, preco: v.degrau.preco }));
  }
  function proteger(id: string, sim: boolean) {
    const novos = sim ? [...protegidos, id].slice(-2) : protegidos.filter((p) => p !== id);
    setProtegidos(novos);
    remedir(novos, desenho, Boolean(trocas));
  }
  const remedir = (protegidos: string[], { estilo, cor, madeira }: Desenho, ajustar: boolean) => iniciar(async () => {
    try { const lista = await medirTrena({ pedidoId, ambienteId, protegidos, jeito: { estilo, cor, madeira } }); setDegraus(lista); if (ajustar) puxar(alvo, lista); } catch { setErro('Não consegui atualizar a trena. Tente de novo.'); }
  });
  const mudar = (d: Partial<Desenho>) => { setDesenho((a) => ({ ...a, ...d })); setTrocas(null); setNaoCoube(false); setSalvo(false); };
  const trocarModulo = (id: string, interior: Modulo['interior']) => mudar({ modulos: desenho.modulos.map((m) => (m.id === id ? { ...m, interior } : m)) });
  const mudarMateriais = (m: Partial<Materiais>) => { mudar(m); if (m.estilo || m.cor || m.madeira) remedir(protegidos, { ...desenho, ...m }, false); };
  function ligar(m: Modulo, sim: boolean) {
    const novos = sim ? recolocar(desenho.modulos, m, largura) : desenho.modulos.filter((x) => x.id !== m.id);
    if (!novos) return setErro(`${m.nome} não cabe com esta arrumação. Abra um espaço na vista 2D.`);
    setErro('');
    mudar({ modulos: original.modulos.flatMap((x) => novos.find((n) => n.id === x.id) ?? []) });
  }
  const salvar = (depois?: string) => iniciar(async () => {
    try { const r = await salvarDesenho({ pedidoId, ambienteId, desenho }); if (!r.ok) return setErro(r.erro); setErro(''); setSalvo(true); if (depois) router.push(depois); } catch { setErro('Não foi possível salvar. Confira a internet e tente de novo.'); }
  });

  const abaPreco = (
    <section aria-label="Trena de orçamento" className="grid gap-3">
      <Trena minimo={degraus[0]!.preco} maximo={degraus.at(-1)!.preco} valor={alvo} desejado={valorPretendido} nome={nome} aoMudar={puxar} />
      <fieldset>
        <legend className="font-semibold">Não mexer em <span className="font-normal text-texto-suave">(até 2)</span></legend>
        <div className="flex flex-wrap gap-x-4">{itensProtegiveis(original).map((i) => <Marcador key={i.id} rotulo={i.nome} checked={protegidos.includes(i.id)} disabled={!protegidos.includes(i.id) && protegidos.length >= 2} onChange={(e) => proteger(i.id, e.target.checked)} />)}</div>
      </fieldset>
      {naoCoube && <Aviso tom="alerta" titulo="Não cabe nesse valor">O menor possível, sem mexer no que você protegeu, é {formatarMoeda(degraus[0]!.preco)}.</Aviso>}
      {trocas && trocas.length > 0 && (
        <div className="rounded-cartao bg-superficie-suave p-4">
          <p className="font-semibold">O que mudou para caber</p>
          <ul className="mt-1">{trocas.map((t) => <li key={t.texto} className="flex justify-between gap-3 border-t border-borda py-1.5 first:border-0"><span>{t.texto}</span><span className="shrink-0 tabular-nums">{diferenca(t.diferenca)}</span></li>)}</ul>
          <Botao variante="secundario" tamanho="compacto" onClick={() => puxar(degraus.at(-1)!.preco)} className="mt-2">Voltar ao que foi pedido</Botao>
        </div>
      )}
    </section>
  );
  const abaMoveis = (
    <fieldset disabled={fechado} className="grid gap-4">
      <legend className="sr-only">Móveis e materiais</legend>
      <CamposMaterial valor={desenho} comTampo={desenho.modulos.some(temTampo)} aoMudar={mudarMateriais} />
      <Selecao rotulo="Ferragem" required opcoes={ROTULO_FERRAGEM} value={desenho.ferragem} onChange={(e) => mudar({ ferragem: e.target.value as Ferragem })} />
      <ul className="border-t border-borda">
        {original.modulos.map((m) => {
          const atual = desenho.modulos.find((d) => d.id === m.id), trocavel = atual && ['balcao', 'rack', 'nicho'].includes(m.tipo) && m.equipamento !== 'lavadora';
          return (
            <li key={m.id} className="flex min-h-12 items-center justify-between gap-2 border-b border-borda py-1">
              <Marcador rotulo={`${m.nome}, ${Math.round(m.largura / 10)} cm`} checked={Boolean(atual)} disabled={Boolean(atual) && desenho.modulos.length === 1} onChange={(e) => ligar(m, e.target.checked)} />
              {trocavel && <select aria-label={`Interior: ${m.nome}`} value={atual.interior} onChange={(e) => trocarModulo(m.id, e.target.value as Modulo['interior'])} className="min-h-10 rounded-controle border border-borda-campo bg-superficie px-2"><option value="portas">Portas</option><option value="gavetas">Gavetas</option><option value="aberto">Aberto</option></select>}
            </li>
          );
        })}
      </ul>
    </fieldset>
  );

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_23rem]">
      <SaidaSemSalvar ativo={!salvo} aoSalvar={salvar} />
      <div className="min-w-0 lg:sticky lg:top-5 lg:self-start">
        <VisorProjeto desenho={desenho} largura={largura} altura={altura} titulo={titulo} aoMover={fechado ? undefined : (modulos) => mudar({ modulos })} className="h-[35dvh] min-h-64 rounded-cartao lg:h-[calc(100dvh-11rem)]" />
      </div>
      <div className="grid content-start gap-6">
        <div>
          <p aria-live="polite" className="font-titulo text-4xl font-bold tabular-nums">{formatarMoeda(preco.preco)}</p>
          {preco.interno && <p className="text-texto-suave tabular-nums">Só você vê: custo de {formatarMoeda(preco.interno.custo)}, margem de {preco.interno.margem}%</p>}
        </div>

        <Abas rotulo="O que ajustar" abas={!fechado && degraus.length > 1 ? [{ id: 'preco', nome: 'Preço', conteudo: abaPreco }, { id: 'moveis', nome: 'Móveis', conteudo: abaMoveis }] : [{ id: 'moveis', nome: 'Móveis', conteudo: abaMoveis }]} />

        {erro && <Aviso tom="alerta" titulo={erro} />}
        {fechado ? <Aviso titulo="Venda fechada">O projeto aprovado não muda mais por aqui.</Aviso> : (
          <div className="sticky bottom-16 z-10 -mx-4 flex flex-wrap gap-2 border-t border-borda bg-fundo px-4 py-3 lg:bottom-0 lg:mx-0 lg:px-0">
            <Botao carregando={salvando} onClick={() => (salvo ? router.push(`/pedidos/${pedidoId}/proposta`) : salvar(`/pedidos/${pedidoId}/proposta`))}>{salvo ? 'Fazer proposta' : 'Salvar e fazer proposta'}</Botao>
            <Botao variante="secundario" disabled={salvo || salvando} onClick={() => salvar()}>{salvo ? 'Salvo' : 'Só salvar'}</Botao>
          </div>
        )}
      </div>
    </div>
  );
}
