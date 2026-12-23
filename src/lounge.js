// Casa de banho e terraço (o resto do edifício está em casa3d.js)
import * as THREE from 'three';
import { Build, MAT, canvasTex } from './models.js';
import * as GX from './gfx.js';
const { T: L } = GX;
export const TER = { x0: 19.35, x1: 42.6, z0: 6.0, z1: 29.5 }, TRACK = { x: 31, z: 17.8, rx: 9.2, rz: 9.6 }, HOOP = { x: 31, y: 3.05, z: 13.4 };
export const useG = new THREE.Group(); export let wcLamp;
export function build(scene, solid, lamps) {
  const std = o => new THREE.MeshStandardMaterial(o), w = new Build(), g = new Build(), WC = 0xece6da, FR = 0x2e3638, H = 3.1, add = (m, c = true) => { m.castShadow = c; m.receiveShadow = true; scene.add(m); return m; };
  const wx = (a, b, z, y0 = 0, y1 = H, c = WC) => w.box((a + b) / 2, (y0 + y1) / 2, z, b - a, y1 - y0, .2, c), wz = (a, b, x, y0 = 0, y1 = H, c = WC, t = .2) => w.box(x, (y0 + y1) / 2, (a + b) / 2, t, y1 - y0, b - a, c);
  const gl = std({ color: 0xdcefee, transparent: true, opacity: .1, roughness: .02, metalness: .35, depthWrite: false }), G2 = new THREE.Group(); scene.add(G2);
  // loiças da casa de banho e campo de jogos (as paredes, vedações e chão são do casa.js)
  const T = 0x9fc0bd; void wx; void wz; void T; for (const x of [17.05]) w.box(x, 1.05, 16.0, .04, 1.9, 1.35, 0x3d6a68);
  const toilet = (x) => { g.box(x, .1, 16.18, .22, .2, .36, 0xffffff); g.box(x, .21, 16.4, .22, .42, .14, 0xffffff); g.add(new THREE.CylinderGeometry(.2, .14, .25, 28, 1, true).scale(1, 1, 1.25), new THREE.Matrix4().makeTranslation(x, .33, 16.1), 0xffffff); g.add(new THREE.LatheGeometry([[.172, .455], [.16, .4], [.135, .32], [.1, .245], [.05, .215], [0, .21]].map(p => new THREE.Vector2(...p)), 28).scale(1, 1, 1.25), new THREE.Matrix4().makeTranslation(x, 0, 16.1), 0xf6f8f8); g.add(new THREE.TorusGeometry(.187, .024, 10, 34).rotateX(Math.PI / 2).scale(1, .8, 1.24), new THREE.Matrix4().makeTranslation(x, .457, 16.1), 0xffffff); g.box(x, .64, 16.4, .36, .42, .03, 0xf3f3f0); g.box(x, .68, 16.55, .42, .4, .2, 0xffffff); g.cyl(x, .9, 16.55, .03, .02, 'y', 0xc9cdd1, 14); g.cyl(x + .4, .75, 16.63, .055, .1, 'x', 0xffffff, 16); }; toilet(16.2); toilet(17.95);
  g.box(18.86, .95, 14.1, .24, .62, .36, 0xffffff); g.box(18.76, .82, 14.1, .16, .26, .26, 0xdfe6e6); g.cyl(18.9, 1.33, 14.1, .02, .12, 'y', 0xc9cdd1); // urinol
  g.box(16.6, .82, 13.5, 1.3, .06, .46, 0xf6f4ee); g.box(16.6, .4, 13.42, 1.2, .78, .3, 0x3d6a68); g.add(new THREE.SphereGeometry(.17, 20, 10, 0, 6.3, 1.57, 1.57).scale(1.3, .6, 1), new THREE.Matrix4().makeTranslation(16.6, .855, 13.52), 0xcfd8d8); g.cyl(16.6, .95, 13.38, .014, .2, 'y', 0xc9cdd1); g.box(16.6, 1.05, 13.44, .025, .02, .14, 0xc9cdd1); g.cyl(17.05, .9, 13.45, .035, .12, 'y', 0xc9531d, 14); const mi = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .8), std({ color: 0xcfe0e2, metalness: 1, roughness: .06 })); mi.position.set(16.6, 1.6, 13.31); scene.add(mi);
  { const l = wcLamp = new THREE.PointLight(0xffe2bd, 7, 7, 1.6); l.position.set(16.4, 2.5, 14.8); scene.add(l); lamps.push(l); }
  add(new THREE.Mesh(w.geo(), MAT.matte)); add(new THREE.Mesh(g.geo(), MAT.rack));
  // colisões
  solid(17.05, 16, .06, 1.4); solid(16.2, 16.3, .5, .6); solid(17.95, 16.3, .5, .6); solid(16.6, 13.5, 1.3, .46); solid(18.86, 14.1, .3, .4); void canvasTex; void G2; void gl;
  // zonas que se usam
  const U = (k, x, y, z, a, b, c, d = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.userData = { use: { k, x, z, ...d } }; useG.add(m); }; U('wc', 16.2, .6, 16.3, .6, 1.2, .8, { sx: 16.2, sz: 15.95 }); U('wc', 17.95, .6, 16.3, .6, 1.2, .8, { sx: 17.95, sz: 15.95 }); U('soap', 17.05, .92, 13.45, .1, .16, .1); U('mop', 15.44, .7, 16.45, .3, 1.4, .34); U('uri', 18.82, .95, 14.1, .4, .9, .5); U('sink', 16.6, 1, 13.5, 1.3, .7, .5); scene.add(useG); useG.updateMatrixWorld(true); }
