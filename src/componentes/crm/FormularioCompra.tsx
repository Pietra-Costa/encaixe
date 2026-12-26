'use client';

import { useState } from 'react';
import { AreaTexto } from '@/componentes/ui/AreaTexto';
import { Campo } from '@/componentes/ui/Campo';
import { Selecao } from '@/componentes/ui/Selecao';
import { textoDaCompra } from '@/dominio/estoque';
import { formatarMoeda } from '@/dominio/formato';
import type { ItemDaLista } from '@/dominio/lista';
import { FormularioAcao, type AcaoDeFormulario } from './FormularioAcao';

type Item = ItemDaLista & { /** Só chega para o Nivaldo. */ custo?: number };
type Props = { acao: AcaoDeFormulario; loja: string; itens: Item[]; fornecedores: { id: string; nome: string; prazoDias: number }[]; fornecedorId?: string };

/** A mensagem acompanha as quantidades até alguém escrever nela. */
export function FormularioCompra({ acao, loja, itens, fornecedores, fornecedorId }: Props) {
  const [quem, setQuem] = useState(fornecedorId ?? ''), [qtd, setQtd] = useState<Record<string, string>>(() => Object.fromEntries(itens.map((i) => [i.chave, String(i.quantidade)]))), [escrita, setEscrita] = useState<string | null>(null);
  const fornecedor = fornecedores.find((f) => f.id === quem), atuais = itens.map((i) => ({ ...i, quantidade: Number(qtd[i.chave]) || 0 })).filter((i) => i.quantidade > 0);
  const custo = atuais.reduce((s, i) => s + (i.custo ?? 0) * i.quantidade, 0), semPreco = atuais.filter((i) => !i.custo).map((i) => i.nome);
  return (
    <FormularioAcao acao={acao} textoBotao="Enviar pedido">
      <Selecao rotulo="Fornecedor" name="fornecedorId" required vazio="Escolha" opcoes={Object.fromEntries(fornecedores.map((f) => [f.id, f.nome]))} value={quem} onChange={(e) => setQuem(e.target.value)} />
      <div className="grid gap-3 sm:grid-cols-2">{itens.map((i) => <Campo key={i.chave} rotulo={`${i.nome} (${i.unidade})`} name={`qtd.${i.chave}`} type="number" min={0} step={i.unidade === 'm²' ? 0.1 : 1} required value={qtd[i.chave]} onChange={(e) => setQtd({ ...qtd, [i.chave]: e.target.value })} />)}</div>
      {custo > 0 && <p>Custo estimado pela sua tabela: <strong className="tabular-nums">{formatarMoeda(custo)}</strong>{semPreco.length > 0 && `, sem contar ${semPreco.join(' e ').toLowerCase()}`}</p>}
      <AreaTexto rotulo="Mensagem" name="texto" required rows={7} maxLength={4000} value={escrita ?? textoDaCompra(loja, fornecedor ?? { nome: 'tudo bem', prazoDias: 5 }, atuais)} onChange={(e) => setEscrita(e.target.value)} />
      <p className="text-sm text-texto-suave">Envio simulado: a mensagem fica na conversa do fornecedor e a compra entra como “a caminho”.</p>
    </FormularioAcao>
  );
}
