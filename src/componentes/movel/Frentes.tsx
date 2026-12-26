import { ESTILO, HEX, hexDaFrente, MADEIRA, TAMPO } from '@/dominio/materiais';
import type { Desenho, Modulo } from '@/esquemas/espaco';

const linha = { stroke: HEX.metal, strokeWidth: 8, strokeOpacity: 0.55 };
const fina = { stroke: HEX.metal, strokeWidth: 6, strokeOpacity: 0.35, fill: 'none' };
const lista = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i);

/** Moldura, ripas e puxador de uma porta ou gaveta, conforme o estilo. */
function Detalhe({ d, x, y, w, h, gaveta }: { d: Desenho; x: number; y: number; w: number; h: number; gaveta?: boolean }) {
  const { frente, puxador } = ESTILO[d.estilo], b = Math.min(60, w * 0.18, h * 0.24), metal = puxador === 'dourado' ? HEX.dourado : HEX.metal, n = Math.round(w / 70);
  return (
    <>
      {frente === 'moldura' && <rect x={x + b} y={y + b} width={w - b * 2} height={h - b * 2} {...fina} />}
      {frente === 'ripada' && lista(n - 1).map((i) => <line key={i} x1={x + (w * (i + 1)) / n} x2={x + (w * (i + 1)) / n} y1={y + 8} y2={y + h - 8} {...fina} strokeWidth={12} />)}
      {puxador !== 'cava' && (gaveta ? <rect x={x + w / 2 - 110} y={y + 36} width={220} height={16} fill={metal} /> : <rect x={x + w - 44} y={h > 1000 ? y + h - 1100 : y + h * 0.3} width={14} height={Math.min(260, h * 0.3)} fill={metal} />)}
    </>
  );
}

/** Um módulo visto de frente. y é o topo e o chão fica em zero. */
export function Frentes({ m, x, y, desenho: d }: { m: Modulo; x: number; y: number; desenho: Desenho }) {
  const cor = hexDaFrente(d), pedra = TAMPO[d.tampo].hex, L = m.largura, A = m.altura, pe = y === -A && m.tipo !== 'mesa' ? Math.min(90, A * 0.1) : 0, alto = A - pe;
  if (m.equipamento === 'lavadora') return <><rect x={x + 25} y={y + 20} width={L - 50} height={A - 20} rx={20} fill={HEX.pedra} {...linha} /><circle cx={x + L / 2} cy={y + A * 0.55} r={170} fill={HEX.vidro} /><rect x={x} y={y - 30} width={L} height={34} fill={pedra} {...linha} /></>;
  if (m.tipo === 'painel_tv') return <><rect x={x} y={y} width={L} height={A} fill={cor} /><rect x={x + L / 2 - Math.min(700, L * 0.4)} y={y + A * 0.24} width={Math.min(1400, L * 0.8)} height={Math.min(790, L * 0.45)} rx={12} fill={HEX.vidro} /></>;
  if (m.tipo === 'mesa') return <><rect x={x} y={y} width={L} height={40} fill={cor} {...linha} /><rect x={x} y={y + 40} width={40} height={A - 40} fill={cor} /><rect x={x + L - 40} y={y + 40} width={40} height={A - 40} fill={cor} /><rect x={x + L / 2 - 280} y={y - 420} width={560} height={330} rx={10} fill={HEX.vidro} /><rect x={x + L / 2 - 20} y={y - 90} width={40} height={90} fill={HEX.metal} /></>;
  if (m.tipo === 'cama') return <><rect x={x} y={-950} width={L} height={950} rx={20} fill={cor} {...linha} /><rect x={x + 20} y={-640} width={L - 40} height={300} rx={60} fill={HEX.pedra} /><rect x={x} y={-420} width={L} height={420} fill={HEX.piso} /></>;
  if (m.tipo === 'ilha') return <><rect x={x - 20} y={y - 10} width={L + 40} height={45} fill={pedra} {...linha} /><rect x={x} y={y + 35} width={L} height={A - 35} fill={MADEIRA[d.madeira].hex} />{lista(Math.floor(L / 90)).map((i) => <line key={i} x1={x + 45 + i * 90} x2={x + 45 + i * 90} y1={y + 40} y2={0} stroke={HEX.metal} strokeOpacity={0.25} strokeWidth={14} />)}</>;
  const portas = Math.ceil(L / 500), gavetas = alto < 300 ? 1 : alto < 500 ? 2 : 3, prateleiras = Math.max(1, Math.round(alto / 360));
  return (
    <>
      {pe > 0 && <rect x={x + 15} y={-pe} width={L - 30} height={pe} fill={HEX.metal} />}
      <rect x={x} y={y} width={L} height={alto} fill={m.equipamento === 'espelho' ? HEX.espelho : m.interior === 'aberto' ? HEX.madeiraEscura : cor} {...linha} />
      {m.interior === 'portas' && lista(portas).map((i) => <g key={i}>{i > 0 && <line x1={x + (L * i) / portas} x2={x + (L * i) / portas} y1={y} y2={y + alto} {...linha} />}{m.equipamento !== 'espelho' && <Detalhe d={d} x={x + (L * i) / portas} y={y} w={L / portas} h={alto} />}</g>)}
      {m.interior === 'gavetas' && lista(gavetas).map((i) => <g key={i}>{i > 0 && <line x1={x} x2={x + L} y1={y + (alto * i) / gavetas} y2={y + (alto * i) / gavetas} {...linha} />}<Detalhe gaveta d={d} x={x} y={y + (alto * i) / gavetas} w={L} h={alto / gavetas} /></g>)}
      {m.interior === 'aberto' && lista(prateleiras - 1).map((i) => <line key={i} x1={x} x2={x + L} y1={y + (alto * (i + 1)) / prateleiras} y2={y + (alto * (i + 1)) / prateleiras} stroke={cor} strokeWidth={26} />)}
      {m.tipo === 'torre' && <rect x={x + 50} y={-1360} width={L - 100} height={560} rx={14} fill={HEX.vidro} />}
      {m.tipo === 'balcao' && <rect x={x} y={y - 30} width={L} height={34} fill={pedra} {...linha} />}
      {m.equipamento === 'cooktop' && <rect x={x + L / 2 - 280} y={y - 44} width={560} height={16} fill={HEX.vidro} />}
      {(m.equipamento === 'pia' || m.equipamento === 'cuba' || m.equipamento === 'tanque') && <path d={`M${x + L / 2} ${y - 30}v-240q0-70 70-70t70 70v30`} fill="none" stroke={HEX.metal} strokeWidth={24} />}
    </>
  );
}
