import { Campo } from '@/componentes/ui/Campo';
import { Selecao } from '@/componentes/ui/Selecao';
import { ROTULO_PERDA } from '@/dominio/rotulos';

export function CamposPerda() {
  return (
    <>
      <Selecao rotulo="Por que não fechou?" name="motivo" required vazio="Escolha o motivo" opcoes={ROTULO_PERDA} />
      <Campo rotulo="O que aconteceu" name="detalhe" maxLength={300} ajuda="Ajuda a loja a não perder a próxima." placeholder="Demoramos dois dias para responder" />
    </>
  );
}
