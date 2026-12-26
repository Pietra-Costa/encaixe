import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CORES_LACA, ESTILO, HEX, MADEIRA, usaCor } from '@/dominio/materiais';
import { elevacao, recuo } from '@/dominio/projeto';
import type { Desenho, Modulo } from '@/esquemas/espaco';
import * as T from './texturas';

export type Movel = { abrir: (t: number) => void };
type Pecas = { grupo: THREE.Group; moveis: Movel[] };
const ESP = 0.018, FOLGA = 0.003, RODAPE = 0.1;

/** Os materiais são criados uma vez e reaproveitados entre cenas. */
function criarMateriais() {
  const mad = T.madeira();
  return {
    mad,
    frente: new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.35 }),
    madeira: new THREE.MeshStandardMaterial({ map: mad, roughness: 0.62 }),
    corpo: new THREE.MeshStandardMaterial({ color: '#ECEAE4', roughness: 0.6 }),
    pedra: new THREE.MeshStandardMaterial({ roughness: 0.28 }),
    puxador: new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.6 }),
    preto: new THREE.MeshStandardMaterial({ color: '#191B1C', roughness: 0.38, metalness: 0.6 }),
    vidro: new THREE.MeshPhysicalMaterial({ color: '#0B0D0E', roughness: 0.08, clearcoat: 1 }),
    inox: new THREE.MeshStandardMaterial({ color: '#B9BCBC', roughness: 0.3, metalness: 1 }),
    espelho: new THREE.MeshStandardMaterial({ color: '#C9D6DA', roughness: 0.08, metalness: 0.35 }),
    louca: new THREE.MeshPhysicalMaterial({ color: '#F6F6F3', roughness: 0.15, clearcoat: 0.6 }),
    rodape: new THREE.MeshStandardMaterial({ color: '#25282A', roughness: 0.8 }),
    couro: new THREE.MeshStandardMaterial({ color: '#8A5A3A', roughness: 0.7 }),
    tecido: new THREE.MeshStandardMaterial({ color: '#E9E4DA', roughness: 0.95 }),
    manta: new THREE.MeshStandardMaterial({ color: '#7E8C86', roughness: 1 }),
    luz: new THREE.MeshBasicMaterial({ color: '#FFE3B0' }),
    folha: new THREE.MeshStandardMaterial({ color: '#4F6B45', roughness: 0.8, side: THREE.DoubleSide }),
    barro: new THREE.MeshStandardMaterial({ color: '#C8B8A2', roughness: 0.9 }),
    escuro: new THREE.MeshStandardMaterial({ color: '#1E2326', roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide }),
    limao: new THREE.MeshStandardMaterial({ color: '#E3B51E', roughness: 0.5 }),
    anel: new THREE.MeshBasicMaterial({ color: '#4A4E50' }),
    parede: new THREE.MeshStandardMaterial({ color: '#D9D7D0', roughness: 0.95 }),
    piso: new THREE.MeshStandardMaterial({ map: T.piso(), color: '#EFEDE8', roughness: 0.4 }),
    halo: new THREE.MeshBasicMaterial({ map: T.brilhoLed(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 }),
    azulejo: new THREE.MeshStandardMaterial({ map: T.azulejo(), bumpMap: T.azulejoRelevo(), bumpScale: 1.2, roughness: 0.22 }),
  };
}
let guardados: ReturnType<typeof criarMateriais> | undefined;
const M = () => (guardados ??= criarMateriais());

const pedras = new Map<Desenho['tampo'], THREE.Texture>();
const texturaDoTampo = (t: Desenho['tampo']) => {
  if (t === 'madeira') return M().mad;
  if (!pedras.has(t)) pedras.set(t, t === 'granito' ? T.granito() : t === 'marmore' ? T.marmore() : T.pedra());
  return pedras.get(t)!;
};
let jeito: (typeof ESTILO)[Desenho['estilo']] = ESTILO.moderno;
/** Os móveis de uma cena dividem os materiais, então basta pintar uma vez. */
function pintar({ acabamento, cor, madeira, tampo, estilo }: Desenho) {
  const { frente, mad, pedra, puxador, madeira: detalhe } = M(), tom = MADEIRA[madeira].tom;
  jeito = ESTILO[estilo];
  frente.map = acabamento === 'madeirado' ? mad : null;
  if (acabamento === 'madeirado') frente.color.setRGB(...tom); else frente.color.set(usaCor(acabamento) ? CORES_LACA[cor].hex : acabamento === 'vidro' ? HEX.reflexo : HEX.branco);
  frente.roughness = { laca: 0.42, branco: 0.5, colorido: 0.62, madeirado: 0.6, vidro: 0.1 }[acabamento];
  frente.metalness = acabamento === 'vidro' ? 0.45 : 0;
  frente.clearcoat = acabamento === 'laca' ? 0.25 : acabamento === 'vidro' ? 1 : 0;
  detalhe.color.setRGB(...tom);
  pedra.map = texturaDoTampo(tampo); pedra.roughness = tampo === 'madeira' ? 0.55 : 0.28;
  puxador.color.set(jeito.puxador === 'dourado' ? HEX.dourado : HEX.metal);
  for (const m of [frente, pedra]) m.needsUpdate = true;
}

// Mapeia a textura em metros reais, para o veio não esticar em peças grandes.
let semente = 1;
const sorteio = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
function emMetros<G extends THREE.BufferGeometry>(geo: G): G {
  const p = geo.getAttribute('position'), n = geo.getAttribute('normal'), uv = new Float32Array(p.count * 2), du = sorteio(), dv = sorteio();
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const [u, v] = ax > ay && ax > az ? [p.getZ(i), p.getY(i)] : ay > az ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)];
    uv[i * 2] = u + du; uv[i * 2 + 1] = v + dv;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}
const comSombra = <O extends THREE.Mesh>(m: O): O => { m.castShadow = m.receiveShadow = true; return m; };
function caixa(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, raio = 0.0025) {
  const geo = raio ? new RoundedBoxGeometry(w, h, d, 2, Math.min(raio, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d);
  const m = comSombra(new THREE.Mesh(emMetros(geo), mat)); m.position.set(x, y, z); return m;
}
function cilindro(r1: number, r2: number, h: number, mat: THREE.Material, x: number, y: number, z: number, lados = 24) {
  const m = comSombra(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, lados), mat)); m.position.set(x, y, z); return m;
}
const novo = (): Pecas => ({ grupo: new THREE.Group(), moveis: [] });

/** Moldura ou ripas por cima da porta lisa, conforme o estilo. */
function decorar(alvo: THREE.Group, w: number, h: number, x: number) {
  const { frente } = M(), z = ESP / 2 + 0.003, b = Math.min(0.055, w * 0.2, h * 0.24);
  if (jeito.frente === 'moldura') for (const k of [-1, 1]) alvo.add(caixa(w - FOLGA, b, 0.007, frente, x, k * (h / 2 - b / 2 - FOLGA / 2), z, 0), caixa(b, h - b * 2, 0.007, frente, x + k * (w / 2 - b / 2 - FOLGA / 2), 0, z, 0));
  if (jeito.frente !== 'ripada') return;
  const n = Math.max(3, Math.round(w / 0.04)), passo = (w - FOLGA) / n, ripas = new THREE.InstancedMesh(emMetros(new THREE.BoxGeometry(passo * 0.62, h - FOLGA, 0.009)), frente, n), mt = new THREE.Matrix4();
  for (let i = 0; i < n; i++) ripas.setMatrixAt(i, mt.makeTranslation(x - w / 2 + FOLGA / 2 + (i + 0.5) * passo, 0, z + 0.001));
  alvo.add(comSombra(ripas));
}
/** Sem puxador, uma cava escura na borda por onde a mão entra. */
const cava = (w: number, h: number, x: number, y: number) => caixa(w, h, 0.002, M().rodape, x, y, ESP / 2 + 0.001, 0);

type Armario = { w: number; h: number; d: number; tipo?: Modulo['interior']; qtd?: number; puxador?: 'topo' | 'baixo' | 'meio'; rodape?: boolean; espelho?: boolean };
/** Medidas em metros, fundo em z = 0 e base em y = 0. */
function armario({ w, h, d, tipo = 'portas', qtd = Math.max(1, Math.ceil(w / 0.5)), puxador = 'topo', rodape = true, espelho = false }: Armario): Pecas {
  const { grupo: g, moveis } = novo(), { corpo, frente, puxador: metal } = M(), semPuxador = jeito.puxador === 'cava';
  const y0 = rodape ? RODAPE : 0, alt = h - y0, corpoD = d - ESP, casca = tipo === 'aberto' ? frente : corpo;
  g.add(caixa(ESP, alt, corpoD, casca, -w / 2 + ESP / 2, y0 + alt / 2, corpoD / 2, 0), caixa(ESP, alt, corpoD, casca, w / 2 - ESP / 2, y0 + alt / 2, corpoD / 2, 0),
    caixa(w - ESP * 2, ESP, corpoD, casca, 0, y0 + ESP / 2, corpoD / 2, 0), caixa(w - ESP * 2, alt, 0.006, casca, 0, y0 + alt / 2, 0.003, 0));
  if (!rodape || h > 1 || tipo === 'aberto') g.add(caixa(w - ESP * 2, ESP, corpoD, casca, 0, h - ESP / 2, corpoD / 2, 0));
  if (tipo !== 'gavetas') {
    const vaos = Math.max(tipo === 'aberto' ? 1 : 2, Math.round(alt / (tipo === 'aberto' ? 0.36 : 0.45)));
    for (let i = 1; i < vaos; i++) g.add(caixa(w - ESP * 2, ESP, corpoD - 0.04, casca, 0, y0 + (alt * i) / vaos, corpoD / 2, 0));
  }
  if (rodape) g.add(caixa(w, RODAPE, 0.02, M().rodape, 0, RODAPE / 2, d - 0.06, 0));
  if (tipo === 'portas') {
    const pw = w / qtd;
    for (let i = 0; i < qtd; i++) {
      const esq = qtd === 1 || i % 2 === 0, eixo = new THREE.Group(), s = esq ? 1 : -1;
      eixo.position.set(-w / 2 + (esq ? i : i + 1) * pw, y0 + alt / 2, corpoD + ESP / 2);
      eixo.add(caixa(pw - FOLGA, alt - FOLGA, ESP, frente, (s * pw) / 2, 0, 0));
      if (!espelho) decorar(eixo, pw, alt, (s * pw) / 2);
      else eixo.add(caixa(pw - 0.03, alt - 0.03, 0.004, M().espelho, (s * pw) / 2, 0, ESP / 2 + 0.002, 0));
      const py = puxador === 'topo' ? alt / 2 - 0.13 : puxador === 'baixo' ? -alt / 2 + 0.13 : -alt / 2 + 0.95, ph = puxador === 'meio' ? 0.4 : 0.16;
      if (semPuxador) eixo.add(puxador === 'meio' ? cava(0.014, alt * 0.5, s * (pw - 0.01), 0) : cava(pw - FOLGA, 0.014, (s * pw) / 2, (puxador === 'topo' ? 1 : -1) * (alt / 2 - 0.009)));
      else {
        eixo.add(caixa(0.01, ph, 0.012, metal, s * (pw - 0.035), py, ESP / 2 + 0.02));
        for (const k of [-1, 1]) eixo.add(caixa(0.008, 0.008, 0.02, metal, s * (pw - 0.035), py + k * ph * 0.38, ESP / 2 + 0.008, 0));
      }
      moveis.push({ abrir: (t) => { eixo.rotation.y = -s * t * 1.45; } });
      g.add(eixo);
    }
  } else if (tipo === 'gavetas') {
    const partes = alt < 0.3 ? [1] : alt < 0.5 ? [0.45, 0.55] : [0.24, 0.36, 0.4];
    let y = h;
    partes.forEach((parte, i) => {
      const gh = alt * parte, gav = new THREE.Group(), z0 = corpoD + ESP / 2;
      y -= gh; gav.position.set(0, y + gh / 2, z0);
      decorar(gav, w, gh, 0);
      gav.add(caixa(w - FOLGA, gh - FOLGA, ESP, frente), semPuxador ? cava(w - FOLGA, 0.014, 0, gh / 2 - 0.009) : caixa(Math.min(0.3, w * 0.4), 0.01, 0.012, metal, 0, gh / 2 - 0.045, ESP / 2 + 0.02), caixa(w - 0.06, 0.012, corpoD - 0.05, corpo, 0, -gh / 2 + 0.03, -corpoD / 2, 0));
      for (const k of [-1, 1]) gav.add(caixa(0.012, gh * 0.55, corpoD - 0.05, corpo, k * (w / 2 - 0.03), -gh * 0.1, -corpoD / 2, 0));
      moveis.push({ abrir: (t) => { gav.position.z = z0 + t * Math.min(0.4, corpoD * 0.7) * (1 - i * 0.27); } });
      g.add(gav);
    });
  }
  return { grupo: g, moveis };
}

function torre(w: number, h: number): Pecas {
  const { grupo: g, moveis } = novo(), { corpo, frente, vidro, inox } = M();
  const baixo = armario({ w, h: 0.76, d: 0.6, qtd: 1 }), cima = armario({ w, h: Math.max(0.3, h - 1.42), d: 0.6, qtd: 1, rodape: false, puxador: 'baixo' });
  cima.grupo.position.y = 1.42;
  g.add(baixo.grupo, cima.grupo, caixa(w, 0.66, 0.57, corpo, 0, 1.09, 0.285, 0), caixa(w - FOLGA, 0.655, ESP, frente, 0, 1.09, 0.59),
    caixa(0.56, 0.56, 0.012, vidro, 0, 1.08, 0.606, 0.006), caixa(0.44, 0.012, 0.014, inox, 0, 1.27, 0.634), caixa(0.56, 0.004, 0.013, inox, 0, 1.3, 0.607, 0));
  moveis.push(...baixo.moveis, ...cima.moveis);
  return { grupo: g, moveis };
}

function tampo(w: number, d: number, mat: THREE.Material, furos: { x: number; w: number }[] = []) {
  const quina = (x0: number, x1: number, y0: number, y1: number) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => new THREE.Vector2(x, y));
  const s = new THREE.Shape(quina(-w / 2, w / 2, 0, d));
  for (const f of furos) s.holes.push(new THREE.Path(quina(f.x - f.w / 2, f.x + f.w / 2, 0.13, Math.min(0.5, d - 0.08)).reverse()));
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.028, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2 });
  geo.rotateX(Math.PI / 2); geo.translate(0, 0.03, 0);
  return comSombra(new THREE.Mesh(emMetros(geo), mat));
}
function torneira(x: number, z = 0.075) {
  const curva = new THREE.CatmullRomCurve3([[0, 0], [0.24, 0], [0.33, 0.03], [0.36, 0.1], [0.33, 0.17], [0.27, 0.18]].map(([y, k]) => new THREE.Vector3(0, y, k)));
  const g = new THREE.Group(), cano = comSombra(new THREE.Mesh(new THREE.TubeGeometry(curva, 40, 0.011, 12), M().preto));
  cano.position.y = 0.03;
  g.add(cano, cilindro(0.022, 0.022, 0.03, M().preto, 0, 0.045, 0), caixa(0.05, 0.008, 0.008, M().preto, 0.035, 0.08, 0));
  g.position.set(x, 0, z); return g;
}
function planta(x: number, z: number) {
  const g = new THREE.Group(); g.add(cilindro(0.05, 0.038, 0.12, M().barro, 0, 0.06, 0));
  const geo = new THREE.SphereGeometry(0.032, 8, 6);
  for (let i = 0; i < 22; i++) {
    const f = comSombra(new THREE.Mesh(geo, M().folha)), a = i * 2.4, r = 0.015 + (i % 5) * 0.012;
    f.scale.set(0.5, 1.7, 0.16); f.position.set(Math.cos(a) * r, 0.15 + (i % 7) * 0.017, Math.sin(a) * r); f.rotation.set(Math.sin(a) * 0.7, -a, -Math.cos(a) * 0.7); g.add(f);
  }
  g.position.set(x, 0.03, z); return g;
}

/** Um tampo só por cima dos balcões vizinhos, com cuba, torneira e cooktop onde foram pedidos. */
function bancada(balcoes: Modulo[], x: (m: Modulo) => number): THREE.Group {
  const g = new THREE.Group(), { inox, vidro, louca, pedra, anel, madeira } = M();
  const x0 = Math.min(...balcoes.map((m) => x(m) - m.largura / 2000)), x1 = Math.max(...balcoes.map((m) => x(m) + m.largura / 2000));
  const c = (x0 + x1) / 2, w = x1 - x0, d = Math.max(...balcoes.map((m) => m.profundidade)) / 1000 + 0.03;
  const agua = balcoes.filter((m) => m.equipamento === 'pia' || m.equipamento === 'tanque'), larguraCuba = (m: Modulo) => Math.min(0.54, m.largura / 1000 - 0.12);
  g.add(tampo(w, d, pedra, agua.map((m) => ({ x: x(m) - c, w: larguraCuba(m) }))));
  for (const m of agua) {
    const px = x(m) - c, l = larguraCuba(m) + 0.02, mat = m.equipamento === 'tanque' ? louca : inox;
    g.add(caixa(l, 0.01, 0.39, mat, px, -0.17, 0.315, 0), caixa(l, 0.18, 0.01, mat, px, -0.085, 0.125, 0), caixa(l, 0.18, 0.01, mat, px, -0.085, 0.505, 0), caixa(0.01, 0.18, 0.39, mat, px - l / 2 + 0.005, -0.085, 0.315, 0), caixa(0.01, 0.18, 0.39, mat, px + l / 2 - 0.005, -0.085, 0.315, 0), torneira(px));
  }
  for (const m of balcoes) {
    const fx = x(m) - c;
    if (m.equipamento === 'cuba') {
      const perfil = [[0, 0], [0.12, 0], [0.19, 0.05], [0.2, 0.12], [0.188, 0.12], [0.17, 0.05], [0, 0.02]].map(([a, b]) => new THREE.Vector2(a, b));
      const cuba = comSombra(new THREE.Mesh(new THREE.LatheGeometry(perfil, 48), louca)); cuba.position.set(fx, 0.03, d / 2 + 0.03); g.add(cuba, torneira(fx, 0.06));
    }
    if (m.equipamento === 'cooktop') {
      const l = Math.min(0.58, m.largura / 1000 - 0.08); g.add(caixa(l, 0.007, 0.5, vidro, fx, 0.0335, 0.315));
      for (const [a, b, r] of [[-0.15, -0.11, 0.085], [0.15, -0.11, 0.065], [-0.15, 0.12, 0.065], [0.15, 0.12, 0.085]] as const) { const q = new THREE.Mesh(new THREE.RingGeometry(r - 0.002, r, 48), anel); q.rotation.x = -Math.PI / 2; q.position.set(fx + a * (l / 0.58), 0.038, 0.315 + b); g.add(q); }
    }
  }
  if (w > 1.6) { const tabua = caixa(0.24, 0.36, 0.018, madeira, -w / 2 + 0.2, 0.2, 0.055, 0.008); tabua.rotation.x = -0.14; g.add(tabua); }
  if (w > 0.9) g.add(planta(w / 2 - 0.13, 0.16));
  g.position.set(c, balcoes[0]!.altura / 1000, 0);
  return g;
}

function ilha(w: number, h: number, d: number): Pecas {
  const { grupo: g, moveis } = novo(), { madeira, pedra, limao, escuro } = M(), corpoD = d - 0.28, alt = h - 0.03;
  const costas = armario({ w: w - 0.04, h: alt, d: corpoD }); costas.grupo.rotation.y = Math.PI; costas.grupo.position.z = corpoD; g.add(costas.grupo); moveis.push(...costas.moveis);
  g.add(caixa(w - 0.04, alt - RODAPE, 0.018, madeira, 0, RODAPE + (alt - RODAPE) / 2, corpoD + 0.009, 0));
  const n = Math.round(w * 27), ripa = new THREE.InstancedMesh(emMetros(new RoundedBoxGeometry(0.02, alt - RODAPE, 0.016, 1, 0.002)), madeira, n), mt = new THREE.Matrix4();
  for (let i = 0; i < n; i++) ripa.setMatrixAt(i, mt.makeTranslation(-w / 2 + 0.038 + (i * (w - 0.076)) / (n - 1), RODAPE + (alt - RODAPE) / 2, corpoD + 0.025));
  g.add(comSombra(ripa));
  for (const k of [-1, 1]) g.add(caixa(0.02, alt, corpoD + 0.035, madeira, k * (w / 2 - 0.01), alt / 2, corpoD / 2 + 0.017));
  const t = tampo(w + 0.04, d + 0.05, pedra); t.position.set(0, alt, -0.02); g.add(t);
  const tigela = comSombra(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.11, 0.035], [0.15, 0.08], [0.144, 0.08], [0.1, 0.04], [0, 0.015]].map(([a, b]) => new THREE.Vector2(a, b)), 40), escuro));
  tigela.position.set(-w / 4, h, 0.42); g.add(tigela);
  for (const [a, b, c] of [[-0.045, 0.03, 0.02], [0.05, 0.03, 0.03], [0, 0.03, -0.05], [0.005, 0.075, 0.005]] as const) { const l = comSombra(new THREE.Mesh(new THREE.SphereGeometry(0.036, 20, 14), limao)); l.scale.set(1.2, 1, 1); l.position.set(-w / 4 + a, h + 0.03 + b, 0.42 + c); g.add(l); }
  for (const x of w > 1.3 ? [-w / 4, w / 4] : [0]) {
    const b = banqueta(); b.position.set(x, 0, d + 0.17); const p = pendente(); p.position.set(x, 1.95, d / 2); g.add(b, p);
  }
  return { grupo: g, moveis };
}
function banqueta() {
  const g = new THREE.Group(), assento = comSombra(new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.05, 0.34, 4, 0.024), M().couro)); assento.position.y = 0.66; g.add(assento);
  for (const sx of [1, -1]) for (const sz of [1, -1]) { const p = cilindro(0.009, 0.009, 0.65, M().preto, sx * 0.165, 0.325, sz * 0.15, 10); p.rotation.set(-sz * 0.05, 0, sx * 0.05); g.add(p); }
  g.add(caixa(0.35, 0.012, 0.012, M().preto, 0, 0.24, 0.17), caixa(0.35, 0.012, 0.012, M().preto, 0, 0.24, -0.17)); return g;
}
function pendente() {
  const g = new THREE.Group(), cupula = comSombra(new THREE.Mesh(new THREE.LatheGeometry([[0.018, 0.16], [0.03, 0.15], [0.08, 0.1], [0.13, 0], [0.126, 0], [0.076, 0.096], [0.02, 0.145]].map(([a, b]) => new THREE.Vector2(a, b)), 48), M().escuro));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.036, 20, 14), M().luz); lamp.position.y = 0.04;
  g.add(cupula, lamp, cilindro(0.003, 0.003, 1.1, M().preto, 0, 0.71, 0, 8)); return g;
}
function painelTv(w: number, h: number): Pecas {
  const { grupo: g, moveis } = novo(), { frente, vidro, preto, halo } = M(), tw = Math.min(1.45, w - 0.3), th = tw * 0.565;
  const n = Math.max(2, Math.round(w / 0.9));
  for (let i = 0; i < n; i++) g.add(caixa(w / n - 0.004, h, 0.03, frente, -w / 2 + (i + 0.5) * (w / n), h / 2, 0.02));
  const brilho = new THREE.Mesh(new THREE.PlaneGeometry(tw + 0.5, 0.5), halo); brilho.position.set(0, h * 0.5 - th / 2 - 0.16, 0.037); g.add(brilho);
  g.add(caixa(tw, th, 0.03, preto, 0, h * 0.52, 0.065, 0.006), caixa(tw - 0.02, th - 0.02, 0.004, vidro, 0, h * 0.52, 0.082, 0));
  return { grupo: g, moveis };
}
function mesa(w: number, h: number, d: number): Pecas {
  const { grupo: g, moveis } = novo(), { frente, preto, vidro, corpo } = M();
  g.add(caixa(w, 0.03, d, frente, 0, h - 0.015, d / 2, 0.004));
  for (const k of [-1, 1]) g.add(caixa(0.03, h - 0.03, d - 0.04, frente, k * (w / 2 - 0.015), (h - 0.03) / 2, d / 2));
  g.add(caixa(w - 0.06, 0.25, 0.018, frente, 0, h - 0.18, 0.03, 0));
  for (const x of w > 1.4 ? [-0.33, 0.33] : [0]) g.add(caixa(0.58, 0.34, 0.02, preto, x, h + 0.33, 0.2, 0.006), caixa(0.56, 0.32, 0.003, vidro, x, h + 0.33, 0.212, 0), caixa(0.04, 0.18, 0.03, preto, x, h + 0.09, 0.18), caixa(0.22, 0.01, 0.16, preto, x, h + 0.005, 0.2));
  g.add(caixa(0.42, 0.015, 0.13, corpo, 0, h + 0.008, d - 0.2, 0.004));
  const cadeira = new THREE.Group(); cadeira.add(caixa(0.44, 0.06, 0.42, M().couro, 0, 0.46, 0, 0.025), caixa(0.42, 0.42, 0.05, M().couro, 0, 0.76, 0.21, 0.025), cilindro(0.02, 0.02, 0.4, preto, 0, 0.24, 0), cilindro(0.24, 0.26, 0.02, preto, 0, 0.02, 0));
  cadeira.position.set(0, 0, d + 0.18); g.add(cadeira);
  return { grupo: g, moveis };
}
function cama(w: number, d: number): Pecas {
  const { grupo: g, moveis } = novo(), { tecido, manta, frente } = M();
  const base = armario({ w: d - 0.1, h: 0.34, d: w, tipo: 'gavetas', rodape: false }); base.grupo.rotation.y = Math.PI / 2; base.grupo.position.set(-w / 2, 0, d / 2 + 0.05); g.add(base.grupo); moveis.push(...base.moveis);
  g.add(caixa(w + 0.04, 0.95, 0.05, frente, 0, 0.475, 0.025), caixa(w - 0.03, 0.2, d - 0.12, tecido, 0, 0.44, d / 2 + 0.05, 0.05), caixa(w + 0.02, 0.06, d * 0.58, manta, 0, 0.535, d * 0.67, 0.028));
  for (const x of w > 1.3 ? [-w / 4, w / 4] : [0]) { const t = caixa(0.6, 0.13, 0.38, tecido, x, 0.6, 0.3, 0.06); t.rotation.x = 0.2; g.add(t); }
  return { grupo: g, moveis };
}
function lavadora(w: number, h: number): Pecas {
  const { grupo: g, moveis } = novo(), { louca, vidro, inox } = M(), l = Math.min(0.6, w - 0.04);
  g.add(caixa(l, h - 0.03, 0.56, louca, 0, (h - 0.03) / 2, 0.3, 0.012));
  const porta = cilindro(0.19, 0.19, 0.03, vidro, 0, h * 0.47, 0.59, 48), aro = cilindro(0.215, 0.215, 0.02, inox, 0, h * 0.47, 0.583, 48); porta.rotation.x = aro.rotation.x = Math.PI / 2;
  g.add(aro, porta, caixa(l - 0.08, 0.07, 0.006, vidro, 0, h - 0.1, 0.582)); return { grupo: g, moveis };
}

function construir(m: Modulo): Pecas {
  const w = m.largura / 1000, h = m.altura / 1000, d = m.profundidade / 1000, espelho = m.equipamento === 'espelho';
  if (m.equipamento === 'lavadora') return lavadora(w, h);
  switch (m.tipo) {
    case 'torre': return torre(w, h);
    case 'ilha': return ilha(w, h, d);
    case 'painel_tv': return painelTv(w, h);
    case 'mesa': return mesa(w, h, d);
    case 'cama': return cama(w, d);
    case 'guarda_roupa': return armario({ w, h, d, puxador: 'meio', espelho });
    case 'aereo': return armario({ w, h, d, rodape: false, puxador: 'baixo', espelho });
    case 'rack': return armario({ w, h, d, tipo: m.interior, rodape: false });
    case 'nicho': return armario({ w, h, d, tipo: m.interior, rodape: false, puxador: h > 1 ? 'meio' : 'baixo' });
    case 'comoda': { const c = armario({ w, h: h - 0.02, d, tipo: 'gavetas' }); c.grupo.add(caixa(w + 0.01, 0.02, d + 0.01, M().frente, 0, h - 0.01, d / 2)); return c; }
    default: return armario({ w, h, d, tipo: m.interior });
  }
}

/** Junta vizinhos encostados: o tampo e a luz param onde uma torre entra no meio. */
function trechos(lista: Modulo[]): Modulo[][] {
  const grupos: Modulo[][] = [];
  for (const m of [...lista].sort((a, b) => a.posicao - b.posicao)) {
    const ultimo = grupos.at(-1), fim = ultimo?.at(-1);
    if (ultimo && fim && m.posicao - (fim.posicao + fim.largura) <= 2) ultimo.push(m); else grupos.push([m]);
  }
  return grupos;
}

export type Montado = { raiz: THREE.Group; pecas: { id: string; grupo: THREE.Group; y: number }[]; moveis: Movel[] };
/** Os módulos entram na ordem do projeto: primeiro a base, depois os suspensos e a ilha. */
export function montar(desenho: Desenho, largura: number): Montado {
  semente = 1;
  pintar(desenho);
  const raiz = new THREE.Group(), pecas: Montado['pecas'] = [], moveis: Movel[] = [], L = largura / 1000;
  const x = (m: Modulo) => -L / 2 + (m.posicao + m.largura / 2) / 1000;
  const por = (id: string, grupo: THREE.Group, y: number, z = 0, px?: number) => { grupo.position.set(px ?? grupo.position.x, y, z); raiz.add(grupo); pecas.push({ id, grupo, y }); };
  const balcoes = desenho.modulos.filter((m) => m.tipo === 'balcao');
  desenho.modulos.forEach((m) => {
    const p = construir(m), cooktop = balcoes.find((b) => b.equipamento === 'cooktop' && b.posicao === m.posicao);
    if (m.tipo === 'aereo' && cooktop) p.grupo.add(caixa(0.6, 0.03, 0.3, M().inox, 0, -0.016, 0.17));
    moveis.push(...p.moveis);
    por(m.id, p.grupo, elevacao(m) / 1000, recuo(m) / 1000, x(m));
    if (m === balcoes.at(-1)) trechos(balcoes).forEach((t, i) => { const b = bancada(t, x); por(`tampo${i}`, b, b.position.y); });
  });
  const aereos = desenho.modulos.filter((m) => m.tipo === 'aereo' && !m.equipamento && balcoes.some((b) => b.posicao === m.posicao && b.equipamento !== 'cooktop'));
  trechos(aereos).forEach((t, i) => {
    const a = x(t[0]!) - t[0]!.largura / 2000, b = x(t.at(-1)!) + t.at(-1)!.largura / 2000, led = new THREE.Group(), brilho = new THREE.Mesh(new THREE.PlaneGeometry(b - a, 0.5), M().halo);
    brilho.position.set(0, -0.25, 0.012); led.add(caixa(b - a - 0.02, 0.006, 0.012, M().luz, 0, 0, 0.05, 0), brilho); por(`luz${i}`, led, 1.446, 0, (a + b) / 2);
  });
  return { raiz, pecas, moveis };
}

export function ambiente(desenho: Desenho, largura: number): THREE.Group {
  const g = new THREE.Group(), { parede, piso, corpo, azulejo } = M(), L = largura / 1000, canto = -L / 2 - 0.2;
  const plano = (w: number, h: number, mat: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; g.add(m); };
  piso.map?.repeat.set(24, 24);
  plano(21.6, 21.6, piso, canto + 10.8, 0, 10.8, -Math.PI / 2);
  plano(21.6, 9, parede, canto + 10.8, 4.5, -0.002); plano(21.6, 9, parede, canto, 4.5, 10.8, 0, Math.PI / 2);
  const molhados = desenho.modulos.filter((m) => m.tipo === 'balcao');
  if (molhados.length) {
    const a = Math.min(...molhados.map((m) => m.posicao)) / 1000, b = Math.max(...molhados.map((m) => m.posicao + m.largura)) / 1000;
    for (const t of [azulejo.map, azulejo.bumpMap]) t?.repeat.set((b - a) / 0.72, 0.58 / 0.88);
    plano(b - a, 0.58, azulejo, -L / 2 + (a + b) / 2, 1.18, 0.003);
  }
  g.add(caixa(8, 0.08, 0.012, corpo, L / 2 + 4.02, 0.04, 0.006, 0));
  return g;
}
