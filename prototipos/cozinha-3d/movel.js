import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as T from './texturas.js';

const ESP = .018, FOLGA = .003, RODAPE = .1;
const mad = T.madeira(), ped = T.pedra();
const M = {
  frente: new THREE.MeshPhysicalMaterial({ color: '#56705F', roughness: .42, clearcoat: .25, clearcoatRoughness: .35 }),
  madeira: new THREE.MeshStandardMaterial({ map: mad, roughness: .62 }),
  corpo: new THREE.MeshStandardMaterial({ color: '#ECEAE4', roughness: .6 }),
  pedra: new THREE.MeshStandardMaterial({ map: ped, roughness: .28 }),
  preto: new THREE.MeshStandardMaterial({ color: '#191B1C', roughness: .38, metalness: .6 }),
  vidro: new THREE.MeshPhysicalMaterial({ color: '#0B0D0E', roughness: .08, clearcoat: 1 }),
  inox: new THREE.MeshStandardMaterial({ color: '#B9BCBC', roughness: .3, metalness: 1 }),
  rodape: new THREE.MeshStandardMaterial({ color: '#25282A', roughness: .8 }),
  couro: new THREE.MeshStandardMaterial({ color: '#8A5A3A', roughness: .7 }),
  luz: new THREE.MeshBasicMaterial({ color: '#FFE3B0' }),
};
export const ACABAMENTOS = {
  laca: { color: '#56705F', map: null, roughness: .42, clearcoat: .25 },
  branco: { color: '#EFEEE9', map: null, roughness: .5, clearcoat: 0 },
  madeirado: { color: '#FFFFFF', map: mad, roughness: .6, clearcoat: 0 },
};
export function trocarAcabamento(nome) {
  const { color, ...resto } = ACABAMENTOS[nome];
  Object.assign(M.frente, resto); M.frente.color.set(color); M.frente.needsUpdate = true;
}

// Mapeia a textura em metros reais, para o veio não esticar em peças grandes.
let semente = 1;
const sorteio = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
function emMetros(geo, escala = 1) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2), du = sorteio(), dv = sorteio();
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const [u, v] = ax > ay && ax > az ? [p.getZ(i), p.getY(i)] : ay > az ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)];
    uv[i * 2] = u * escala + du; uv[i * 2 + 1] = v * escala + dv;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
}
function caixa(w, h, d, mat, x = 0, y = 0, z = 0, raio = .0025) {
  const geo = raio ? new RoundedBoxGeometry(w, h, d, 2, Math.min(raio, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(emMetros(geo), mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
}
function cilindro(r1, r2, h, mat, x, y, z, lados = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, lados), mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
}

/** Módulo paramétrico: medidas em metros, fundo em z = 0 e base em y = 0. */
export function modulo({ nome, w, h, d, tipo = 'portas', qtd = 2, puxador = 'topo', rodape = true, frente = M.frente }) {
  const g = new THREE.Group(); g.name = nome; g.userData.moveis = [];
  const y0 = rodape ? RODAPE : 0, alt = h - y0, corpoD = d - ESP;
  g.add(caixa(ESP, alt, corpoD, M.corpo, -w / 2 + ESP / 2, y0 + alt / 2, corpoD / 2, 0),
    caixa(ESP, alt, corpoD, M.corpo, w / 2 - ESP / 2, y0 + alt / 2, corpoD / 2, 0),
    caixa(w - ESP * 2, ESP, corpoD, M.corpo, 0, y0 + ESP / 2, corpoD / 2, 0),
    caixa(w - ESP * 2, alt, .006, M.corpo, 0, y0 + alt / 2, .003, 0));
  if (!rodape || h > 1) g.add(caixa(w - ESP * 2, ESP, corpoD, M.corpo, 0, h - ESP / 2, corpoD / 2, 0));
  if (tipo === 'portas') g.add(caixa(w - ESP * 2, ESP, corpoD - .04, M.corpo, 0, y0 + alt / 2, corpoD / 2, 0));
  if (rodape) g.add(caixa(w, RODAPE, .02, M.rodape, 0, RODAPE / 2, d - .06, 0));
  if (tipo === 'portas') {
    const pw = w / qtd;
    for (let i = 0; i < qtd; i++) {
      const esq = qtd === 1 || i % 2 === 0, eixo = new THREE.Group(), s = esq ? 1 : -1;
      eixo.position.set(-w / 2 + (esq ? i : i + 1) * pw, y0 + alt / 2, corpoD + ESP / 2);
      eixo.add(caixa(pw - FOLGA, alt - FOLGA, ESP, frente, s * pw / 2, 0, 0));
      const py = puxador === 'topo' ? alt / 2 - .13 : -alt / 2 + .13;
      eixo.add(caixa(.01, .16, .012, M.preto, s * (pw - .035), py, ESP / 2 + .02), caixa(.008, .008, .02, M.preto, s * (pw - .035), py + .06, ESP / 2 + .008, 0), caixa(.008, .008, .02, M.preto, s * (pw - .035), py - .06, ESP / 2 + .008, 0));
      eixo.userData.abrir = t => { eixo.rotation.y = -s * t * 1.45; };
      g.add(eixo); g.userData.moveis.push(eixo);
    }
  } else {
    const partes = [.24, .36, .4]; let y = h;
    for (const parte of partes) {
      const gh = alt * parte, gav = new THREE.Group(); y -= gh; gav.position.set(0, y + gh / 2, corpoD + ESP / 2);
      gav.add(caixa(w - FOLGA, gh - FOLGA, ESP, frente), caixa(Math.min(.3, w * .4), .01, .012, M.preto, 0, gh / 2 - .045, ESP / 2 + .02),
        caixa(w - .06, .012, corpoD - .05, M.corpo, 0, -gh / 2 + .03, -corpoD / 2, 0),
        caixa(.012, gh * .55, corpoD - .05, M.corpo, -w / 2 + .03, -gh * .1, -corpoD / 2, 0), caixa(.012, gh * .55, corpoD - .05, M.corpo, w / 2 - .03, -gh * .1, -corpoD / 2, 0));
      const alcance = .4 - partes.indexOf(parte) * .11, z0 = gav.position.z;
      gav.userData.abrir = t => { gav.position.z = z0 + t * alcance; };
      g.add(gav); g.userData.moveis.push(gav);
    }
  }
  return g;
}

function torre(w) {
  const g = new THREE.Group(); g.name = 'Torre do forno'; g.userData.moveis = [];
  const baixo = modulo({ nome: '', w, h: .76, d: .6, qtd: 1 }), cima = modulo({ nome: '', w, h: .78, d: .6, qtd: 1, rodape: false, puxador: 'baixo' });
  cima.position.y = 1.42;
  g.add(baixo, cima, caixa(w, .66, .57, M.corpo, 0, 1.09, .285, 0));
  g.add(caixa(w - FOLGA, .655, ESP, M.frente, 0, 1.09, .59), caixa(.56, .56, .012, M.vidro, 0, 1.08, .606, .006), caixa(.44, .012, .014, M.inox, 0, 1.27, .634));
  g.add(caixa(.56, .004, .013, M.inox, 0, 1.3, .607, 0));
  g.userData.moveis.push(...baixo.userData.moveis, ...cima.userData.moveis);
  return g;
}

function tampo(w, d, furo) {
  const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, d], [-w / 2, d]].map(p => new THREE.Vector2(...p)));
  if (furo) s.holes.push(new THREE.Path([[furo.x - .27, .13], [furo.x - .27, .5], [furo.x + .27, .5], [furo.x + .27, .13]].map(p => new THREE.Vector2(...p))));
  const geo = new THREE.ExtrudeGeometry(s, { depth: .028, bevelSize: .002, bevelThickness: .002, bevelSegments: 2 });
  geo.rotateX(Math.PI / 2); geo.translate(0, .03, 0);
  const m = new THREE.Mesh(emMetros(geo), M.pedra); m.castShadow = m.receiveShadow = true; return m;
}

function bancada(x0, x1, pia, fogao) {
  const g = new THREE.Group(); g.name = 'Tampo de pedra'; const c = (x0 + x1) / 2, w = x1 - x0; g.position.x = c;
  const px = pia - c, fx = fogao - c;
  g.add(tampo(w, .63, { x: px }));
  g.add(caixa(.56, .01, .39, M.inox, px, -.17, .315, 0), caixa(.56, .18, .01, M.inox, px, -.085, .125, 0), caixa(.56, .18, .01, M.inox, px, -.085, .505, 0), caixa(.01, .18, .39, M.inox, px - .275, -.085, .315, 0), caixa(.01, .18, .39, M.inox, px + .275, -.085, .315, 0));
  const curva = new THREE.CatmullRomCurve3([[0, 0, 0], [0, .24, 0], [0, .33, .03], [0, .36, .1], [0, .33, .17], [0, .27, .18]].map(p => new THREE.Vector3(...p)));
  const torneira = new THREE.Mesh(new THREE.TubeGeometry(curva, 40, .011, 12), M.preto); torneira.position.set(px, .03, .075); torneira.castShadow = true;
  g.add(torneira, cilindro(.022, .022, .03, M.preto, px, .045, .075), caixa(.05, .008, .008, M.preto, px + .035, .08, .075));
  g.add(caixa(.58, .007, .5, M.vidro, fx, .0335, .315));
  const anel = new THREE.MeshBasicMaterial({ color: '#4A4E50' });
  for (const [a, b, r] of [[-.15, -.11, .085], [.15, -.11, .065], [-.15, .12, .065], [.15, .12, .085]]) { const m = new THREE.Mesh(new THREE.RingGeometry(r - .002, r, 48), anel); m.rotation.x = -Math.PI / 2; m.position.set(fx + a, .038, .315 + b); g.add(m); }
  // Objetos do dia a dia dão escala à cena.
  const tabua = caixa(.24, .36, .018, M.madeira, c * 0 - w / 2 + .2, .2, .055, .008); tabua.rotation.x = -.14; g.add(tabua);
  const barro = new THREE.MeshStandardMaterial({ color: '#C8B8A2', roughness: .9 }), folha = new THREE.MeshStandardMaterial({ color: '#4F6B45', roughness: .8, side: THREE.DoubleSide });
  const vx = w / 2 - .13; g.add(cilindro(.05, .038, .12, barro, vx, .09, .16));
  for (let i = 0; i < 22; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.032, 8, 6), folha); f.scale.set(.5, 1.7, .16); const a = i * 2.4, r = .015 + (i % 5) * .012; f.position.set(vx + Math.cos(a) * r, .18 + (i % 7) * .017, .16 + Math.sin(a) * r); f.rotation.set(Math.sin(a) * .7, -a, -Math.cos(a) * .7); f.castShadow = true; g.add(f); }
  return g;
}

function ilha() {
  const g = new THREE.Group(); g.name = 'Ilha'; g.userData.moveis = []; const w = 1.7, h = .87, d = .62;
  const costas = modulo({ nome: '', w: w - .04, h, d, qtd: 4 }); costas.rotation.y = Math.PI; costas.position.z = d; g.add(costas); g.userData.moveis.push(...costas.userData.moveis);
  g.add(caixa(w - .04, h - RODAPE, .018, M.madeira, 0, RODAPE + (h - RODAPE) / 2, d + .009, 0));
  const n = 46, ripa = new THREE.InstancedMesh(emMetros(new RoundedBoxGeometry(.02, h - RODAPE, .016, 1, .002)), M.madeira, n), mt = new THREE.Matrix4();
  for (let i = 0; i < n; i++) ripa.setMatrixAt(i, mt.makeTranslation(-w / 2 + .038 + i * (w - .076) / (n - 1), RODAPE + (h - RODAPE) / 2, d + .025));
  ripa.castShadow = ripa.receiveShadow = true; g.add(ripa);
  g.add(caixa(.02, h, d + .035, M.madeira, -w / 2 + .01, h / 2, d / 2 + .017), caixa(.02, h, d + .035, M.madeira, w / 2 - .01, h / 2, d / 2 + .017));
  const t = tampo(w + .04, .95); t.position.set(0, h, -.02); g.add(t);
  const tigela = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.05, 0], [.11, .035], [.15, .08], [.144, .08], [.1, .04], [0, .015]].map(p => new THREE.Vector2(...p)), 40), new THREE.MeshStandardMaterial({ color: '#33383A', roughness: .7, side: THREE.DoubleSide }));
  tigela.position.set(-.42, h + .031, .42); tigela.castShadow = true; g.add(tigela);
  const limao = new THREE.MeshStandardMaterial({ color: '#E3B51E', roughness: .5 });
  for (const [x, y, z] of [[-.045, .06, .02], [.05, .06, .03], [0, .06, -.05], [.005, .105, .005]]) { const l = new THREE.Mesh(new THREE.SphereGeometry(.036, 20, 14), limao); l.scale.set(1.2, 1, 1); l.position.set(-.42 + x, h + .03 + y, .42 + z); l.rotation.y = x * 40; l.castShadow = true; g.add(l); }
  return g;
}

function banqueta() {
  const g = new THREE.Group(); g.name = 'Banqueta';
  const assento = new THREE.Mesh(new RoundedBoxGeometry(.36, .05, .34, 4, .024), M.couro); assento.position.y = .66; assento.castShadow = true; g.add(assento);
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const p = cilindro(.009, .009, .65, M.preto, sx * .165, .325, sz * .15, 10); p.rotation.set(-sz * .05, 0, sx * .05); g.add(p); }
  g.add(caixa(.35, .012, .012, M.preto, 0, .24, .17), caixa(.35, .012, .012, M.preto, 0, .24, -.17)); return g;
}
function pendente() {
  const g = new THREE.Group(); g.name = 'Pendente';
  const cupula = new THREE.Mesh(new THREE.LatheGeometry([[.018, .16], [.03, .15], [.08, .1], [.13, 0], [.126, 0], [.076, .096], [.02, .145]].map(p => new THREE.Vector2(...p)), 48), new THREE.MeshStandardMaterial({ color: '#1E2326', roughness: .5, metalness: .3, side: THREE.DoubleSide })); cupula.castShadow = true;
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.036, 20, 14), M.luz); lamp.position.y = .04;
  g.add(cupula, lamp, cilindro(.003, .003, 1.1, M.preto, 0, .71, 0, 8)); return g;
}

/** Cozinha da Ana: parede de 3,20 m, na ordem em que as peças entram em cena. */
export function cozinha() {
  const raiz = new THREE.Group(), pecas = [];
  const por = (g, x, y, z) => { g.position.set(x, y, z); raiz.add(g); pecas.push(g); return g; };
  por(torre(.64), -1.28, 0, 0);
  por(modulo({ nome: 'Balcão', w: .64, h: .87, d: .6 }), -.64, 0, 0);
  por(modulo({ nome: 'Balcão da pia', w: .96, h: .87, d: .6 }), .16, 0, 0);
  por(modulo({ nome: 'Gavetões', w: .96, h: .87, d: .6, tipo: 'gavetas' }), 1.12, 0, 0);
  const b = bancada(-.96, 1.6, .16, 1.12); por(b, b.position.x, .87, 0);
  const aereo = { h: .75, d: .35, rodape: false, puxador: 'baixo' };
  por(modulo({ nome: 'Aéreo', w: .64, ...aereo }), -.64, 1.45, 0);
  por(modulo({ nome: 'Aéreo da pia', w: .96, ...aereo }), .16, 1.45, 0);
  const coifa = modulo({ nome: 'Aéreo da coifa', w: .96, ...aereo }); coifa.add(caixa(.6, .03, .3, M.inox, 0, -.016, .17)); por(coifa, 1.12, 1.45, 0);
  const led = new THREE.Group(); led.name = 'Luz da bancada';
  led.add(caixa(1.58, .006, .012, M.luz, 0, 0, .05, 0));
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .5), new THREE.MeshBasicMaterial({ map: T.brilhoLed(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8 })); halo.position.set(0, -.25, .012); led.add(halo);
  por(led, -.16, 1.446, 0);
  const isl = por(ilha(), .12, 0, 1.55);
  const extras = [por(banqueta(), -.3, 0, 2.62), por(banqueta(), .54, 0, 2.62), por(pendente(), -.3, 1.95, 1.95), por(pendente(), .54, 1.95, 1.95)];
  return { raiz, pecas, ilha: [isl, ...extras], moveis: pecas.flatMap(p => p.userData.moveis ?? []) };
}

export function ambiente() {
  const g = new THREE.Group(), parede = new THREE.MeshStandardMaterial({ color: '#D9D7D0', roughness: .95 });
  const plano = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; g.add(m); return m; };
  const tp = T.piso(); tp.repeat.set(20, 20); plano(18, 18, new THREE.MeshStandardMaterial({ map: tp, color: '#EFEDE8', roughness: .4 }), 7.2, 0, 9, -Math.PI / 2);
  plano(18, 9, parede, 7.2, 4.5, -.002); plano(18, 9, parede, -1.8, 4.5, 9, 0, Math.PI / 2);
  const az = T.azulejo(), rel = T.azulejoRelevo(); for (const t of [az, rel]) t.repeat.set(2.56 / .72, .55 / .88);
  plano(2.56, .55, new THREE.MeshStandardMaterial({ map: az, bumpMap: rel, bumpScale: 1.2, roughness: .22 }), .32, 1.175, .003);
  g.add(caixa(6, .08, .012, M.corpo, 4.62, .04, .006, 0));
  return g;
}
