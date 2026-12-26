import { HEX, hexDaFrente } from '@/dominio/materiais';
import { elevacao } from '@/dominio/projeto';
import type { Desenho, Modulo } from '@/esquemas/espaco';

const linha = { stroke: HEX.metal, strokeWidth: 8, strokeOpacity: 0.55 };
function Frentes({ m, x, y, cor }: { m: Modulo; x: number; y: number; cor: string }) {
  const L = m.largura, A = m.altura, pe = y === -A && m.tipo !== 'mesa' ? Math.min(90, A * 0.1) : 0, alto = A - pe;
  if (m.equipamento === 'lavadora') return <><rect x={x + 25} y={y + 20} width={L - 50} height={A - 20} rx={20} fill={HEX.pedra} {...linha} /><circle cx={x + L / 2} cy={y + A * 0.55} r={170} fill={HEX.vidro} /></>;
  if (m.tipo === 'painel_tv') return <><rect x={x} y={y} width={L} height={A} fill={cor} /><rect x={x + L / 2 - Math.min(700, L * 0.4)} y={y + A * 0.24} width={Math.min(1400, L * 0.8)} height={Math.min(790, L * 0.45)} rx={12} fill={HEX.vidro} /></>;
  if (m.tipo === 'mesa') return <><rect x={x} y={y} width={L} height={40} fill={cor} {...linha} /><rect x={x} y={y + 40} width={40} height={A - 40} fill={cor} /><rect x={x + L - 40} y={y + 40} width={40} height={A - 40} fill={cor} /><rect x={x + L / 2 - 280} y={y - 420} width={560} height={330} rx={10} fill={HEX.vidro} /><rect x={x + L / 2 - 20} y={y - 90} width={40} height={90} fill={HEX.metal} /></>;
  if (m.tipo === 'cama') return <><rect x={x} y={-950} width={L} height={950} rx={20} fill={cor} {...linha} /><rect x={x + 20} y={-640} width={L - 40} height={300} rx={60} fill={HEX.pedra} /><rect x={x} y={-420} width={L} height={420} fill={HEX.piso} /></>;
  if (m.tipo === 'ilha') return <><rect x={x - 20} y={y - 10} width={L + 40} height={45} fill={HEX.pedra} {...linha} /><rect x={x} y={y + 35} width={L} height={A - 35} fill={HEX.madeira} />{Array.from({ length: Math.floor(L / 90) }, (_, i) => <line key={i} x1={x + 45 + i * 90} x2={x + 45 + i * 90} y1={y + 40} y2={0} stroke={HEX.madeiraEscura} strokeWidth={14} />)}</>;
  const portas = Math.ceil(L / 500), gavetas = alto < 300 ? 1 : alto < 500 ? 2 : 3;
  return (
    <>
      {pe > 0 && <rect x={x + 15} y={-pe} width={L - 30} height={pe} fill={HEX.metal} />}
      <rect x={x} y={y} width={L} height={alto} fill={m.equipamento === 'espelho' ? HEX.espelho : m.interior === 'aberto' ? HEX.madeiraEscura : cor} {...linha} />
      {m.interior === 'portas' && Array.from({ length: portas - 1 }, (_, i) => <line key={i} x1={x + (L * (i + 1)) / portas} x2={x + (L * (i + 1)) / portas} y1={y} y2={y + alto} {...linha} />)}
      {m.interior === 'gavetas' && Array.from({ length: gavetas }, (_, i) => <g key={i}>{i > 0 && <line x1={x} x2={x + L} y1={y + (alto * i) / gavetas} y2={y + (alto * i) / gavetas} {...linha} />}<rect x={x + L / 2 - 110} y={y + (alto * i) / gavetas + 40} width={220} height={16} fill={HEX.metal} /></g>)}
      {m.interior === 'aberto' && Array.from({ length: Math.max(1, Math.round(alto / 360)) - 1 }, (_, i, l = Math.round(alto / 360)) => <line key={i} x1={x} x2={x + L} y1={y + (alto * (i + 1)) / l} y2={y + (alto * (i + 1)) / l} stroke={cor} strokeWidth={26} />)}
      {m.tipo === 'torre' && <rect x={x + 50} y={-1360} width={L - 100} height={560} rx={14} fill={HEX.vidro} />}
      {m.tipo === 'balcao' && <rect x={x} y={y - 30} width={L} height={34} fill={HEX.pedra} {...linha} />}
      {m.equipamento === 'cooktop' && <rect x={x + L / 2 - 280} y={y - 44} width={560} height={16} fill={HEX.vidro} />}
      {(m.equipamento === 'pia' || m.equipamento === 'cuba' || m.equipamento === 'tanque') && <path d={`M${x + L / 2} ${y - 30}v-240q0-70 70-70t70 70v30`} fill="none" stroke={HEX.metal} strokeWidth={24} />}
    </>
  );
}

/** Vista de frente dos mesmos módulos do 3D. Leve o bastante para listas e para impressão. */
export function Miniatura({ desenho, largura, className = '', titulo }: { desenho: Desenho; largura: number; className?: string; titulo?: string }) {
  const L = Math.max(largura, 2600), folga = 260, x0 = (L - largura) / 2, cor = hexDaFrente(desenho), alto = L * 0.62 + 250, fundo = desenho.modulos.filter((m) => m.parede === 'fundo'), frente = desenho.modulos.filter((m) => m.parede === 'centro');
  const y0 = -Math.max(alto - 330, 2450);
  return (
    <svg viewBox={`${-folga} ${y0} ${L + folga * 2} ${-y0 + 330}`} preserveAspectRatio="xMidYMax meet" role={titulo ? 'img' : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true} className={`block ${className}`}>
      <rect x={-9000} y={-9000} width={18000} height={9000} fill={HEX.parede} /><rect x={-9000} y={0} width={18000} height={2000} fill={HEX.piso} />
      {[...fundo].sort((a, b) => Number(b.tipo === 'painel_tv') - Number(a.tipo === 'painel_tv')).map((m) => <Frentes key={m.id} m={m} x={x0 + m.posicao} y={-elevacao(m) - m.altura} cor={cor} />)}
      <g transform="translate(0 190)">{frente.map((m) => <Frentes key={m.id} m={m} x={x0 + m.posicao} y={-m.altura} cor={cor} />)}</g>
    </svg>
  );
}
