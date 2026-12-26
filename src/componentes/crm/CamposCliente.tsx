import { Campo } from '@/componentes/ui/Campo';
import { Marcador } from '@/componentes/ui/Marcador';
import { Selecao } from '@/componentes/ui/Selecao';
import { ROTULO_CANAL } from '@/dominio/rotulos';
import type { Cliente } from '@/esquemas/espaco';
import { CampoContato } from './CampoContato';

export function CamposCliente({ cliente }: { cliente?: Cliente }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Campo rotulo="Nome" name="nome" required autoComplete="off" maxLength={200} defaultValue={cliente?.nome} className="sm:col-span-2" />
      <CampoContato tipo="telefone" rotulo="WhatsApp" name="whatsapp" valorInicial={cliente?.whatsapp} ajuda="Preencha este ou o e-mail." />
      <CampoContato tipo="email" rotulo="E-mail" name="email" valorInicial={cliente?.email} />
      <Selecao rotulo="Por onde chegou" name="canal" required opcoes={ROTULO_CANAL} defaultValue={cliente?.canal ?? 'balcao'} />
      <Campo rotulo="Melhor horário ou canal" name="preferenciaContato" defaultValue={cliente?.preferenciaContato} />
      <Campo rotulo="Cidade" name="cidade" defaultValue={cliente?.cidade} />
      <Campo rotulo="Bairro" name="bairro" defaultValue={cliente?.bairro} />
      <Marcador rotulo="Não quer receber contato" name="naoContatar" defaultChecked={cliente?.naoContatar} className="sm:col-span-2" />
    </div>
  );
}
