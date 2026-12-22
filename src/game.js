import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as D from './data.js';
import * as X from './sim.js';
import * as M from './models.js';
import * as W from './world.js';
import * as UI from './ui.js';
import * as B from './bench.js';
import { sfx, hum, audioStart } from './audio.js';
const { U } = D, V3 = THREE.Vector3, $ = s => document.querySelector(s);

const ren = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance' });
ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false; ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = .92;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xbfd4e0, 160, 1100);
const cam = new THREE.PerspectiveCamera(70, 1, .03, 1200); cam.rotation.order = 'YXZ';
const pm = new THREE.PMREMGenerator(ren); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .32;
W.buildWorld(scene, ren);

export const opt = Object.assign({ sens: 1, vol: .6, q: 1 }, JSON.parse(localStorage.getItem('dh-opt') || '{}'));
export const saveOpt = () => { try { localStorage.setItem('dh-opt', JSON.stringify(opt)); } catch { } resize(); };
function resize() { ren.setPixelRatio(opt.q ? Math.min(devicePixelRatio, 1.5) : .75); ren.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); } addEventListener('resize', resize);

// ---------- Estado visual ----------
const rackG = {}, devG = {}, cabM = {};
export const pl = { x: 2.6, z: .4, y: 1.68, yaw: 1.35, pit: -.08, cr: false, carry: null, cable: null, color: 0, part: 'ssd', fov: 70, mode: 'menu', speed: 1 };
let aimT = null, shadowDirty = true, tm = 0;
const slotOf = r => D.SLOTS[r.slot];
const ghostMat = new THREE.MeshBasicMaterial({ color: 0x35d07f, transparent: true, opacity: .4, depthWrite: false });
const ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), ghostMat); ghost.visible = false; scene.add(ghost);
const ring = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffa02e, transparent: true, opacity: .55, depthTest: false })); ring.visible = false; scene.add(ring);
const arrow = new THREE.Mesh(new THREE.ConeGeometry(.13, .3, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: 0xff8a1f })); scene.add(arrow);
const live = new THREE.Mesh(new THREE.BufferGeometry(), M.MAT.cable); live.frustumCulled = false; scene.add(live);
const held = new THREE.Group(); cam.add(held); scene.add(cam);

function devMesh(d) {
  const md = M.model(d.type), g = new THREE.Group(), b = new THREE.Mesh(md.geo, M.MAT.dev); b.castShadow = b.receiveShadow = true; g.add(b, md.front.clone(), md.rear.clone());
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(md.ledPos, 3)); const col = new THREE.BufferAttribute(new Float32Array(md.ledPos.length), 3); col.setUsage(THREE.DynamicDrawUsage); lg.setAttribute('color', col); g.add(new THREE.Mesh(lg, M.MAT.led)); g.userData = { md, col, disks: null };
  if (d.disks) { const dm = new THREE.Mesh(M.diskGeo(d), M.MAT.dev); g.add(dm); g.userData.disks = dm; } return g;
}
export function refreshDisks(d) { const m = devG[d.id]?.userData.disks; if (m) { m.geometry.dispose(); m.geometry = M.diskGeo(d); } }
function boxTex(t) { const nm = t === 'rack' ? D.RACK.name : D.DEV[t].name; return M.canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#b98d5b'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '80,50,20' : '255,230,190'},.07)`; g.fillRect(Math.random() * w, Math.random() * h, 60, 1); } g.fillStyle = 'rgba(214,186,140,.8)'; g.fillRect(0, h / 2 - 20, w, 40); g.fillStyle = '#fff'; g.fillRect(90, 40, w - 180, h - 80); g.fillStyle = '#16181a'; g.textAlign = 'center'; g.font = '700 40px Bahnschrift,Arial'; const a = nm.split(' '); g.fillText(a[0], w / 2, 100); g.font = '600 32px Bahnschrift,Arial'; g.fillText(a.slice(1).join(' '), w / 2, 142); for (let i = 0; i < 50; i++) if (Math.sin(i * 7.3) > -.3) g.fillRect(130 + i * 5, 162, 2 + (i % 3), 36); }); }
const boxMats = {}; const boxSize = t => t === 'rack' ? [.85, 2.05, .95] : [.62, D.DEV[t].u * U + .12, .85];
function boxMesh(t) { const s = boxSize(t); boxMats[t] ||= new THREE.MeshStandardMaterial({ map: boxTex(t), roughness: .9 }); const m = new THREE.Mesh(new THREE.BoxGeometry(...s), boxMats[t]); m.castShadow = m.receiveShadow = true; return m; }
export function rebuildBoxes() { W.boxGroup.clear(); let rk = 0; const stacks = [0, 0, 0, 0, 0, 0]; let n = 0; X.S.boxes.forEach(b => { const m = boxMesh(b.type), s = boxSize(b.type); if (b.type === 'rack') { m.position.set(5.0 - (rk % 3) * 1.0, s[1] / 2, 4.65 - Math.floor(rk / 3) * 1.1); rk++; } else { const i = n++ % 6; m.position.set(3.1 + (i % 3) * .85, stacks[i] + s[1] / 2, 3.3 + (i > 2 ? -.95 : 0) + (rk ? 0 : .3)); m.rotation.y = Math.sin(n * 5) * .06; stacks[i] += s[1]; } m.userData.b = b; W.boxGroup.add(m); }); W.hall2.visible = X.hall2(); W.zoneM.forEach((m, i) => { m.visible = !X.S.zones.includes(i); }); if (!B.tweens.some(t => t.panel)) W.panel.visible = !X.hall2(); W.cracGroup.clear(); for (let i = 0; i < X.S.cracs; i++) { const c = W.crac(); const cp = W.cracPos(i); c.position.set(cp[0], 0, cp[1]); W.cracGroup.add(c); } shadowDirty = true; }

export function rebuildAll() {
  for (const k in rackG) { scene.remove(rackG[k]); delete rackG[k]; } for (const k in devG) delete devG[k]; for (const k in cabM) { scene.remove(cabM[k]); cabM[k].geometry.dispose(); delete cabM[k]; }
  X.S.racks.forEach(addRackG); X.S.devs.forEach(addDevG); syncCables(); rebuildBoxes();
}
function addRackG(r) { const s = slotOf(r), rm = M.rackModel(), g = new THREE.Group(), m = new THREE.Mesh(rm.geo, M.MAT.rack); m.castShadow = m.receiveShadow = true; g.add(m, ...rm.strips.map(x => x.clone())); const t = M.canvasTex(512, 96, (q, w, h) => { q.fillStyle = '#f4f1e6'; q.fillRect(0, 0, w, h); q.fillStyle = '#16181a'; q.font = '700 70px Bahnschrift,Arial'; q.textAlign = 'center'; q.fillText(r.name, w / 2, 74); }); for (const k of [0, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.22, .041), new THREE.MeshStandardMaterial({ map: t, roughness: .6 })); p.position.set(0, 1.985, k ? -.502 : .502); if (k) p.rotation.y = Math.PI; g.add(p); } for (const [L, x, c] of [['A', -.335, '#2a66c4'], ['B', .335, '#b03a2e']]) { const lt = M.canvasTex(64, 40, (q, w, h) => { q.fillStyle = c; q.fillRect(0, 0, w, h); q.fillStyle = '#fff'; q.font = '700 34px Bahnschrift,Arial'; q.textAlign = 'center'; q.fillText(L, 32, 32); }); const p = new THREE.Mesh(new THREE.PlaneGeometry(.036, .0225), new THREE.MeshBasicMaterial({ map: lt })); p.position.set(x, 1.843, -.4605); p.rotation.y = Math.PI; g.add(p); } g.position.set(s.x, 0, s.z); if (s.flip) g.rotation.y = Math.PI; g.updateMatrixWorld(); scene.add(g); rackG[r.id] = g; shadowDirty = true; }
function addDevG(d) { const g = devMesh(d); g.position.y = M.RACK_BASE + (d.u - 1) * U; rackG[d.rack].add(g); g.updateMatrixWorld(true); devG[d.id] = g; shadowDirty = true; }

// ---------- Cabos ----------
export function portPos(id, i) { // em coordenadas do mundo
  const p = X.portsOf(id)[i]; if (id === 'isp') return { pos: new V3(-6.936, p.y, W.ispPos.z - p.x), n: new V3(1, 0, 0), isp: true, t: p.t };
  const [a, x] = id.split(':'), r = X.rackOf(x ? a : X.dev(id).rack), g = rackG[r.id]; const l = x ? new V3(-(x === 'F' ? p.x : (x === 'A' ? .335 : -.335)), p.y, -.457) : new V3(-p.x, M.RACK_BASE + (X.dev(id).u - 1) * U + p.y, M.ZR - .002);
  return { pos: g.localToWorld(l.clone()), n: new V3(0, 0, slotOf(r).flip ? 1 : -1), l, r, g, row: slotOf(r).row, t: p.t };
}
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h / 9973 * 2 - 1; };
function route(A, B, id) { const j = hash(id), k = hash(id + 'k'), e = A.t === 'plug' || A.t === 'feed' ? .13 : .06 + Math.abs(j) * .012; const o = (P, d) => P.pos.clone().addScaledVector(P.n, d); const st = P => P.t === 'plug' || P.t === 'feed' ? .1 : .03;
  if (A.r && B.r && A.r === B.r) { if (e === .13 && Math.abs(A.l.y - B.l.y) < .5) return [o(A, st(A)), o(A, e + .02), o(B, e + .02), o(B, st(B))]; const pd = Math.abs(A.l.x) > .3 ? A : Math.abs(B.l.x) > .3 ? B : null; const sx = Math.sign(pd ? pd.l.x : (A.l.x + B.l.x) || 1) * (.283 + j * .012), lz = -.415 - Math.abs(k) * .02 - (e === .13 ? .13 : 0), ln = P => A.g.localToWorld(new V3(sx, P.l.y + (e === .13 ? 0 : j * .008), lz)); const dv = pd === A ? B : A; if (pd && A.t[0] === 'c' && dv.l.x * pd.l.x < 0) { const L = (x, y) => A.g.localToWorld(new V3(x, y, lz)), ty = 1.975 - Math.abs(k) * .03, r = [o(dv, st(dv)), o(dv, e), L(-sx, dv.l.y + j * .008), L(-sx, ty), L(sx, ty), L(sx, pd.l.y), o(pd, .055), o(pd, .03)]; return dv === A ? r : r.reverse(); } return [o(A, st(A)), o(A, e), ln(A), ln(B), o(B, B.l.z < -.4 && e !== .13 ? .055 : e), o(B, st(B))]; }
  const ty = 2.43 + k * .012, up = P => { if (P.isp) return [o(P, .03), o(P, .07 + j * .01), new V3(P.pos.x + .07 + j * .01, ty, P.pos.z), new V3(P.pos.x + .07 + j * .01, ty, W.TRAYZ[0] + j * .11)]; const sx = Math.sign(P.l.x || 1) * (.283 + j * .012), L = (y) => P.g.localToWorld(new V3(sx, y, -.42 - Math.abs(k) * .015)); return [o(P, st(P)), o(P, e), L(P.l.y), L(ty), new V3(L(0).x, ty, W.TRAYZ[P.row] + j * .11)]; };
  const a = up(A), b = up(B), ra = A.isp ? 0 : A.row, rb = B.isp ? 0 : B.row; const mid = ra === rb ? [] : [new V3(W.CROSSX + j * .11, ty, W.TRAYZ[ra] + j * .11), new V3(W.CROSSX + j * .11, ty, W.TRAYZ[rb] + j * .11)]; return [...a, ...mid, ...b.reverse()]; }
function cableGeo(c) { const A = portPos(...c.a), B = portPos(...c.b), pw = !['rj45', 'sfp'].includes(A.t), hex = pw && A.t !== 'c14' && A.t !== 'c13' ? 0x17181a : A.t === 'sfp' ? 0x35c4c9 : D.COLORS[c.color][1], b = new M.Build(); M.tube(b, M.roundPath(route(A, B, c.id), .035), M.cableRad(A.t), pw ? 0x141517 : hex); M.connector(b, A.pos, A.n, A.t, hex); M.connector(b, B.pos, B.n, B.t, hex); return b.geo(); }
export function syncCables() { const ids = new Set(X.S.cables.map(c => c.id)); for (const k in cabM) if (!ids.has(k)) { scene.remove(cabM[k]); cabM[k].geometry.dispose(); delete cabM[k]; } for (const c of X.S.cables) if (!cabM[c.id]) { const m = new THREE.Mesh(cableGeo(c), M.MAT.cable); m.castShadow = true; scene.add(m); cabM[c.id] = m; } shadowDirty = true; }

// ---------- Mira ----------
const ro = new V3(), rd = new V3(), lo = new V3(), ld = new V3(), rc = new THREE.Raycaster(), im = new THREE.Matrix4();
function aim() {
  cam.getWorldPosition(ro); cam.getWorldDirection(rd); let best = null; const put = (t, o) => { if (t > .05 && t < 3 && (!best || t < best.t)) best = { t, ...o }; };
  const S = X.S;
  for (const r of S.racks) { const g = rackG[r.id]; im.copy(g.matrixWorld).invert(); lo.copy(ro).applyMatrix4(im); ld.copy(rd).transformDirection(im); if (Math.hypot(lo.x, lo.z) > 3.6) continue; const rear = ld.z > 0; const at = z => { const t = (z - lo.z) / ld.z; return t > 0 ? { t, x: lo.x + ld.x * t, y: lo.y + ld.y * t } : null; };
    if (rear && lo.z < -.3) { const q = at(-.47); if (q && q.y > 2.1 && q.y < 2.26 && Math.abs(q.x) < .42) { near(r.id + ':F', q, (p) => [-p.x, p.y], .05); continue; } if (q && Math.abs(q.x) > .3 && Math.abs(q.x) < .4 && q.y > .1 && q.y < 1.96) { near(r.id + ':' + (q.x < 0 ? 'A' : 'B'), q, p => [q.x > 0 ? .335 : -.335, p.y], .045); continue; }
      const h = at(M.ZR - .004); if (h) hit(h, true); } else if (!rear && lo.z > .4) { const h = at(M.ZF + .004); if (h) hit(h, false); }
    function near(id, q, f, lim) { let bi = -1, bd = lim; X.portsOf(id).forEach((p, i) => { const [x, y] = f(p), dd = Math.hypot(q.x - x, q.y - y); if (dd < bd) { bd = dd; bi = i; } }); put(q.t, bi >= 0 ? { kind: 'port', id, i: bi, r } : { kind: 'pdu', id, r }); }
    function hit(h, rear) { if (Math.abs(h.x) > .4 || h.y < 0 || h.y > 2.02) return; const u = Math.floor((h.y - M.RACK_BASE) / U) + 1; if (Math.abs(h.x) > .26 || u < 1 || u > 42) return put(h.t, { kind: 'rack', r, u: Math.max(1, Math.min(42, u)) }); const d = S.devs.find(d => d.rack === r.id && u >= d.u && u < d.u + X.spec(d).u); if (!d) return put(h.t, { kind: 'rack', r, u, rear }); const v = h.y - M.RACK_BASE - (d.u - 1) * U;
      if (rear) { const cx = -h.x; let bi = -1, bd = .016; X.spec(d).ports.forEach((p, i) => { const big = p.t === 'plug' || p.t === 'feed' ? 2 : p.t[0] === 'c' ? 1.2 : 1, dd = Math.hypot(cx - p.x, v - p.y) / big; if (dd < bd) { bd = dd; bi = i; } }); if (bi >= 0) return put(h.t, { kind: 'port', id: d.id, i: bi, d, r }); return put(h.t, { kind: 'dev', d, r, rear }); }
      const by = M.bays(d.type), bi = by.findIndex(b => Math.abs(h.x - b.u) < b.w / 2 && Math.abs(v - b.v) < b.h / 2); put(h.t, bi >= 0 ? { kind: 'bay', d, i: bi, r } : { kind: 'dev', d, r }); } }
  { const t = (-6.93 - ro.x) / rd.x, z = ro.z + rd.z * t, y = ro.y + rd.y * t; if (t > 0 && Math.abs(z - W.ispPos.z) < .25 && y > 1.2 && y < 1.8) { let bi = -1, bd = .05; X.portsOf('isp').forEach((p, i) => { const dd = Math.hypot(z - (W.ispPos.z - p.x), y - p.y); if (dd < bd) { bd = dd; bi = i; } }); put(t, bi >= 0 ? { kind: 'port', id: 'isp', i: bi } : { kind: 'isp' }); } }
  rc.set(ro, rd); rc.far = 3; const bh = rc.intersectObjects(W.boxGroup.children)[0]; if (bh) put(bh.distance, { kind: 'box', b: bh.object.userData.b }); const ch = rc.intersectObjects(W.cracGroup.children)[0]; if (ch) put(ch.distance, { kind: 'crac' });
  if (Math.hypot(ro.x - 11, ro.z + 1.3) < 2.4) { const t = (11.2 - ro.x) / rd.x, z = ro.z + rd.z * t, y = ro.y + rd.y * t; if (t > 0 && Math.abs(z + 1.4) < 1 && y > .7 && y < 1.5) put(Math.min(t, 2.9), { kind: 'pc' }); }
  if (rd.y < -.05) { const t = ro.y / -rd.y, x = ro.x + rd.x * t, z = ro.z + rd.z * t; D.ZONES.forEach((q, i) => { if (S.zones.includes(i) || t > 5 || (q.slots[0] > 15 && !X.hall2())) return; const a = D.SLOTS[q.slots[0]]; if (x > a.x - .4 && x < a.x - .4 + q.slots.length * .8 && Math.abs(z - a.z) < .5) put(Math.min(t, 2.95), { kind: 'zone', zone: i }); }); }
  if (!X.hall2()) { const t = (5.5 - ro.z) / rd.z, x = ro.x + rd.x * t, y = ro.y + rd.y * t; if (t > 0 && x > W.DOOR2[0] && x < W.DOOR2[1] && y > 0 && y < 2.6) put(t, { kind: 'zone', zone: D.HALL2 }); }
  if (pl.carry?.type === 'rack') { const t = rd.y < -.05 ? Math.min(6, ro.y / -rd.y) : 3, x = ro.x + rd.x * t, z = ro.z + rd.z * t; let bs = null, bd = 1.3; D.SLOTS.forEach((s, i) => { if (!X.slotOpen(i) || S.racks.some(r => r.slot === i)) return; const dd = Math.hypot(s.x - x, s.z - z); if (dd < bd) { bd = dd; bs = i; } }); if (bs != null) best = { t: 1, kind: 'slot', slot: bs }; }
  return best;
}

// ---------- Ações ----------
const toast = UI.toast; const ok = m => { sfx('click'); if (m) toast(m, 'info'); };
const ghostU = a => { const n = D.DEV[pl.carry.type].u; for (let k = 0; k < 42; k++) for (const u of [a.u - Math.floor(n / 2) + k, a.u - Math.floor(n / 2) - k]) if (X.freeU(a.r.id, u, n)) return u; return null; };
function act() {
  const a = aimT, S = X.S; if (!a) return pl.cable ? 0 : 0;
  if (pl.carry) {
    if (a.kind === 'slot') { const n = S.racks.length ? Math.max(...S.racks.map(r => +r.name.slice(1))) + 1 : 1, r = { id: X.nid('r'), slot: a.slot, name: 'R' + n }; S.racks.push(r); addRackG(r); pl.carry = null; X.touch(); const g = rackG[r.id]; B.tween(.55, k => { g.position.y = .5 * (1 - k); shadowDirty = true; }, () => { g.position.y = 0; g.updateMatrixWorld(true); sfx('thud'); }); }
    else if (pl.carry.type !== 'rack' && a.r) { const u = ghostU(a); if (u == null) return toast('Este rack está cheio.', 'bad'); const d = pl.carry.dev || X.newDev(pl.carry.type); d.rack = a.r.id; d.u = u; S.devs.push(d); addDevG(d); pl.carry = null; X.touch(); { const g = devG[d.id]; sfx('slide'); B.tween(.7, k => { g.position.z = .75 * (1 - k); shadowDirty = true; }, () => { g.position.z = 0; sfx('thud'); }); } toast(`${d.name} montado na posição ${u}.`, 'good'); }
    else if (a.kind === 'box') toast('Já tens as mãos ocupadas.', 'bad'); showHeld(); return;
  }
  if (a.kind === 'box') { S.boxes = S.boxes.filter(b => b !== a.b); pl.carry = { type: a.b.type, dev: a.b.dev }; pl.cable = null; rebuildBoxes(); showHeld(); return sfx('click'); }
  if (a.kind === 'pc') return openPC(); if (a.kind === 'zone') return buyZone(a.zone);
  if (a.kind === 'port') { const me = [a.id, a.i]; if (!pl.cable) { if (X.cableAt(...me)) return toast('Já tem cabo. Botão direito para o tirar.', 'info'); pl.cable = me; return sfx('click'); } if (pl.cable[0] === me[0] && pl.cable[1] === me[1]) { pl.cable = null; return; } const e = X.connect(pl.cable, me, pl.color); if (e) return toast(e, 'bad'); pl.cable = null; X.recompute(); syncCables(); return sfx('plug'); }
  if (a.kind === 'bay') { const k = a.d.disks[a.i]; if (k && k.ok) return toast('Este disco está bom. X para o tirar.', 'info'); if (!S.stock[pl.part]) return toast(`Não tens ${D.PARTS[pl.part].name}. Compra na Loja do PC, ou carrega em Q para trocar de tipo.`, 'bad'); S.stock[pl.part]--; const was = k; a.d.disks[a.i] = { t: pl.part, ok: true }; a.d.degr = 0; if (a.d.dead) { a.d.dead = false; X.recompute(); if (S.svcs.some(s => s.lost && s.host === a.d.id)) toast('Disco novo, mas vazio. Repõe as cópias na app Backups do PC.', 'info'); } diskIn(a.d, a.i); X.touch(); return toast(was ? 'Disco trocado. A reconstruir.' : `${D.PARTS[pl.part].name} instalado na baia ${a.i + 1}.`, 'good'); }
  if (a.kind === 'dev' && (a.d.crash || a.d.off)) return power(a.d);
}
function power(d) { if (X.spec(d).k === 'ups') return; if (d.crash || d.off) { X.reboot(d); toast(d.name + ' a arrancar.', 'good'); } else { d.off = true; X.touch(); toast(d.name + ' desligado no botão.', 'info'); } sfx('click'); }
function alt() { const a = aimT; if (pl.cable) { pl.cable = null; return sfx('click'); } if (a?.kind === 'port') { const c = X.cableAt(a.id, a.i); if (c) { X.unplug(c); syncCables(); sfx('unplug'); if (c.bad) toast('Cabo avariado retirado. Liga um novo.', 'good'); } } }
function remove() { const a = aimT, S = X.S; if (pl.carry) { S.boxes.push({ id: X.nid('b'), type: pl.carry.type, dev: pl.carry.dev }); pl.carry = null; showHeld(); rebuildBoxes(); return toast('Devolvido à zona de entregas.', 'info'); } if (!a) return;
  if (a.kind === 'bay' && a.d.disks[a.i]) { const k = a.d.disks[a.i]; if (k.ok && X.usage(a.d.id).n + (X.exclusive(a.d) ? 1 : 0)) return toast('Há clientes a usar este disco.', 'bad'); if (k.ok) S.stock[k.t]++; a.d.disks[a.i] = null; refreshDisks(a.d); X.touch(); return sfx('unplug'); }
  if (a.d) { const d = a.d; if (S.cables.some(c => c.a[0] === d.id || c.b[0] === d.id)) return toast('Tira primeiro os cabos.', 'bad'); if (X.usage(d.id).n || X.exclusive(d)) return toast('Há clientes a usar esta máquina.', 'bad'); S.devs = S.devs.filter(x => x !== d); rackG[d.rack].remove(devG[d.id]); delete devG[d.id]; pl.carry = { type: d.type, dev: d }; showHeld(); X.touch(); return sfx('unplug'); }
  if (a.kind === 'rack' && !S.devs.some(d => d.rack === a.r.id)) { S.cables = S.cables.filter(c => !(c.a[0].startsWith(a.r.id + ':') || c.b[0].startsWith(a.r.id + ':'))); syncCables(); S.racks = S.racks.filter(r => r !== a.r); scene.remove(rackG[a.r.id]); delete rackG[a.r.id]; pl.carry = { type: 'rack' }; showHeld(); X.touch(); shadowDirty = true; } }
function diskIn(d, i) { // a gaveta entra a deslizar e só depois passa a fazer parte da máquina
  const g = devG[d.id], m = new THREE.Mesh(M.diskGeo(d, i), M.MAT.dev), k0 = d.disks[i]; d.disks[i] = null; refreshDisks(d); d.disks[i] = k0; g.add(m); sfx('slide'); B.tween(.55, k => { m.position.z = .2 * (1 - k); }, () => { g.remove(m); m.geometry.dispose(); if (devG[d.id] === g) refreshDisks(d); sfx('plug'); }); }
export function buyZone(i) { const had = X.hall2(); X.buyZone(i); if (!had && X.hall2()) { const p = W.panel; p.visible = true; sfx('slide'); B.tween(2.2, k => { p.position.y = 1.31 - 2.7 * k; shadowDirty = true; }, () => { p.visible = false; p.position.y = 1.31; sfx('thud'); }).panel = true; } }
function openBench() { const d = aimT?.d; if (!d || pl.carry) return; if (X.spec(d).k !== 'server') return toast('Só os servidores se abrem.', 'info'); if (aimT.rear) return toast('Abre-se pela frente: dá a volta ao rack.', 'info'); if (d.osT > 0) return toast('Espera que o sistema acabe de instalar.', 'info'); if (B.tweens.length) return; pl.cable = null; pl.mode = 'bench'; document.exitPointerLock?.(); $('#hud').classList.add('dim'); B.open(d, devG[d.id]); }
B.init({ cam, toast: (...a) => UI.toast(...a), cables: (id, v) => { for (const c of X.S.cables) if (c.a[0] === id || c.b[0] === id) cabM[c.id].visible = v; shadowDirty = true; }, done: () => { $('#hud').classList.remove('dim'); lock(); } });
$('#bench').addEventListener('click', e => { const q = e.target.closest('[data-b]'); if (q && !q.disabled) B.button(q.dataset.b); });
addEventListener('mousemove', e => { if (pl.mode === 'bench') B.hover(e.clientX, e.clientY); }); ren.domElement.addEventListener('click', e => { if (pl.mode === 'bench') { B.hover(e.clientX, e.clientY); B.click(); } });
function sell() { if (!pl.carry) return; const v = Math.round((pl.carry.type === 'rack' ? D.RACK : D.DEV[pl.carry.type]).price * .6); X.S.money += v; pl.carry = null; showHeld(); sfx('cash'); toast(`Vendido por ${v} €.`, 'good'); }
function showHeld() { held.clear(); if (!pl.carry) return; const t = pl.carry.type; if (t === 'rack') { const m = boxMesh('rack'); m.scale.setScalar(.22); m.position.set(.42, -.32, -.8); m.rotation.y = .5; m.castShadow = false; held.add(m); } else { const m = new THREE.Mesh(M.model(t).geo, M.MAT.dev); m.rotation.y = .25; m.position.set(0, -.36 - D.DEV[t].u * .02, -.75); m.scale.setScalar(.8); held.add(m, M.model(t).front.clone()); held.children[1].position.set(0, 0, 0); held.remove(held.children[1]); } }

function prompt(a) {
  const K = (k, t) => `<b>${k}</b> ${t}`, S = X.S; if (pl.carry) { const n = pl.carry.type === 'rack' ? D.RACK : D.DEV[pl.carry.type]; return [n.name, [a?.kind === 'slot' ? K('E', 'colocar aqui') : a?.r && pl.carry.type !== 'rack' ? K('E', 'montar na posição ' + ghostU(a)) : pl.carry.type === 'rack' ? 'Aponta para um lugar marcado no chão' : 'Aponta para um rack', K('X', 'devolver'), K('M', 'vender')]]; }
  if (pl.cable) { const p = X.portsOf(pl.cable[0])[pl.cable[1]]; const h = `Cabo de ${X.label(pl.cable[0])} · ${p.n}`; if (a?.kind === 'port') { const e = X.canConnect(pl.cable, [a.id, a.i]), q = X.portsOf(a.id)[a.i]; return [`${X.label(a.id)} · ${q.n}`, [e && !(a.id === pl.cable[0]) ? `<i>${e}</i>` : K('E', 'ligar aqui'), K('Dir.', 'largar')]]; } return [h, [`Liga a: ${{ rj45: 'outra porta RJ45', sfp: 'outra porta SFP+', c14: 'uma tomada da régua', c13: 'uma entrada PSU', plug: 'uma tomada do quadro ou da UPS', feed: 'a ficha da régua ou da UPS' }[p.t]}`, K('1-6', 'cor'), K('Dir.', 'largar')]]; }
  if (!a) return null;
  if (a.kind === 'port') { const p = X.portsOf(a.id)[a.i], c = X.cableAt(a.id, a.i); if (c) { const o = X.other(c, a.id, a.i), l = X.RT.link?.[a.id + '.' + a.i]; return [`${X.label(a.id)} · ${p.n}`, [`→ ${X.label(o[0])} · ${X.portsOf(o[0])[o[1]].n}${c.bad ? ' <i>(cabo avariado)</i>' : ['rj45', 'sfp'].includes(p.t) ? l ? ' (a funcionar)' : ' <i>(sem sinal)</i>' : ''}`, K('Dir.', 'tirar cabo')]]; } return [`${X.label(a.id)} · ${p.n}`, [X.TNAME[p.t] + ({ mgmt: ', só para gestão remota', con: ', só para configuração', wan: ', lado da internet', lan: ', lado de dentro' }[p.role] || ''), K('E', 'puxar cabo')]]; }
  if (a.kind === 'bay') { const k = a.d.disks[a.i]; return [`${a.d.name} · baia ${a.i + 1}`, k ? k.ok ? [D.PARTS[k.t].name + ', saudável', K('X', 'tirar')] : ['<i>' + D.PARTS[k.t].name + ' avariado</i>', K('E', `trocar por ${D.PARTS[pl.part].name} (${S.stock[pl.part]})`), K('Q', 'outro tipo')] : ['Vazia', K('E', `pôr ${D.PARTS[pl.part].name} (${S.stock[pl.part]})`), K('Q', 'outro tipo')]]; }
  if (a.kind === 'dev') { const d = a.d, k = X.spec(d).k; return [`${d.name} · ${X.spec(d).name}`, [k === 'ups' ? `Bateria ${Math.round(d.batt * 100)}%` : d.crash ? '<i>Bloqueado</i>' : X.RT.d[d.id]?.pw ? 'Ligado' : d.off ? 'Desligado' : '<i>Sem energia</i>', k !== 'ups' ? d.crash || d.off ? K('E', 'arrancar') : K('B', 'desligar') : '', k === 'server' && !a.rear ? K('R', 'abrir') : '', K('X', 'desmontar'), a.rear ? '' : 'Portas do outro lado'].filter(Boolean)]; }
  if (a.kind === 'rack') return [`${a.r.name} · posição ${a.u}`, ['Espaço livre', a.rear ? '' : 'As portas ficam atrás'].filter(Boolean)];
  if (a.kind === 'zone') { const z = D.ZONES[a.zone]; return [z.name, [`${z.slots.length} lugares, renda de ${z.rent} € por dia`, K('E', `comprar por ${z.price.toLocaleString('pt-PT')} €`)]]; }
  if (a.kind === 'pdu') return [X.label(a.id), ['20 tomadas']]; if (a.kind === 'box') return [(a.b.type === 'rack' ? D.RACK : D.DEV[a.b.type]).name, [K('E', 'pegar')]]; if (a.kind === 'pc') return ['Computador', [K('E', 'sentar')]]; if (a.kind === 'isp') return ['Entrada da Internet', [`Contrato: ${D.ISP[S.isp].g} Gb/s`]]; if (a.kind === 'crac') return ['Ar condicionado', [`Sala a ${S.temp.toFixed(1).replace('.', ',')} °C`]]; return null;
}

// ---------- LEDs ----------
const LC = { off: [.015, .017, .02], g: [.12, 1.5, .35], a: [1.7, .75, .05], r: [1.9, .1, .06], b: [.2, .75, 1.9], w: [1.2, 1.25, 1.3] };
function leds() {
  for (const d of X.S.devs) { const g = devG[d.id]; if (!g || g.parent.position.distanceToSquared(cam.position) > 90) continue; const { md, col } = g.userData, r = X.RT.d[d.id] || {}, A = col.array; let o = 0, psu = 0; const load = r.pw && !d.crash;
    for (const l of md.leds) { let c = LC.off; if (l.k === 'psu') c = r.psu?.[psu++] ? LC.g : X.cableAt(d.id, l.i) ? LC.r : LC.off; else if (r.pw) switch (l.k) { case 'pwr': c = d.crash ? LC.a : LC.g; break; case 'net': c = r.net ? LC.b : LC.a; break; case 'fault': c = d.crash || d.disks?.some(k => k && !k.ok) ? LC.a : l.r ? LC.off : LC.b; break; case 'link': c = X.RT.link[d.id + '.' + l.i] ? LC.g : LC.off; break; case 'act': c = X.RT.link[d.id + '.' + l.i] && Math.random() < .55 ? LC.a : LC.off; break; case 'dact': c = load && d.disks[l.i]?.ok && Math.random() < .4 ? LC.g : LC.off; break; case 'dok': c = !d.disks[l.i] ? LC.off : d.disks[l.i].ok ? LC.b : Math.sin(tm * 9) > 0 ? LC.a : LC.off; break; case 'lcd': c = r.net ? [.05, .55, .6] : [.6, .3, .05]; break; case 'batt': c = d.batt * 8 > l.i ? (r.inp ? LC.g : LC.a) : LC.off; }
      for (let i = 0; i < 6; i++) { A[o++] = c[0]; A[o++] = c[1]; A[o++] = c[2]; } } col.needsUpdate = true; } }

// ---------- Movimento ----------
const keys = {}; const locked = () => document.pointerLockElement === ren.domElement;
export function lock() { audioStart(opt.vol); $('#pause').hidden = true; pl.mode = 'play'; try { const p = ren.domElement.requestPointerLock(); p?.catch?.(() => UI.pause('Clica para continuar')); } catch { UI.pause('Clica para continuar'); } }
document.addEventListener('pointerlockchange', () => { if (!locked() && pl.mode === 'play') { save(); UI.pause('Pausa'); pl.mode = 'pause'; } });
addEventListener('mousemove', e => { if (pl.mode !== 'play' || !(locked() || window.__test)) return; if (Math.abs(e.movementX) > 400) return; const s = .0021 * opt.sens * pl.fov / 70; pl.yaw -= e.movementX * s; pl.pit = Math.max(-1.5, Math.min(1.5, pl.pit - e.movementY * s)); });
addEventListener('mousedown', e => { if (pl.mode !== 'play' || !locked()) return; if (e.button === 0) act(); if (e.button === 2) alt(); }); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('wheel', e => { if (pl.mode === 'play') pl.fov = Math.max(18, Math.min(70, pl.fov + Math.sign(e.deltaY) * 7)); });
export function openPC() { pl.mode = 'pc'; document.exitPointerLock?.(); UI.openPC(); sfx('click'); }
export function closePC() { UI.closePC(); lock(); }
addEventListener('keydown', e => { if (e.target.matches?.('input[type=text]')) return; const k = e.key.toLowerCase(); if (e.code === 'Tab') e.preventDefault(); if (pl.mode === 'pc') { if (k === 'escape') closePC(); return; } if (pl.mode === 'bench') { if (k === 'escape') B.close(); return; } if (pl.mode !== 'play') return; keys[e.code] = 1; if (e.repeat) return;
  if (k === 'e') act(); if (k === 'x') remove(); if (k === 'c') pl.cr = !pl.cr; if (k === 't' || e.code === 'Tab') { UI.tablet.on = !UI.tablet.on; if (UI.tablet.on) X.S.seenTablet = true; UI.drawTablet(aimT); sfx('click'); } if (k === 'g') { UI.tablet.gen = !UI.tablet.gen; UI.drawTablet(aimT); } if (k === 'q') { pl.part = pl.part === 'ssd' ? 'hdd' : 'ssd'; } if (k === 'r') openBench(); if (k === 'b' && aimT?.d && !pl.carry) power(aimT.d); if (k === 'm') sell(); if (k === 'v') { pl.speed = { 1: 2, 2: 4, 4: 1 }[pl.speed]; toast('Velocidade ×' + pl.speed); } if (k === 'h') UI.toggleHelp(); if (+k >= 1 && +k <= 6) { pl.color = +k - 1; toast('Cor do cabo: ' + D.COLORS[pl.color][0]); } });
addEventListener('keyup', e => { delete keys[e.code]; }); addEventListener('blur', () => { for (const k in keys) delete keys[k]; });
const SR = .2; function blocked(x, z) { const h = (a, b, c, d) => x > a - SR && x < c + SR && z > b - SR && z < d + SR; for (const s of W.SOLIDS) if (h(...s)) return true; for (const r of X.S.racks) { const s = slotOf(r); if (h(s.x - .4, s.z - .5, s.x + .4, s.z + .5)) return true; } for (let i = 0; i < X.S.cracs; i++) { const c = W.cracPos(i); if (h(c[0] - .65, c[1] - .4, c[0] + .65, c[1] + .45)) return true; } if (!X.hall2() && h(W.DOOR2[0], 5.4, W.DOOR2[1], 5.7)) return true; return false; }
let vx = 0, vz = 0, bob = 0; function move(dt) { const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), L = Math.hypot(f, s) || 1, sp = (keys.ShiftLeft ? 3.9 : 2.3) * (pl.cr ? .5 : 1), sn = Math.sin(pl.yaw), cs = Math.cos(pl.yaw), k = Math.min(1, dt * 11); vx += (((-sn * f + cs * s) / L) * sp - vx) * k; vz += (((-cs * f - sn * s) / L) * sp - vz) * k; const nx = pl.x + vx * dt, nz = pl.z + vz * dt; if (!blocked(nx, pl.z)) pl.x = nx; if (!blocked(pl.x, nz)) pl.z = nz; const v = Math.hypot(vx, vz); bob += v * dt * 5.2; pl.y += ((pl.cr ? .62 : 1.68) - pl.y) * Math.min(1, dt * 9); cam.position.set(pl.x, pl.y + Math.sin(bob) * .012 * Math.min(1, v), pl.z); cam.rotation.set(pl.pit, pl.yaw, 0); if (Math.abs(cam.fov - pl.fov) > .1) { cam.fov += (pl.fov - cam.fov) * Math.min(1, dt * 12); cam.updateProjectionMatrix(); } }

// ---------- Ciclo ----------
let last = 0, tLed = 0, tUi = 0, tSh = 0, tSave = 0, ghostKey = '';
export function frame(dt) {
  tm += dt; const S = X.S, run = pl.mode === 'play' || pl.mode === 'pc' || pl.mode === 'bench'; B.tick(dt); if (pl.mode === 'play') move(dt); else if (pl.mode === 'menu') { cam.position.set(2.6, 1.75, .35); cam.rotation.set(-.06, 1.35 + Math.sin(tm * .12) * .35, 0); }
  if (run) { let r = dt * pl.speed; while (r > 0) { X.step(Math.min(r, .1)); r -= .1; } if (X.tutTick()) UI.hud(); }
  cam.updateMatrixWorld(); aimT = pl.mode === 'play' ? aim() : null;
  // sombra de montagem e realces
  ghost.visible = false; ring.visible = false; if (pl.carry && aimT) { if (aimT.kind === 'slot') { const s = D.SLOTS[aimT.slot]; ghost.scale.set(.8, 2.02, 1); ghost.position.set(s.x, 1.01, s.z); ghost.visible = true; } else if (aimT.r && pl.carry.type !== 'rack') { const u = ghostU(aimT); if (u) { const n = D.DEV[pl.carry.type].u, s = slotOf(aimT.r); ghost.scale.set(.484, n * U, .76); ghost.position.set(s.x, M.RACK_BASE + (u - 1 + n / 2) * U, s.z + (s.flip ? -.05 : .05)); ghost.visible = true; } } }
  if (aimT?.kind === 'port') { const p = portPos(aimT.id, aimT.i), b = { rj45: [.017, .015], sfp: [.018, .013], c14: [.036, .03], c13: [.035, .028] }[p.t] || [.058, .056]; ring.scale.set(...(p.isp ? [.004, b[1], b[0]] : [b[0], b[1], .004])); ring.position.copy(p.pos).addScaledVector(p.n, .008); ring.visible = true; }
  if (pl.cable) { const A = portPos(...pl.cable), e = aimT?.kind === 'port' ? portPos(aimT.id, aimT.i).pos : ro.clone().addScaledVector(rd, Math.min(.6, aimT ? aimT.t * .9 : .6)); const b = new M.Build(), s = A.pos.clone().addScaledVector(A.n, .08), P = [A.pos.clone(), s]; for (let i = 1; i <= 14; i++) { const t = i / 14, q = s.clone().lerp(e, t); q.y -= Math.sin(t * Math.PI) * .09 * s.distanceTo(e); P.push(q); } const pw = A.t[0] === 'c' || A.t === 'plug' || A.t === 'feed'; M.tube(b, P, M.cableRad(A.t), A.t === 'sfp' ? 0x35c4c9 : pw ? 0x1b1c1e : D.COLORS[pl.color][1]); live.geometry.dispose(); live.geometry = b.geo(); live.visible = true; } else live.visible = false;
  // seta do tutorial
  const tg = X.TUT[S.tut]?.[3], fr = S.racks[0] && slotOf(S.racks[0]); let ap = null; if (tg === 'box' && !pl.carry && S.boxes.length) ap = [4.1, 2.45, 3.5]; if (tg === 'box' && pl.carry) ap = fr ? [fr.x, 2.45, fr.z + (fr.flip ? -.5 : .5)] : [-1.8, 1.3, -1.4]; if (tg === 'rear' && fr) ap = [fr.x, 2.55, fr.z + (fr.flip ? .9 : -.9)]; if (tg === 'isp') ap = [-6.6, 2.1, -1.4]; if (tg === 'pc') ap = [11, 1.85, -1.3]; arrow.visible = !!ap && pl.mode === 'play'; if (ap) { arrow.position.set(ap[0], ap[1] + Math.sin(tm * 4) * .06, ap[2]); arrow.rotation.y = tm * 2; }
  W.turb.forEach((r, i) => { r.rotation.z = tm * (.7 + i * .05); });
  tLed += dt; if (tLed > .11) { tLed = 0; leds(); }
  tUi += dt; if (tUi > .25) { tUi = 0; UI.hud(); UI.tick(aimT); screens(); }
  UI.prompt(prompt(aimT));
  const bot = W.setTime(S.t, tm, !X.gridOn()); scene.fog.color.copy(bot); scene.environmentIntensity = X.gridOn() ? .32 : .1;
  tSh += dt; if (shadowDirty || tSh > 1.5) { ren.shadowMap.needsUpdate = true; shadowDirty = false; tSh = 0; }
  tSave += dt; if (tSave > 30 && run) { tSave = 0; save(); }
  let nd = 9, on = 0; for (const d of S.devs) if (X.RT.d?.[d.id]?.pw) { on++; const s = slotOf(X.rackOf(d.rack)); nd = Math.min(nd, Math.hypot(s.x - pl.x, s.z - pl.z)); } hum(run ? Math.min(1, on / 14) * .55 / (1 + nd * .5) + (X.gridOn() ? .05 : 0) : 0, pl.x > 6);
}
function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.1, (t - last) / 1000 || 0); last = t; if (window.__stop) return; frame(dt); ren.render(scene, cam); }
let scN = 0; function screens() { if (scN++ % 6) return; UI.drawScreens(W.screenCv, W.tvCv); W.screenTx.needsUpdate = W.tvTx.needsUpdate = true; }

// ---------- Guardar ----------
export const hasSave = () => !!localStorage.getItem('dh-save'); let started = false;
export function save() { if (!started) return; try { localStorage.setItem('dh-save', JSON.stringify({ ...X.S, pl: { x: pl.x, z: pl.z, yaw: pl.yaw, pit: pl.pit, carry: pl.carry } })); } catch { } } addEventListener('beforeunload', save);
export function start(cont) { let s; if (cont) { try { s = JSON.parse(localStorage.getItem('dh-save')); } catch { } } const p = s?.pl; if (s) delete s.pl; X.setState(s || X.newState()); if (!s) for (const t of ['rack', 's1', 'sw24', 'fw1']) X.S.boxes.push({ id: X.nid('b'), type: t }); Object.assign(pl, { x: 2.6, z: .4, yaw: 1.35, pit: -.08, carry: null, cable: null, speed: 1 }, p || {}); started = true; rebuildAll(); showHeld(); UI.begin(); lock(); }
X.hook({ toast, rebuild: rebuildBoxes, sound: sfx });

// miniaturas para a loja
function thumbs() { const sc = new THREE.Scene(); sc.environment = scene.environment; const l = new THREE.DirectionalLight(0xffffff, 2.5); l.position.set(-1, 2, 3); sc.add(l, new THREE.HemisphereLight(0xffffff, 0x777777, 1.2)); const c = new THREE.PerspectiveCamera(24, 2, .01, 20); ren.setPixelRatio(1); ren.setSize(440, 220, false); ren.setClearColor(0, 0); const o = {}; for (const t of [...Object.keys(D.DEV), 'rack']) for (const rear of [0, 1]) { const g = new THREE.Group(); if (t === 'rack') g.add(new THREE.Mesh(M.rackModel().geo, M.MAT.rack)); else { const m = M.model(t); g.add(new THREE.Mesh(m.geo, M.MAT.dev), m.front.clone(), m.rear.clone()); const f = { type: t, disks: D.DEV[t].bays ? Array.from({ length: D.DEV[t].bays }, (_, i) => ({ t: t === 'st' || i % 4 > 1 ? 'hdd' : 'ssd', ok: true })) : null }; if (f.disks) g.add(new THREE.Mesh(M.diskGeo(f), M.MAT.dev)); } if (rear) g.rotation.y = Math.PI; sc.add(g); if (t === 'rack') { c.position.set(-2.2, 1.8, 5.2); c.lookAt(0, 1.05, 0); } else { const h = D.DEV[t].u * U; c.position.set(-.35, .28 + h, 1.42 + h * .5); c.lookAt(.0, h / 2 - .01, .3); } ren.render(sc, c); o[t + (rear ? 'R' : '')] = ren.domElement.toDataURL('image/png'); sc.remove(g); } UI.setThumbs(o); }
X.setState(X.newState()); demoRoom(); thumbs(); resize(); UI.init(); requestAnimationFrame(loop);
function demoRoom() { // sala cheia por trás do menu
  const S = X.S; [0, 1, 2, 3, 8, 9, 10].forEach((sl, i) => { const r = { id: 'x' + i, slot: sl, name: 'R' + (i + 1) }; S.racks.push(r); [['ups', 1], ['st', 4], ['s2', 10], ['s2', 12], ['s2', 15], ['gpu', 18], ['s1', 24], ['s1', 25], ['s1', 26], ['fw2', 36], ['sw48', 40], ['sw24', 41]].forEach(([t, u], k) => { if ((i * 5 + k) % 6 === 4) return; const d = X.newDev(t); d.rack = r.id; d.u = u; if (d.disks) d.disks = d.disks.map((_, q) => ({ t: t === 'st' ? 'hdd' : q % 3 ? 'ssd' : 'hdd', ok: true })); S.devs.push(d); }); const F = r.id + ':F'; S.cables.push({ id: 'q' + i, a: [r.id + ':A', 0], b: [F, 0], color: 0 }); let n = 1; for (const d of S.devs.filter(d => d.rack === r.id)) X.spec(d).ports.forEach((p, pi) => { if (p.t === 'c14' && n < 20) S.cables.push({ id: X.nid('c'), a: [d.id, pi], b: [r.id + ':A', n++], color: 0 }); }); }); S.tut = 99; S.zones = [0, 1, 2, 3]; S.t = 10.5 * 60; X.recompute(); rebuildAll(); }
window.G = { B, buyZone, openBench, X, D, pl, act, alt, frame, cam, scene, ren, start, syncCables, rebuildAll, addDevG, addRackG, UI, aim: () => aimT, portPos, save, showHeld, closePC, openPC };
