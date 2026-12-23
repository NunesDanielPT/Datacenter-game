// Sala, escritório e paisagem
import * as THREE from 'three';
import { Build, MAT, canvasTex } from './models.js';
import { SLOTS, ZONES } from './data.js';
import * as LG from './lounge.js';
import * as GX from './gfx.js';
import * as OUT from './outside.js';
import * as WS from './workshop.js';
import * as TR from './telroom.js';
import * as C3 from './casa3d.js';
export const ROOM = { x0: -7, x1: 6, z0: -5.5, z1: 5.5, h: 3.1, ox: 6.0 };
export const SOLIDS = []; // colisões [x0,z0,x1,z1]
const solid = (x, z, w, d) => SOLIDS.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
const std = o => new THREE.MeshStandardMaterial(o);
export let land; export let screenCv, screenTx, tvCv, tvTx, sun, hemi, lamps = [], sky, turb = [], houseLit, boxGroup, cracGroup, hall2, panel, scrMat, furnGroup, zoneM = [], ispPos = new THREE.Vector3(-6.93, 0, -1.4);

const outside = [], lounge = [];
export function buildWorld(scene, ren) {
  const add = (m, sh = true, rc = true) => { m.castShadow = sh; m.receiveShadow = rc; scene.add(m); return m; };
  const { x0, x1, z0, z1, h, ox } = ROOM;
  // --- céu e paisagem ---
  sky = GX.makeSky(); scene.add(sky);
  const land0 = land = OUT.build(scene);
  for (let i = 0; i < 6; i++) { const [x, z] = OUT.xz(-330 - (i % 2) * 70, -420 + i * 170), y = OUT.H(x, z), t = new THREE.Group(), bw = new Build(); bw.cyl(0, 26, 0, .8, 52, 'y', 0xf3f3f1, 8, 1.5); t.add(new THREE.Mesh(bw.geo(), MAT.matte)); const rot = new THREE.Group(), br = new Build(); for (let k = 0; k < 3; k++) br.add(new THREE.BoxGeometry(1.1, 24, .3), new THREE.Matrix4().makeRotationZ(k * 2.094).multiply(new THREE.Matrix4().makeTranslation(0, 12, 0)), 0xf6f6f4); br.box(0, 0, 0, 2, 2, 2, 0xf6f6f4); rot.add(new THREE.Mesh(br.geo(), MAT.matte)); rot.position.set(0, 52, 2.4); t.add(rot); t.position.set(x, y, z); land0.add(t); turb.push(rot); }

  // --- chão técnico ---
  const tile = canvasTex(512, 512, (g, w) => { g.fillStyle = '#c9cdca'; g.fillRect(0, 0, w, w); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '90,100,98' : '255,255,255'},.16)`; g.fillRect(Math.random() * w, Math.random() * w, 2, 2); } g.strokeStyle = '#7e8583'; g.lineWidth = 5; g.strokeRect(0, 0, w, w); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.strokeRect(6, 6, w - 12, w - 12); for (const [a, b] of [[24, 24], [w - 24, 24], [24, w - 24], [w - 24, w - 24]]) { g.fillStyle = '#8d9492'; g.beginPath(); g.arc(a, b, 6, 0, 7); g.fill(); } });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set((x1 - x0) / .6, (z1 - z0) / .6);
  const fl = add(new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), std({ map: tile, roughness: .42, metalness: .05 })), false); fl.position.set((x0 + x1) / 2, 0, 0);
  const perf = canvasTex(256, 256, (g, w) => { g.fillStyle = '#b9bebc'; g.fillRect(0, 0, w, w); g.fillStyle = '#15191a'; for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { g.beginPath(); g.arc(23 + x * 16, 23 + y * 16, 5, 0, 7); g.fill(); } g.strokeStyle = '#7e8583'; g.lineWidth = 4; g.strokeRect(0, 0, w, w); }); perf.wrapS = perf.wrapT = THREE.RepeatWrapping; perf.repeat.set(10, 2); const pf = add(new THREE.Mesh(new THREE.PlaneGeometry(6, 1.2).rotateX(-Math.PI / 2), std({ map: perf, roughness: .5 })), false); pf.position.set(-1.9, .003, .3);
  // --- paredes com vãos ---
  let w = new Build(); w.m = GX.T.stucco; const WC = 0xe6e8e4, BA = 0x3c4649; const wall = (ax, a0, a1, c, th, holes) => { // ax 'x' = parede ao longo de x em z=c
    const seg = (s, e, y0, y1, cc = WC) => { if (e - s < .001 || y1 - y0 < .001) return; ax === 'x' ? w.box((s + e) / 2, (y0 + y1) / 2, c, e - s, y1 - y0, th, cc) : w.box(c, (y0 + y1) / 2, (s + e) / 2, th, y1 - y0, e - s, cc); }; let s = a0; for (const [p, q, y0, y1] of holes) { seg(s, p, 0, h); seg(p, q, 0, y0); seg(p, q, y1, h); s = q; } seg(s, a1, 0, h); };
  const WN = [[-4.6, -1.9, .95, 2.45], [1.2, 3.9, .95, 2.45]], WE = [[-4.2, 1.6, .75, 2.6]];
  wall('x', x0 - .2, ox + .1, z0 - .1, .2, WN); wall('x', x0 - .2, ox + .1, z1 + .1, .2, [[...DOOR2, 0, 2.62]]); wall('z', z0, z1, x0 - .1, .2, [[...WS.GATE, 0, 2.3]]);
  // rodapé e faixa técnica
  w.box((x0 + x1) / 2, .06, z0 + .01, x1 - x0, .12, .02, BA); w.box((DOOR2[1] + x1) / 2, .06, z1 - .01, x1 - DOOR2[1], .12, .02, BA); w.box(x0 + .01, .06, (z0 + WS.GATE[0]) / 2, .02, .12, WS.GATE[0] - z0, BA); w.box(x0 + .01, .06, (z1 + WS.GATE[1]) / 2, .02, .12, z1 - WS.GATE[1], BA);
  const frame = (ax, p, q, y0, y1, c, inw = -1) => { const f = 0x2e3638; w.m = 0; const B = (a, y, wa, hy) => ax === 'x' ? w.box(a, y, c, wa, hy, .15, f) : w.box(c, y, a, .15, hy, wa, f); B((p + q) / 2, y0, q - p + .06, .06); B((p + q) / 2, y1, q - p + .06, .06); B(p, (y0 + y1) / 2, .06, y1 - y0); B(q, (y0 + y1) / 2, .06, y1 - y0); const k = Math.round((q - p) / 1.4); for (let i = 1; i < k; i++) B(p + (q - p) * i / k, (y0 + y1) / 2, .045, y1 - y0); ax === 'x' ? w.box((p + q) / 2, y0 - .01, c + .16, q - p + .2, .035, .22, 0xf3f3ef) : w.box(c + inw * .16, y0 - .01, (p + q) / 2, .22, .035, q - p + .2, 0xf3f3ef); };
  WN.forEach(a => frame('x', a[0], a[1], a[2], a[3], z0 - .06));
  add(new THREE.Mesh(w.geo(), MAT.matte)); OUT.shell(scene, WN, WE, ROOM);
  // --- sala 2: só aparece depois de comprada ---
  hall2 = new THREE.Group(); hall2.visible = false; scene.add(hall2); const a2 = (m, sh = true) => { m.castShadow = sh; m.receiveShadow = true; hall2.add(m); return m; }, Z2 = z1 + .2, Z3 = HALL2Z, W2 = [[7.0, 9.7, .95, 2.45], [11.2, 13.9, .95, 2.45]];
  w = new Build(); w.m = GX.T.stucco; wall('z', Z2, Z3 + .2, x0 - .1, .2, W2); wall('z', Z2, Z3 + .2, x1 + .1, .2, []); wall('x', x0, x1, Z3 + .1, .2, []); W2.forEach(q => frame('z', q[0], q[1], q[2], q[3], x0 - .06, 1)); w.box((x0 + x1) / 2, .06, Z3 - .01, x1 - x0, .12, .02, BA); w.box((x0 + x1) / 2 + .95, .06, Z2 + .01, x1 - x0 - 1.9, .12, .02, BA); w.box(x0 + .01, .06, (Z2 + Z3) / 2, .02, .12, Z3 - Z2, BA); w.box(x1 - .01, .06, (Z2 + Z3) / 2, .02, .12, Z3 - Z2, BA); a2(new THREE.Mesh(w.geo(), MAT.matte));
  for (const q of W2) { const m = new THREE.Mesh(new THREE.BoxGeometry(.01, 1.5, 2.7), std({ color: 0xcfe6e4, transparent: true, opacity: .13, roughness: .04, metalness: .3, depthWrite: false })); m.position.set(x0 - .06, 1.7, (q[0] + q[1]) / 2); hall2.add(m); }
  { const t2 = tile.clone(); t2.repeat.set((x1 - x0) / .6, (Z3 - z1) / .6); const f = a2(new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, Z3 - z1).rotateX(-Math.PI / 2), std({ map: t2, roughness: .42, metalness: .05 })), false); f.position.set((x0 + x1) / 2, -.001, (z1 + Z3) / 2); const p2 = pf.clone(); p2.position.set(-1.9, .003, 10.4); hall2.add(p2); const c = a2(new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + .6, .2, Z3 - z1 + .3), std({ color: 0xf0f1ee, roughness: .95 }))); c.position.set((x0 + x1) / 2, h + .1, (z1 + Z3) / 2 + .16); }
  // teto
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(ox - x0 + .1, z1 - z0 + .4).rotateX(Math.PI / 2), GX.tm('plaster', { color: 0xf6f2e8, emissive: 0xcbb99c, emissiveIntensity: .2 })); ce.position.set((x0 + ox) / 2, h, 0); add(ce); const roof = new THREE.Mesh(new THREE.BoxGeometry(ox - x0 + .6, .2, z1 - z0 + .6), MAT.matte.clone()); roof.material.vertexColors = false; roof.position.set((x0 + ox) / 2, h + .12, 0); add(roof);
  const blk = 0x1c1e20; const lt = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); const lb = new Build(); for (const z of [-3.4, .3, 4]) for (let i = 0; i < 4; i++) { lb.box(-5.2 + i * 3.1, h - .012, z, 1.5, .02, .22, 0xffffff); } lamps.mat = lt; scene.add(new THREE.Mesh(lb.geo(), lt));
  { const l2 = new Build(); for (const z of [7, 10.4, 13.6]) for (let i = 0; i < 4; i++) l2.box(-5.2 + i * 3.1, h - .012, z, 1.5, .02, .22, 0xffffff); hall2.add(new THREE.Mesh(l2.geo(), lt)); for (const [x, z] of [[-3.6, 7.2], [-1.5, 10.4], [2.6, 12.6]]) { const l = new THREE.PointLight(0xf4f8ff, 7, 10, 1.7); l.position.set(x, 2.45, z); hall2.add(l); lamps.push(l); } }
  { const s = canvasTex(512, 700, (q, W, HH) => { q.fillStyle = '#d9c39a'; q.fillRect(0, 0, W, HH); q.strokeStyle = '#a88f62'; q.lineWidth = 6; q.strokeRect(8, 8, W - 16, HH - 16); q.beginPath(); q.moveTo(W / 2, 0); q.lineTo(W / 2, HH); q.stroke(); q.fillStyle = '#17302f'; q.fillRect(66, 210, 380, 220); q.fillStyle = '#fff'; q.textAlign = 'center'; q.font = '700 84px Bahnschrift,Arial'; q.fillText('SALA 2', W / 2, 310); q.font = '500 38px Bahnschrift,Arial'; q.fillText('À venda: 18 000 €', W / 2, 375); }); panel = new THREE.Mesh(new THREE.BoxGeometry(DOOR2[1] - DOOR2[0], 2.62, .1), std({ map: s, roughness: .9 })); panel.position.set((DOOR2[0] + DOOR2[1]) / 2, 1.31, z1 + .06); add(panel); }
  // --- divisória de vidro do escritório ---
  const gl = std({ color: 0xcfe6e4, transparent: true, opacity: .13, roughness: .04, metalness: .3, depthWrite: false }); const pane = (x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), gl); m.position.set(x, y, z); scene.add(m); };
  const g = new Build(), GF = 0x2e3638; const door = [1.9, 3.1]; pane(x1, 1.3, (z0 + door[0]) / 2, .02, 2.5, door[0] - z0); pane(x1, 1.3, (door[1] + z1) / 2, .02, 2.5, z1 - door[1]); g.box(x1, .04, (z0 + door[0]) / 2, .07, .08, door[0] - z0, GF); g.box(x1, .04, (z1 + door[1]) / 2, .07, .08, z1 - door[1], GF); g.box(x1, 2.56, 0, .07, .08, z1 - z0, GF); g.box(x1, 2.85, 0, .06, .5, z1 - z0, WC); for (const z of [z0 + .03, -3.6, -1.8, 0, door[0], door[1], z1 - .03]) g.box(x1, 1.3, z, .07, 2.5, .05, GF); solid(x1, (z0 + door[0]) / 2, .12, door[0] - z0); solid(x1, (door[1] + z1) / 2, .12, z1 - door[1]);
  WN.forEach(a => pane((a[0] + a[1]) / 2, 1.7, z0 - .06, a[1] - a[0], 1.5, .01));
  // --- caixa da internet, tabuleiros de cabos, extintor ---
  const ip = ispPos; g.box(x0 + .03, 1.5, ip.z, .06, .55, .5, 0xdadfe0); g.box(x0 + .062, 1.66, ip.z, .004, .12, .4, 0x17324a); g.box(x0 + .062, 1.45, ip.z, .004, .06, .18, 0x4c5357); g.box(x0 + .062, 1.34, ip.z, .004, .05, .18, 0x17324a); for (const s of [-.05, .05]) g.box(x0 + .066, 1.34, ip.z + s, .006, .018, .03, 0xb9bfc4); g.cyl(x0 + .04, 2.4, ip.z + .15, .025, 1.25, 'y', 0x3c4649);
  let TB = g; const tray = (ax, a, b2, c) => { const g = TB; const L = b2 - a, m = (a + b2) / 2; for (const s of [-1, 1]) ax === 'x' ? g.box(m, 2.44, c + s * .15, L, .06, .012, 0x9aa1a5) : g.box(c + s * .15, 2.44, m, .012, .06, L, 0x9aa1a5); for (let t = a + .1; t < b2; t += .25) ax === 'x' ? g.box(t, 2.415, c, .025, .012, .3, 0x9aa1a5) : g.box(c, 2.415, t, .3, .012, .025, 0x9aa1a5); for (let t = a + .4; t < b2; t += 1.6) for (const s of [-1, 1]) ax === 'x' ? g.box(t, 2.77, c + s * .155, .008, .66, .008, 0x777d81) : g.box(c + s * .155, 2.77, t, .008, .66, .008, 0x777d81); };
  tray('x', -6.95, 1.5, TRAYZ[0]); tray('x', -5.75, 1.5, TRAYZ[1]); tray('z', TRAYZ[0], TRAYZ[1], CROSSX);
  g.cyl(x0 + .1, .85, 1.2, .075, .5, 'y', 0xc7281c, 18); g.cyl(x0 + .1, 1.13, 1.2, .03, .07, 'y', 0x1a1a1a); g.box(x0 + .02, 1.55, 1.2, .02, .24, .24, 0xc7281c);
  // marcas dos lugares de rack
  const mk = (g, s) => { g.box(s.x - .39, .003, s.z, .02, .004, 1, 0x4c7a86); for (const q of [-1, 1]) g.box(s.x, .003, s.z + q * .5, .8, .004, .02, 0x4c7a86); if (s.i === 7) g.box(s.x + .41, .003, s.z, .02, .004, 1, 0x4c7a86); }; SLOTS.filter(s => s.row < 2).forEach(s => mk(g, s));
  { const q = new Build(); SLOTS.filter(s => s.row === 2 || s.row === 3).forEach(s => mk(q, s)); TB = q; tray('x', -5.75, 1.5, TRAYZ[2]); tray('x', -5.75, 1.5, TRAYZ[3]); tray('z', TRAYZ[1], TRAYZ[3], CROSSX); TB = g; a2(new THREE.Mesh(q.geo(), MAT.rack)); }
  ZONES.forEach((z, i) => { if (!z.price) return; const a = SLOTS[z.slots[0]], n = z.slots.length, L = n * .8, t = canvasTex(n * 256, 320, (q, W, HH) => { q.fillStyle = 'rgba(48,58,60,.62)'; q.fillRect(0, 0, W, HH); q.strokeStyle = 'rgba(242,190,40,.55)'; q.lineWidth = 16; for (let x = -HH; x < W; x += 74) { q.beginPath(); q.moveTo(x, HH); q.lineTo(x + HH, 0); q.stroke(); } q.fillStyle = '#17302f'; q.fillRect(W / 2 - 250, 84, 500, 152); q.fillStyle = '#fff'; q.textAlign = 'center'; q.font = '700 62px Bahnschrift,Arial'; q.fillText('ESPAÇO À VENDA', W / 2, 150, 460); q.font = '500 50px Bahnschrift,Arial'; q.fillText(z.price.toLocaleString('pt-PT') + ' €', W / 2, 212); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(L, 1).rotateX(-Math.PI / 2), std({ map: t, transparent: true, roughness: .8 })); m.position.set(a.x + (n - 1) * .4, .006, a.z); if (a.flip) m.rotation.y = Math.PI; m.receiveShadow = true; zoneM[i] = m; (a.row > 1 ? hall2 : scene).add(m); });
  add(new THREE.Mesh(g.geo(), MAT.rack));
  // ecrãs
  screenCv = document.createElement('canvas'); screenCv.width = 1024; screenCv.height = 600; screenTx = new THREE.CanvasTexture(screenCv); screenTx.colorSpace = THREE.SRGBColorSpace; tvCv = document.createElement('canvas'); tvCv.width = 1024; tvCv.height = 576; tvTx = new THREE.CanvasTexture(tvCv); tvTx.colorSpace = THREE.SRGBColorSpace;
  scrMat = new THREE.MeshBasicMaterial({ map: screenTx, toneMapped: false });
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .956), new THREE.MeshBasicMaterial({ map: tvTx, toneMapped: false })); tv.position.set(2.5, 1.95, z1 - .064); tv.rotation.y = Math.PI; scene.add(tv); const tb = new Build(); tb.box(2.5, 1.95, z1 - .035, 1.76, 1.02, .05, blk); scene.add(new THREE.Mesh(tb.geo(), MAT.rack));
  const lab = canvasTex(512, 160, (q) => { q.fillStyle = '#17324a'; q.fillRect(0, 0, 512, 160); q.fillStyle = '#fff'; q.font = '700 76px Bahnschrift,Arial'; q.textAlign = 'center'; q.fillText('INTERNET', 256, 82); q.font = '500 36px Bahnschrift,Arial'; q.fillText('NET1 · FIB1     NET2 · FIB2', 256, 138); }); const lm = new THREE.Mesh(new THREE.PlaneGeometry(.4, .125), std({ map: lab, roughness: .5 })); lm.position.set(x0 + .066, 1.66, ip.z); lm.rotation.y = Math.PI / 2; scene.add(lm);
  LG.build(scene, solid, lounge); C3.build(scene, solid, lt); lounge.push(...C3.lamps); WS.build(scene, solid, lt); lounge.push(WS.lamp, WS.dockG); TR.build(scene, solid, lt); lounge.push(TR.lamp); SOLIDS.push(TR.gate);
  // --- luz ---
  hemi = new THREE.HemisphereLight(0xfff1de, 0xb48d6c, 1.1); scene.add(hemi); sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(3072, 3072); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 14, bottom: -14, near: 5, far: 62 }); sun.shadow.bias = -.0011; sun.shadow.normalBias = .035; sun.shadow.radius = 1.6; sun.target.position.set(2, 0, 4); scene.add(sun, sun.target);
  for (const [x, z] of [[-4, -3.2], [-1.6, .3], [1.5, -3.2], [-2, 4], [3.8, 2]]) { const l = new THREE.PointLight(0xf4f8ff, 7, 9, 1.7); l.position.set(x, 2.45, z); scene.add(l); lamps.push(l); }
  lamps.push(...lounge); furnGroup = new THREE.Group(); scene.add(furnGroup); boxGroup = new THREE.Group(); cracGroup = new THREE.Group(); scene.add(boxGroup, cracGroup);
  solid((x0 + ox) / 2, z0 - .1, ox - x0, .2); solid((x0 + DOOR2[0]) / 2, z1 + .1, DOOR2[0] - x0, .2); solid((DOOR2[1] + 6.1) / 2, z1 + .1, 6.1 - DOOR2[1], .2); solid((x0 + x1) / 2, HALL2Z + .1, x1 - x0, .2); solid(x0 - .1, 10.4, .2, 9.8); solid(x1 + .1, 10.4, .2, 9.6); solid(x0 - .1, (z0 + WS.GATE[0]) / 2, .2, WS.GATE[0] - z0); solid(x0 - .1, (z1 + WS.GATE[1]) / 2 + .1, .2, z1 - WS.GATE[1] + .2);
}
export const TRAYZ = [-1.95, 2.55, 8.15, 12.65, 8.15], CROSSX = -5.6, DOOR2 = [-6.75, -4.85], HALL2Z = 15.2;
import { S as XS } from './sim.js';
export const cracPos = i => XS?.acp?.[XS.stage]?.[i] || (XS?.stage < 3 ? [2.75 + i * 1.45, 5.0, 0] : [-3.95 + (i % 4) * 1.42, i > 3 ? 14.75 : 5.05, 0]);
export function crac() { const b = new Build(); b.box(0, 1, 0, 1.3, 2, .8, 0xe4e7e6); b.box(0, 1.6, -.405, 1.1, .6, .01, 0x2b3032); for (let i = 0; i < 16; i++) b.box(0, 1.33 + i * .036, -.415, 1.1, .008, .02, 0x9aa1a5); b.box(.4, 1.12, -.405, .3, .16, .012, 0x0e1a1f); b.box(.4, 1.12, -.413, .2, .08, .004, 0x3fd0c0); b.box(0, .5, -.403, 1.22, .9, .006, 0xd6dad9); b.box(-.5, .6, -.415, .02, .2, .02, 0x3c4649); b.box(0, .03, 0, 1.24, .06, .76, 0x2b3032); b.box(0, 2.5, .1, .7, 1, .45, 0xb9bfc1); const m = new THREE.Mesh(b.geo(), MAT.matte); m.castShadow = m.receiveShadow = true; return m; }

export function area(n) { const c = sun.shadow.camera, q = n ? [22, 26, 21] : [2, 17, 14]; if (sun.target.position.x === q[0] && sun.shadow.camera.right === q[1]) return false; sun.target.position.set(q[0], 0, n ? 14 : 4); Object.assign(c, { left: -q[1], right: q[1], top: q[2], bottom: -q[2], near: 5, far: 62 }); c.updateProjectionMatrix(); return true; }
export let intro = 1; export const setIntro = v => { intro = v; };
export const paint = () => { };
const LP = (a, b, t) => a + (b - a) * t, ss = THREE.MathUtils.smoothstep, fogC = new THREE.Color(), CK = (h, k = 1) => new THREE.Color(h).multiplyScalar(k); const FOG = [CK(0xb8c0c4, .95), CK(0xd6bfa8, .85), CK(0xc48a80, .55), CK(0x10161f, .55)]; export const sky2 = { w: [1, 0, 0, 0], day: 1, night: 0 };
const NHT = new THREE.Color(0xc9c4e6); export function setTime(t, tm, cut) { // t em minutos
  const a = (t / 1440 - .25) * Math.PI * 2, el = Math.sin(a), day = ss(el, -.08, .3), d = new THREE.Vector3(Math.cos(a) * .95, Math.max(el, .02) * .72, GX.LOOK.sz).normalize(), up = el > -.02;
  // dia, fim de tarde, lusco-fusco e noite
  const k1 = ss(el, .34, .72), k2 = ss(el, .05, .24), k3 = ss(el, -.2, .02), w = [k1, k2 * (1 - k1), k3 * (1 - k2), 1 - k3]; sky2.w = w; sky2.day = day; sky2.night = w[3]; const lum = LP(.45, 1, k2); GX.SK.w.value.set(w[0] * 1.15, w[1] * 1.05 * lum, w[2] * LP(.35, 1.1, ss(el, -.18, -.02)), w[3]);
  GX.SK.sd.value.set(Math.cos(a) * .95, el * .72, GX.LOOK.sz).normalize(); GX.SK.az.value = Math.atan2(GX.LOOK.sz, Math.cos(a) * .95); GX.SK.sc.value.setRGB(1, LP(.62, .95, k2), LP(.3, .86, k2)).multiplyScalar(ss(el, -.06, .02)); fogC.setRGB(0, 0, 0); FOG.forEach((c, i) => { fogC.r += c.r * w[i]; fogC.g += c.g * w[i]; fogC.b += c.b * w[i]; }); GX.SK.hz.value.copy(fogC); GX.SK.gr.value.setRGB(.20, .21, .15).multiplyScalar(.03 + day * .97);
  // à noite a luz direta passa a ser a lua
  if (up || el > -.1) { sun.position.copy(d); sun.intensity = GX.LOOK.sun * ss(el, .0, .2); sun.color.setRGB(1, LP(.56, .84 + .07 * k1, k2), LP(.26, .58 + .18 * k1, k2)); } else { sun.position.set(.5, .62, .6).normalize(); sun.intensity = .16 * ss(-el, .1, .25); sun.color.setRGB(.62, .75, 1); } sun.position.multiplyScalar(sun.shadow.camera.right === 42 ? 60 : 30).add(sun.target.position);
  GX.LOOK.wa = 1.2 + .75 * w[1] + .7 * w[2]; hemi.color.setRGB(1, .87 - .12 * w[1] - .16 * w[2], .76 - .16 * w[1] - .18 * w[2]); if (w[3] > 0) hemi.color.lerp(NHT, w[3]);
  const L = cut ? .12 : 1; hemi.intensity = (1 + .25 * w[1]) * (.85 + day * .45) * (cut ? .35 : 1) * (.12 + .88 * intro) * GX.LOOK.hemi; lamps.forEach((l, i) => { l.intensity = 7.2 * L * Math.max(0, Math.min(1, intro * lamps.length - i)); }); lamps.mat.color.setScalar((cut ? .1 : 1.9) * (.06 + .94 * intro)); houseLit?.color.setRGB(...(day > .4 ? [.25, .32, .38] : [1.6, 1.1, .5])); return fogC; }
export const envKey = t => { const s = t > 560 && t < 960 ? 80 : 14; return s + ':' + Math.floor(t / s); };


// na cidade a sombra acompanha o jogador, em passos para não tremer
export function follow(x, z) { const c = sun.shadow.camera, gx = Math.round(x / 6) * 6, gz = Math.round(z / 6) * 6; if (sun.target.position.x === gx && sun.target.position.z === gz && c.right === 42) return false; sun.target.position.set(gx, 0, gz); Object.assign(c, { left: -42, right: 42, top: 34, bottom: -34, near: 1, far: 120 }); c.updateProjectionMatrix(); return true; }
