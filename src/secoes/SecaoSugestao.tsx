import { BotaoLink } from '@/componentes/ui/Botao';
import { sugestaoDeMontagem } from '@/dominio/painel';
import { ROTULO_AMBIENTE, ROTULO_CANAL } from '@/dominio/rotulos';
import type { Espaco } from '@/esquemas/espaco';

/** O convite para o momento mais importante do app: transformar mensagens em projeto. */
export function SecaoSugestao({ espaco, agora }: { espaco: Espaco; agora: Date }) {
  const s = sugestaoDeMontagem(espaco, agora);
  if (!s) return null;
  const nome = s.cliente.nome.split(' ')[0], canais = new Set(s.mensagens.map((m) => m.canal)).size, n = s.mensagens.length;
  return (
    <section aria-labelledby="titulo-sugestao" className="regua grid gap-6 rounded-cartao bg-marca p-5 pb-8 text-texto sm:p-8 sm:pb-10 xl:grid-cols-[1fr_1.1fr] xl:items-center xl:gap-12">
      <div>
        <h2 id="titulo-sugestao" className="text-3xl leading-tight font-extrabold tracking-[-0.025em] sm:text-4xl">{nome} já contou {n === 1 ? 'o que quer' : 'quase tudo'}.</h2>
        <p className="mt-2 max-w-md text-lg">{n} {n === 1 ? 'mensagem' : 'mensagens'}{canais > 1 && ` em ${canais} canais`} {n === 1 ? 'vira' : 'viram'} {ROTULO_AMBIENTE[s.tipo].toLowerCase()} em 3D, com preço, em um toque.</p>
        <BotaoLink href={`/pedidos/${s.pedido.id}/projeto`} variante="secundario" tamanho="grande" className="mt-5">Montar projeto de {nome}</BotaoLink>
      </div>
      <ul className="grid gap-2">
        {s.mensagens.slice(-3).map((m) => (
          <li key={m.id} className="rounded-cartao bg-superficie px-4 py-2.5"><p className="line-clamp-2">{m.texto}</p><p className="text-sm text-texto-suave">{ROTULO_CANAL[m.canal]}</p></li>
        ))}
      </ul>
    </section>
  );
}
