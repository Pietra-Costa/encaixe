import { Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { criarCliente } from '@/app/acoes/clientes';
import { BarraEtapas } from '@/componentes/crm/BarraEtapas';
import { CamposCliente } from '@/componentes/crm/CamposCliente';
import { CamposPedido } from '@/componentes/crm/CamposPedido';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { Quadro } from '@/componentes/crm/Quadro';
import { Botao, BotaoLink } from '@/componentes/ui/Botao';
import { Campo } from '@/componentes/ui/Campo';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { EstadoVazio } from '@/componentes/ui/EstadoVazio';
import { buscarClientes, filtrarClientes, FILTROS, type Filtro } from '@/dominio/busca';
import { cartaoDoFunil } from '@/dominio/cartao';
import { esperandoDesde, pedidoAtual } from '@/dominio/conversa';
import { formatarEspera } from '@/dominio/datas';
import { ROTULO_CANAL, ROTULO_PERDA } from '@/dominio/rotulos';
import type { Cliente, Espaco } from '@/esquemas/espaco';

function CartaoCliente({ espaco, c, agora }: { espaco: Espaco; c: Cliente; agora: Date }) {
  const p = pedidoAtual(espaco, c.id), cartao = p && cartaoDoFunil(espaco, p, agora), espera = esperandoDesde(espaco, c.id);
  return (
    <Link href={`/clientes/${c.id}`} className="flex h-full flex-col overflow-hidden rounded-cartao border border-borda bg-superficie transition-colors hover:border-borda-campo">
      <Quadro movel={cartao?.movel} vazio={cartao?.falta ?? 'Sem pedido aberto'} className="h-40" />
      <span className="flex flex-1 flex-col px-4 pt-3 pb-4">
        <span className="flex items-baseline justify-between gap-3"><span className="truncate font-titulo text-lg font-bold">{c.nome}</span><span className="shrink-0 font-semibold tabular-nums">{cartao?.valor}</span></span>
        <span className="truncate text-texto-suave">{cartao?.ambientes ?? 'Sem pedido'}, via {ROTULO_CANAL[c.canal]}</span>
        {espera && <span className="mt-1 text-sm font-semibold text-alerta">Espera resposta há {formatarEspera(espera, agora)}</span>}
        {p?.perda ? <span className="mt-auto pt-3 font-semibold">Não fechou <span className="block font-normal text-texto-suave">{ROTULO_PERDA[p.perda.motivo]}</span></span> : p && <BarraEtapas etapa={p.etapa} className="mt-auto pt-3" />}
      </span>
    </Link>
  );
}

export function SecaoClientes({ espaco, busca, filtro, agora }: { espaco: Espaco; busca: string; filtro: Filtro; agora: Date }) {
  const achados = buscarClientes(espaco.clientes, busca), clientes = filtrarClientes(espaco, achados, filtro);
  const endereco = (f: Filtro) => `/clientes?${new URLSearchParams({ ...(busca && { busca }), ...(f !== 'todos' && { filtro: f }) })}`;
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold sm:text-3xl">Clientes</h1>
        <Dialogo titulo="Novo cliente" botao={<><Plus aria-hidden className="size-5" />Novo cliente</>}>
          <FormularioAcao acao={criarCliente} textoBotao="Salvar cliente" irPara="/clientes/:id">
            <CamposCliente />
            <h3 className="mt-2 border-t border-borda pt-4 text-lg font-bold">Pedido</h3>
            <CamposPedido parceiros={espaco.parceiros} />
          </FormularioAcao>
        </Dialogo>
      </div>
      <form role="search" className="mt-5 flex max-w-xl gap-2">
        {filtro !== 'todos' && <input type="hidden" name="filtro" value={filtro} />}
        <Campo key={busca} rotulo="Buscar cliente" rotuloOculto name="busca" type="search" required placeholder="Nome, contato ou bairro" defaultValue={busca} className="min-w-0 flex-1" />
        <Botao type="submit" variante="secundario"><Search aria-hidden className="size-5" />Buscar</Botao>
        {busca && <BotaoLink href="/clientes" variante="discreto">Limpar</BotaoLink>}
      </form>
      <nav aria-label="Filtrar clientes" className="mt-3 flex flex-wrap gap-1.5">
        {(Object.keys(FILTROS) as Filtro[]).map((f) => (
          <BotaoLink key={f} href={endereco(f)} aria-current={f === filtro ? 'true' : undefined} variante={f === filtro ? 'escolhido' : 'discreto'} tamanho="compacto">{FILTROS[f]} <span className="font-normal tabular-nums">{filtrarClientes(espaco, achados, f).length}</span></BotaoLink>
        ))}
      </nav>
      <div className="mt-6">
        {clientes.length === 0
          ? <EstadoVazio titulo={busca ? `Ninguém encontrado para "${busca}"` : 'Nenhum cliente neste filtro'}>{busca ? 'Tente só o primeiro nome.' : 'Escolha outro filtro ou cadastre alguém.'}</EstadoVazio>
          : <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{clientes.map((c) => <li key={c.id}><CartaoCliente espaco={espaco} c={c} agora={agora} /></li>)}</ul>}
      </div>
    </section>
  );
}
