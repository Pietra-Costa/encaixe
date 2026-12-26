'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { moverModulo } from '@/dominio/arrumar';
import { HEX, hexDaFrente, TAMPO } from '@/dominio/materiais';
import { elevacao, recuo } from '@/dominio/projeto';
import type { Desenho, Modulo } from '@/esquemas/espaco';
import { Frentes } from './Frentes';

type Props = { desenho: Desenho; largura: number; altura: number; titulo: string; aoMover?: (modulos: Modulo[]) => void; className?: string };
const cm = (mm: number) => String(Math.round(mm / 10));
const traco = 'stroke-texto fill-none [vector-effect:non-scaling-stroke]';

/** Linha de medida com o número no meio, em centímetros. */
function Cota({ de, ate, em, vertical = false, forte = false }: { de: number; ate: number; em: number; vertical?: boolean; forte?: boolean }) {
  const meio = (de + ate) / 2, p = vertical ? { x: em, y: meio } : { x: meio, y: em };
  return (
    <g>
      <path d={vertical ? `M${em} ${de}V${ate}M${em - 35} ${de}h70M${em - 35} ${ate}h70` : `M${de} ${em}H${ate}M${de} ${em - 35}v70M${ate} ${em - 35}v70`} className={traco} />
      <text {...p} dy={vertical ? 0 : -30} dx={vertical ? 55 : 0} textAnchor={vertical ? 'start' : 'middle'} dominantBaseline={vertical ? 'middle' : 'auto'} fontSize={forte ? 125 : 105} className={`fill-texto tabular-nums ${forte ? 'font-bold' : ''}`}>{cm(ate - de)}{forte && ' cm'}</text>
    </g>
  );
}

/** O projeto de frente e de cima, com medidas. Com aoMover, cada módulo pode ser arrastado pela parede. */
export function Vista2D({ desenho, largura: L, altura: A, titulo, aoMover, className = '' }: Props) {
  const [arraste, setArraste] = useState<{ id: string; x: number } | null>(null), inicio = useRef({ toque: 0, posicao: 0, escala: 1 });
  const modulos = arraste ? moverModulo(desenho.modulos, arraste.id, arraste.x, L) : desenho.modulos;
  const alturaVista = Math.max(A, ...modulos.map((m) => elevacao(m) + m.altura)), fundo = Math.max(700, ...modulos.map((m) => recuo(m) + m.profundidade));
  const ordenados = [...modulos].sort((a, b) => Number(b.tipo === 'painel_tv') - Number(a.tipo === 'painel_tv') || elevacao(a) - elevacao(b));
  const xDe = (m: Modulo) => (arraste?.id === m.id ? Math.min(Math.max(arraste.x, 0), L - m.largura) : m.posicao);

  function pegar(e: PointerEvent<SVGGElement>, m: Modulo) {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    inicio.current = { toque: e.clientX, posicao: m.posicao, escala: e.currentTarget.getScreenCTM()?.a || 1 };
    setArraste({ id: m.id, x: m.posicao });
  }
  const levar = (e: PointerEvent) => { if (arraste) setArraste({ id: arraste.id, x: inicio.current.posicao + (e.clientX - inicio.current.toque) / inicio.current.escala }); };
  function soltar() { if (arraste && modulos !== desenho.modulos) aoMover?.(modulos); setArraste(null); }
  /** As setas levam ao próximo lugar possível, mesmo que seja do outro lado do vizinho. */
  function teclar(e: KeyboardEvent, m: Modulo) {
    const lado = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (!lado) return;
    e.preventDefault();
    for (let d = 10; d <= L; d += 10) {
      const novos = moverModulo(desenho.modulos, m.id, m.posicao + d * lado, L), novo = novos.find((x) => x.id === m.id);
      if (novo && Math.sign(novo.posicao - m.posicao) === lado) return aoMover?.(novos);
    }
  }
  const pegavel = (m: Modulo) => (!aoMover || m.tipo === 'painel_tv' ? {} : {
    role: 'button', tabIndex: 0, 'aria-label': `Mover ${m.nome}. Está a ${cm(m.posicao)} cm da esquerda. Use as setas.`, onKeyDown: (e: KeyboardEvent) => teclar(e, m),
    onPointerDown: (e: PointerEvent<SVGGElement>) => pegar(e, m), onPointerMove: levar, onPointerUp: soltar, onPointerCancel: () => setArraste(null),
    className: `touch-pan-y cursor-ew-resize outline-offset-2 transition-opacity ${arraste?.id === m.id ? 'opacity-75' : ''}`,
  });
  const noChao = modulos.filter((m) => m.parede === 'fundo' && elevacao(m) < 300 && m.tipo !== 'painel_tv'), noAlto = modulos.filter((m) => elevacao(m) > 1000), noCentro = modulos.filter((m) => m.parede === 'centro');
  return (
    <div className={`grid [align-content:safe_center] gap-5 overflow-x-auto bg-superficie p-3 text-texto select-none sm:p-5 ${className}`}>
      <figure className="min-w-72">
        <figcaption className="mb-1 font-semibold">De frente <span className="font-normal text-texto-suave">(medidas em cm)</span></figcaption>
        <svg viewBox={`-60 ${-alturaVista - 230} ${L + 760} ${alturaVista + 720}`} role={aoMover ? 'group' : 'img'} aria-label={`${titulo}, vista de frente com medidas`} className="mx-auto block max-h-[44dvh] w-full print:max-h-72">
          <rect x={0} y={-A} width={L} height={A} fill={HEX.parede} /><line x1={-60} x2={L + 60} y1={0} y2={0} className={traco} />
          {ordenados.filter((m) => m.parede === 'fundo').map((m) => <g key={m.id} {...pegavel(m)}><Frentes m={m} x={xDe(m)} y={-elevacao(m) - m.altura} desenho={desenho} /></g>)}
          {noCentro.map((m) => <rect key={m.id} x={xDe(m)} y={-m.altura} width={m.largura} height={m.altura} strokeDasharray="6 5" className={`${traco} pointer-events-none`} />)}
          {noAlto.map((m) => <Cota key={m.id} de={m.posicao} ate={m.posicao + m.largura} em={-elevacao(m) - m.altura - 70} />)}
          {noChao.map((m) => <Cota key={m.id} de={m.posicao} ate={m.posicao + m.largura} em={200} />)}
          <Cota de={0} ate={L} em={430} forte /><Cota de={-A} ate={0} em={L + 130} vertical forte />
        </svg>
      </figure>
      <figure className="min-w-72">
        <figcaption className="mb-1 font-semibold">De cima</figcaption>
        <svg viewBox={`-60 -120 ${L + 760} ${fundo + 480}`} role={aoMover ? 'group' : 'img'} aria-label={`${titulo}, vista de cima com medidas`} className="mx-auto block max-h-[32dvh] w-full print:max-h-60">
          <rect x={-60} y={-80} width={L + 120} height={80} fill={HEX.metal} />
          {[...ordenados].filter((m) => m.tipo !== 'painel_tv').sort((a, b) => elevacao(a) - elevacao(b)).map((m) => {
            const alto = elevacao(m) > 1000, x = xDe(m), y = recuo(m);
            return (
              <g key={m.id} {...(alto ? {} : pegavel(m))}>
                <rect x={x} y={y} width={m.largura} height={m.profundidade} fill={alto ? 'none' : m.tipo === 'balcao' || m.tipo === 'ilha' ? TAMPO[desenho.tampo].hex : hexDaFrente(desenho)} strokeDasharray={alto ? '6 5' : undefined} className={`stroke-texto [vector-effect:non-scaling-stroke] ${alto ? 'pointer-events-none' : ''}`} />
                {m.equipamento === 'cooktop' && !alto && [[0.35, 0.35], [0.65, 0.35], [0.35, 0.65], [0.65, 0.65]].map(([a, b]) => <circle key={`${a}${b}`} cx={x + m.largura * a!} cy={y + m.profundidade * b!} r={62} fill={HEX.vidro} />)}
                {(m.equipamento === 'pia' || m.equipamento === 'tanque' || m.equipamento === 'cuba') && <rect x={x + m.largura / 2 - 230} y={y + 130} width={460} height={Math.min(330, m.profundidade - 190)} rx={50} fill={HEX.piso} stroke={HEX.metal} strokeWidth={8} />}
              </g>
            );
          })}
          {noCentro.map((m) => <g key={m.id}><Cota de={m.posicao} ate={m.posicao + m.largura} em={recuo(m) + m.profundidade + 230} /><Cota de={recuo(m)} ate={recuo(m) + m.profundidade} em={L + 130} vertical /></g>)}
          {noChao[0] && <Cota de={0} ate={Math.max(...noChao.map((m) => m.profundidade))} em={L + 130} vertical />}
        </svg>
      </figure>
    </div>
  );
}
