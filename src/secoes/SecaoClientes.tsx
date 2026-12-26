import Link from 'next/link';
import { criarCliente } from '@/app/acoes/clientes';
import { CamposCliente } from '@/componentes/crm/CamposCliente';
import { CamposPedido } from '@/componentes/crm/CamposPedido';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { SeloProposta } from '@/componentes/crm/Selos';
import { Botao, BotaoLink } from '@/componentes/ui/Botao';
import { Campo } from '@/componentes/ui/Campo';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { EstadoVazio } from '@/componentes/ui/EstadoVazio';
import { buscarClientes } from '@/dominio/busca';
import { nomesDosAmbientes } from '@/dominio/cartao';
import { pedidoAtual } from '@/dominio/conversa';
import { situacaoProposta } from '@/dominio/proposta';
import { ROTULO_CANAL, ROTULO_ETAPA } from '@/dominio/rotulos';
import type { Espaco } from '@/esquemas/espaco';

export function SecaoClientes({ espaco, busca, agora }: { espaco: Espaco; busca: string; agora: Date }) {
  const clientes = buscarClientes(espaco.clientes, busca);
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Clientes</h1>
        <Dialogo titulo="Novo cliente" botao="Novo cliente">
          <FormularioAcao acao={criarCliente} textoBotao="Salvar cliente" irPara="/clientes/:id">
            <CamposCliente />
            <h3 className="mt-2 border-t border-borda pt-4 text-lg font-bold">Pedido</h3>
            <CamposPedido parceiros={espaco.parceiros} />
          </FormularioAcao>
        </Dialogo>
      </div>
      <form role="search" className="mt-5 flex flex-wrap items-end gap-2">
        <Campo key={busca} rotulo="Buscar por nome, contato ou bairro" name="busca" type="search" required defaultValue={busca} className="min-w-0 flex-1 basis-60" />
        <Botao type="submit" variante="secundario">Buscar</Botao>
        {busca && <BotaoLink href="/clientes" variante="discreto">Limpar</BotaoLink>}
      </form>
      <p role="status" className="mt-4 text-texto-suave">{clientes.length} {clientes.length === 1 ? 'cliente' : 'clientes'}</p>
      {clientes.length === 0 ? (
        <div className="mt-2"><EstadoVazio titulo={busca ? `Ninguém encontrado para "${busca}"` : 'Nenhum cliente cadastrado'}>{busca ? 'Tente só o primeiro nome.' : 'Use o botão Novo cliente para começar.'}</EstadoVazio></div>
      ) : (
        <ul className="mt-2 rounded-cartao border border-borda bg-superficie">
          {clientes.map((c) => {
            const p = pedidoAtual(espaco, c.id);
            return (
              <li key={c.id} className="border-b border-borda last:border-0">
                <Link href={`/clientes/${c.id}`} className="grid gap-x-4 gap-y-1 px-4 py-3 hover:bg-superficie-suave sm:grid-cols-[1.2fr_1fr_auto] sm:items-center">
                  <span><span className="block font-semibold">{c.nome}</span><span className="text-texto-suave">{ROTULO_CANAL[c.canal]}{c.bairro && `, ${c.bairro}`}</span></span>
                  <span>{p ? <>{ROTULO_ETAPA[p.etapa]}<span className="block text-texto-suave">{nomesDosAmbientes(p)}</span></> : 'Sem pedido'}</span>
                  <span className="sm:text-right">{p && <SeloProposta situacao={situacaoProposta(espaco, p, agora)} />}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
