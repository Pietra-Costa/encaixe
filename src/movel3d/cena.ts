import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import type { Desenho } from '@/esquemas/espaco';
import { ambiente, montar, type Montado } from './pecas';

export type Cena = { mostrar: (d: Desenho, largura: number, animar?: boolean) => void; abrir: (aberto: boolean) => void; destruir: () => void };

const mola = (t: number) => { const c = 1.35; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
const soltar = (g: THREE.Object3D) => g.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); if (o instanceof THREE.InstancedMesh) o.dispose(); });

/** Desenha só quando algo muda. Lança erro se o navegador não tiver WebGL. */
export function criarCena(alvo: HTMLElement): Cena {
  const leve = matchMedia('(pointer:coarse)').matches || innerWidth < 768, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, leve ? 1.5 : 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.NeutralToneMapping; alvo.append(r.domElement);
  // pan-y: no celular, deslizar para cima continua rolando a página.
  Object.assign(r.domElement.style, { display: 'block', position: 'absolute', inset: '0', touchAction: 'pan-y', cursor: 'grab' });
  const cena = new THREE.Scene(); cena.background = new THREE.Color('#E9E6DE');
  const pm = new THREE.PMREMGenerator(r), sala = new RoomEnvironment(), reflexo = pm.fromScene(sala, 0.04); cena.environment = reflexo.texture; cena.environmentIntensity = 0.42; pm.dispose(); sala.dispose();
  const sol = new THREE.DirectionalLight('#FFF3E2', 2.7); sol.position.set(4.6, 4.4, 3.9); sol.target.position.set(0, 0.6, 0.8); sol.castShadow = true;
  sol.shadow.mapSize.setScalar(leve ? 1024 : 2048); sol.shadow.bias = -0.0003; sol.shadow.normalBias = 0.012; sol.shadow.radius = 5;
  cena.add(sol, sol.target, new THREE.HemisphereLight('#FFFFFF', '#C9C2B6', 0.5));
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 60), ctl = new OrbitControls(cam, r.domElement);
  ctl.enableDamping = true; ctl.enablePan = false; ctl.enableZoom = !leve; ctl.minPolarAngle = 0.75; ctl.maxPolarAngle = 1.5; ctl.minAzimuthAngle = -0.75; ctl.maxAzimuthAngle = 1.05;
  r.domElement.style.touchAction = 'pan-y';

  let comp: EffectComposer | undefined;
  if (!leve) {
    comp = new EffectComposer(r, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })); comp.addPass(new RenderPass(cena, cam));
    const ao = new GTAOPass(cena, cam, 1, 1); ao.updateGtaoMaterial({ radius: 0.16, distanceExponent: 1.6, thickness: 0.35, scale: 1, samples: 24 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 }); ao.blendIntensity = 0.7;
    comp.addPass(ao); comp.addPass(new OutputPass());
  }

  let atual: (Montado & { sala: THREE.Group }) | undefined, largura = 3200, fundo = false;
  let refino = 0, pedido = 0, inicio: number | null = null, novas = new Set<string>(), abertura = 0, querAberto = 0, antes = 0, vivo = true;
  const pedir = () => { if (vivo) pedido ||= requestAnimationFrame(quadro); };

  function enquadrar() {
    const w = alvo.clientWidth, h = alvo.clientHeight;
    if (!w || !h) return;
    cam.aspect = w / h;
    const L = largura / 1000, dist = Math.max(fundo ? 6.7 : 5.4, (L + 0.76) / 0.573 / cam.aspect);
    ctl.target.set(0.05, fundo ? 0.92 : 1.12, fundo ? 1.05 : 0.35); ctl.minDistance = dist * 0.5; ctl.maxDistance = dist * 1.25;
    const dir = cam.position.lengthSq() ? cam.position.clone().sub(ctl.target).normalize() : new THREE.Vector3(0.5, 0.3, 1).normalize();
    cam.position.copy(ctl.target).addScaledVector(dir, dist); cam.updateProjectionMatrix();
    Object.assign(sol.shadow.camera, { left: -L / 2 - 2, right: L / 2 + 2, top: 3.2, bottom: -2.8, near: 0.5, far: 14 }); sol.shadow.camera.updateProjectionMatrix();
    r.setSize(w, h); comp?.setPixelRatio(r.getPixelRatio()); comp?.setSize(w, h); pedir();
  }
  function quadro(agora: number) {
    pedido = 0;
    const dt = Math.min(0.05, (agora - antes) / 1000 || 0.016); antes = agora;
    let segue = ctl.update();
    if (inicio !== null && atual) {
      inicio ||= agora;
      const s = (agora - inicio) / 1000; let fim = true, ordem = 0;
      for (const p of atual.pecas) {
        if (!novas.has(p.id)) continue;
        const t = THREE.MathUtils.clamp((s - ordem++ * 0.24) / 0.55, 0, 1);
        p.grupo.scale.setScalar(Math.max(0.001, 0.82 + 0.18 * mola(t))); p.grupo.visible = t > 0; p.grupo.position.y = p.y + (1 - mola(t)) * 0.45;
        if (t < 1) fim = false;
      }
      if (fim) inicio = null;
      segue = true;
    }
    if (abertura !== querAberto && atual) {
      abertura = calmo ? querAberto : THREE.MathUtils.clamp(abertura + Math.sign(querAberto - abertura) * dt * 1.4, 0, 1);
      const e = abertura * abertura * (3 - 2 * abertura); atual.moveis.forEach((m) => m.abrir(e)); segue = true;
    }
    // Em movimento, desenho leve; parada, sombra de contato refinada.
    clearTimeout(refino); r.render(cena, cam);
    if (segue) pedir(); else if (comp) refino = window.setTimeout(() => comp.render(), 120);
  }
  ctl.addEventListener('change', pedir);
  const tamanho = new ResizeObserver(enquadrar); tamanho.observe(alvo);

  return {
    mostrar(d, novaLargura, animar = false) {
      const antigas = new Set(atual?.pecas.map((p) => p.id));
      if (atual) { cena.remove(atual.raiz, atual.sala); soltar(atual.raiz); soltar(atual.sala); }
      atual = { ...montar(d, novaLargura), sala: ambiente(d, novaLargura) }; cena.add(atual.sala, atual.raiz);
      const e = abertura * abertura * (3 - 2 * abertura); if (e) atual.moveis.forEach((m) => m.abrir(e));
      novas = new Set(atual.pecas.filter((p) => animar || (antigas.size > 0 && !antigas.has(p.id))).map((p) => p.id));
      inicio = novas.size && !calmo ? 0 : null;
      const temFundo = d.modulos.some((m) => m.parede === 'centro');
      if (!antigas.size || novaLargura !== largura || temFundo !== fundo) { largura = novaLargura; fundo = temFundo; enquadrar(); }
      pedir();
    },
    abrir(aberto) { querAberto = aberto ? 1 : 0; pedir(); },
    destruir() {
      vivo = false; cancelAnimationFrame(pedido); clearTimeout(refino); tamanho.disconnect(); ctl.dispose();
      if (atual) { soltar(atual.raiz); soltar(atual.sala); }
      comp?.dispose(); reflexo.dispose(); r.dispose(); r.forceContextLoss(); r.domElement.remove();
    },
  };
}
