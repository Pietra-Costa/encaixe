import * as THREE from 'three';

// Texturas geradas por código: nada para baixar e nenhuma licença de imagem.
type Rgb = [number, number, number];
const fixo = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const suave = (t: number) => t * t * (3 - 2 * t);
function ruido(x: number, y: number, px: number, py: number) {
  const xi = Math.floor(x), yi = Math.floor(y), u = suave(x - xi), v = suave(y - yi);
  const h = (a: number, b: number) => fixo(((a % px) + px) % px, ((b % py) + py) % py);
  return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v;
}
function pintar(tam: number, cor: (u: number, v: number) => Rgb, srgb = true) {
  const c = document.createElement('canvas'); c.width = c.height = tam;
  const g = c.getContext('2d')!, img = g.createImageData(tam, tam);
  for (let y = 0; y < tam; y++) for (let x = 0; x < tam; x++) {
    const p = cor(x / tam, y / tam), i = (y * tam + x) * 4;
    img.data[i] = p[0]; img.data[i + 1] = p[1]; img.data[i + 2] = p[2]; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const mistura = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => v + (b[i]! - v) * t) as Rgb;

export const madeira = () => pintar(512, (u, v) => {
  const onda = ruido(u * 5, v * 2, 5, 2) * 1.0 + ruido(u * 12, v * 3, 12, 3) * .35;
  const anel = .5 + .5 * Math.sin((u * 9 + onda * 1.5) * Math.PI * 2);
  const fibra = ruido(u * 220, v * 7, 220, 7), poro = ruido(u * 400, v * 22, 400, 22);
  const t = anel * .34 + fibra * .42 + ruido(u * 3, v * 1, 3, 1) * .24;
  const c = mistura([146, 112, 80], [198, 166, 128], t);
  return poro > .86 ? (c.map(k => k * .86) as Rgb) : c;
});
export const pedra = () => pintar(512, (u, v) => {
  const n = ruido(u * 6, v * 6, 6, 6) * 6 + ruido(u * 160, v * 160, 160, 160) * 7;
  const grao = ruido(u * 230, v * 230, 230, 230) > .9 ? -16 : 0;
  return [226 + n + grao, 223 + n + grao, 216 + n + grao];
});
export const granito = () => pintar(512, (u, v) => {
  const n = ruido(u * 90, v * 90, 90, 90), g = ruido(u * 200, v * 200, 200, 200), k = n > .72 ? 46 : n < .25 ? -34 : 0;
  return [104 + k + g * 22, 106 + k + g * 22, 106 + k + g * 22];
});
export const marmore = () => pintar(512, (u, v) => {
  const onda = ruido(u * 4, v * 4, 4, 4) * 2.4 + ruido(u * 13, v * 13, 13, 13) * .5;
  const veio = Math.pow(1 - Math.abs(Math.sin((u * 2 + v + onda) * Math.PI)), 7), n = ruido(u * 5, v * 5, 5, 5) * 9;
  return [230 + n - veio * 78, 228 + n - veio * 76, 224 + n - veio * 70];
});
export const piso = () => pintar(512, (u, v) => {
  const n = ruido(u * 5, v * 5, 5, 5) * 14 + ruido(u * 24, v * 24, 24, 24) * 6;
  const junta = u < .0028 || v < .0028;
  return junta ? [150, 145, 137] : [190 + n, 184 + n, 174 + n];
});
const LADRILHOS = [12, 4] as const;
const naJunta = (u: number, v: number) => { const a = (u * LADRILHOS[0]) % 1, b = (v * LADRILHOS[1]) % 1; return a < .045 || b < .016; };
export const azulejo = () => pintar(512, (u, v) => {
  if (naJunta(u, v)) return [205, 201, 192];
  const k = fixo(Math.floor(u * LADRILHOS[0]), Math.floor(v * LADRILHOS[1])) * 12;
  return [231 + k, 229 + k, 221 + k];
});
export const azulejoRelevo = () => pintar(512, (u, v) => naJunta(u, v) ? [60, 60, 60] : [200, 200, 200], false);
export function brilhoLed() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 128;
  const g = c.getContext('2d')!, d = g.createLinearGradient(0, 0, 0, 128);
  d.addColorStop(0, 'rgba(255,214,150,.75)'); d.addColorStop(.35, 'rgba(255,206,140,.25)'); d.addColorStop(1, 'rgba(255,200,130,0)');
  g.fillStyle = d; g.fillRect(0, 0, 4, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
