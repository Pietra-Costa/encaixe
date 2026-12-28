'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition, type ComponentProps, type KeyboardEvent, type ReactNode, type SubmitEvent } from 'react';
import { Aviso } from '@/componentes/ui/Aviso';
import { Botao, BotaoLink } from '@/componentes/ui/Botao';
import { useFecharDialogo } from '@/componentes/ui/Dialogo';
import type { Resultado } from '@/dominio/resultado';

export type AcaoDeFormulario = (f: FormData) => Promise<Resultado>;

type Props = {
  acao: AcaoDeFormulario;
  textoBotao: string;
  /** Mostra só o ícone. O texto fica para leitores de tela. */
  icone?: ReactNode;
  variante?: ComponentProps<typeof Botao>['variante'];
  /** Valores enviados junto, sem aparecer. */
  ocultos?: Record<string, string>;
  /** Para onde ir depois de salvar. ":id" vira o id criado. */
  irPara?: string;
  limparAoSalvar?: boolean;
  /** Mostrada depois de salvar, quando a tela continua a mesma. */
  aoConcluir?: string;
  /** Enter envia e Shift+Enter quebra a linha. */
  enviarComEnter?: boolean;
  className?: string;
  children?: ReactNode;
};

/** Envia para o servidor, mostra o erro ao lado do botão e nunca apaga o que foi digitado. */
export function FormularioAcao({ acao, textoBotao, icone, variante, ocultos = {}, irPara, limparAoSalvar, aoConcluir, enviarComEnter, className = 'grid gap-4', children }: Props) {
  const [erro, setErro] = useState<Extract<Resultado, { ok: false }> | null>(null);
  const [concluiu, setConcluiu] = useState(false), [enviando, iniciar] = useTransition();
  const formulario = useRef<HTMLFormElement>(null);
  const aviso = useRef<HTMLDivElement>(null);
  // Com Enter, o erro podia nascer fora da tela e parecia que nada aconteceu.
  useEffect(() => { if (erro) aviso.current?.scrollIntoView({ block: 'center' }); }, [erro]);
  const fechar = useFecharDialogo();
  const router = useRouter();

  function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;
    const dados = new FormData(evento.currentTarget, evento.nativeEvent.submitter);
    iniciar(async () => {
      let r: Resultado;
      try { r = await acao(dados); } catch { r = { ok: false, erro: 'Não foi possível salvar. Confira a internet e tente de novo.' }; }
      if (!r.ok) return setErro(r);
      setErro(null);
      setConcluiu(true);
      if (limparAoSalvar) formulario.current?.reset();
      if (irPara) router.push(irPara.replace(':id', r.id ?? ''));
      fechar();
    });
  }
  function teclar(e: KeyboardEvent<HTMLFormElement>) {
    if (!enviarComEnter || e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing || !(e.target instanceof HTMLTextAreaElement)) return;
    e.preventDefault();
    e.currentTarget.requestSubmit();
  }

  return (
    <form ref={formulario} onSubmit={enviar} onKeyDown={teclar} onChange={() => { setErro(null); setConcluiu(false); }} className={className}>
      {Object.entries(ocultos).map(([nome, valor]) => <input key={nome} type="hidden" name={nome} value={valor} />)}
      {children}
      {erro && (
        <div ref={aviso}><Aviso tom="alerta" titulo={erro.erro}>
          {erro.duplicadoId && (
            <div className="mt-2 flex flex-wrap gap-2">
              <BotaoLink href={`/clientes/${erro.duplicadoId}`} variante="secundario" tamanho="compacto">Abrir a pasta existente</BotaoLink>
              <Botao type="submit" name="mesmoAssim" value="sim" variante="secundario" tamanho="compacto" disabled={enviando}>É outra pessoa, salvar</Botao>
            </div>
          )}
        </Aviso></div>
      )}
      {aoConcluir && <p role="status" className="font-semibold text-completo empty:hidden">{concluiu && !erro && aoConcluir}</p>}
      <Botao type="submit" variante={variante} tamanho={icone ? 'icone' : undefined} aria-label={icone ? textoBotao : undefined} title={icone ? textoBotao : undefined} carregando={enviando} className="justify-self-start">{icone ? !enviando && icone : textoBotao}</Botao>
    </form>
  );
}
