import { AreaTexto } from '@/componentes/ui/AreaTexto';
import { Campo } from '@/componentes/ui/Campo';
import { Selecao } from '@/componentes/ui/Selecao';
import { ROTULO_ANOTACAO } from '@/dominio/rotulos';

/** hoje só vem quando existe um pedido em andamento para receber a próxima ação. */
export function CamposAnotacao({ hoje }: { hoje?: string }) {
  return (
    <>
      <Selecao rotulo="Tipo" name="tipo" required opcoes={ROTULO_ANOTACAO} defaultValue="ligacao" />
      <AreaTexto rotulo="O que aconteceu" name="texto" required rows={3} maxLength={500} placeholder="O marido decide na sexta" ajuda="Só a loja vê." />
      {hoje && (
        <div className="grid gap-4 border-t border-borda pt-4 sm:grid-cols-[1fr_11rem]">
          <Campo rotulo="Próxima ação" name="proxima" maxLength={200} placeholder="Ligar de novo" />
          <Campo rotulo="Quando" name="data" type="date" min={hoje} />
        </div>
      )}
    </>
  );
}
