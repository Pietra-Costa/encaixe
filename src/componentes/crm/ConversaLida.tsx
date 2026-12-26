import { ROTULO_CANAL } from '@/dominio/rotulos';
import type { Sugestao } from '@/dominio/leitura';
import type { Mensagem } from '@/esquemas/espaco';

/** As mensagens do cliente com os trechos usados marcados, um depois do outro. */
export function ConversaLida({ mensagens, sugestoes, rodada }: { mensagens: Mensagem[]; sugestoes: Sugestao[]; rodada: number }) {
  return (
    <ol className="grid gap-3">
      {mensagens.map((m) => {
        const pedacos: { texto: string; ordem?: number }[] = [];
        let i = 0;
        for (const s of sugestoes.filter((x) => x.mensagemId === m.id).sort((a, b) => a.inicio - b.inicio)) {
          if (s.inicio < i) continue;
          pedacos.push({ texto: m.texto.slice(i, s.inicio) }, { texto: m.texto.slice(s.inicio, s.fim), ordem: sugestoes.indexOf(s) });
          i = s.fim;
        }
        pedacos.push({ texto: m.texto.slice(i) });
        return (
          <li key={m.id} className="rounded-cartao border border-borda bg-superficie px-3.5 py-2.5">
            <p className="break-words whitespace-pre-wrap">{pedacos.map((p, k) => (p.ordem === undefined ? p.texto : <mark key={`${rodada}-${k}`} className="trecho-lido px-0.5 font-semibold" style={{ animationDelay: `${300 + p.ordem * 320}ms` }}>{p.texto}</mark>))}</p>
            <p className="mt-1 text-sm text-texto-suave">{ROTULO_CANAL[m.canal]}</p>
          </li>
        );
      })}
    </ol>
  );
}
