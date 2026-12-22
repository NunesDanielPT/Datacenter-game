// Abrir um servidor: sai nas calhas, tira-se a tampa e trocam-se as peças lá dentro
import * as THREE from 'three';
import * as D from './data.js';
import * as X from './sim.js';
import * as M from './models.js';
import { sfx } from './audio.js';
const $ = s => document.querySelector(s), V3 = THREE.Vector3;
export const tweens = []; // usado também para montar racks, máquinas e discos
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
export function tween(dur, f, done, delay = 0) { const w = { t: -delay, dur, f, done }; tweens.push(w); if (!delay) f(0); return w; }
export function tick(dt) { for (const w of [...tweens]) { w.t += dt; if (w.t < 0) continue; const k = Math.min(1, w.t / w.dur); w.f(ease(k), k); if (k >= 1) { tweens.splice(tweens.indexOf(w), 1); w.done?.(); } } }

const SLIDE = .78; let ctx, b = null; export const init = c => { ctx = c; }; export const active = () => !!b, mine = id => b?.d.id === id, refresh = () => { if (b) hud(); };
const pickMat = () => new THREE.MeshBasicMaterial({ color: 0xffa02e, transparent: true, opacity: 0, depthWrite: false });
const mesh = g => { const m = new THREE.Mesh(g, M.MAT.dev); m.castShadow = m.receiveShadow = true; return m; };
const stickG = {}, stick = t => mesh(stickG[t] ||= M.stickGeo(D.PARTS[t].col)); export const sel = { ram: 'r32', cpu: 'z16' }; const sinks = {}, chips = {}, br = t => D.PARTS[t].b; const sink = t => mesh(sinks[br(t)] ||= M.sinkGeo(br(t))), chip = t => mesh(chips[br(t)] ||= M.chipGeo(br(t)));

export function open(d, g) {
  if (b) return; const cam = ctx.cam, md = M.model(d.type), H = md.H; 
  b = { d, g, H, st: 'busy', closed: g.children[0].geometry, sticks: [], sinks: [], chips: [], picks: [], hov: null, p0: cam.position.clone(), q0: cam.quaternion.clone(), f0: cam.fov };
  g.children[0].geometry = M.model(d.type, true).geo; const inn = b.inn = new THREE.Group(); g.add(inn);
  b.lid = M.lidMesh(d.type); b.lid.position.set(0, b.lid.userData.y, .05); b.lid.castShadow = true; inn.add(b.lid);
  const pick = (k, i, w, h, l, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), pickMat()); m.position.set(x, y, z); m.userData = { k, i }; inn.add(m); b.picks.push(m); };
  pick('lid', 0, .444, .01, .735, 0, H, .05); const dp = M.dimmPos(d.type), sw = (D.DEV[d.type].like || d.type) === 's1' ? .012 : .0073;
  dp.forEach((x, i) => { pick('ram', i, sw, .036, .142, x, .025, M.CPUZ); if (X.dimms(d)[i]) { const s = stick(X.dimms(d)[i]); s.position.set(x, .009, M.CPUZ); inn.add(s); b.sticks[i] = s; } });
  M.socketPos(d.type).forEach((x, i) => { pick('cpu', i, .066, .03, .078, x, .026, M.CPUZ); const t = X.sockets(d)[i], c = chip(t), s = sink(t); c.position.set(x, .0108, M.CPUZ); s.position.set(x, .0148, M.CPUZ); inn.add(c, s); b.chips[i] = c; b.sinks[i] = s; });
  ctx.cables(d.id, false);
  const w = v => g.parent.localToWorld(v), y = g.position.y; b.p1 = w(new V3(0, y + H + .56, 1.2)); const m = new THREE.Matrix4().lookAt(b.p1, w(new V3(.05, y, .8)), new V3(0, 1, 0)); b.q1 = new THREE.Quaternion().setFromRotationMatrix(m);
  sfx('unplug'); tween(.9, k => { cam.position.lerpVectors(b.p0, b.p1, k); cam.quaternion.slerpQuaternions(b.q0, b.q1, k); cam.fov = b.f0 + (52 - b.f0) * k; cam.updateProjectionMatrix(); });
  sfx('slide'); tween(1.1, k => { g.position.z = SLIDE * k; }, () => { b.st = 'lid'; sfx('thud'); hud(); }, .25); $('#bench').hidden = false; hud();
}
function lid(off, done) { const l = b.lid, y0 = l.userData.y, f = off ? k => k : k => 1 - k; b.st = 'busy'; hud(); sfx('slide');
  const seq = [[.35, k => { l.position.z = .05 + .035 * k; }], [.75, k => { l.position.set(-.62 * k, y0 + Math.sin(k * Math.PI) * .13 - .02 * k, .085 + .03 * k); l.rotation.z = .5 * k; }]]; if (!off) seq.reverse();
  tween(seq[0][0], k => seq[0][1](f(k)), () => tween(seq[1][0], k => seq[1][1](f(k)), () => { sfx('thud'); done(); })); }
export function close() {
  if (!b || b.st === 'busy') return; const fin = () => { const { d, g } = b, cam = ctx.cam; b.st = 'busy'; hud(); sfx('slide');
    tween(1, k => { g.position.z = SLIDE * (1 - k); }); tween(.9, k => { cam.position.lerpVectors(b.p1, b.p0, k); cam.quaternion.slerpQuaternions(b.q1, b.q0, k); cam.fov = 52 + (b.f0 - 52) * k; cam.updateProjectionMatrix(); }, () => { g.position.z = 0; g.children[0].geometry = b.closed; g.remove(b.inn); b.picks.forEach(p => { p.geometry.dispose(); p.material.dispose(); }); const id = d.id; ctx.cables(id, true); sfx('plug'); b = null; $('#bench').hidden = true; document.body.style.cursor = ''; delete d.svc; ctx.go('close', [id]); ctx.toast(`${d.name} fechado e a arrancar: ${X.cpuOf(d) * 2} vCPU, ${X.ramOf(d)} GB.`, 'good'); ctx.done(); }, .25); };
  if (b.st === 'open') lid(false, fin); else fin();
}
const rc = new THREE.Raycaster(), mp = new THREE.Vector2();
export function hover(cx, cy) { if (!b) return; mp.set(cx / innerWidth * 2 - 1, 1 - cy / innerHeight * 2); rc.setFromCamera(mp, ctx.cam); const list = b.picks.filter(p => b.st === 'lid' ? p.userData.k === 'lid' : b.st === 'open' && p.userData.k !== 'lid'), h = rc.intersectObjects(list)[0]?.object || null; if (h !== b.hov) { if (b.hov) b.hov.material.opacity = 0; if (h) h.material.opacity = h.userData.k === 'lid' ? .28 : .42; b.hov = h; document.body.style.cursor = h ? 'pointer' : ''; hud(); } }
export function click() { const h = b?.hov; if (!h || b.st === 'busy') return; const { k, i } = h.userData; if (k === 'lid') { h.material.opacity = 0; b.hov = null; lid(true, () => { b.st = 'open'; hud(); }); } else if (k === 'ram') ram(i); else cpu(i); }
const lock = () => { b.st = 'busy'; b.hov && (b.hov.material.opacity = 0); b.hov = null; hud(); }, free = () => { if (b) { b.st = 'open'; hud(); } };
function ram(i) { const d = b.d, S = X.S, a = X.dimms(d), x = M.dimmPos(d.type)[i], z = M.CPUZ;
  lock(); const ty = sel.ram; ctx.go('ram', [d.id, i, ty], r => { if (!b || r.e) return free();
    if (r.out) { const s = b.sticks[i]; sfx('unplug'); tween(.55, k => { s.position.y = .009 + k * .22; s.rotation.y = k * .5; }, () => { b.inn.remove(s); b.sticks[i] = null; free(); }); return; }
    if (!r.in) return free(); const s = stick(ty); b.sticks[i] = s; b.inn.add(s); s.position.set(x + .1, .26, z + .05); s.rotation.set(0, .6, .35);
    tween(.6, k => { s.position.set(x + .1 * (1 - k), .26 - .225 * k, z + .05 * (1 - k)); s.rotation.set(0, .6 * (1 - k), .35 * (1 - k)); }, () => tween(.2, k => { s.position.y = .035 - .026 * k; s.rotation.x = Math.sin(k * Math.PI) * .05; }, () => { sfx('plug'); free(); }, .12)); }); }
function cpu(i) { const d = b.d, S = X.S, a = X.sockets(d), x = M.socketPos(d.type)[i], z = M.CPUZ; const ty = sel.cpu; if (a[i] === ty) return ctx.toast('Já é esse processador. Escolhe outro no painel.', 'info'); lock(); ctx.go('cpu', [d.id, i, ty], r => { if (!b || !r.in) return free();
  const os = b.sinks[i], oc = b.chips[i], nc = chip(ty), ns = sink(ty); nc.visible = ns.visible = false; b.inn.add(nc, ns); b.chips[i] = nc; b.sinks[i] = ns; sfx('unplug');
  tween(.6, k => { os.position.set(x - .25 * k, .0148 + Math.sin(k * 1.9) * .16, z + .1 * k); os.rotation.z = k * .6; }, () => { b.inn.remove(os); tween(.45, k => { oc.position.y = .0108 + k * .2; oc.rotation.x = -k; }, () => { b.inn.remove(oc); nc.visible = true; tween(.6, k => { nc.position.set(x + .12 * (1 - k), .0108 + .2 * (1 - k), z); nc.rotation.y = (1 - k) * 1.2; }, () => { sfx('click'); ns.visible = true; tween(.65, k => { ns.position.set(x + .2 * (1 - k), .0148 + .22 * (1 - k), z); ns.rotation.z = -.5 * (1 - k); }, () => { sfx('thud'); free(); }); }); }); }); }); }
function hud() { const el = $('#bench'); if (!b) return; const d = b.d, S = X.S, n = X.S.svcs.filter(s => s.host === d.id || (s.k === 'rack' && s.host === d.rack)).length, a = X.dimms(d), h = b.hov?.userData; const li = (on, t) => `<li class="${on ? 'on' : ''}">${t}</li>`;
  const P = D.PARTS, tip = h?.k === 'ram' ? a[h.i] ? `${P[a[h.i]].name}: clica para tirar` : `Encaixe vazio: clica para pôr ${P[sel.ram].name} (${S.stock[sel.ram]})` : h?.k === 'cpu' ? `${P[X.sockets(d)[h.i]].name}: clica para trocar por ${P[sel.cpu].name} (${S.stock[sel.cpu]})` : h?.k === 'lid' ? 'Clica para tirar a tampa' : b.st === 'busy' ? '&nbsp;' : b.st === 'lid' ? 'Aponta à tampa' : 'Escolhe a peça aqui e clica num encaixe';
  const list = g => `<div class="plist">${Object.entries(P).filter(([, p]) => p.g === g).map(([k, p]) => `<div class="${sel[g] === k ? 'on' : ''}"><button data-b="s:${k}"><b>${p.name}</b><small>${g === 'cpu' ? `${p.n} núcleos, ${p.w} W` : `${p.gb} GB`}</small></button><span>${S.stock[k] ? 'tens ' + S.stock[k] : ''}</span><button class="by" data-b="b:${k}" ${S.money < p.price ? 'disabled' : ''}>${p.price.toLocaleString('pt-PT')} €</button></div>`).join('')}</div>`;
  const html = `<h3>${d.name.replace(/[<&]/g, '')}</h3><p>${D.DEV[d.type].name}</p><div class="tip">${tip}</div><div class="kv"><span>Memória</span><b>${X.ramOf(d)} GB, ${a.filter(x => !x).length} encaixes livres</b></div><div class="kv"><span>Processador</span><b>${X.cpuOf(d)} núcleos, ${X.cpuOf(d) * 2} vCPU</b></div>${X.mixed(d) ? '<p class="down">Processadores diferentes: contam os dois como o mais fraco.</p>' : ''}${n ? `<p class="down">${n} ${n === 1 ? 'cliente está' : 'clientes estão'} sem serviço enquanto isto estiver aberto.</p>` : ''}<div class="btns two2"><button data-b="tab:ram" class="${tb === 'ram' ? 'pri' : ''}">Memórias</button><button data-b="tab:cpu" class="${tb === 'cpu' ? 'pri' : ''}">Processadores</button></div>${list(tb)}<div class="btns"><button class="pri" data-b="close" ${b.st === 'busy' ? 'disabled' : ''}>Fechar servidor (Esc)</button></div>`; if (html !== b.html) { b.html = html; const y = el.querySelector('.plist')?.scrollTop; el.innerHTML = html; const q = el.querySelector('.plist'); if (q && b.tb === tb) q.scrollTop = y || 0; b.tb = tb; } }
let tb = 'ram';
export function button(k) { if (k === 'close') return close(); const [o, v] = k.split(':'); if (o === 'tab') tb = v; else sel[D.PARTS[v].g] = v; if (o === 'b') ctx.go('buy', [v, 1]); hud(); }
export const debug = () => b;
