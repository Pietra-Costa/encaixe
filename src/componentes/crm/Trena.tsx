'use client';

import { useId } from 'react';
import { formatarMoeda } from '@/dominio/formato';

type Props = { minimo: number; maximo: number; valor: number; desejado?: number; nome: string; aoMudar: (v: number) => void };
const PASSO = 10_000;

/** A trena de orçamento: puxar para o valor do cliente encolhe o projeto até caber. */
export function Trena({ minimo, maximo, valor, desejado, nome, aoMudar }: Props) {
  const id = useId(), min = Math.floor(minimo / PASSO) * PASSO, max = Math.ceil(maximo / PASSO) * PASSO, marca = desejado !== undefined && desejado > min && desejado < max ? ((desejado - min) / (max - min)) * 100 : null;
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-2"><span className="font-semibold">Fazer caber em</span><output htmlFor={id} className="font-titulo text-xl font-bold tabular-nums">{formatarMoeda(valor)}</output></label>
      <div className="relative mt-2">
        <input id={id} type="range" min={min} max={max} step={PASSO} value={Math.min(max, Math.max(min, valor))} aria-valuetext={formatarMoeda(valor)} onChange={(e) => aoMudar(Number(e.target.value))} className="controle-trena regua w-full text-texto" />
        {marca !== null && <span aria-hidden style={{ left: `calc(0.4375rem + (100% - 0.875rem) * ${marca / 100})` }} className="pointer-events-none absolute top-0 h-11 border-l-2 border-dashed border-alerta" />}
      </div>
      <p className="mt-1 flex justify-between text-sm text-texto-suave tabular-nums"><span>{formatarMoeda(min)}</span><span>{formatarMoeda(max)}</span></p>
      {desejado !== undefined && desejado < max && <button type="button" onClick={() => aoMudar(desejado)} className="mt-1 min-h-10 cursor-pointer font-semibold text-alerta underline underline-offset-4">Ir ao valor de {nome}: {formatarMoeda(desejado)}</button>}
    </div>
  );
}
