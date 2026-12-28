import { GraficoBarras, GraficoColunas } from '@/componentes/ui/Grafico';
import { EstadoVazio } from '@/componentes/ui/EstadoVazio';
import { formatarMoeda } from '@/dominio/formato';
import { vendasPorCanal, vendasPorMes, type Barra } from '@/dominio/vendas';
import { perdasPorMotivo } from '@/dominio/perda';
import type { Espaco } from '@/esquemas/espaco';

const itens = (l: Barra[]) => l.map((b) => ({ rotulo: b.rotulo, valor: b.valor, texto: formatarMoeda(b.valor), detalhe: b.quantas === 1 ? '1 venda' : `${b.quantas} vendas` }));

/** RN-76: dois gráficos que ajudam a decidir, e só. */
export function SecaoGraficos({ espaco, agora }: { espaco: Espaco; agora: Date }) {
  const meses = vendasPorMes(espaco, agora), canais = vendasPorCanal(espaco, agora), melhor = canais[0], perdas = perdasPorMotivo(espaco, agora);
  if (!melhor) return <EstadoVazio titulo="Os gráficos aparecem com a primeira venda" />;
  const total = canais.reduce((s, c) => s + c.valor, 0);
  return (
    <section aria-labelledby="titulo-graficos">
      <h2 id="titulo-graficos" className="mb-3 text-xl font-bold">Vendas dos últimos 6 meses</h2>
      <div className="grid rounded-cartao border border-borda bg-superficie lg:grid-cols-[1.35fr_1fr]">
        <div className="min-w-0 border-b border-borda p-5 lg:border-r lg:border-b-0"><h3 className="mb-2 font-semibold">Por mês</h3><GraficoColunas titulo="Vendas por mês" colunas={['Mês', 'Valor', 'Vendas']} itens={itens(meses)} /></div>
        <div className="min-w-0 p-5"><h3 className="font-semibold">{melhor.rotulo} trouxe {Math.round((melhor.valor / total) * 100)}% do valor vendido</h3><p className="mb-4 text-texto-suave">De onde vieram os clientes que compraram</p><GraficoBarras titulo="Vendas por canal" colunas={['Canal', 'Valor', 'Vendas']} itens={itens(canais)} /></div>
      </div>
      {perdas[0] && (
        <div className="mt-4 rounded-cartao border border-borda bg-superficie p-5 lg:grid lg:grid-cols-[1fr_1.35fr] lg:gap-10">
          <div className="mb-4 lg:mb-0"><h3 className="font-semibold">Por que não fechou</h3><p className="font-titulo text-3xl font-bold tabular-nums">{formatarMoeda(perdas.reduce((s, m) => s + m.valor, 0))}</p><p className="text-texto-suave">deixaram de entrar em 6 meses. O que mais pesou: {perdas[0].rotulo.toLowerCase()}.</p></div>
          <GraficoBarras titulo="Vendas perdidas por motivo" colunas={['Motivo', 'Valor', 'Vendas']} itens={itens(perdas)} />
        </div>
      )}
    </section>
  );
}
