import Link from 'next/link';
import { excluirPessoa, salvarPessoa } from '@/app/acoes/equipe';
import { CampoContato } from '@/componentes/crm/CampoContato';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { Avatar } from '@/componentes/ui/Avatar';
import { BotaoLink } from '@/componentes/ui/Botao';
import { Campo } from '@/componentes/ui/Campo';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { Marcador } from '@/componentes/ui/Marcador';
import { Selo } from '@/componentes/ui/Selo';
import { acharCliente } from '@/dominio/base';
import { diaDe, formatarDia, nomeDoDia, somarDias } from '@/dominio/datas';
import { agenda, iniciais, pedidosDaPessoa, PESSOAS_FIXAS, ROTULO_COMPROMISSO, type Compromisso } from '@/dominio/equipe';
import { ROTULO_PAPEL } from '@/dominio/rotulos';
import type { Espaco, Papel, Pessoa } from '@/esquemas/espaco';

function Item({ c }: { c: Compromisso }) {
  const corpo = (
    <>
      <span className="flex flex-wrap items-center justify-between gap-1.5"><Selo tom={c.tipo === 'montagem' ? 'destaque' : 'neutro'}>{ROTULO_COMPROMISSO[c.tipo]}</Selo>{c.pessoa && <Avatar iniciais={iniciais(c.pessoa.nome)} nome={c.pessoa.nome} />}</span>
      <span className="mt-1.5 block font-semibold">{c.titulo}</span>{c.onde && <span className="block text-sm text-texto-suave">{c.onde}</span>}
      {c.tipo !== 'chegada' && <span className="block text-sm">{c.pessoa ? c.pessoa.nome : <span className="font-semibold text-alerta">Ninguém escalado</span>}</span>}
      {c.conflito && <span className="block text-sm font-semibold text-alerta">Mais de uma casa neste dia</span>}
    </>
  );
  const estilo = 'block min-w-0 rounded-cartao border border-borda bg-superficie p-3 break-words xl:p-2.5';
  return <Link href={c.clienteId ? `/clientes/${c.clienteId}` : '/materiais'} className={`${estilo} transition-colors hover:border-borda-campo`}>{corpo}</Link>;
}

/** RN-75 */
export function SecaoAgenda({ espaco, agora, inicio }: { espaco: Espaco; agora: Date; inicio: string }) {
  const hoje = diaDe(agora), dias = agenda(espaco, inicio);
  return (
    <section aria-labelledby="titulo-semana">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 id="titulo-semana" className="text-xl font-bold">De {formatarDia(inicio, hoje)} a {formatarDia(somarDias(inicio, 6), hoje)}</h2>
        <div className="flex gap-1.5"><BotaoLink href={`/agenda?inicio=${somarDias(inicio, -7)}`} variante="secundario" tamanho="compacto">Antes</BotaoLink>{inicio !== hoje && <BotaoLink href="/agenda" variante="secundario" tamanho="compacto">Hoje</BotaoLink>}<BotaoLink href={`/agenda?inicio=${somarDias(inicio, 7)}`} variante="secundario" tamanho="compacto">Depois</BotaoLink></div>
      </div>
      <ol className="grid gap-px overflow-hidden rounded-cartao border border-borda bg-borda xl:grid-cols-[repeat(7,minmax(0,1fr))]">
        {dias.map(({ dia, itens }) => (
          <li key={dia} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3 bg-superficie-suave p-3 xl:min-h-72 xl:p-2 xl:grid-cols-1 xl:content-start">
            <p className={dia === hoje ? 'font-bold' : ''}><span className="block">{nomeDoDia(dia)}</span><span className="block text-texto-suave tabular-nums">{formatarDia(dia, hoje)}</span></p>
            {itens.length ? <ul className="grid min-w-0 grid-cols-1 content-start gap-2">{itens.map((c, i) => <li key={i}><Item c={c} /></li>)}</ul> : <p className="text-sm text-texto-suave">Livre</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}

function CamposPessoa({ p }: { p?: Pessoa }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Campo rotulo="Nome" name="nome" required maxLength={80} defaultValue={p?.nome} /><Campo rotulo="Função" name="funcao" required maxLength={80} placeholder="Montador" defaultValue={p?.funcao} />
      <CampoContato tipo="telefone" rotulo="WhatsApp" name="whatsapp" valorInicial={p?.whatsapp} />
      <fieldset className="sm:col-span-2"><legend className="font-semibold">Pode cuidar de</legend><div className="grid grid-cols-2">{(Object.keys(ROTULO_PAPEL) as Papel[]).map((x) => <Marcador key={x} rotulo={ROTULO_PAPEL[x]} name="papeis[]" value={x} defaultChecked={p?.papeis.includes(x)} />)}</div></fieldset>
    </div>
  );
}
export function SecaoEquipe({ espaco }: { espaco: Espaco }) {
  return (
    <section aria-labelledby="titulo-equipe">
      <div className="mb-3 flex items-center justify-between gap-3"><h2 id="titulo-equipe" className="text-xl font-bold">Equipe</h2><Dialogo titulo="Nova pessoa" botao="Nova pessoa" variante="secundario" tamanho="compacto"><FormularioAcao acao={salvarPessoa} textoBotao="Salvar pessoa"><CamposPessoa /></FormularioAcao></Dialogo></div>
      <ul className="rounded-cartao border border-borda bg-superficie">
        {espaco.equipe.map((p) => {
          const pedidos = pedidosDaPessoa(espaco, p.id), nomes = [...new Set(pedidos.map((x) => acharCliente(espaco, x.clienteId).nome.split(' ')[0]))];
          return (
            <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-borda px-4 py-3 last:border-0">
              <Avatar iniciais={iniciais(p.nome)} nome={p.nome} className="size-10 text-sm" />
              <div className="min-w-0 flex-1 basis-40"><p className="font-semibold">{p.nome}</p><p className="text-texto-suave">{p.funcao}</p></div>
              <p className="min-w-0 basis-full sm:flex-1 sm:basis-56"><span className="font-semibold tabular-nums">{pedidos.length} {pedidos.length === 1 ? 'projeto' : 'projetos'}</span>{nomes.length > 0 && <span className="block text-texto-suave">{nomes.slice(0, 5).join(', ')}{nomes.length > 5 && ` e mais ${nomes.length - 5}`}</span>}</p>
              <div className="flex">
                <Dialogo titulo={`Editar ${p.nome}`} botao="Editar" rotuloBotao={`Editar ${p.nome}`} variante="discreto" tamanho="compacto"><FormularioAcao acao={salvarPessoa} ocultos={{ id: p.id }} textoBotao="Salvar pessoa"><CamposPessoa p={p} /></FormularioAcao></Dialogo>
                {!PESSOAS_FIXAS.includes(p.id) && <Dialogo titulo={`Tirar ${p.nome} da equipe?`} botao="Tirar" rotuloBotao={`Tirar ${p.nome} da equipe`} variante="discreto" tamanho="compacto"><FormularioAcao acao={excluirPessoa} ocultos={{ id: p.id }} textoBotao="Tirar da equipe" variante="perigo"><p>Os projetos desta pessoa ficam sem ninguém nessa parte até você escolher outra.</p></FormularioAcao></Dialogo>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
