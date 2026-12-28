import { cva } from 'class-variance-authority';
import { encerrarCompra, enviarAoFornecedor, excluirFornecedor, excluirMaterial, pedirCompra, responderComoFornecedor, salvarFornecedor, salvarMaterial } from '@/app/acoes/materiais';
import { CamposEstoque, CamposFornecedor } from '@/componentes/crm/CamposMateriais';
import { FormularioAcao } from '@/componentes/crm/FormularioAcao';
import { FormularioCompra } from '@/componentes/crm/FormularioCompra';
import { AreaTexto } from '@/componentes/ui/AreaTexto';
import { Cartao } from '@/componentes/ui/Cartao';
import { Dialogo } from '@/componentes/ui/Dialogo';
import { EstadoVazio } from '@/componentes/ui/EstadoVazio';
import { Selo } from '@/componentes/ui/Selo';
import { formatarTelefone } from '@/dominio/contato';
import { diaDe, formatarData, formatarDia, formatarHora } from '@/dominio/datas';
import { comprasSugeridas, linhasDoEstoque, ROTULO_ESTOQUE, type LinhaEstoque } from '@/dominio/estoque';
import { custoUnitario, formatarQuantidade } from '@/dominio/lista';
import type { Perfil } from '@/dominio/perfil';
import { ROTULO_COMPRA } from '@/dominio/rotulos';
import type { Espaco, Fornecedor } from '@/esquemas/espaco';

const TOM = { falta: 'falta', a_caminho: 'destaque', repor: 'neutro', ok: 'completo', zerado: 'neutro' } as const;
const estiloBalao = cva('max-w-[85%] rounded-cartao px-3.5 py-2.5', { variants: { autor: { fornecedor: 'justify-self-start bg-superficie-suave', loja: 'justify-self-end bg-marca-suave' } } });

/** RN-71: o que comprar agora, já separado por fornecedor. */
export function SecaoComprar({ espaco, perfil }: { espaco: Espaco; perfil: Perfil }) {
  const sugestoes = comprasSugeridas(espaco), fornecedores = espaco.fornecedores.map(({ id, nome, prazoDias }) => ({ id, nome, prazoDias }));
  if (!sugestoes.length) return <EstadoVazio titulo="Nada para comprar agora">O que falta já está a caminho ou no estoque.</EstadoVazio>;
  return (
    <section aria-labelledby="titulo-comprar">
      <h2 id="titulo-comprar" className="mb-3 text-xl font-bold">Comprar agora</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sugestoes.map(({ fornecedor, itens }) => (
          <Cartao key={fornecedor?.id ?? 'nenhum'} className="flex flex-col">
            <Cartao.Titulo>{fornecedor?.nome ?? 'Sem fornecedor ainda'}</Cartao.Titulo>
            {fornecedor && <Cartao.Texto>Entrega em {fornecedor.prazoDias === 1 ? '1 dia' : `${fornecedor.prazoDias} dias`}</Cartao.Texto>}
            <ul className="mt-3 mb-4">{itens.map((i) => <li key={i.chave} className="flex justify-between gap-3 border-b border-borda py-1.5"><span>{i.nome}{i.urgente && <span className="block text-sm font-semibold text-alerta">Falta para um projeto vendido</span>}</span><span className="shrink-0 font-semibold tabular-nums">{formatarQuantidade(i.quantidade, i.unidade)}</span></li>)}</ul>
            <Dialogo titulo={`Pedir para ${fornecedor?.nome ?? 'um fornecedor'}`} botao="Preparar pedido" rotuloBotao={`Preparar pedido para ${fornecedor?.nome ?? 'um fornecedor'}`} variante="secundario" className="mt-auto self-start">
              <FormularioCompra acao={pedirCompra} loja={espaco.loja.nome} fornecedores={fornecedores} fornecedorId={fornecedor?.id} itens={itens.map(({ chave, nome, unidade, quantidade }) => ({ chave, nome, unidade, quantidade, custo: perfil === 'nivaldo' ? custoUnitario(chave, espaco.loja.precos) : undefined }))} />
            </Dialogo>
          </Cartao>
        ))}
      </div>
    </section>
  );
}

export function SecaoCompras({ espaco, agora }: { espaco: Espaco; agora: Date }) {
  const hoje = diaDe(agora), compras = [...espaco.compras].sort((a, b) => Number(b.situacao === 'pedida') - Number(a.situacao === 'pedida') || b.criadaEm.localeCompare(a.criadaEm)).slice(0, 8);
  if (!compras.length) return null;
  return (
    <section aria-labelledby="titulo-compras">
      <h2 id="titulo-compras" className="mb-3 text-xl font-bold">Compras</h2>
      <ul className="rounded-cartao border border-borda bg-superficie">
        {compras.map((c) => {
          const nome = espaco.fornecedores.find((f) => f.id === c.fornecedorId)?.nome ?? 'Fornecedor', atrasada = c.situacao === 'pedida' && c.previsao < hoje;
          return (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-borda px-4 py-3 last:border-0">
              <div className="min-w-0 flex-1 basis-60"><p className="font-semibold">{nome} <Selo tom={atrasada ? 'falta' : c.situacao === 'recebida' ? 'completo' : c.situacao === 'pedida' ? 'destaque' : 'neutro'}>{atrasada ? 'Atrasada' : ROTULO_COMPRA[c.situacao]}</Selo></p><p className="text-texto-suave">{c.itens.map((i) => `${i.nome}: ${formatarQuantidade(i.quantidade, i.unidade)}`).join('. ')}</p></div>
              {c.situacao === 'pedida' ? (
                <div className="flex flex-wrap items-center gap-2"><span className="tabular-nums">Chega {formatarDia(c.previsao, hoje)}</span>
                  <FormularioAcao acao={encerrarCompra} ocultos={{ id: c.id, situacao: 'recebida' }} textoBotao="Já chegou" variante="secundario" />
                  <Dialogo titulo="Cancelar esta compra?" botao="Cancelar" rotuloBotao={`Cancelar compra de ${nome}`} variante="discreto"><FormularioAcao acao={encerrarCompra} ocultos={{ id: c.id, situacao: 'cancelada' }} textoBotao="Cancelar compra" variante="perigo"><p>Os itens voltam para a lista do que falta comprar. Avise o fornecedor.</p></FormularioAcao></Dialogo>
                </div>
              ) : <span className="text-texto-suave tabular-nums">Pedida em {formatarData(diaDe(new Date(c.criadaEm)))}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Linha({ l, fornecedores }: { l: LinhaEstoque; fornecedores: Fornecedor[] }) {
  const q = (n: number) => (n ? formatarQuantidade(n, l.unidade) : '0');
  return (
    <tr className="border-b border-borda last:border-0">
      <th scope="row" className="py-2.5 pl-4 text-left font-normal">
        <span className="font-semibold">{l.nome}</span>{l.para.length > 0 && <span className="block text-sm text-texto-suave">Para {l.para.join(', ')}</span>}
        <span className="block text-sm text-texto-suave tabular-nums md:hidden">Tem {q(l.estoque)}{l.reservado > 0 && `, ${q(l.reservado)} prometido`}{l.aCaminho > 0 && `, ${q(l.aCaminho)} a caminho`}</span>
      </th>
      <td className="hidden px-3 text-right md:table-cell">{q(l.estoque)}</td><td className="hidden px-3 text-right md:table-cell">{l.reservado ? q(l.reservado) : ''}</td><td className="hidden px-3 text-right md:table-cell">{l.aCaminho ? q(l.aCaminho) : ''}</td><td className="hidden px-3 text-right text-texto-suave md:table-cell">{l.minimo || ''}</td>
      <td className="px-2 py-2 sm:px-3"><Selo tom={TOM[l.situacao]}>{ROTULO_ESTOQUE[l.situacao]}</Selo></td>
      <td className="py-1 pr-2 text-right">
        <Dialogo titulo={l.nome} botao="Ajustar" rotuloBotao={`Ajustar ${l.nome}`} variante="discreto" tamanho="compacto">
          <FormularioAcao acao={salvarMaterial} ocultos={{ chave: l.chave }} textoBotao="Salvar"><CamposEstoque linha={l} fornecedores={fornecedores} /></FormularioAcao>
          {l.material && l.reservado === 0 && <div className="mt-6 border-t border-borda pt-4"><FormularioAcao acao={excluirMaterial} ocultos={{ chave: l.chave }} textoBotao="Tirar do estoque" variante="perigo"><p className="text-texto-suave">Se um projeto precisar dele, ele volta sozinho para a lista.</p></FormularioAcao></div>}
        </Dialogo>
      </td>
    </tr>
  );
}
/** RN-70 */
export function SecaoEstoque({ espaco }: { espaco: Espaco }) {
  const linhas = linhasDoEstoque(espaco);
  return (
    <section aria-labelledby="titulo-estoque">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 id="titulo-estoque" className="text-xl font-bold">Estoque</h2>
        <Dialogo titulo="Novo material" botao="Novo material" variante="secundario" tamanho="compacto"><FormularioAcao acao={salvarMaterial} textoBotao="Salvar material"><CamposEstoque fornecedores={espaco.fornecedores} /></FormularioAcao></Dialogo>
      </div>
      <div className="overflow-x-auto rounded-cartao border border-borda bg-superficie">
        <table className="w-full tabular-nums">
          <thead><tr className="border-b border-borda text-left text-sm text-texto-suave"><th scope="col" className="py-2 pl-4 font-semibold">Material</th>{['Tem', 'Prometido', 'A caminho', 'Mínimo'].map((t) => <th key={t} scope="col" className="hidden px-3 text-right font-semibold md:table-cell">{t}</th>)}<th scope="col" className="px-2 font-semibold sm:px-3">Situação</th><th scope="col"><span className="sr-only">Ações</span></th></tr></thead>
          <tbody>{linhas.map((l) => <Linha key={l.chave} l={l} fornecedores={espaco.fornecedores} />)}</tbody>
        </table>
      </div>
    </section>
  );
}

function Conversa({ f }: { f: Fornecedor }) {
  return (
    <>
      {f.mensagens.length === 0 ? <p className="text-texto-suave">Nenhuma mensagem ainda.</p> : (
        <ol className="grid max-h-72 gap-2.5 overflow-y-auto">{f.mensagens.map((m) => <li key={m.id} className="grid"><div className={estiloBalao({ autor: m.autor })}><p className="wrap-anywhere whitespace-pre-wrap">{m.texto}</p><p className="mt-1 text-sm opacity-80">{formatarData(diaDe(new Date(m.data)))}, {formatarHora(m.data)}</p></div></li>)}</ol>
      )}
      <FormularioAcao acao={enviarAoFornecedor} ocultos={{ fornecedorId: f.id }} textoBotao="Enviar" limparAoSalvar className="mt-4 grid gap-3"><AreaTexto rotulo="Mensagem" name="texto" required rows={3} maxLength={4000} placeholder={`Escreva para ${f.nome}`} /></FormularioAcao>
      <details className="mt-5 border-t border-borda pt-4"><summary className="cursor-pointer font-semibold">Simular a resposta do fornecedor</summary><FormularioAcao acao={responderComoFornecedor} ocultos={{ fornecedorId: f.id }} textoBotao="Receber esta mensagem" variante="secundario" limparAoSalvar className="mt-3 grid gap-3"><AreaTexto rotulo="Resposta" name="texto" required rows={2} maxLength={4000} defaultValue="Tenho sim! Entrego no prazo." /></FormularioAcao></details>
    </>
  );
}
export function SecaoFornecedores({ espaco }: { espaco: Espaco }) {
  return (
    <section aria-labelledby="titulo-fornecedores">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 id="titulo-fornecedores" className="text-xl font-bold">Fornecedores</h2>
        <Dialogo titulo="Novo fornecedor" botao="Novo fornecedor" variante="secundario" tamanho="compacto"><FormularioAcao acao={salvarFornecedor} textoBotao="Salvar fornecedor"><CamposFornecedor /></FormularioAcao></Dialogo>
      </div>
      {espaco.fornecedores.length === 0 ? <EstadoVazio titulo="Nenhum fornecedor ainda">Cadastre o primeiro para pedir material com um toque.</EstadoVazio> : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {espaco.fornecedores.map((f) => {
            const ultima = f.mensagens.at(-1), aCaminho = espaco.compras.filter((c) => c.fornecedorId === f.id && c.situacao === 'pedida').length;
            return (
              <li key={f.id}><Cartao className="flex h-full flex-col">
                <Cartao.Titulo>{f.nome}</Cartao.Titulo><Cartao.Texto>{f.vende}</Cartao.Texto>
                <dl className="mt-3">{([['WhatsApp', f.whatsapp && formatarTelefone(f.whatsapp)], ['E-mail', f.email], ['Entrega em', `${f.prazoDias} ${f.prazoDias === 1 ? 'dia' : 'dias'}`], ['A caminho', aCaminho ? `${aCaminho} ${aCaminho === 1 ? 'compra' : 'compras'}` : undefined]] as const).filter(([, v]) => v).map(([r, v]) => <div key={r} className="flex justify-between gap-3"><dt className="text-texto-suave">{r}</dt><dd className="min-w-0 text-right break-words">{v}</dd></div>)}</dl>
                {ultima && <p className="mt-3 line-clamp-2 border-t border-borda pt-3 text-texto-suave">{ultima.autor === 'loja' ? 'Você: ' : ''}{ultima.texto}</p>}
                <div className="mt-auto flex flex-wrap gap-1 pt-4">
                  <Dialogo titulo={`Conversa com ${f.nome}`} botao="Conversar" rotuloBotao={`Conversar com ${f.nome}`} variante="secundario" tamanho="compacto"><Conversa f={f} /></Dialogo>
                  <Dialogo titulo={`Editar ${f.nome}`} botao="Editar" rotuloBotao={`Editar ${f.nome}`} variante="discreto" tamanho="compacto"><FormularioAcao acao={salvarFornecedor} ocultos={{ id: f.id }} textoBotao="Salvar fornecedor"><CamposFornecedor fornecedor={f} /></FormularioAcao></Dialogo>
                  <Dialogo titulo={`Excluir ${f.nome}?`} botao="Excluir" rotuloBotao={`Excluir ${f.nome}`} variante="discreto" tamanho="compacto"><FormularioAcao acao={excluirFornecedor} ocultos={{ id: f.id }} textoBotao="Excluir fornecedor" variante="perigo"><p>A conversa e as compras antigas dele também serão apagadas. O estoque não muda.</p></FormularioAcao></Dialogo>
                </div>
              </Cartao></li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
