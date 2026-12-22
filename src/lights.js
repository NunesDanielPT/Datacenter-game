// Um número fixo de luzes a sério. As lâmpadas do jogo são só pontos de referência: as mais próximas emprestam a posição
// e a força às luzes verdadeiras. Se o número mudasse, a placa gráfica tinha de refazer todos os materiais a meio do jogo.
import * as THREE from 'three';
const K = 12, pool = [], src = new Set(), P = new THREE.Vector3(), C = new THREE.Vector3(); let spot, spotS, first = 1;
export function init(scene) { for (let i = 0; i < K; i++) { const l = new THREE.PointLight(0xffffff, 0, 9, 1.7); l.userData.real = 1; scene.add(l); pool.push({ l, s: null, g: 0 }); } spot = new THREE.SpotLight(0xfff2d8, 0, 38, .5, .55, 1.3); spot.userData.real = 1; scene.add(spot, spot.target); }
export function collect(scene) { scene.traverse(o => { if (o.userData.real || !(o.isPointLight || o.isSpotLight)) return; o.visible = false; if (o.isSpotLight) spotS = o; else src.add(o); }); first = 1; }
const alive = l => { for (let o = l.parent; o; o = o.parent) if (!o.visible) return false; return true; };
export function tick(dt, cam) { cam.getWorldPosition(C); const L = []; for (const s of src) { if (s.intensity < .02 || !alive(s)) continue; s.getWorldPosition(P); L.push([P.distanceTo(C) - s.distance, s]); } L.sort((a, b) => a[0] - b[0]); const on = new Set(L.slice(0, K).filter(q => q[0] < 45).map(q => q[1])), jump = first; first = 0;
  for (const p of pool) { if (p.s && !on.has(p.s)) { p.g = jump ? 0 : p.g - dt * 3; if (p.g <= 0) { p.s = null; p.g = 0; } } } const has = new Set(pool.map(p => p.s)); for (const s of on) { if (has.has(s)) continue; const p = pool.find(p => !p.s); if (!p) break; p.s = s; p.g = jump ? 1 : 0; }
  for (const p of pool) { const s = p.s, l = p.l; if (!s) { l.intensity = 0; continue; } if (on.has(s)) p.g = Math.min(1, p.g + dt * 3); s.getWorldPosition(l.position); l.color.copy(s.color); l.distance = s.distance; l.decay = s.decay; l.intensity = s.intensity * p.g; }
  if (spotS) { spot.intensity = alive(spotS) ? spotS.intensity : 0; if (spot.intensity) { spotS.getWorldPosition(spot.position); spotS.target.getWorldPosition(spot.target.position); spot.angle = spotS.angle; spot.distance = spotS.distance; } } }
export const cut = () => { first = 1; };
