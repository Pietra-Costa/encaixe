import { Campo } from '@/componentes/ui/Campo';
import { Selecao } from '@/componentes/ui/Selecao';
import type { LinhaEstoque } from '@/dominio/estoque';
import type { Fornecedor } from '@/esquemas/espaco';
import { CampoContato } from './CampoContato';

const UNIDADES = { un: 'Unidade', chapa: 'Chapa', par: 'Par', 'm²': 'Metro quadrado' };

/** Itens que vêm dos projetos têm nome e unidade fixos. */
export function CamposEstoque({ linha: l, fornecedores }: { linha?: LinhaEstoque; fornecedores: Pick<Fornecedor, 'id' | 'nome'>[] }) {
  const fixo = l && !l.chave.startsWith('manual:');
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fixo ? <><input type="hidden" name="nome" value={l.nome} /><input type="hidden" name="unidade" value={l.unidade} /></> : <><Campo rotulo="Nome" name="nome" required maxLength={80} placeholder="Parafuso 4 por 40" defaultValue={l?.nome} /><Selecao rotulo="Unidade" name="unidade" required opcoes={UNIDADES} defaultValue={l?.unidade ?? 'un'} /></>}
      <Campo rotulo="Quanto tem" name="estoque" type="number" min={0} step="any" required defaultValue={l?.estoque ?? 0} />
      <Campo rotulo="Mínimo para ter sempre" name="minimo" type="number" min={0} step="any" required defaultValue={l?.minimo ?? 0} />
      <Selecao rotulo="Fornecedor" name="fornecedorId" vazio="Nenhum ainda" opcoes={Object.fromEntries(fornecedores.map((f) => [f.id, f.nome]))} defaultValue={l?.fornecedorId} className="sm:col-span-2" />
    </div>
  );
}
export function CamposFornecedor({ fornecedor: f }: { fornecedor?: Fornecedor }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Campo rotulo="Nome" name="nome" required maxLength={80} defaultValue={f?.nome} className="sm:col-span-2" />
      <Campo rotulo="O que vende" name="vende" required maxLength={200} placeholder="Ferragens e puxadores" defaultValue={f?.vende} className="sm:col-span-2" />
      <CampoContato tipo="telefone" rotulo="WhatsApp" name="whatsapp" valorInicial={f?.whatsapp} ajuda="Preencha este ou o e-mail." />
      <CampoContato tipo="email" rotulo="E-mail" name="email" valorInicial={f?.email} />
      <Campo rotulo="Prazo de entrega (dias)" name="prazoDias" type="number" min={0} max={180} required defaultValue={f?.prazoDias ?? 5} />
    </div>
  );
}
