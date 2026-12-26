import { BotaoLink } from '@/componentes/ui/Botao';
import { sugestaoDeMontagem } from '@/dominio/painel';
import { ROTULO_AMBIENTE } from '@/dominio/rotulos';
import type { Espaco } from '@/esquemas/espaco';

/** O convite para o momento mais importante do app: transformar mensagens em projeto. */
export function SecaoSugestao({ espaco, agora }: { espaco: Espaco; agora: Date }) {
  const s = sugestaoDeMontagem(espaco, agora);
  if (!s) return null;
  const nome = s.cliente.nome.split(' ')[0], canais = new Set(s.mensagens.map((m) => m.canal)).size, n = s.mensagens.length;
  return (
    <section aria-labelledby="titulo-sugestao" className="regua flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-cartao bg-marca px-5 pt-5 pb-8 text-texto sm:px-7 sm:pt-6 sm:pb-9">
      <div className="min-w-0 flex-1 basis-72">
        <h2 id="titulo-sugestao" className="text-2xl leading-tight font-extrabold tracking-[-0.02em] sm:text-3xl">{nome} já contou {n === 1 ? 'o que quer' : 'quase tudo'}.</h2>
        <p className="mt-1">{n} {n === 1 ? 'mensagem' : 'mensagens'}{canais > 1 && ` em ${canais} canais`} {n === 1 ? 'vira' : 'viram'} {ROTULO_AMBIENTE[s.tipo].toLowerCase()} em 3D, com preço.</p>
      </div>
      <BotaoLink href={`/pedidos/${s.pedido.id}/projeto`} variante="escolhido" tamanho="grande">Montar projeto de {nome}</BotaoLink>
    </section>
  );
}
