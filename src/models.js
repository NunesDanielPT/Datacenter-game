// Geometria detalhada dos equipamentos, racks e cabos (tudo procedimental)
import * as THREE from 'three';
import { tx, HEX } from './gfx.js';
import { DEV, U, PARTS } from './data.js';

export const ZR = -0.32, ZF = 0.42, RACK_BASE = 0.09;
const c3 = new THREE.Color();
export class Build {
  constructor() { this.p = []; this.n = []; this.c = []; this.l = null; this.t = []; this.m = 0; }
  add(geo, m, hex) { const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m); c3.setHex(hex); const tl = this.m || HEX[hex] || 0; for (let i = 0; i < p.count; i++) { this.t.push(tl); v.fromBufferAttribute(p, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(c3.r, c3.g, c3.b); } return this; }
  box(x, y, z, w, h, d, hex) { c3.setHex(hex); const tl = this.m || HEX[hex] || 0; for (let i = 0; i < 36; i++) this.t.push(tl); const { r, g, b } = c3, X = [x - w / 2, x + w / 2], Y = [y - h / 2, y + h / 2], Z = [z - d / 2, z + d / 2];
    const F = (n, a, b2, c, d2) => { for (const q of [a, b2, c, a, c, d2]) { this.p.push(X[q[0]], Y[q[1]], Z[q[2]]); this.n.push(...n); this.c.push(r, g, b); } };
    F([0, 0, 1], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]); F([0, 0, -1], [1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]); F([1, 0, 0], [1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]); F([-1, 0, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]); F([0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]); F([0, -1, 0], [0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]); return this; }
  cyl(x, y, z, r, len, axis, hex, seg = 12, r2 = r) { const m = new THREE.Matrix4(); if (axis === 'z') m.makeRotationX(Math.PI / 2); if (axis === 'x') m.makeRotationZ(Math.PI / 2); m.setPosition(x, y, z); return this.add(new THREE.CylinderGeometry(r, r2, len, seg), m, hex); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(this.t, 1)); if (this.l) { const n = this.p.length / 3; while (this.l.length < n) this.l.push(-1); g.setAttribute('aLen', new THREE.Float32BufferAttribute(this.l, 1)); } g.computeBoundingSphere(); return g; }
}
export const shade = h => { c3.setHex(h).multiplyScalar(.72); return c3.getHex(); };
export const MAT = {
  dev: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.5 }),
  rack: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.3, roughness: 0.55 }),
  matte: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: 0.85 }),
  cable: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: 0.45 }),
  led: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
};
for (const k of ['dev', 'rack', 'matte', 'cable']) tx(MAT[k]);
export function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const FONT = 'Bahnschrift, "DIN Alternate", "Segoe UI", Arial, sans-serif';

// espaço da face: u = direita de quem olha, v = cima, w = para fora
const face = (b, rear) => ({ box: (u, v, w, sw, sh, sd, c) => rear ? b.box(-u, v, ZR - w, sw, sh, sd, c) : b.box(u, v, ZF + w, sw, sh, sd, c), cyl: (u, v, w, r, l, c, s) => rear ? b.cyl(-u, v, ZR - w, r, l, 'z', c, s) : b.cyl(u, v, ZF + w, r, l, 'z', c, s) });
export function drawPort(f, t, u, v) {
  if (t === 'rj45') {
    const W = .0138, H = .0118; f.box(u, v, .0005, W, H, .001, 0x050506);
    f.box(u - W / 2 + .0007, v, .003, .0014, H, .006, 0x9da3a8); f.box(u + W / 2 - .0007, v, .003, .0014, H, .006, 0x9da3a8); f.box(u, v + H / 2 - .0006, .003, W, .0012, .006, 0xb4babf); f.box(u, v - H / 2 + .0006, .003, W, .0012, .006, 0x8b9196);
    f.box(u - .0042, v - .0043, .003, .0026, .0016, .0058, 0x2a2d30); f.box(u + .0042, v - .0043, .003, .0026, .0016, .0058, 0x2a2d30); // encaixe da patilha
    for (let i = 0; i < 8; i++) f.box(u - .0039 + i * .00111, v + .0032, .0022, .0005, .0026, .003, 0xe0b040);
  } else if (t === 'sfp') {
    const W = .0152, H = .0106; f.box(u, v, .0005, W, H, .001, 0x030304); for (const s of [-1, 1]) f.box(u + s * (W / 2 - .0005), v, .004, .001, H, .008, 0xc3c8cc); f.box(u, v + H / 2 - .0004, .004, W, .0009, .008, 0xd2d6da); f.box(u, v - H / 2 + .0004, .004, W, .0009, .008, 0xb2b7bb); f.box(u, v - .0018, .0012, .009, .0012, .002, 0x3e6b3a);
    for (let i = -2; i <= 2; i++) f.box(u + i * .003, v + H / 2 + .0004, .004, .0014, .0006, .007, 0x8e9498);
  } else if (t === 'pon') {
    f.box(u, v, .001, .0128, .0118, .002, 0x2f9a52); f.box(u, v, .0024, .0092, .0082, .001, 0x07120b); f.cyl(u, v, .003, .0016, .002, 0xf4f1e6, 10); f.box(u, v + .0064, .003, .0128, .0014, .005, 0x3fae62);
  } else if (t === 'c14') {
    f.box(u, v, .0015, .031, .025, .003, 0x1b1c1e); f.box(u, v, .0032, .0265, .0205, .0006, 0x040404); for (const [a, b] of [[0, .004], [-.007, -.003], [.007, -.003]]) f.box(u + a, v + b, .0045, .0016, .0045, .006, 0xc9c4b0);
    f.box(u, v + .0113, .004, .029, .002, .005, 0x26282a); f.box(u, v - .0113, .004, .029, .002, .005, 0x26282a); f.box(u - .0143, v, .004, .002, .0225, .005, 0x26282a); f.box(u + .0143, v, .004, .002, .0225, .005, 0x26282a);
  } else if (t === 'c13') {
    f.box(u, v, .002, .03, .024, .004, 0x101113); f.box(u, v, .0046, .0225, .0165, .0015, 0x2b2d31); for (const [a, b] of [[0, .003], [-.006, -.0025], [.006, -.0025]]) f.box(u + a, v + b, .0056, .0024, .005, .0006, 0x000000);
  } else if (t === 'feed') {
    f.box(u, v, .008, .052, .05, .016, 0x1e4f9c); f.cyl(u, v, .02, .021, .026, 0x2a66c4, 20); f.cyl(u, v, .0335, .017, .002, 0x07080a, 20); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 1.57; f.cyl(u + Math.cos(a) * .009, v + Math.sin(a) * .009, .0348, .0024, .0015, 0xd8b45a, 8); }
  } else if (t === 'plug') {
    f.box(u, v, .008, .05, .05, .016, 0x202225); f.cyl(u, v, .02, .02, .024, 0x2a66c4, 20); f.cyl(u, v, .033, .0165, .002, 0xe8e8e8, 20); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 1.57; f.cyl(u + Math.cos(a) * .009, v + Math.sin(a) * .009, .038, .002, .01, 0xd8b45a, 8); }
  }
}
// baias de disco por modelo: posição e tamanho (frente)
const base = t => DEV[t].like || t;
export function bays(type) { type = base(type);
  const n = DEV[type].bays; if (!n) return [];
  if (type === 's1') return Array.from({ length: 4 }, (_, i) => ({ u: -.145 + i * .083, v: .0205, w: .079, h: .029 }));
  if (type === 's2') return Array.from({ length: 12 }, (_, i) => ({ u: -.15 + (i % 4) * .083, v: .015 + Math.floor(i / 4) * .0275, w: .079, h: .0255 })).sort((a, b) => b.v - a.v || a.u - b.u);
  if (type === 'fl') return Array.from({ length: 24 }, (_, i) => ({ u: -.1955 + i * .017, v: .044, w: .0158, h: .078 }));
  if (type === 'gpu' || type === 'r4') return Array.from({ length: 8 }, (_, i) => ({ u: -.1925 + i * .0215, v: .045, w: .0195, h: .07 }));
  return Array.from({ length: 24 }, (_, i) => ({ u: -.165 + (i % 4) * .11, v: .152 - Math.floor(i / 4) * .0268, w: .106, h: .025 }));
}
const cache = {};
export function model(type, open) {
  const real = DEV[type], tg = real.tag; const key = (tg ? type : base(type)) + (open ? '#' : ''); type = base(type); if (cache[key]) return cache[key];
  const sp = DEV[type], H = sp.u * U - .001, b = new Build(), F = face(b, false), B = face(b, true), leds = [], K = sp.k;
  const G4 = type === 'gpu' || type === 'r4', D = ZF - ZR, body = K === 'server' || K === 'storage' || K === 'tape' ? 0x34373b : K === 'fw' ? 0x5a1a16 : K === 'ups' ? 0x1b1c1e : sp.op ? 0x2b3a39 : 0x23303c;
  if (open) interior(b, type, H, body); else b.box(0, H / 2, (ZF + ZR) / 2, .441, H - .001, D, body);
  if (!open) b.box(0, H - .0004, (ZF + ZR) / 2, .43, .0009, D - .03, 0x5d6166);
  // orelhas e parafusos
  for (const s of [-1, 1]) { F.box(s * .2315, H / 2, .001, .0195, H, .002, K === 'fw' ? 0x7a251f : 0x494d52); for (let i = 0; i < sp.u; i++) { F.cyl(s * .2335, i * U + .012, .003, .0036, .003, 0xbfc4c8, 10); F.box(s * .2335, i * U + .012, .0047, .0042, .0008, .0004, 0x222222); F.cyl(s * .2335, i * U + .033, .003, .0036, .003, 0xbfc4c8, 10); } }
  for (const s of [-1, 1]) B.box(s * .2315, H / 2, .001, .019, H, .002, 0x3c4045);
  // chapa traseira
  B.box(0, H / 2, .0004, .44, H, .0008, 0x565c62);
  const vent = (f, u, v, w, h, sx = .0055, sy = .0055) => { f.box(u, v, .0011, w, h, .0004, 0x4a4e53); for (let y = v - h / 2 + sy / 2, r = 0; y < v + h / 2; y += sy, r++) for (let x = u - w / 2 + sx / 2 + (r % 2 ? sx / 2 : 0); x < u + w / 2 - .001; x += sx) f.box(x, y, .0014, sx * .62, sy * .62, .0004, 0x040405); };
  const fan = (f, u, v, r) => { f.cyl(u, v, .0012, r, .0016, 0x0b0c0d, 20); f.cyl(u, v, .003, r * .34, .003, 0x24272a, 14); for (let i = 0; i < 3; i++) { const g = new THREE.TorusGeometry(r * (.5 + i * .22), .0006, 4, 24), m = new THREE.Matrix4().makeTranslation(f === B ? -u : u, v, f === B ? ZR - .0036 : ZF + .0036); b.add(g, m, 0xaab0b5); } f.box(u, v, .0036, r * 1.9, .0009, .0008, 0xaab0b5); f.box(u, v, .0036, .0009, r * 1.9, .0008, 0xaab0b5); };
  // --- traseira ---
  const psuCase = (u, v, w, h) => { B.box(u, v, .0012, w, h, .0016, 0x565b60); B.box(u, v + h / 2 - .0015, .008, w * .55, .002, .014, 0x2c2f32); B.box(u + w * .38, v, .004, .004, h * .4, .006, 0x2e7d46); };
  if (type === 's1') { psuCase(.185, .0222, .062, .04); vent(B, .06, .0222, .15, .03); B.box(-.085, .0222, .0012, .05, .034, .0012, 0x90969b); B.box(-.108, .0222, .004, .012, .005, .006, 0x2b5fb8); B.box(-.092, .0222, .004, .012, .005, .006, 0x2b5fb8); B.box(-.068, .0222, .003, .019, .009, .005, 0x223f8f); }
  if (type === 'fl') { psuCase(.195, .024, .05, .038); psuCase(.195, .066, .05, .038); for (let i = 0; i < 4; i++) fan(B, -.18 + i * .042, .063, .0185); vent(B, .06, .045, .2, .06); }
  if (type === 'r4') { psuCase(.13, .024, .054, .04); psuCase(.19, .024, .054, .04); for (let i = 0; i < 5; i++) fan(B, -.176 + i * .088, .115, .04); vent(B, .055, .02, .08, .026); }
  if (type === 'tape') { psuCase(.18, .04, .07, .07); psuCase(.18, .12, .07, .07); vent(B, -.03, .125, .3, .05); B.box(.03, .035, .0014, .12, .04, .002, 0x90969b); }
  if (type === 's2') { psuCase(.195, .024, .05, .038); psuCase(.195, .066, .05, .038); for (let i = 0; i < 5; i++) { B.box(-.18 + i * .062, .062, .0012, .056, .034, .0012, 0x90969b); vent(B, -.18 + i * .062, .062, .046, .022); } vent(B, .08, .02, .12, .024); B.box(-.03, .018, .004, .012, .005, .006, 0x2b5fb8); B.box(-.012, .018, .004, .012, .005, .006, 0x2b5fb8); }
  if (type === 'gpu') { for (let i = 0; i < 4; i++) { B.box(-.165 + i * .11, .11, .0014, .1, .1, .002, 0x6b7075); vent(B, -.165 + i * .11, .125, .09, .06, .006, .006); for (let k = 0; k < 3; k++) B.box(-.195 + i * .11 + k * .024, .075, .004, .018, .007, .006, 0x101113); } psuCase(.13, .024, .054, .04); psuCase(.19, .024, .054, .04); vent(B, .02, .02, .13, .026); }
  if (type === 'st') { for (let i = 0; i < 3; i++) fan(B, -.13 + i * .095, .115, .04); psuCase(.18, .04, .07, .07); psuCase(.18, .12, .07, .07); vent(B, .04, .03, .14, .036); }
  if (type === 'ups') { vent(B, .175, .044, .07, .06); B.box(-.18, .067, .002, .03, .012, .004, 0xc93a2e); B.box(0, .083, .003, .3, .003, .004, 0x303336); fan(B, .175, .044, .028); }
  if (type === 'ups2') { vent(B, .13, .06, .14, .05); vent(B, .13, .13, .14, .05); fan(B, .13, .095, .045); B.box(-.18, .11, .002, .03, .012, .004, 0xc93a2e); }
  if (K === 'switch') { vent(B, type === 'sw24' ? .14 : .19, .0405, type === 'sw24' ? .045 : .06, .004); B.box(0, .0436, .0015, .43, .0012, .002, 0x1f6fb5); }
  if (type === 'fw1') { vent(B, .115, .0222, .075, .03); B.box(-.18, .0222, .001, .0016, .036, .002, 0xe0563e); }
  if (type === 'fw2') { vent(B, -.03, .024, .2, .03); }
  sp.ports.forEach((p, i) => { drawPort(B, p.t, p.x, p.y);
    if (p.t === 'rj45') { leds.push({ r: 1, u: p.x - .0048, v: p.y + (p.y > .025 || sp.u > 1 || K !== 'switch' ? .0073 : -.0073), s: .0021, k: 'link', i }, { r: 1, u: p.x + .0048, v: p.y + (p.y > .025 || sp.u > 1 || K !== 'switch' ? .0073 : -.0073), s: .0021, k: 'act', i }); }
    if (p.t === 'sfp' || p.t === 'pon') leds.push({ r: 1, u: p.x, v: p.y + (p.y > .025 || K !== 'switch' ? .0072 : -.0072), s: .0022, k: 'link', i });
    if (p.t === 'c14') leds.push({ r: 1, u: p.x - .018 + (type === 'sw48' ? .001 : 0), v: p.y + .013, s: .0028, k: 'psu', i }); });
  if (K === 'server' || K === 'storage' || K === 'tape') leds.push({ r: 1, u: -.215, v: H - .008, s: .004, k: 'fault' });
  // --- frente ---
  F.box(0, H / 2, .0005, .444, H, .001, K === 'fw' ? 0x7a251f : K === 'switch' ? 0x2a3844 : sp.op ? { rtr: 0x24425f, bng: 0x3a3352, olt: 0x24524a }[K] : 0x17181a);
  if (sp.op) { const AC = { rtr: 0x5cc8e8, bng: 0xb79af0, olt: 0x5ee08a }[K]; for (let r = 0; r < sp.u; r++) for (let i = 0; i < 4; i++) fan(F, -.165 + i * .05, .0222 + r * U, .0185); F.box(.075, H / 2, .003, .15, H * .72, .004, 0x101a1a); if (K === 'olt') for (let i = 0; i < 8; i++) { F.box(.012 + i * .018, H / 2, .006, .014, H * .62, .005, 0x2f6b60); F.box(.012 + i * .018, H * .76, .009, .006, .006, .002, i < sp.ports.filter(p => p.t === 'pon').length ? 0x5ee08a : 0x31413e); } else for (let i = 0; i < 6; i++) F.box(.02 + i * .022, H / 2, .006, .016, H * .5, .004, [0x1b2c2c, AC][+(i % 3 === 0)]); F.box(.187, H / 2, .003, .05, H * .72, .003, AC); leds.push({ u: .187, v: H * .68, s: .0045, k: 'pwr' }, { u: .187, v: H * .34, s: .0045, k: 'net' }); }
  if (K === 'switch') { for (let i = 0; i < 4; i++) fan(F, -.15 + i * .062, .0222, .0185); vent(F, .125, .0222, .1, .032); F.box(.195, .0222, .002, .03, .03, .003, 0x1f6fb5); leds.push({ u: .195, v: .03, s: .004, k: 'pwr' }, { u: .195, v: .0145, s: .004, k: 'net' }); }
  if (K === 'kvm') { F.box(0, H / 2, .012, .43, H * .82, .024, 0x24282b); F.box(0, H / 2 + .004, .026, .12, .008, .01, 0xc9cdd1); F.box(-.17, H / 2, .025, .06, .012, .002, 0xe08a2c); for (let i = 0; i < 9; i++) F.box(.1 + i * .009, H / 2, .025, .004, .014, .001, 0x101213); leds.push({ u: .195, v: H / 2, s: .0045, w: .0258, k: 'pwr' }); }
  if (K === 'fw') { for (let i = 0; i < 22; i++) F.box(-.19 + i * .0105, H / 2, .003, .0035, H * .72, .005, 0xb23a2e); F.box(.09, H / 2, .003, .075, Math.min(.03, H * .7), .004, 0x0c0d0e); leds.push({ u: .15, v: H / 2 + .008, s: .0045, k: 'pwr' }, { u: .15, v: H / 2 - .008, s: .0045, k: 'net' }, { lcd: 1, u: .09, v: H / 2, s: .066, h: .022, k: 'lcd' }); }
  if (K === 'ups') { F.box(0, H / 2, .004, .4, H * .8, .007, 0x222427); F.box(.0, H / 2, .009, .1, .05, .003, 0x0b0c0d); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) F.box(s * .13, .018 + i * .0065, .009, .1, .0022, .003, 0x111214); for (let i = 0; i < 8; i++) leds.push({ u: -.0385 + i * .011, v: H / 2 - .005, s: .008, h: .016, k: 'batt', i }); leds.push({ u: -.036, v: H / 2 + .015, s: .005, k: 'pwr' }); }
  const by = bays(type);
  if (by.length) { for (const y of by) { F.box(y.u, y.v, .0011, y.w, y.h, .0006, 0x020203); } }
  if (type === 'tape') { F.box(-.03, H / 2, .003, .33, H * .84, .004, 0x0a0c0e); for (let r = 0; r < 4; r++) for (let i = 0; i < 18; i++) { if ((i * 7 + r * 5) % 11 === 3) continue; F.box(-.178 + i * .0174, .036 + r * .036, .0055, .013, .028, .002, [0x24425f, 0x2e4e52, 0x5a3a1c, 0x3a3e43][(i + r * 2) % 4]); F.box(-.178 + i * .0174, .044 + r * .036, .0068, .009, .006, .001, 0xe9e4d4); } F.box(.02, H / 2, .009, .012, H * .8, .004, 0xb9bfc4); F.box(.02, .1, .012, .034, .03, .006, 0xc9531d); F.box(.178, .1, .003, .055, .035, .004, 0x0c0d0e); leds.push({ lcd: 1, u: .178, v: .1, s: .048, h: .027, k: 'lcd' }); for (let i = 0; i < 2; i++) F.box(.178, .055 - i * .022, .003, .055, .014, .004, 0x2a2d30); }
  if (G4) { for (let i = 0; i < 3; i++) fan(F, .04 + i * .068, .06, .031); vent(F, 0, .135, .42, .06, .007, .007); }
  if (type === 's1' || type === 's2' || type === 'fl') { for (const s of [-1, 1]) F.box(s * .2125, H / 2, .004, .012, H * .94, .008, 0x2b2e31); }
  const pbu = type === 'st' ? .2315 : .2125, pbv = type === 'st' ? .16 : H - .012; // botão de energia
  if (K === 'server' || K === 'storage' || K === 'tape') { F.cyl(pbu, pbv, .0085, .0045, .002, 0xc9cdd1, 14); leds.push({ u: pbu, v: pbv, w: .0098, s: .003, k: 'pwr' }, { u: pbu, v: pbv - .012, w: type === 'st' ? .003 : .0086, s: .003, k: 'fault' }); if (type !== 'st') F.box(-.2125, .012, .0085, .006, .011, .002, 0x2b5fb8);
    by.forEach((y, i) => { const V = y.h > y.w; leds.push({ u: V ? y.u - .004 : y.u + y.w / 2 - .005, v: V ? y.v + y.h / 2 - .005 : y.v + .005, w: .009, s: .0028, k: 'dact', i }, { u: V ? y.u + .004 : y.u + y.w / 2 - .005, v: V ? y.v + y.h / 2 - .005 : y.v - .004, w: .009, s: .0028, k: 'dok', i }); }); }
  if (open) return cache[key] = { geo: b.geo(), H };
  // LEDs numa só malha
  const lp = [], q = l => { const hs = l.s / 2, hh = (l.h || l.s) / 2, x = l.r ? -l.u : l.u, z = l.r ? ZR - .0018 : ZF + (l.w || (l.lcd ? .0055 : K === 'ups' ? .0108 : .004)), s = l.r ? -1 : 1; for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) lp.push(x + s * a * hs, l.v + c * hh, z); }; leds.forEach(q);
  const mkDecal = rear => { const w = 2048, h = Math.round(w * H / .4826), px = w / .4826; const t = canvasTex(w, h, g => {
    const X = u => (u + .2413) * px, Y = v => h - v * px, tx = (s, u, v, mm, col, al = 'center', wt = '600') => { g.font = `${wt} ${mm * px / 1000}px ${FONT}`; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, X(u), Y(v)); };
    if (rear) {
      const dk = '#f4f6f7'; sp.ports.forEach(p => { if (p.t === 'rj45' || p.t === 'sfp' || p.t === 'pon') { const up = K === 'switch' ? p.y > .025 : true, small = /^\d+$/.test(p.n); if (K === 'switch' && !small) tx(p.n.replace('SFP', 'X'), p.x, up ? p.y + .0098 : p.y - .0098, 2.4, dk); else if (small) tx(p.n, p.x, up ? p.y + .0075 : p.y - .0075, 2.6, dk); else tx(p.n, p.x, p.y - .0098, 3, dk); } if (p.t === 'c14' && type !== 'sw48' && type !== 'sw32') tx(p.n, p.x + .0005, p.y - .0155, 2.8, dk); if (p.t === 'plug') tx('ENTRADA', p.x, p.y - .029, 4, dk); if (p.t === 'feed') tx(p.n, p.x, p.y - .029, 4, dk); if (p.t === 'c13') tx(p.n, p.x, p.y - .0155, 3, dk); });
      if (type === 'st') tx('ARCA 24  ·  controlador', -.14, .06, 4, dk); if (type === 'gpu') ['GPU 0', 'GPU 1', 'GPU 2', 'GPU 3'].forEach((s, i) => tx(s, -.165 + i * .11, .163, 5, dk));
      if (K === 'server') { g.fillStyle = '#e8e4d2'; const lv = G4 ? .044 : type === 's2' ? .038 : .036; if (type !== 's1') { g.fillRect(X(-.215), Y(lv + .003), .04 * px, .006 * px); tx('S/N 26-' + (type.length * 7919), -.195, lv, 3, '#222'); } }
    } else {
      if (K === 'switch') { tx({ sw24: 'NX-24G', sw48: 'NX-48X', sw32: 'NX-32F' }[type], .195, .0225, 5, '#fff', 'center', '700'); }
      if (K === 'kvm') tx(sp.isp ? 'ISP SERVICE' : 'FAROL', -.09, H / 2, 6, '#d7dade', 'center', '700');
      if (K === 'fw') { tx('MURALHA', .19, H / 2 + .006, 6.4, '#ffe9e2', 'center', '700'); tx(type === 'fw1' ? '100' : '900', .19, H / 2 - .006, 6, '#ffb09f', 'center', '700'); }
      if (K === 'ups') { tx(type === 'ups' ? 'PILAR 3000' : 'PILAR 12000', .13, H / 2 + .032, 6, '#cfd3d6'); tx('BATERIA', .012, H / 2 + .015, 4.5, '#9fa5aa'); }
      if (G4) tx(tg || (type === 'gpu' ? 'TROVOADA G4' : 'VENDAVAL R4'), -.12, .168, 8, '#d7dade', 'center', '700'); if (type === 'tape') tx('ARQUIVO', .178, .15, 8, '#d7dade', 'center', '700');
    } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.4826, H), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.position.set(0, H / 2, rear ? ZR - .0022 : ZF + (K === 'ups' ? .0112 : K === 'switch' ? .0038 : .0022)); if (rear) m.rotation.y = Math.PI; return m; };
  return cache[key] = { geo: b.geo(), leds, ledPos: new Float32Array(lp), front: mkDecal(false), rear: mkDecal(true), H };
}
export function diskGeo(d, only = -1) { // gavetas de disco: refeito quando se troca um disco
  const b = new Build(), F = face(b, false); bays(d.type).forEach((y, i) => { if (only >= 0 && i !== only) return; const k = d.disks[i], V = y.h > y.w;
    if (!k) { F.box(y.u, y.v, .002, y.w * .94, y.h * .9, .0016, 0x1c1e20); for (let j = 0; j < 6; j++) V ? F.box(y.u, y.v - y.h * .36 + j * y.h * .13, .003, y.w * .6, .0014, .001, 0x060607) : F.box(y.u - y.w * .36 + j * y.w * .13, y.v, .003, .0014, y.h * .6, .001, 0x060607); return; }
    const kc = PARTS[k.t].c, ssd = kc !== 'hdd', col = ssd ? 0x6d747a : 0x4b4f54, acc = kc === 'nv' ? 0x3fb57a : ssd ? 0x2f80c8 : 0xd07a2c;
    F.box(y.u, y.v, .0045, y.w * .97, y.h * .94, .007, col); 
    if (V) { F.box(y.u, y.v - .004, .0084, y.w * .7, y.h * .62, .001, 0x1c1e20); for (let j = 0; j < 9; j++) F.box(y.u, y.v - .022 + j * .0048, .0092, y.w * .5, .0016, .001, 0x50555a); F.box(y.u, y.v - y.h / 2 + .006, .0092, y.w * .7, .005, .003, acc); }
    else { F.box(y.u - .006, y.v, .0084, y.w * .7, y.h * .66, .001, 0x1c1e20); for (let j = 0; j < 14; j++) F.box(y.u - y.w * .36 + j * y.w * .043, y.v, .0092, .0014, y.h * .5, .001, 0x50555a); F.box(y.u - y.w / 2 + .005, y.v, .0092, .005, y.h * .7, .003, acc); } });
  return b.geo(); }

// ---------- Interior dos servidores ----------
export const CPUZ = .095;
export const socketPos = t => base(t) === 's1' ? [0] : [-.105, .105];
export function dimmPos(t) { t = base(t); const [n, o, s] = { s1: [2, .054, .013], s2: [6, .045, .0085], gpu: [8, .042, .0075], r4: [8, .042, .0075] }[t], a = []; for (const c of socketPos(t)) for (const q of [-1, 1]) for (let k = 0; k < n; k++) a.push(c + q * (o + k * s)); return a.sort((x, y) => Math.abs(Math.abs(x) - (t === 's1' ? 0 : .105)) - Math.abs(Math.abs(y) - (t === 's1' ? 0 : .105)) || x - y); }
function interior(b, type, H, body) {
  const G4 = type === 'gpu' || type === 'r4', zc = (ZF + ZR) / 2, D = ZF - ZR, bx = (x, y, z, w, h, d, c) => b.box(x, y, z, w, h, d, c), top = H - .003;
  bx(0, .002, zc, .441, .003, D, 0x9aa0a5); for (const s of [-1, 1]) { bx(s * .2195, H / 2, zc, .002, H - .001, D, body); bx(s * .216, H - .002, zc, .008, .0012, D, 0x8b9196); }
  bx(0, .0048, -.065, .424, .002, .47, 0x17573f); // placa-mãe
  for (let i = 0; i < 46; i++) { const x = Math.sin(i * 12.9) * .195, z = -.27 + ((i * 37) % 46) / 46 * .29; if (x < -.14 && z < -.1) continue; i % 3 ? bx(x, .0068, z, .006 + (i % 4) * .002, .002, .005 + (i % 3) * .002, 0x141618) : b.cyl(x, .0085, z, .0028, .006, 'y', 0xb9bfc4, 10); }
  for (let i = 0; i < 9; i++) bx(-.1 + i * .021, .00595, -.03, .0007, .0004, .1, 0x3f8f6a);
  bx(.06, .0095, -.07, .03, .009, .03, 0x3a3e43); for (let i = 0; i < 6; i++) bx(.0475 + i * .005, .0165, -.07, .0018, .006, .03, 0x8f969c); // chipset
  b.cyl(.12, .0075, -.06, .01, .003, 'y', 0xd5d9dc, 18);
  // gaiola dos discos e parede de ventoinhas
  const ch = G4 ? .09 : H - .004; bx(0, ch / 2 + .002, .335, .43, ch, .16, 0x757b80); for (let i = 0; i < 9; i++) bx(-.19 + i * .0475, ch + .0024, .335, .034, .0006, .12, 0x4b5056);
  bx(0, .012, .247, .43, .016, .004, 0x17573f); const fn = type === 's1' ? 7 : 6, fw = .42 / fn; for (let i = 0; i < fn; i++) { const x = -.21 + fw * (i + .5); bx(x, top / 2 + .002, .205, fw * .92, top - .004, .036, 0x1b1d20); bx(x, top, .205, fw * .6, .002, .012, 0xc9531d); for (let k = 0; k < 5; k++) bx(x - fw * .3 + k * fw * .15, top, .218, fw * .05, .0014, .008, 0x55595e); }
  // fontes atrás (à esquerda de quem abre pela frente)
  const psu = G4 ? [-.13, -.19] : [-.188]; for (const x of psu) { const h = G4 ? .042 : top - .004; bx(x, h / 2 + .004, -.21, .054, h, .2, 0xa4aaaf); bx(x, h + .0045, -.2, .04, .0006, .07, 0xf2f0e6); bx(x, h + .005, -.225, .03, .0005, .008, 0xc7281c); }
  for (let i = 0; i < 5; i++) tube(b, roundPath([new THREE.Vector3(-.2 + i * .006, .02, -.11), new THREE.Vector3(-.2 + i * .006, .024, -.03), new THREE.Vector3(-.208 + i * .002, .024, .02), new THREE.Vector3(-.208 + i * .002, .02, .18)], .02), .0018, [0xd8392f, 0xf2c230, 0x151515, 0x151515, 0xf2c230][i], 6);
  // sockets e encaixes de memória
  for (const x of socketPos(type)) { bx(x, .008, CPUZ, .066, .004, .078, 0xc8cdd1); bx(x, .0103, CPUZ, .05, .001, .06, 0x24272a); for (const [q, w] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.cyl(x + q * .03, .012, CPUZ + w * .036, .0025, .008, 'y', 0xe0e3e6, 10); }
  dimmPos(type).forEach((x, i) => { bx(x, .0085, CPUZ, .005, .006, .14, i % 2 ? 0x15171a : 0x2456a8); for (const q of [-1, 1]) bx(x, .0125, CPUZ + q * .0705, .0045, .012, .004, 0xe9ecee); });
  if (type === 'gpu') { bx(0, .062, -.17, .43, .002, .29, 0x9aa0a5); for (let i = 0; i < 4; i++) { const x = -.165 + i * .11; bx(x, .108, -.17, .1, .088, .27, 0x202326); bx(x, .1525, -.17, .086, .001, .25, 0x33373b); bx(x, .1535, -.17, .012, .001, .22, 0xc9531d); for (let k = 0; k < 12; k++) bx(x + .028, .1535, -.28 + k * .02, .024, .001, .009, 0x0b0c0d); } }
  else if (type === 'r4') { for (let i = 0; i < 4; i++) { bx(-.09 + i * .07, .05, -.2, .004, .08, .2, 0x1c6b4b); bx(-.084 + i * .07, .06, -.18, .008, .04, .06, 0x8f969c); } }
  else { bx(.12, top - .008, -.22, .11, .0016, .16, 0x1c6b4b); bx(.12, top - .004, -.2, .05, .008, .05, 0x8f969c); bx(.12, top - .0065, -.27, .07, .003, .02, 0x17191b); }
}
export function stickGeo(c = 0x1b6b48) { const b = new Build(); b.box(0, .015, 0, .0013, .03, .133, c); b.box(0, .0012, 0, .0014, .0024, .126, 0xe0b040); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.box(s * .0012, .017, -.054 + i * .0135, .0012, .013, .0098, 0x141618); b.box(.0019, .0245, 0, .0003, .007, .06, 0xf2f0e6); return b.geo(); }
export function sinkGeo(turbo) { const [b1, f1] = { ANTEL: [0xaab0b5, 0xc3c9cd], UMD: [0x3c4246, 0xd8622b], UNITEL: [0x2f5a3c, 0x5fb07a] }[turbo] || [0xaab0b5, 0xc3c9cd]; const b = new Build(); b.box(0, .002, 0, .06, .004, .074, b1); for (let i = 0; i < 15; i++) b.box(-.028 + i * .004, .013, 0, .0014, .019, .072, f1); for (const [q, w] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.cyl(q * .03, .013, w * .036, .004, .022, 'y', 0x24272a, 10); return b.geo(); }
export function chipGeo(turbo) { const b = new Build(); b.box(0, .0008, 0, .046, .0016, .056, 0x1b6b48); b.box(0, .0026, 0, .036, .002, .044, turbo === 'UMD' ? 0xe0b77a : turbo === 'UNITEL' ? 0x9fc9a8 : 0xd3d7da); b.box(-.012, .0037, .012, .008, .0003, .008, 0x8b9196); return b.geo(); }
export function lidMesh(type) { const H = DEV[type].u * U - .001, b = new Build(), D = ZF - ZR; b.box(0, 0, 0, .442, .0014, D - .006, 0x8f959a); for (const s of [-1, 1]) b.box(s * .2205, -.005, 0, .0012, .01, D - .006, 0x7d8388); b.box(0, .0012, .05, .09, .0016, .035, 0x2b2e32); b.box(0, .0024, .045, .06, .0014, .014, 0x2b5fb8); for (let i = 0; i < 2; i++) b.box(0, .0009, -.12 - i * .16, .38, .0006, .004, 0x7d8388); const m = new THREE.Mesh(b.geo(), MAT.dev), t = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#f2f0e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1d20'; g.font = '700 40px ' + FONT; g.fillText(DEV[type].name, 24, 56); g.font = '500 28px ' + FONT; g.fillText('1. Desligar  2. Puxar a patilha azul  3. Deslizar', 24, 104, 464); g.strokeStyle = '#1b1d20'; g.lineWidth = 4; g.strokeRect(24, 130, 464, 100); for (let i = 0; i < 12; i++) g.strokeRect(120 + i * 22 + (i > 5 ? 40 : 0), 146, 10, 68); }); const l = new THREE.Mesh(new THREE.PlaneGeometry(.2, .1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: .6 })); l.position.set(.08, .0016, .2); m.add(l); m.userData.y = H - .0004; return m; }

// ---------- Rack ----------
let rackGeo; export function rackModel() {
  if (rackGeo) return rackGeo; const b = new Build(), K = 0x2a2d31, K2 = 0x3a3e43, top = 2.02;
  b.box(0, .045, 0, .8, .03, 1, K); b.box(0, top - .015, 0, .8, .03, 1, K); for (const x of [-1, 1]) for (const z of [-1, 1]) { b.cyl(x * .34, .015, z * .43, .022, .03, 'y', 0x777c80); b.box(x * .38, top / 2 + .02, z * .48, .04, top - .06, .04, K); }
  for (const x of [-1, 1]) { b.box(x * .396, top / 2 + .02, 0, .006, top - .08, .92, K2); b.box(x * .39, 1.05, 0, .012, .03, .92, K); }
  // perfis 19" com furos quadrados
  for (const x of [-1, 1]) { b.box(x * .2415, 1.03, ZF - .013, .022, 1.9, .022, 0x3a3e43); b.box(x * .2415, 1.03, ZR + .013, .022, 1.9, .022, 0x3a3e43); b.box(x * .31, .16, ZF - .02, .14, .03, .02, K2); b.box(x * .31, 1.93, ZF - .02, .14, .03, .02, K2); b.box(x * .31, .16, ZR + .02, .14, .03, .02, K2); b.box(x * .31, 1.93, ZR + .02, .14, .03, .02, K2);
    for (let u = 0; u < 42; u++) for (const o of [.0065, .0222, .038]) { const y = RACK_BASE + u * U + o; b.box(x * .2335, y, ZF - .0017, .0062, .0062, .0008, 0x050505); b.box(x * .2335, y, ZR + .0017, .0062, .0062, .0008, 0x050505); } }
  // escovas de cabos no teto e anéis de organização
  b.box(0, top + .002, -.36, .5, .006, .12, 0x0a0a0a); for (const x of [-1, 1]) for (let i = 0; i < 9; i++) { const y = .25 + i * .2; b.box(x * .275, y, ZR - .06, .006, .03, .1, 0x3a3e43); b.box(x * .275 - x * .02, y, ZR - .112, .045, .03, .004, 0x3a3e43); }
  // réguas A e B
  const f = { box: (u, v, w, sw, sh, sd, c) => b.box(-u, v, -.455 - w, sw, sh, sd, c), cyl: (u, v, w, r, l, c, s) => b.cyl(-u, v, -.455 - w, r, l, 'z', c, s) };
  for (const s of [-1, 1]) { const u = s * .335; f.box(u, 1.03, -.02, .056, 1.86, .04, s > 0 ? 0x24364f : 0x4a2525); drawPort(f, 'plug', u, 1.9); for (let i = 0; i < 20; i++) { drawPort(f, 'c13', u, 1.78 - i * .082); } f.box(u, 1.843, .001, .035, .018, .003, 0x0a0f0a); }
  // quadro elétrico por cima
  f.box(0, 2.17, -.02, .8, .1, .05, 0xb9bec2); [-.33, -.22, .22, .33].forEach(u => drawPort(f, 'feed', u, 2.17)); f.box(0, 2.17, .007, .16, .07, .006, 0x8b9196); for (let i = 0; i < 4; i++) f.box(-.055 + i * .036, 2.17, .012, .016, .028, .008, 0x141516); b.box(0, 2.24, -.44, .1, .06, .06, 0xb9bec2);
  const txt = canvasTex(64, 4096, (g, w, h) => { g.fillStyle = '#d9dcdf'; g.font = '600 40px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let u = 0; u < 42; u++) g.fillText(String(u + 1), w / 2, h - (u + .5) * h / 42); });
  const sm = new THREE.MeshBasicMaterial({ map: txt, transparent: true, depthWrite: false, color: 0xaaaaaa });
  const strips = []; for (const x of [-1, 1]) for (const r of [0, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.026, 42 * U), sm); m.position.set(x * .27, RACK_BASE + 21 * U, r ? ZR - .001 : ZF - .001); if (r) m.rotation.y = Math.PI; strips.push(m); }
  for (const x of [-1, 1]) { b.box(x * .272, 1.02, ZF - .006, .036, 1.88, .006, 0x26292c); b.box(x * .272, 1.02, ZR + .006, .036, 1.88, .006, 0x26292c); }
  return rackGeo = { geo: b.geo(), strips }; }

// ---------- Cabos ----------
export function roundPath(pts, r = .05) { const o = [pts[0].clone()]; for (let i = 1; i < pts.length - 1; i++) { const a = pts[i - 1], p = pts[i], c = pts[i + 1], d1 = a.clone().sub(p), d2 = c.clone().sub(p), l1 = d1.length(), l2 = d2.length(); if (l1 < 1e-4 || l2 < 1e-4) continue; const q = Math.min(r, l1 / 2, l2 / 2), A = p.clone().addScaledVector(d1, q / l1), C = p.clone().addScaledVector(d2, q / l2); for (let k = 0; k <= 5; k++) { const t = k / 5; o.push(A.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(p, 2 * t * (1 - t)).addScaledVector(C, t * t)); } } o.push(pts[pts.length - 1].clone()); return o; }
export function tube(b, pts, rad, hex, seg = 7) { const T = i => pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize(); let t = T(0), n = new THREE.Vector3(0, 1, 0).cross(t); if (n.lengthSq() < .01) n.set(1, 0, 0).cross(t); n.normalize(); c3.setHex(hex); const { r, g, b: bl } = c3; let prev = null, len = 0, pl = 0; if (b.l) while (b.l.length < b.p.length / 3) b.l.push(-1);
  for (let i = 0; i < pts.length; i++) { pl = len; if (i) len += pts[i].distanceTo(pts[i - 1]); t = T(i); n.addScaledVector(t, -n.dot(t)); if (n.lengthSq() < 1e-6) n.set(t.y, t.z, t.x).cross(t); n.normalize(); const bn = t.clone().cross(n), ring = []; for (let k = 0; k < seg; k++) { const a = k / seg * 6.2832, d = n.clone().multiplyScalar(Math.cos(a)).addScaledVector(bn, Math.sin(a)); ring.push([pts[i].clone().addScaledVector(d, rad), d]); }
    if (prev) for (let k = 0; k < seg; k++) { const j = (k + 1) % seg; for (const v of [prev[k], prev[j], ring[j], prev[k], ring[j], ring[k]]) { b.p.push(v[0].x, v[0].y, v[0].z); b.n.push(v[1].x, v[1].y, v[1].z); b.c.push(r, g, bl); } b.l?.push(pl, pl, len, pl, len, len); } prev = ring; } }
export function connector(b, pos, nrm, type, hex) { // ficha encaixada na porta; +z local aponta para fora
  const m = new THREE.Matrix4().lookAt(nrm, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)).setPosition(pos), q = (x, y, z, w, h, d, c) => b.add(new THREE.BoxGeometry(w, h, d), m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)), c);
  if (type === 'rj45') { q(0, 0, .006, .0112, .0078, .014, 0xcfd8dc); q(0, -.0052, .008, .0035, .0012, .012, 0xe8eef0); q(0, 0, .019, .0118, .0092, .014, hex); q(0, -.0055, .02, .005, .0022, .013, hex); q(0, 0, .03, .008, .007, .009, hex); return .034; }
  if (type === 'pon') { q(0, 0, .008, .0088, .0088, .02, 0x3fae62); q(0, 0, .024, .0066, .0066, .016, 0x2f9a52); q(0, 0, .036, .004, .004, .012, 0xf4f1e6); return .036; }
  if (type === 'sfp') { q(0, 0, .006, .0135, .0085, .016, 0xb9bfc4); q(-.0032, 0, .02, .0052, .0075, .013, 0x2c7fd0); q(.0032, 0, .02, .0052, .0075, .013, 0x2c7fd0); q(0, .0052, .022, .006, .0012, .022, 0x222222); q(0, 0, .03, .009, .006, .008, 0xdddddd); return .034; }
  if (type === 'c14' || type === 'c13') { q(0, 0, .009, .026, .02, .014, 0x111214); q(0, 0, .022, .022, .018, .014, 0x1a1b1d); q(0, 0, .034, .013, .013, .012, hex); return .039; }
  const mm = m.clone().multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)); const cy = (r, l, z, c) => b.add(new THREE.CylinderGeometry(r, r, l, 18), mm.clone().multiply(new THREE.Matrix4().makeTranslation(0, z, 0)), c); cy(.024, .02, .042, 0x2a66c4); cy(.019, .04, .07, 0x1d4e9e); cy(.011, .02, .098, 0x111111); return .106; }
export const cableRad = t => ({ pon: .0014, rj45: .0027, sfp: .0016, c14: .0041, c13: .0041 }[t] || .0085);
