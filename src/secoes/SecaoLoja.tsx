'use client';

import { useState } from 'react';
import { salvarLoja } from '@/app/acoes/loja';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { TemaLoja, type MarcaDaLoja } from '@/componentes/marca/TemaLoja';
import { AreaTexto } from '@/componentes/ui/AreaTexto';
import { Campo } from '@/componentes/ui/Campo';
import { formatarValorExato } from '@/dominio/formato';
import { TAMPO } from '@/dominio/materiais';
import { ROTULO_ACABAMENTO, ROTULO_FERRAGEM } from '@/dominio/rotulos';
import { ACABAMENTOS, FERRAGENS, TAMPOS, type Espaco } from '@/esquemas/espaco';

type Loja = Espaco['loja'];

/** Como a marca aparece no alto da proposta. */
export function PreviaMarca({ marca, contato, texto }: { marca: MarcaDaLoja; contato: string; texto: string }) {
  return (
    <TemaLoja marca={marca} className="overflow-hidden rounded-cartao border border-borda bg-superficie">
      <div className="bg-acao px-5 py-5 text-sobre-acao"><p className="font-titulo text-2xl font-bold break-words">{marca.nome || 'Nome da loja'}</p><p>{contato}</p></div>
      <div className="px-5 py-5"><p className="font-titulo text-2xl font-bold text-titulo">Ana, este é o seu projeto</p><p className="mt-2 break-words">{texto}</p></div>
      <div className="bg-superficie-suave px-5 py-4"><p>Investimento total</p><p className="font-titulo text-3xl font-bold text-titulo tabular-nums">{formatarValorExato(1_500_000)}</p></div>
    </TemaLoja>
  );
}

const Grupo = ({ titulo, ajuda, children }: { titulo: string; ajuda?: string; children: React.ReactNode }) => (
  <fieldset className="border-t border-borda pt-5"><legend className="float-left w-full font-titulo text-xl font-bold">{titulo}</legend>{ajuda && <p className="clear-both text-texto-suave">{ajuda}</p>}<div className="clear-both grid gap-3 pt-3 sm:grid-cols-3">{children}</div></fieldset>
);

export function SecaoLoja({ loja }: { loja: Loja }) {
  const [nome, setNome] = useState(loja.nome), [contato, setContato] = useState(loja.contato), [texto, setTexto] = useState(loja.textoProposta), [cor, setCor] = useState(loja.corPrincipal), [apoio, setApoio] = useState(loja.corApoio);
  const { chapa, tampo, dobradica, corredica, puxador, hora } = loja.precos;
  const preco = (rotulo: string, name: string, valor: number) => <Campo key={name} rotulo={rotulo} name={name} required inputMode="decimal" defaultValue={formatarValorExato(valor)} />;
  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_26rem]">
      <FormularioAcao acao={salvarLoja} textoBotao="Salvar a loja" aoConcluir="Loja salva. As próximas propostas já saem assim." className="grid gap-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo rotulo="Nome da loja" name="nome" required maxLength={60} value={nome} onChange={(e) => setNome(e.target.value)} />
          <Campo rotulo="Contato" name="contato" required maxLength={60} value={contato} onChange={(e) => setContato(e.target.value)} />
          <Campo rotulo="Cor principal" name="corPrincipal" type="color" required value={cor} onChange={(e) => setCor(e.target.value)} />
          <Campo rotulo="Cor de apoio" name="corApoio" type="color" required value={apoio} onChange={(e) => setApoio(e.target.value)} />
          <AreaTexto rotulo="Texto padrão da proposta" name="textoProposta" required rows={3} maxLength={500} value={texto} onChange={(e) => setTexto(e.target.value)} className="sm:col-span-2" />
        </div>
        <Grupo titulo="Regras de venda">
          <Campo rotulo="Margem padrão (%)" name="margemPadrao" type="number" min={0} max={80} step="any" required defaultValue={loja.margemPadrao} />
          <Campo rotulo="Margem mínima (%)" name="margemMinima" type="number" min={0} max={80} step="any" required defaultValue={loja.margemMinima} />
          <Campo rotulo="Desconto da Rute (%)" name="limiteDescontoRute" type="number" min={0} max={80} step="any" required defaultValue={loja.limiteDescontoRute} />
          <Campo rotulo="Validade da proposta (dias)" name="diasValidade" type="number" min={1} max={90} required defaultValue={loja.diasValidade} />
          <Campo rotulo="Retomar contato em (dias)" name="diasRetorno" type="number" min={1} max={90} required defaultValue={loja.diasRetorno} />
        </Grupo>
        <Grupo titulo="Tabela de custos" ajuda="Vale para projetos e rascunhos. Proposta enviada não muda.">
          {ACABAMENTOS.map((a) => preco(`${ROTULO_ACABAMENTO[a]} (m²)`, `chapa.${a}`, chapa[a]))}
          {TAMPOS.map((t) => preco(`Tampo de ${TAMPO[t].nome.toLowerCase()} (m²)`, `tampo.${t}`, tampo[t]))}
          {FERRAGENS.map((f) => preco(`Dobradiça ${ROTULO_FERRAGEM[f].toLowerCase()}`, `dobradica.${f}`, dobradica[f]))}
          {FERRAGENS.map((f) => preco(`Corrediça ${ROTULO_FERRAGEM[f].toLowerCase()} (par)`, `corredica.${f}`, corredica[f]))}
          {preco('Puxador', 'puxador', puxador)}{preco('Hora de trabalho', 'hora', hora)}
        </Grupo>
      </FormularioAcao>
      <aside className="xl:sticky xl:top-6 xl:self-start"><h2 className="mb-2 font-semibold">Assim a proposta sai</h2><PreviaMarca marca={{ nome, corPrincipal: cor, corApoio: apoio }} contato={contato} texto={texto} /></aside>
    </div>
  );
}
