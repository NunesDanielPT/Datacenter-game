import * as CA from './casa.js';
import * as VP from './vpn.js';
import * as IP from './ipnet.js';
import * as J from './jobs.js';
import * as ISP from './isp.js';
import * as HD from './hand.js';
import * as BZ from './biz.js';
import * as CL from './clients.js';
import * as FX from './fix.js';
import * as SG from './stage.js';
import * as HS from './homesrv.js';
import * as RP from './fixer.js';
import * as LD from './load.js';
import * as WK from './works.js';
import * as FAR from './far.js';
import * as OP from './telco.js';
import * as D from './data.js';
import * as E from './data2.js';
import * as V from './data3.js';
export let S, RT = {}; export const LV = { np: 1, bell: 0 }; export { SG, LD, WK, OP, FAR };
const cbs = { say() {}, toast() {}, rebuild() {}, sound() {} };
export const hook = o => Object.assign(cbs, o);
const DAY = 1440, MIN_PER_S = 2; // 9 horas de trabalho são 4 minutos e meio; a noite passa a dormir
export const newState = () => ({ v: 1, money: 4000, day: 1, t: 8 * 60, rep: 2.5, done: 0, lost: 0, seq: 1, racks: [], devs: [], cables: [], boxes: [], stock: { ssd: 1, r32: 1 }, zones: [0], bk: { host: null, day: 0 }, svcs: [], reqs: [], fw: { 443: false, 22: false }, cracs: 1, gen: false, isp: 0, temp: 21, ev: { cut: 0, cutT: 0, trip: null, ddos: null, heat: 0 }, nextEv: 1500, nextReq: 200, name: 'A minha empresa', speed: 1, pcl: 0, wall: 0, floor: 0, furn: null, staff: [], cands: [], plans: [], rivals: null, mk: { promo: 0, boom: 0, lure: 0 }, gi: 0, g5: 1, gx: 0, ach: {}, st: {}, hi: {}, mess: [], juke: false, tut: 0, log: [], hist: [], today: { in: 0, out: 0 }, seenTablet: false, pc: 0 });
export function setState(s) { S = s; for (const k in D.PARTS) s.stock[k] ||= 0; if (s.stock.ram) s.stock.r32 += s.stock.ram; if (s.stock.cpu) s.stock.z32 += s.stock.cpu; delete s.stock.ram; delete s.stock.cpu; for (const d of [...s.devs, ...s.boxes.map(b => b.dev).filter(Boolean)]) { if (d.dimm) d.dimm = d.dimm.map(v => v === 1 ? 'r32' : v); if (d.cpux) d.cpux = d.cpux.map((v, i) => v === 1 ? { s1: 'z16', s2: 'z32', gpu: 'e64', r4: 'e96' }[d.type] || 'z16' : v || D.DEV[d.type].cp[i]); } s.bk ||= { host: null, day: 0 };
  s.zones ||= D.ZONES.map((_, i) => i).filter(i => !i || s.racks.some(r => D.ZONES[i].slots.includes(r.slot)) || (i === D.HALL2 && s.racks.some(r => r.slot >= 16)));
  s.name ||= 'A minha empresa'; s.speed ||= 1; s.pcl ||= 0; s.wall ||= 0; s.floor ||= 0; s.staff ||= []; s.cands ||= []; s.furn ||= [];
  s.plans ||= []; s.rivals ||= V.RIVALS.map(r => ({ id: r.id, price: r.price, q: r.q, war: 0 })); BZ.migrate(s); FX.migrate(s); HD.migrate(s); SG.migrate(s); CA.migrate(s); VP.migrate(s); for (const d of s.devs || []) if (/^undefined/.test(d.name || '')) d.name = d.name.replace('undefined', 'CON'); CL.migrate(s); WK.migrate(s); LD.migrate(s); OP.migrate(s); FAR.migrate(s); s.mk ||= { promo: 0, boom: 0, lure: 0 }; s.gi ||= 0; s.gx ||= 0; s.ach ||= {}; s.st ||= {}; s.hi ||= {}; s.mess ||= []; s.juke ||= false; s.lng ||= 1; s.board ||= []; s.notes ||= []; if (s.lng < 2) s.lng = 2; if (s.tut >= 10 && s.stage !== 1 && s.stage !== 2) gifts(); J.migrate(s); IP.migrate(s); ISP.migrate(s); s.wcs ||= [0, 1].map(() => ({ c: 0, p: 0, k: 0, n: 0 })); s.disco ||= false; if (!s.g5) { s.g5 = 1; if (s.gi >= 10) s.gi += 3; else if (s.gi >= 5) s.gi += 2; } for (const f of s.furn) delete f.by;
  for (const d of s.devs) { delete d.svc; if (d.os === 1) d.upd ||= s.day; } if (!s.cands.length || !s.cands.some(c => c.role === 'rep') || !s.cands.some(c => c.role === 'rec') || !s.cands.some(c => c.role === 'gua')) newCands(); if (s.reqs.length > MAXR) s.reqs = [...s.reqs].sort((a, b) => (b.exp > 5000) - (a.exp > 5000) || (b.once || b.pay * 8) - (a.once || a.pay * 8)).slice(0, MAXR); CL.fill(); dirty = true; recompute(); }
export const hall2 = () => S.stage > 2 && S.zones.includes(D.HALL2), slotOpen = i => S.stage < 3 ? !SG.prim() && SG.st().slots.includes(i) : i > 35 ? FAR.on() : i > 31 ? WK.has('oper') : S.zones.some(z => D.ZONES[z].slots.includes(i)), rent = () => S.stage < 3 ? SG.st().rent : S.zones.reduce((a, z) => a + D.ZONES[z].rent, 0) + FAR.cost(), cracMax = () => S.stage < 3 ? SG.st().crac : hall2() ? 8 : 4;
export function buyZone(i) { const z = D.ZONES[i]; if (S.zones.includes(i)) return; if (z.needs && !S.zones.includes(z.needs)) return say('Primeiro tens de comprar a Sala 2.', 'bad'); if (S.money < z.price) return say(`Este espaço custa ${z.price} €. Ainda não chega.`, 'bad'); pay(-z.price); S.zones.push(i); cbs.sound('cash'); cbs.rebuild(); say(`${z.name}: tens mais ${z.slots.length} lugares para racks.`, 'good'); }
export const nid = p => p + S.seq++;
export const level = () => { let l = 0; D.LEVEL_AT.forEach((n, i) => { if (S.done >= n) l = i; }); return l; };
export const dev = id => S.devs.find(d => d.id === id);
export const rackOf = id => S.racks.find(r => r.id === id);
export const spec = d => D.DEV[d.type];
export let dirty = true; export const touch = () => { dirty = true; };
export const note = (m, kind = 'info') => { S.log.unshift({ m, kind, d: S.day, t: S.t }); S.log.length = Math.min(S.log.length, 60); };
export const say = (m, kind = 'info') => { S.log.unshift({ m, kind, d: S.day, t: S.t }); S.log.length = Math.min(S.log.length, 60); cbs.toast(m, kind); cbs.say(m, kind); if (kind === 'bad') cbs.sound('bad'); };
export const pay = (n) => { if (S.adm && n < 0) return; S.money += n; if (n > 0) S.today.in += n; else S.today.out -= n; };

// ---------- Portas ----------
const pduPorts = side => [{ n: 'Ficha', t: 'plug', x: 0, y: 1.9 }, ...Array.from({ length: 20 }, (_, i) => ({ n: 'Tomada ' + (i + 1), t: 'c13', x: 0, y: 1.78 - i * 0.082 }))];
const PDUP = pduPorts(); const FEEDP = ['A1', 'A2', 'B1', 'B2'].map((n, i) => ({ n: 'Quadro ' + n, t: 'feed', x: [.33, .22, -.22, -.33][i], y: 2.17, side: n[0] }));
const ISPP = [{ n: 'NET1', t: 'rj45', x: -.05, y: 1.45, role: 'isp' }, { n: 'NET2', t: 'rj45', x: .05, y: 1.45, role: 'isp' }, { n: 'FIB1', t: 'sfp', x: -.05, y: 1.34, role: 'isp' }, { n: 'FIB2', t: 'sfp', x: .05, y: 1.34, role: 'isp' }, { n: 'NET3', t: 'rj45', x: -11.8, y: 1.45, role: 'isp' }, { n: 'FIB3', t: 'sfp', x: -11.8, y: 1.34, role: 'isp' }, { n: 'NET4', t: 'rj45', x: 31.7, y: 1.47, role: 'isp' }, { n: 'FIB4', t: 'sfp', x: 31.7, y: 1.39, role: 'isp' }]; // as duas últimas são da sala 2
export function portsOf(id) { if (id === 'isp') return ISPP; if (id === 'ope') return OP.WALLP; const [r, x] = id.split(':'); if (x === 'F') return FEEDP; if (x) return PDUP; return spec(dev(id)).ports; }
export const label = id => { if (id === 'isp') return 'Entrada da Internet'; if (id === 'ope') return 'Quadro das fibras'; const [r, x] = id.split(':'); if (x) return (x === 'F' ? 'Quadro elétrico' : 'Régua ' + x) + ' do ' + rackOf(r).name; return dev(id).name; };
export const cableAt = (id, i) => S.cables.find(c => (c.a[0] === id && c.a[1] === i) || (c.b[0] === id && c.b[1] === i));
export const other = (c, id, i) => (c.a[0] === id && c.a[1] === i) ? c.b : c.a;
const PAIR = { pon: 'pon', rj45: 'rj45', sfp: 'sfp', c14: 'c13', c13: 'c14', plug: 'feed', feed: 'plug' };
export const TNAME = { pon: 'fibra PON (ficha verde)', rj45: 'RJ45 (cobre)', sfp: 'SFP (fibra)', c14: 'entrada de energia', c13: 'tomada', plug: 'ficha de alimentação', feed: 'tomada industrial' };
export function canConnect(a, b) {
  for (const [w, o] of [[a, b], [b, a]]) if (w[0] === 'isp') { const d = dev(o[0]); if (d && spec(d).k === 'fw') { const ps = spec(d).ports, p = ps[o[1]]; if (p && p.role === 'lan' && ['rj45', 'sfp'].includes(p.t)) { const fb = portsOf('isp')[w[1]]?.t === 'sfp', L = ps.filter((q, i) => q.role === 'wan' && q.t === (fb ? 'sfp' : 'rj45')); return `Essa porta é de saída. A internet entra em ${L.map(q => q.n).join(' ou ')}` + (fb && L.length < 2 ? ', e esta firewall só tem uma entrada de fibra.' : '.'); } } }
  if (FAR.site(a) !== FAR.site(b)) return 'Estão em edifícios diferentes. O que os liga é a fibra entre os dois.';
  if (a[0] === b[0]) return 'Não faz sentido ligar um equipamento a si próprio.';
  const pa = portsOf(a[0])[a[1]], pb = portsOf(b[0])[b[1]];
  if (cableAt(...b)) return 'Essa porta já tem um cabo.';
  if (PAIR[pa.t] !== pb.t) return `Não encaixa: ${TNAME[pa.t]} liga a ${TNAME[PAIR[pa.t]]}, e isto é ${TNAME[pb.t]}.`;
  return '';
}
export function connect(a, b, color) { const e = canConnect(a, b); if (e) return e; S.cables.push({ id: nid('c'), a, b, color }); pay(-3); dirty = true; return ''; }
export const unplug = c => { S.cables = S.cables.filter(x => x !== c); dirty = true; };

// ---------- Energia e rede ----------
function trace(id, i, depth = 0) { // de uma ENTRADA até à origem
  const c = cableAt(id, i); if (!c || depth > 6) return { live: false };
  const [oid, oi] = other(c, id, i), [r, x] = oid.split(':');
  if (x === 'F') { const side = portsOf(oid)[oi].side; return { live: FAR.farR(r) ? FAR.pwr() : gridOn() && S.ev.trip !== side, side, ups: false }; }
  if (x) return trace(oid, 0, depth + 1);
  const d = dev(oid); const up = trace(oid, 0, depth + 1); (RT.upsLoad[oid] ||= []).push(id);
  return { live: up.live || d.batt > 0.001, side: up.side, ups: true };
}
export const gridOn = () => !S.ev.cut || (S.gen && S.ev.cutT > 30);
const DATA = p => (p.t === 'rj45' || p.t === 'sfp') && p.role !== 'mgmt' && p.role !== 'con';
export function usage(id) { const u = { cpu: 0, ram: 0, disk: 0, mbps: 0, n: 0 }; for (const s of S.svcs) if (s.host === id) { const q = dev(id)?.prof === 'cont' && (s.k === 'app' || s.k === 'own') ? .7 : 1; u.cpu += (s.cpu || 0) * q; u.ram += (s.ram || 0) * q; u.disk += s.disk || 0; u.n++; } else if (s.mv?.to === id) { u.cpu += s.cpu || 0; u.ram += s.ram || 0; u.disk += s.disk || 0; u.n++; } if (S.bk.host === id) u.disk += (u.bk = bkUsed()); return u; }
export function tbOf(d) { if (d.type && spec(d).tb) return spec(d).tb; const g = (d.disks || []).filter(k => k && k.ok).map(k => D.PARTS[k.t].tb), n = g.length; if (!n) return 0; const sum = g.reduce((a, b) => a + b, 0), mx = Math.max(...g); if (n === 1) return sum; const r = d.raid || 5; return r === 6 ? Math.max(0, sum - 2 * mx) : r === 10 ? sum / 2 : sum - mx; }
// o que está contratado não encolhe quando um disco morre: usa os discos montados
export const tbMounted = d => spec(d).tb ? spec(d).tb : tbOf({ raid: d.raid, disks: (d.disks || []).map(k => k && { ...k, ok: true }) });
// memória e processadores: cada encaixe existe mesmo dentro da máquina
const slotsOf = t => ({ s1: 4, s2: 24, gpu: 32, r4: 32 }[D.DEV[t].like || t] || 0);
export function dimms(d) { const sp = spec(d); if (!d.dimm) { const a = sp.dm || Array(sp.ram / 32 + (d.ram || 0)).fill('r32'); d.dimm = Array.from({ length: slotsOf(d.type) }, (_, i) => a[i] || 0); delete d.ram; } return d.dimm; }
export const sockets = d => d.cpux ||= [...spec(d).cp];
export const ramOf = d => spec(d).cp ? dimms(d).reduce((a, b, i) => a + (b && !d.br?.some(q => q.k === 'ram' && !q.out && q.i === i) ? D.PARTS[b].gb : 0), 0) : 0;
// dois processadores diferentes trabalham os dois à velocidade do mais fraco
export const cpuOf = d => { if (!spec(d).cp) return 0; const k = sockets(d).map(c => D.PARTS[c].n); return Math.min(...k) * k.length; }, mixed = d => new Set(sockets(d)).size > 1;
export function capacity(d) { const u = usage(d.id), sp = spec(d); return { cpu: LD.vcpu(d) - u.cpu, ram: ramOf(d) - u.ram, disk: Math.round(tbMounted(d) * 1000) - u.disk }; }
export const vcpu = d => LD.vcpu(d);
export const exclusive = d => S.svcs.find(s => (['ded', 'stor', 'ia'].includes(s.k) && s.host === d.id) || (s.k === 'rack' && s.host === d.rack));
export function watts(d) { const sp = spec(d); if (sp.k !== 'server') return sp.w; const u = usage(d.id), ex = exclusive(d), W0 = Math.max(60, sp.w + sockets(d).reduce((a, c, i) => a + D.PARTS[c].w - D.PARTS[sp.cp[i]].w, 0)); return W0 * (0.45 + 0.55 * (ex ? .7 : u.cpu ? Math.min(1, .12 + LD.real(d)) : 0)); }

export function recompute(again) {
  const net0 = ISP.mine() || FAR.mine() ? OP.core() + '' + OP.online() : 0, N9 = again > 0 ? again : 0;
  dirty = false; IP.assign(); RT = { d: {}, link: {}, flow: {}, par: {}, dn: {}, w: 0, upsLoad: {}, mbps: 0 };
  for (const d of S.devs) {
    const ports = spec(d).ports, r = RT.d[d.id] = { psu: [], src: [], pw: false, net: false, exp: false, mgmt: false };
    if (spec(d).k === 'ups') { const t = trace(d.id, 0); r.inp = t.live; r.pw = t.live || d.batt > 0.001; r.src = [t]; continue; }
    ports.forEach((p, i) => { if (p.t === 'c14') { const t = trace(d.id, i), dead = d.br?.some(b => b.k === 'psu' && b.i === r.psu.length); r.psu.push(t.live && !dead); r.src.push(t); if (dead && t.live) r.dpsu = 1; } });
    r.plugged = r.psu.some(Boolean); r.pw = r.plugged && !d.off && !d.svc && !d.fault; if (r.pw) RT.w += watts(d);
  }
  for (const c of S.cables) { const ok = [c.a, c.b].every(([id]) => id === 'isp' || id === 'ope' || (RT.d[id] && RT.d[id].pw)); if (ok && !c.bad) { RT.link[c.a.join('.')] = 1; RT.link[c.b.join('.')] = 1; } }
  // percorrer a rede a partir da internet
  const go = through => { const seen = new Set(), q = [['isp', -1]];
    while (q.length) { const [id, via] = q.pop(); let outs = [];
      if (id === 'isp') outs = [...[0, 1].filter(ISP.up).map(ISP.pi), ...(ISP.on2() ? [4, 5] : []), ...(FAR.net() ? [6, 7] : [])]; else { const d = dev(id), ps = spec(d).ports, k = spec(d).k;
        if (k === 'switch') outs = ps.map((p, i) => DATA(p) ? i : -1).filter(i => i >= 0);
        else if (k === 'fw') { if (ps[via].role !== 'wan') { RT.wrongFw = id; continue; } if (!through) continue; outs = ps.map((p, i) => p.role === 'lan' ? i : -1).filter(i => i >= 0); } else continue; }
      for (const i of outs) { if (i === via || !RT.link[id + '.' + i]) continue; const [o, oi] = other(cableAt(id, i), id, i); if (o === 'isp' || o === 'ope' || !DATA(spec(dev(o)).ports[oi])) continue; const key = o + (spec(dev(o)).k === 'fw' ? oi : ''); if (seen.has(key)) continue; if (through && !RT.par[o]) RT.par[o] = [id, cableAt(id, i).id]; seen.add(key); seen.add(o); q.push([o, oi]); } }
    return seen; };
  const ex = go(false), all = go(true);
  for (const d of S.devs) { const r = RT.d[d.id]; r.net = all.has(d.id); r.exp = ex.has(d.id) && spec(d).k !== 'fw';
    spec(d).ports.forEach((p, i) => { if (p.role === 'mgmt' && RT.link[d.id + '.' + i]) r.mgmt = true; if (p.t === 'sfp' && RT.link[d.id + '.' + i]) r.fast = true; }); }
  for (const s of S.svcs) { s.why = svcWhy(s); if (!s.why) void 0; }
  flows(); LD.heat(RT); OP.calc();
  // a tua empresa usa a tua própria rede: se ela mudou de estado, repete a conta
  if (net0 && N9 < 3 && net0 !== OP.core() + '' + OP.online()) return recompute(N9 + 1);
  { const F = S.devs.filter(d => spec(d).k === 'fw' && RT.d[d.id].net && RT.d[d.id].pw).map(d => spec(d).gbps); RT.fwCap = ISP.link2().length && [0, 1].some(ISP.linked) ? F.reduce((a, b) => a + b, 0) : Math.max(0, ...F); // duas firewalls lado a lado, cada uma com a sua tomada, dividem o trabalho
    RT.fwCap = Math.max(RT.fwCap, S.devs.filter(d => spec(d).k === 'fw' && RT.par[d.id]?.[0] === 'isp' && RT.dn[d.id] > 0 && RT.d[d.id].pw).reduce((a, d) => a + spec(d).gbps, 0)); }
  RT.cap = Math.min(ISP.cap() || .001, RT.fwCap || 99) * 1000; RT.heat = RT.w / 1000 - FAR.kw(); RT.cool = gridOn() ? S.cracs * 7 : 0; RT.cong = RT.mbps > RT.cap || (S.ev.ddos && !S.ev.ddos.blocked);
}
// ---------- Tráfego por cabo e por máquina ----------
export const dayLoad = () => .55 + .45 * Math.sin((S.t / 1440 - .37) * Math.PI * 2);
// a ponta mais lenta manda. As tomadas NET da parede não limitam: quem limita é a firewall
export const linkCap = c => { const E = [c.a, c.b], w = E.find(e => e[0] === 'isp' || e[0] === 'ope'); if (w && portsOf(w[0])[w[1]].t !== 'sfp') return Infinity; return Math.min(...E.map(e => HD.speed(...e))); };
export const mbpsOf = s => s.mbps * (s.k === 'own' ? .15 + .85 * (s.subs / Math.max(1, D.OWN[s.tpl].cap)) : 1);
function flows() { RT.mbps = 0; RT.hot = {}; const k = dayLoad(); const push = (id, m) => { let n = id, g = 0; while (n !== 'isp' && RT.par[n] && g++ < 20) { const [p, c] = RT.par[n]; RT.dn[n] = (RT.dn[n] || 0) + m; RT.flow[c] = (RT.flow[c] || 0) + m; n = p; } };
  for (const s of S.svcs) { if (s.why) continue; const m = mbpsOf(s) * k; RT.mbps += m; if (s.k === 'rack') { const h = S.devs.filter(d => d.rack === s.host && ['server', 'storage'].includes(spec(d).k) && RT.par[d.id]); h.forEach(d => push(d.id, m / h.length)); } else push(s.host, m); }
  for (const c of S.cables) if (RT.flow[c.id] > linkCap(c)) { RT.hot[c.id] = 1; } }
const slow = s => { let n = s.host, g = 0; while (RT.par[n] && g++ < 20) { if (RT.hot[RT.par[n][1]]) return true; n = RT.par[n][0]; } return false; };
// O que se passa com esta máquina e o que fazer
// que cabo falta para a internet chegar a esta máquina
function gap(d) { const seen = new Set([d.id]), q = [d.id]; let fw = null, sw = null; while (q.length) { const id = q.pop(); for (const c of S.cables) { const e = c.a[0] === id ? c.b : c.b[0] === id ? c.a : null; if (!e || seen.has(e[0]) || !DATA(portsOf(e[0])[e[1]] || {})) continue; const o = dev(e[0]); if (!o) continue; seen.add(e[0]); const k = spec(o).k; if (k === 'switch') { sw ||= o; q.push(o.id); } if (k === 'fw') fw = o; } } if (spec(d).k === 'switch') sw = d; if (spec(d).k === 'fw') fw = d; const F = S.devs.filter(o => spec(o).k === 'fw'), ent = o => spec(o).ports.filter(p => p.role === 'wan').map(p => p.n).join(' ou ');
  if (!fw && F.length) return `Falta um cabo entre ${F[0].name} e ${sw ? sw.name : 'esta máquina'}: de uma porta LAN da firewall para ${sw ? 'qualquer porta do switch' : 'a porta ETH1'}.`; if (!fw) return 'Falta uma firewall entre a tomada da internet e o switch.'; if (!RT.d[fw.id]?.pw) return `${fw.name} está sem energia.`; if (!S.cables.some(c => c.a[0] === 'isp' && c.b[0] === fw.id || c.b[0] === 'isp' && c.a[0] === fw.id)) return `Falta o cabo da tomada da internet, na parede, para ${ent(fw)} de ${fw.name}.`; { const k = S.cables.map(c => c.a[0] === 'isp' && c.b[0] === fw.id ? c.a[1] : c.b[0] === 'isp' && c.a[0] === fw.id ? c.b[1] : -1).filter(i => i >= 0); if (k.length && k.every(i => i > 3)) return ISP.on2() ? 'O cabo da sala 2 está ligado, mas falta sinal até aqui.' : OP.r2() ? `A tua rede de ISP está parada: ${OP.res.why}.` : 'Esta tomada é da sala 2 e só recebe a tua própria internet. Ativa-a na sala de controlo, em A minha empresa.'; }
  if ([0, 1].some(i => S.lines[i]?.p === 'own') && !OP.core()) return `A tua rede de ISP está parada: ${OP.res.why}.`; const on = [0, 1].filter(i => S.lines[i]).map(i => portsOf('isp')[ISP.pi(i)]?.n); return `A tomada ligada a ${fw.name} não é a que está ativa. A internet chega em ${on.join(' e ')}.`; }
export function diag(d) {
  const r = RT.d[d.id], sp = spec(d), ps = sp.ports, has = (f) => ps.map((p, i) => f(p) ? cableAt(d.id, i) : null).filter(Boolean); if (!r) return { st: 'ok', m: 'Tudo bem' };
  const bad = (m, f) => ({ st: 'bad', m, f }), warn = (m, f) => ({ st: 'warn', m, f });
  if (d.svc) return warn('Aberta para manutenção', 'Fecha a tampa quando acabares.'); if (d.osT > 0) return warn(d.updg ? 'A atualizar' : 'A instalar o sistema', 'Espera uns segundos.');
  if (sp.isp && r.pw) return { st: 'ok', m: 'A falar com as máquinas do ISP' };
  if (sp.op && r.pw) { const R0 = OP.res; if (sp.k === 'rtr') return R0.up ? { st: 'ok', m: 'BGP de pé' } : warn('Sem trânsito', 'Vê o que falta na sala de controlo, em Fornecedores.'); if (sp.k === 'bng') return R0.bg === d.id ? { st: 'ok', m: `${Math.round(OP.total())} assinantes` } : warn('Sem ligação ao router', 'Liga UP do BNG a DN do router.'); const n = Object.values(R0.ar).filter(z => z.olt === d.id && !z.why).length; return n ? { st: 'ok', m: `${n} ${n > 1 ? 'bairros acesos' : 'bairro aceso'}` } : warn('Nenhum bairro aceso', 'Vê o que falta na sala de controlo, em Fibra nos bairros.'); }
  if (sp.k === 'ups') return r.inp ? { st: 'ok', m: 'A carregar da rede' } : !has(p => p.t === 'plug').length ? bad('Sem ligação à eletricidade', 'Liga a ficha IN a uma tomada do quadro.') : warn(d.batt > .001 ? 'A gastar bateria' : 'Bateria vazia', 'O quadro está sem luz.');
  if (d.off) return bad('Desligada no botão', 'Vai lá e carrega em B.'); const pc = has(p => p.t === 'c14');
  if (r.dpsu && !r.plugged) return bad('Fonte avariada', 'Vai lá, carrega em E e troca-a.'); if (!r.plugged) return pc.length ? bad('Tem cabo mas não chega energia', gridOn() ? 'A régua não está ligada ao quadro, ou o circuito disparou.' : 'Falhou a luz. Uma UPS segurava-a.') : bad('Sem cabo de energia', 'Liga PSU1 a uma tomada da régua A.');
  if (d.crash) return bad('Bloqueada', r.mgmt ? 'Reinicia-a daqui.' : 'Reinicia-a no botão, ou manda um técnico.'); if (d.dead) return bad('Perdeu os dados', 'Troca os discos e repõe as cópias em Backups.'); if (sp.k === 'server' && d.os !== 1) return bad('Sem sistema', 'Instala-o em Servidores.');
  const net = has(DATA); if (!r.net) { if (![0, 1].some(ISP.linked)) { const L = S.lines.filter(l => l?.down > 0); if (L.length) return bad(`${ISP.prov(L[0].p).name} está em baixo`, 'Espera que voltem, ou contrata um segundo operador em Internet.'); } if (!net.length) return bad('Sem cabo de rede', sp.k === 'fw' ? 'Liga a WAN1 à entrada da Internet.' : 'Liga uma porta de rede a um switch.'); const b = net.find(c => c.bad); if (b) return bad('Cabo de rede avariado', 'Troca o cabo, ou espera pelo técnico.'); if (RT.wrongFw === d.id) return bad('Internet ligada ao lado errado', 'O cabo da Internet tem de entrar na porta WAN, não na LAN.'); const c = net[0], o = c.a[0] === d.id ? c.b : c.a; if (o[0] !== 'isp' && !RT.d[o[0]]?.pw) return bad('Cabo ligado, mas sem sinal', `${label(o[0])} está sem energia.`); return bad('Tem sinal, mas a internet não chega', gap(d)); }
  if (d.br?.length) return warn(`${HD.NAME[d.br[0].k](d.br[0])} avariada`, 'Vai lá, carrega em E e troca a peça.');
  { const w = IP.why(d); if (w) return bad('Está ' + w, IP.fix(d) + ' Corrige em Endereços.'); }
  const i = (d.disks || []).findIndex(k => k && !k.ok); if (i >= 0) return warn(`Disco ${i + 1} avariado`, 'Troca-o antes que morra outro.'); const h = net.find(c => RT.hot[c.id]); if (h) return warn('Cabo de rede no limite', 'Passa para fibra, põe transceivers mais rápidos nas duas pontas, ou divide os serviços.'); if (r.exp && sp.k !== 'switch') return warn('Sem firewall à frente', 'Liga-a a um switch que esteja depois da firewall.'); if (sp.k === 'server' && LD.real(d) > 1) return warn('Processador no limite', 'Muda um cliente para outra máquina.'); if (needUpd(d)) return warn('Atualizações em atraso', 'Atualiza em Servidores: fica uns segundos parada.'); return { st: 'ok', m: 'Tudo bem' }; }
export const needUpd = d => spec(d).k === 'server' && d.os === 1 && S.day - (d.upd || S.day) >= 7;
function hostWhy(d) { const r = RT.d[d.id]; if (d.svc) return `${d.name} aberto para manutenção`; if (d.fault) return `${d.name} avariado, tem de ir à oficina`; if (d.off) return `${d.name} está desligado no botão`; if (!r.pw) return r.dpsu ? `${d.name} com a fonte avariada` : `${d.name} sem energia`; if (d.updg) return `${d.name} a atualizar`; if (d.crash) return `${d.name} bloqueou, precisa de reiniciar`; if (spec(d).k === 'server' && d.os !== 1) return `${d.name} sem sistema instalado`; if (d.dead) return `${d.name} perdeu os dados`; if (!r.net) return `${d.name} sem internet`; const w = IP.why(d); return w ? `${d.name} ${w}` : ''; }
export { hostWhy };
function svcWhy(s) {
  if (s.mv && !s.mv.live) return 'a mudar de máquina';
  if (s.lost) return s.rst > 0 ? 'a repor a cópia de segurança' : 'dados perdidos, falta repor';
  if (s.k === 'rack') { const ds = S.devs.filter(d => d.rack === s.host && ['server', 'storage'].includes(spec(d).k)); if (!ds.length) return 'rack vazio'; for (const d of ds) { const w = hostWhy(d); if (w) return w; } return ''; }
  const d = dev(s.host); if (!d) return 'equipamento removido'; const w = hostWhy(d); if (w) return w;
  if (s.port && !RT.d[d.id].exp && !S.fw[s.port]) return `porta ${s.port} fechada na firewall`; return '';
}

// ---------- Verificação dos pedidos ----------
const ck = (ok, t) => ({ ok: !!ok, t });
export const checks = (q, id, cfg) => { const c = checks0(q, id, cfg); if (q.ops) c.push(ck(ISP.two(), 'Dois operadores de internet ligados, NET1 e NET2')); return c; };
function checks0(q, id, cfg = {}) {
  if (!id) return [ck(false, 'Escolher onde instalar')];
  if (q.k === 'vps') { const d = dev(id), c = capacity(d); return [ck(!hostWhy(d), hostWhy(d) || `${d.name} pronto`), ck(cfg.cpu >= q.cpu, `Pelo menos ${q.cpu} vCPU`), ck(cfg.ram >= q.ram, `Pelo menos ${q.ram} GB de RAM`), ck(cfg.disk >= q.disk, `Pelo menos ${q.disk} GB de disco`), ck(cfg.os === q.os, `Sistema: ${q.os}`), ck(c.cpu >= cfg.cpu && c.ram >= cfg.ram && c.disk >= cfg.disk, 'Cabe no servidor')]; }
  const dual = d => { const s = RT.d[d.id].src; return s.some(x => x.live && x.side === 'A') && s.some(x => x.live && x.side === 'B'); };
  if (q.k === 'rack') { const ds = S.devs.filter(d => d.rack === id), k = x => ds.filter(d => spec(d).k === x), sv = k('server').filter(d => cpuOf(d) >= 32), hs = [...sv, ...k('storage')];
    return [ck(!ds.some(d => usage(d.id).n || exclusive(d) || S.bk.host === d.id), 'Rack sem serviços de outros clientes'), ck(sv.length >= q.n, `${q.n} servidores de 32+ núcleos (tens ${sv.length})`), ck(k('switch').length, 'Switch próprio no rack'), ...(q.tb ? [ck(k('storage').reduce((a, d) => a + tbOf(d), 0) >= q.tb, `${q.tb} TB úteis de storage`)] : []), ck(hs.length && hs.every(d => !hostWhy(d)), 'Tudo ligado, com sistema e com internet'), ck(hs.length && hs.every(d => !RT.d[d.id].exp), 'Atrás de uma firewall'), ck(hs.length && hs.every(dual), 'Cada máquina ligada à régua A e à B'), ck(hs.length && hs.every(d => RT.d[d.id].src.some(x => x.ups)), 'Protegido por UPS')]; }
  if (q.k === 'lan') { const d = dev(id); return [ck(!hostWhy(d), hostWhy(d) || `${d.name} a passar a rede`)]; }
  const d = dev(id), base = [ck(!hostWhy(d), hostWhy(d) || `${d.name} pronto`), ck(!usage(id).n && !exclusive(d) && S.bk.host !== id, 'Máquina livre')];
  if (q.k === 'ded') return [...base, ck(cpuOf(d) >= q.cpu, `${q.cpu}+ núcleos (tem ${cpuOf(d)})`), ck(ramOf(d) >= q.ram, `${q.ram}+ GB de RAM (tem ${ramOf(d)})`), ck(tbOf(d) >= q.tb, `${q.tb}+ TB úteis (tem ${tbOf(d)})`)];
  if (q.k === 'stor') return [...base, ck(tbOf(d) >= q.tb, `${q.tb} TB úteis (tem ${tbOf(d)})`), ck(d.raid === 6, 'RAID 6'), ck(RT.d[id].fast, 'Ligado por fibra SFP+')];
  if (q.k === 'ia') return [...base, ck(spec(d).gpu, 'Servidor com GPUs'), ck(dual(d), 'Régua A e régua B'), ck(RT.d[id].fast, 'Ligado por fibra SFP+')];
  return [];
}
export function deliver(q, host, extra = {}) {
  if (q.k === 'code') { S.reqs = S.reqs.filter(x => x !== q); S.done++; S.rep = Math.min(5, S.rep + .1); pay(q.once); CL.delivered(q); dirty = true; say(`${q.who} recebeu o código e pagou ${q.once} €.`, 'good'); cbs.sound('cash'); return; }
  const s = { id: nid('v'), k: q.k, client: q.who, name: extra.name || q.subj, host, pay: q.pay, sat: 80, up: 0, tot: 0, sla: q.sla, s0: S.day, s1: Math.round(S.t), sd: 0, mbps: { vps: 15, app: 30, ded: 120, stor: 250, rack: 900, ia: 600, lan: 60 }[q.k], tb: q.k === 'ded' ? q.tb : 0, till: S.day + 5 + Math.floor(Math.random() * 5), ...extra };
  S.svcs.push(s); CL.delivered(q, s); S.reqs = S.reqs.filter(x => x !== q); S.done++; S.rep = Math.min(5, S.rep + .12); pay(q.pay); const before = level(); dirty = true; recompute();
  say(`${q.who} está online. Recebeste ${q.pay} € de instalação.`, 'good'); cbs.sound('cash');
  if (D.LEVEL_AT.includes(S.done) && S.done) say(`Subiste de nível: ${D.LEVEL_NAME[level()]}. Há novos pedidos e serviços.`, 'good');
  return s;
}
export function launchOwn(tpl, host) { const o = D.OWN[tpl]; S.svcs.push({ id: nid('v'), k: 'own', tpl, name: o.name, host, cpu: o.cpu, ram: o.ram, disk: o.disk, port: o.port, mbps: o.mbps, subs: 0, feats: [], price: o.price, sat: 80, up: 0, tot: 0 }); dirty = true; say(`${o.name} lançado.`, 'good'); }
export function endSvc(s) { if (s.pb) S.pb = S.pb.filter(p => p.v !== s.id); IP.release(s); S.svcs = S.svcs.filter(x => x !== s); dirty = true; }

// ---------- Compras e montagem ----------
export function buy(t, n = 1) { const it = t === 'rack' ? D.RACK : D.DEV[t] || D.PARTS[t]; const c = it.price * n; if (S.money < c) { say('Não tens dinheiro que chegue.', 'bad'); return; } pay(-c); if (D.PARTS[t]) S.stock[t] += n; else for (let i = 0; i < n; i++) SG.arrive({ type: t }); cbs.sound('cash'); cbs.rebuild(); say(D.PARTS[t] ? `${n}× ${it.name} no teu cinto de ferramentas.` : SG.byCar() ? `${it.name} a caminho.` : `${it.name} chegou à zona de entregas.`, 'good'); }
export function buyUp(k) { if (k === 'crac' && S.cracs >= cracMax()) return say('Aqui não cabe mais ar condicionado.', 'bad'); const cost = D.UPG[k].price; if (cost == null || S.money < cost) return say('Não tens dinheiro que chegue.', 'bad'); pay(-cost); if (k === 'crac' && S.cracs < cracMax()) S.cracs++; if (k === 'gen') S.gen = true; dirty = true; cbs.sound('cash'); cbs.rebuild(); say('Melhoria instalada.', 'good'); }
export function newDev(type) { const sp = D.DEV[type], pre = { rtr: 'RT', bng: 'BNG', olt: 'OLT', tape: 'BKP', kvm: 'CON', switch: 'SW', fw: 'FW', server: 'SRV', storage: 'STO', ups: 'UPS' }[sp.k]; let n = 1; while (S.devs.some(d => d.name === pre + '-' + n)) n++; const d = { id: nid('d'), type, name: pre + '-' + n }; if (sp.bays) { d.disks = Array(sp.bays).fill(null); if (sp.k === 'server') { d.disks[0] = { t: 'ssd', ok: true }; d.disks[1] = { t: 'ssd', ok: true }; } } if (sp.k === 'storage') d.raid = 6; if (sp.big) for (let i = 0; i < 8; i++) d.disks[i] = { t: sp.big, ok: true }; if (type === 'fl') d.raid = 5; if (sp.wh) d.batt = 1; return d; }
export const freeU = (rack, u, n) => u >= 1 && u + n - 1 <= 42 && !S.devs.some(d => d.rack === rack && u < d.u + spec(d).u && d.u < u + n);

// ---------- Tempo ----------
export function reboot(d) { d.off = false; d.crash = false; d.bootT = 3; dirty = true; }
let acc = 0, hourAcc = 0;
export function step(dt) {
  const m = dt * MIN_PER_S, t0 = S.t; S.t += m; SG.road(dt); acc += dt; hourAcc += m;
  if (S.t >= DAY) { S.t -= DAY; S.day++; S.hist.push({ d: S.day - 1, i: Math.round(S.today.in), o: Math.round(S.today.out), n: S.svcs.length }); if (S.hist.length > 14) S.hist.shift(); S.today = { in: 0, out: 0 }; SG.newDay(); J.newJunk(6); if (S.day % 2) newCands(); rivalDay(); J.daily(); CL.daily(); LD.daily(); }
  for (const d of S.devs) { if (d.osT > 0) { d.osT -= dt * E.PCS[S.pcl].k; if (d.osT <= 0) { const u = d.updg; delete d.updg; d.os = 1; d.osT = 0; d.upd = S.day; dirty = true; say(u ? `${d.name} atualizado.` : `Sistema instalado no ${d.name}.`, 'good'); } }
    if (spec(d).k === 'ups' && RT.d[d.id]) { const r = RT.d[d.id]; if (r.inp) d.batt = Math.min(1, d.batt + m / 600); else if (d.batt > 0) { d.batt = Math.max(0, d.batt - upsLoad(d) * m / 60 / spec(d).wh); if (!d.batt) { dirty = true; say(`A bateria do ${d.name} acabou.`, 'bad'); } } } }
  for (const s of S.svcs) if (s.rst > 0) { s.rst -= dt * E.PCS[S.pcl].k; if (s.rst <= 0) { s.rst = 0; s.lost = false; stat('rest'); s.sat = Math.min(100, s.sat + 12); dirty = true; say(`${s.client || s.name}: dados repostos com a cópia do dia ${s.bkD}.`, 'good'); } }
  if (S.t >= 180 && S.bk.day !== S.day) { S.bk.day = S.day; if (S.bk.host) backup(); }
  if (S.ev.cut) { const g = gridOn(); S.ev.cut -= m; S.ev.cutT += m; if (S.svcs.some(s => s.why)) S.ev.lost = 1; if (S.ev.cut <= 0) { S.ev.cut = 0; if (!S.ev.lost && S.svcs.length > 2) stat('dark'); S.ev.lost = 0; say('A luz voltou.', 'good'); dirty = true; } else if (g !== gridOn()) { dirty = true; say('O gerador arrancou.', 'good'); } }
  WK.tick(m); LD.tick(dt, m); OP.tick(m); SG.tick(m, t0 > S.t ? -1 : t0); J.tick(m, SG.open() ? m * 3 : 0); if (!SG.prim()) ISP.tick(m); if (acc > .5) { acc = 0; dirty = true; }
  FAR.tick(m); if (dirty) recompute();
  const heat = Math.max(0, RT.w / 1000 - FAR.kw()), cool = gridOn() ? S.cracs * 7 : 0; const tgt = 20 + 5 * Math.min(1, heat / Math.max(cool, .1)) + Math.max(0, heat - cool) * 4 + (S.ev.heat > 0 ? 3 : 0); S.temp += (tgt - S.temp) * Math.min(1, m / 120); RT.heat = heat; RT.cool = cool; if (S.ev.heat > 0) S.ev.heat -= m;
  while (hourAcc >= 60) { hourAcc -= 60; hour(); }
  if (SG.open()) S.nextReq -= m * 3 * (S.svcs.some(s => s.tpl === 'site' && s.k === 'own' && !s.why) ? 1.35 : 1) * (.6 + S.rep / 6); if (S.nextReq <= 0 && S.tut >= 7) { const pc = BZ.KW[S.biz.pace], rain = S.biz.rain > 0; S.nextReq = rain ? 25 + Math.random() * 45 : (220 + Math.random() * 260) / Math.max(.2, pc); if (rain) S.biz.rain--; if (pc && canReq() && (rain || S.reqs.length < [0, 4, 7, MAXR][S.biz.pace])) addReq(); }
  if (S.tut >= 10 || S.done >= 3) { S.nextEv -= m; if (S.nextEv <= 0) { S.nextEv = 900 + Math.random() * 1100; event(); } }
}
const upsLoad = d => { let w = 0; const seen = new Set(); const walk = id => { for (const i of (RT.upsLoad[id] || [])) { if (seen.has(i)) continue; seen.add(i); const x = dev(i); if (x) { w += watts(x) / Math.max(1, RT.d[i].psu.filter(Boolean).length); } } };
  // equipamentos ligados às réguas alimentadas por esta UPS
  for (const x of S.devs) if (RT.d[x.id].pw && x !== d) RT.d[x.id].src.forEach(() => 0); walk(d.id);
  for (const c of S.cables) for (const [e, o] of [[c.a, c.b], [c.b, c.a]]) if (e[0] === d.id && o[0].includes(':')) for (const c2 of S.cables) for (const [e2, o2] of [[c2.a, c2.b], [c2.b, c2.a]]) if (e2[0] === o[0] && !o2[0].includes(':') && o2[0] !== d.id) { const x = dev(o2[0]); if (x && RT.d[x.id].pw && !seen.has(x.id)) { seen.add(x.id); w += watts(x) / Math.max(1, RT.d[x.id].psu.filter(Boolean).length); } } return Math.max(w, 30); };
export { upsLoad };
// ---------- Equipa ----------
export const comfort = () => Math.max(0, Math.min(60, WK.comfort() + S.furn.reduce((a, f) => a + (E.FURN[f.type].c || 0), 0) + (S.cat?.st && S.cat.food > 0 ? 6 : 0) + 2 * (S.retro || []).filter(o => o.st > 2).length) - 4 * Math.min(12, S.mess.reduce((a, m) => a + (m.s ?? 1), 0))), recMax = () => S.stage > 2 ? S.furn.filter(f => f.type === 'recep' && !f.l).length : 0, FIXED = p => p.role === 'rep' || p.role === 'rec' || p.role === 'gua', staffMax = () => S.stage < 3 ? SG.st().staff + (S.stage === 2 ? 2 + (WK.has('esc') ? 2 : 0) : 0) : 6 + S.furn.filter(f => f.type === 'ws').length, supp = () => S.staff.filter(p => p.role === 'sup').reduce((a, p) => a + p.sk, 0), pace = p => (.7 + .15 * p.sk) * (1 + comfort() / 100);
export function newCands() { const used = S.staff.map(p => p.name), pool = E.PEOPLE.filter(n => !used.includes(n)).sort(() => Math.random() - .5); S.cands = Object.keys(E.ROLES).flatMap(r => [r, r]).map((role, i) => { const sk = 1 + Math.floor(Math.random() * Math.min(5, 3 + level() * .5)); return { id: nid('e'), role, sk, xp: 0, name: pool[i] || E.moreName(i), wage: Math.round(E.ROLES[role].wage * (.7 + .3 * sk)), look: Math.floor(Math.random() * 1e6) }; }); }
export function staffXp(p) { p.xp++; if (p.sk < 5 && p.xp >= p.sk * 6) { p.xp = 0; p.sk++; say(`${p.name} ganhou experiência: nível ${p.sk}.`, 'good'); } }
// proposta trazida pelo negociador
export function salesBack(p) { if (!canReq()) return; const co = D.R(E.COMPANIES); staffXp(p); if (Math.random() > .4 + .09 * p.sk + S.rep * .03) return say(`${p.name} visitou ${co}, mas não fecharam negócio.`); let q; do q = D.makeRequest(level()); while (q.k === 'code'); const old = q.who; q.who = co; q.txt = q.txt.split(old).join(co); q.subj = q.subj.split(old).join(co); CL.assign(q, { fixed: 1 }); q.pay = Math.round(q.pay * (1.12 + .06 * p.sk)); q.via = p.name; q.exp = 3600; q.id = nid('q'); IP.require(q); S.reqs.push(q); say(`${p.name} fechou com ${co}: ${q.subj}, a ${q.pay} € por dia.`, 'good'); cbs.sound('mail'); }
export const featCap = 6, featsLeft = s => Object.keys(E.FEATS).filter(f => !(s.feats || []).includes(f)).slice(0, 8);
export function addFeat(s, f, by) { s.feats ||= []; if (s.feats.includes(f) || s.feats.length >= featCap) return false; s.feats.push(f); dirty = true; say(`${s.name} tem uma função nova: ${E.FEATS[f].name}${by ? `, feita por ${by}` : ''}.`, 'good'); return true; }
export function nego(q, up) { if (q.neg) return 'Já negociaste este pedido.'; q.neg = 1; const p = .95 - up * 2.2 + (S.rep - 2.5) * .12 + ((CL.by(q.p)?.tr ?? 2.5) - 2.5) * .08; if (Math.random() < p) { q.pay = Math.round(q.pay * (1 + up)); if (q.once) q.once = Math.round(q.once * (1 + up)); say(`${q.who} aceitou pagar mais ${Math.round(up * 100)}%.`, 'good'); } else if (Math.random() < up * 1.6) { S.reqs = S.reqs.filter(x => x !== q); say(`${q.who} achou caro e foi embora.`, 'bad'); } else say(`${q.who} não aceitou, mas mantém a proposta inicial.`); }
// a lista tem um limite: cheia ou fechada, não entra mais nenhum, venha de onde vier
export const MAXR = 10, canReq = () => !S.biz.shut && S.reqs.length < MAXR;
export function addReq(first) { if (!first && !canReq()) return; const q = IP.require(!first && S.done > 4 && Math.random() < .2 ? IP.lan() : D.makeRequest(level(), first)); if ((q.k === 'rack' || q.k === 'ia') && Math.random() < .4) { q.ops = 1; q.txt += ' Exigimos ligação por dois operadores de internet diferentes.'; q.pay = Math.round(q.pay * 1.15); } q.id = nid('q'); q.exp = first ? 99999 : S.biz.pace < 2 ? 4200 : 2000; CL.assign(q, { first }); if (!first) LD.offer(q); S.reqs.push(q); (first || S.biz.pace > 1 ? say : note)(q.mem ? `${q.who} voltou a procurar-te: ${q.subj}` : `Novo pedido: ${q.subj}`, 'mail'); cbs.sound('mail'); return q; }
export const acK = () => !S.cracs ? 1 : S.stage === 3 && WK.has('free') ? 1.14 : 1.35;
function hour() { FAR.hour(); HD.hour(); VP.hour(); CL.hour(); LD.hour(); OP.hour();
  if (!SG.prim()) ISP.hour(); BZ.hour(); HS.hour(); if (Math.random() < .004 * S.staff.length) { const t = D.R(S.wcs); if (!t.k) { t.k = 1; t.c = Math.max(t.c, 3); say('Alguém da equipa entupiu uma sanita e saiu de fininho.', 'bad'); } } pay(-(rent() + ISP.total()) / 24); pay(-RT.w * acK() / 1000 * .3); pay(-wages() / 24);
  for (const s of [...S.svcs]) { s.tot++; const jam = RT.cong || (s.k !== 'rack' && (slow(s) || LD.lag(s))), sup = supp(), ok = !s.why && !jam; if (!s.why) s.up++; const exp = s.k !== 'rack' && RT.d[s.host]?.exp;
    s.sat = Math.max(0, Math.min(100, s.sat + (s.why ? -4.5 * (1 - sup * .07) : jam ? -1.5 : exp ? -.4 : .8 + sup * .15 + (dev(s.host)?.prof === 'rapido' ? .5 : 0))));
    if (s.k === 'own') { const o = { ...D.OWN[s.tpl] }, nf = (s.feats || []).length; o.cap *= 1 + .2 * nf; o.price *= 1 + .1 * nf; if (o.cap) { const pf = Math.max(0, 1.6 - .6 * s.price / o.price); const tgt = o.cap * pf * (.4 + S.rep / 8) * (s.sat / 100); s.subs += (tgt - s.subs) * (tgt > s.subs ? .035 : .08); if (!s.why) pay(s.subs * s.price / 24); } }
    else { if (!s.why) pay(payOf(s) / 24); if (s.plan && churn(s)) { CL.left(s, 'moved'); endSvc(s); continue; } if (s.sat <= 0) { CL.left(s, 'fail'); endSvc(s); S.lost++; S.rep = Math.max(0, S.rep - .4); say(`${s.client} fartou-se das falhas e cancelou.`, 'bad'); } } if (ok && Math.random() < .1) S.rep = Math.min(5, S.rep + .004); }
  for (const q of [...S.reqs]) { q.exp -= 60; if (q.exp <= 0) { S.reqs = S.reqs.filter(x => x !== q); note(`O pedido de ${q.who} expirou.`); } }
  for (const d of S.devs) { const bad = (d.disks || []).filter(k => k && !k.ok).length; if (bad) { d.degr = (d.degr || 0) + 1; const tol = d.raid === 6 ? 2 : 1; const n = d.disks.filter(Boolean).length; if (!d.dead && (bad > tol || n <= 1)) { d.dead = true; dirty = true; lose(d); say(`${d.name} perdeu dados: morreram discos a mais.${S.svcs.some(s => s.lost && s.bkD && s.host === d.id) ? ' Troca os discos e repõe as cópias no PC.' : ''}`, 'bad'); } else if (d.degr === 36 && !d.dead) { const g = d.disks.find(k => k && k.ok); if (g) { g.ok = false; dirty = true; say(`Mais um disco avariado no ${d.name}.`, 'bad'); } } } else d.degr = 0; }
  market();
  if (S.temp > 34) { const v = S.devs.filter(d => FAR.near(d) && spec(d).k === 'server' && RT.d[d.id].pw && !d.crash); if (v.length) { const d = v[Math.floor(Math.random() * v.length)]; d.crash = true; dirty = true; say(`${d.name} bloqueou com o calor (${S.temp.toFixed(0)} °C).`, 'bad'); } }
  if (S.ev.ddos && --S.ev.ddos.h <= 0) { S.ev.ddos = null; say('O ataque parou.', 'good'); dirty = true; }
  if (S.ev.trip && --S.ev.tripH <= 0) { S.ev.trip = null; dirty = true; say('O quadro elétrico foi rearmado.', 'good'); }
}
// ---------- Cópias de segurança ----------
export const canBk = s => ['vps', 'app', 'own', 'ded'].includes(s.k), sizeOf = s => s.disk || (s.tb || 0) * 1000;
export const bkUsed = () => S.svcs.reduce((a, s) => a + (s.bkD ? sizeOf(s) : 0), 0);
export const bkFresh = s => s.bkOn && s.bkD && S.day - s.bkD <= 2 && s.host !== S.bk.host;
export const payOf = s => s.pay * (bkFresh(s) ? 1.12 : 1);
export const bkHosts = () => S.devs.filter(d => ['server', 'storage', 'tape'].includes(spec(d).k) && !exclusive(d));
export function setBk(id) { if (S.bk.host === (id || null)) return; for (const s of S.svcs) s.bkD = 0; S.bk.host = id || null; dirty = true; }
export function backup() { const d = dev(S.bk.host); if (!d) { S.bk.host = null; return; } const w = hostWhy(d); if (w) return say(`As cópias desta noite falharam: ${w}.`, 'bad'); let n = 0, miss = 0;
  for (const s of S.svcs) { if (!s.bkOn || !canBk(s) || s.lost) continue; if (!s.bkD && capacity(d).disk < sizeOf(s)) { miss++; continue; } s.bkD = S.day; n++; } dirty = true;
  if (miss) say(`${miss} serviço(s) sem cópia: falta disco no ${d.name}.`, 'bad'); if (n) say(`Cópias feitas: ${n} serviço(s) guardado(s) no ${d.name}.`, 'good'); }
export function restore(s, host) { if (!s.bkD) return 'Não há cópia deste serviço.'; const b = dev(S.bk.host); if (!b || hostWhy(b)) return 'A máquina das cópias não está a funcionar.'; const d = dev(host); if (hostWhy(d)) return hostWhy(d) + '.'; if (host !== s.host) { const c = capacity(d); if (exclusive(d) || s.k === 'ded' || c.cpu < s.cpu || c.ram < s.ram || c.disk < s.disk) return 'Não cabe nesse servidor.'; s.host = host; } s.rst = 4 + Math.min(8, sizeOf(s) / 400); dirty = true; return ''; }
export function scratch(s) { s.lost = false; s.sat = Math.max(8, s.sat - 45); if (s.k === 'own') s.subs *= .3; S.rep = Math.max(0, S.rep - .25); dirty = true; say(`${s.client || s.name} recomeçou do zero, sem os dados antigos.`, 'bad'); }
function lose(d) { for (const s of S.svcs) if (s.host === d.id) { s.lost = true; s.rst = 0; } if (S.bk.host === d.id) { for (const s of S.svcs) s.bkD = 0; say('As cópias de segurança também se perderam.', 'bad'); } }
export function event(force) {
  const L = level(), W = { disk: 5, crash: 5, cable: .4, cut: 2, ddos: 3, heat: 2, trip: 2, oops: 2, ip: 2, hw: 1.1, part: 5 }, srv = S.devs.filter(d => FAR.near(d) && spec(d).k === 'server' && RT.d[d.id]?.pw && !d.crash), pool = ['disk', 'crash', 'cable']; if (L >= 1) pool.push('cut', 'ddos', 'heat'); if (S.day > 2 && S.done > 3) pool.push('ip', 'hw'); if (S.done > 1) pool.push('part'); if (L >= 2) pool.push('trip', 'cut', 'disk'); if (L >= 1 && S.svcs.some(s => s.bkOn) || L >= 2) pool.push('oops');
  const wt = [...new Set(pool)], sum = wt.reduce((a, k) => a + W[k], 0); let z = Math.random() * sum, e = force || wt.find(k => (z -= W[k]) < 0) || 'disk';
  if (e === 'disk') { const ds = S.devs.filter(d => FAR.near(d) && d.disks?.filter(k => k?.ok).length > 1 && !d.disks.some(k => k && !k.ok)); if (!ds.length) return; const d = D.R(ds), k = D.R(d.disks.filter(k => k?.ok)); k.ok = false; say(`Disco avariado no ${d.name}, baia ${d.disks.indexOf(k) + 1}. Procura a luz laranja.`, 'bad'); }
  if (e === 'hw') FX.breakDev(); if (e === 'part') HD.breakPart();
  if (e === 'oops') { const v = S.svcs.filter(s => ['vps', 'app'].includes(s.k) && !s.why); if (v.length) { const s = D.R(v); s.lost = true; say(`${s.client} apagou tudo sem querer e pede ajuda. Repõe a cópia na app Backups do PC.`, 'bad'); cbs.sound('mail'); } }
  if (e === 'crash' && srv.length) { const wts = srv.flatMap(d => Array(needUpd(d) ? 9 : d.prof === 'seguro' ? 1 : 3).fill(d)), d = D.R(wts); if (!force && d.prof === 'seguro' && Math.random() < .5) return; d.crash = true; say(`${d.name} bloqueou. Reinicia-o no botão${RT.d[d.id].mgmt ? ' ou pelo PC (tem IPMI)' : ''}.`, 'bad'); }
  if (e === 'cable') { const cs = S.cables.filter(c => !c.bad && FAR.site(c.a) === 1 && RT.link[c.a.join('.')]); if (!cs.length) return; const c = D.R(cs); c.bad = true; say(`Um cabo de rede avariou entre ${label(c.a[0])} e ${label(c.b[0])}. Troca-o.`, 'bad'); }
  if (e === 'cut') { S.ev.cut = 120 + Math.random() * 180; S.ev.cutT = 0; say('Falhou a luz na rua!', 'bad'); }
  if (e === 'trip') { S.ev.trip = Math.random() < .5 ? 'A' : 'B'; S.ev.tripH = 5; say(`Disparou o circuito ${S.ev.trip}. Só quem tem fonte dupla se aguenta.`, 'bad'); }
  if (e === 'ddos') { const auto = S.devs.some(d => d.type === 'fw2' && RT.d[d.id].net); S.ev.ddos = { h: 10, blocked: auto, ip: `203.0.113.${D.ri(2, 250)}`, others: [`198.51.100.${D.ri(2, 250)}`, `192.0.2.${D.ri(2, 250)}`] }; say(auto ? 'Ataque DDoS travado pela Muralha 900.' : 'Estamos a ser atacados (DDoS)! Bloqueia o endereço na app Firewall do PC.', auto ? 'good' : 'bad'); }
  if (e === 'ip') IP.mess();
  if (e === 'heat') { S.ev.heat = 900; say('Onda de calor lá fora. Atenção à temperatura da sala.'); }
  dirty = true;
}
export const income = () => S.svcs.reduce((a, s) => a + (s.why ? 0 : s.k === 'own' ? s.subs * s.price : payOf(s)), 0) + BZ.income() + OP.income();
export const costs = () => rent() + OP.cost() + ISP.total() + (RT.w || 0) * acK() / 1000 * .3 * 24 + wages();
export const wages = () => S.staff.reduce((a, p) => a + p.wage, 0);
function alerts0() {
  const a = []; if (S.ev.cut) a.push(gridOn() ? 'Falha de luz, gerador a trabalhar' : 'Falha de luz'); S.lines.forEach((l, i) => { if (l?.down > 0) a.push(`${ISP.prov(l.p).name} em baixo (NET${i + 1})`); }); if (S.ev.trip) a.push('Circuito ' + S.ev.trip + ' em baixo'); if (S.ev.ddos && !S.ev.ddos.blocked) a.push('Ataque DDoS em curso'); if (S.temp > 29) a.push(`Sala a ${S.temp.toFixed(0)} °C`); if (RT.mbps > RT.cap) a.push('Internet no limite');
  for (const d of S.devs) { const r = RT.d[d.id]; if (!r) continue; if (d.crash) a.push(d.name + ' bloqueado'); if (d.fault) a.push(d.name + ' avariado: leva-o à oficina'); const i = (d.disks || []).findIndex(k => k && !k.ok); if (i >= 0) a.push(`${d.name}: disco ${i + 1} avariado`); for (const b of d.br || []) a.push(`${d.name}: ${HD.NAME[b.k](b).toLowerCase()} ${b.out ? 'por montar' : 'avariada'}`); if (d.dead) a.push(d.name + ': dados perdidos'); if (spec(d).k === 'server' && r.exp) a.push(d.name + ' sem firewall à frente'); }
  VP.alerts(a); LD.alerts(a); OP.alerts(a); FAR.alerts(a);
  for (const c in RT.hot) { const k = S.cables.find(x => x.id === c); if (k) a.push(`Cabo no limite: ${label(k.a[0])} ↔ ${label(k.b[0])}`); } for (const c of S.cables) if (c.bad) a.push(`Cabo avariado: ${label(c.a[0])} ↔ ${label(c.b[0])}`); return [...new Set(a)];
}
// a causa de um serviço estar parado: sobe da máquina até ao que falhou mesmo
export function cause(s) { const d = s.k === 'rack' ? S.devs.find(d => d.rack === s.host && ['server', 'storage'].includes(spec(d).k) && hostWhy(d)) : dev(s.host); if (!d) return [s.why === 'equipamento removido' ? 'Máquina fora do rack' : s.why, '']; const w = hostWhy(d); if (!w) return [s.why, '']; const fr = FAR.far(d), r = RT.d[d.id], pw = r?.pw; if (fr && S.dc2.pw > 0) return [`${FAR.NAME} sem luz`, FAR.NAME]; if (fr && !FAR.net() && w.endsWith('sem internet')) return [FAR.fibre() ? `A tua rede de ISP parou: ${OP.res.why}` : 'Fibra cortada entre os dois edifícios', FAR.fibre() ? `${FAR.NAME} sem internet` : 'Fibra cortada']; if (!fr && !gridOn() && !pw) return ['Falha de luz', 'Falha de luz']; if (!w.endsWith('sem internet')) return [w, d.name];
  const st = o => o.fault ? 'avariado' : o.off ? 'desligado no botão' : o.crash ? 'bloqueado' : !RT.d[o.id]?.pw ? 'sem energia' : '', L = S.devs.filter(o => FAR.far(o) === fr && ['fw', 'switch'].includes(spec(o).k)), b = L.filter(o => spec(o).k === 'fw').find(st) || L.find(st); if (b) return [`${b.name} ${st(b)}`, b.name];
  if (!fr) { const U = [0, 1].filter(i => S.lines[i]); if (U.length && !U.some(ISP.up)) { const l = S.lines[U[0]]; return l.p === 'own' ? [`A tua rede de ISP parou: ${OP.res.why}`, 'A tua empresa ficou sem'] : [`${ISP.prov(l.p).name} em baixo`, ISP.prov(l.p).name]; } } const c = S.cables.find(c => c.bad && [c.a, c.b].some(e => L.some(o => o.id === e[0]) || e[0] === d.id)); return c ? [`Cabo avariado entre ${label(c.a[0])} e ${label(c.b[0])}`, 'Cabo avariado'] : [w, d.name]; }
// uma linha por avaria, com quantos serviços parou, em vez de uma por cliente
export function alerts() { const G = new Map(), one = []; for (const s of S.svcs) if (s.why) { const [t, k] = cause(s), g = G.get(t); g ? g.n.push(s.client || s.name) : G.set(t, { t, k, n: [s.client || s.name] }); } const gs = [...G.values()].sort((a, b) => b.n.length - a.n.length); for (const g of gs) one.push(`${g.t[0].toUpperCase() + g.t.slice(1)}: ${g.n.length > 1 ? `${g.n.length} serviços parados` : `${g.n[0]} parado`}`);
  const rest = alerts0().filter(a => !gs.some(g => g.k && a.startsWith(g.k))), out = [], pile = (re, f) => { const m = rest.filter(a => re.test(a)); if (m.length < 3) return; for (const a of m) rest.splice(rest.indexOf(a), 1); out.push(f(m.length)); };
  pile(/: disco \d+ avariado$/, n => `${n} discos avariados`); pile(/^VPN de .* em baixo$/, n => `${n} VPN em baixo`); pile(/^Cabo avariado: /, n => `${n} cabos avariados`); pile(/^Cabo no limite: /, n => `${n} cabos no limite`); pile(/^[^:]+: (falta|VLAN|luz|ligado ao|fibra cortada)/, n => `${n} bairros por resolver no ISP`); pile(/ bloqueado$/, n => `${n} máquinas bloqueadas`); pile(/ sem firewall à frente$/, n => `${n} máquinas sem firewall à frente`); return [...one, ...rest, ...out]; }

// ---------- Tutorial ----------
const has = k => S.devs.some(d => spec(d).k === k), pw = k => S.devs.some(d => spec(d).k === k && RT.d[d.id]?.pw), net = k => S.devs.some(d => spec(d).k === k && RT.d[d.id]?.net);
export const TUT = [
  ['Monta o primeiro rack', 'Segue a seta até à caixa alta e carrega em E. Depois escolhe um lugar marcado no chão e E outra vez.', () => S.racks.length, 'box'],
  ['Monta a firewall, o switch e o servidor', 'Pega em cada caixa e aponta para a frente ou traseira do rack. A sombra verde mostra onde vai ficar.', () => has('fw') && has('switch') && has('server'), 'box'],
  ['Dá energia ao rack', 'As portas estão ATRÁS do rack. Clica na ficha no topo da régua A e depois numa tomada do quadro por cima do rack.', () => S.cables.some(c => [c.a, c.b].some(e => e[0].endsWith(':F'))), 'rear'],
  ['Liga os equipamentos à régua', 'Clica na entrada de energia (PSU1) de cada máquina e depois numa tomada da régua. Roda do rato = zoom. C = agachar.', () => pw('fw') && pw('switch') && pw('server'), 'rear'],
  ['Traz a internet', 'Caixa "Internet" na parede → WAN1 da firewall. LAN1 da firewall → porta 1 do switch. Porta 2 do switch → ETH1 do servidor.', () => net('server'), 'isp'],
  ['Instala o sistema no servidor', 'Senta-te ao PC (E) e abre "Servidores".', () => S.devs.some(d => d.os === 1), 'pc'],
  ['Lê o primeiro pedido', 'Chegou um e-mail. No PC, abre "Pedidos".', () => S.reqSeen, 'pc'],
  ['Cria a VPS do cliente', 'Escolhe o servidor, põe os valores pedidos e carrega em Entregar.', () => S.done >= 1, 'pc'],
  ['Usa o tablet', 'Sai do PC (Esc) e carrega em T. Aponta para uma máquina para veres os dados dela. G muda para a vista geral.', () => S.seenTablet, null],
  ['Lança o teu próprio serviço', 'No PC, em "Os meus serviços", preenche o código do Site da empresa e lança-o.', () => S.svcs.some(s => s.k === 'own'), 'pc'],
];
function gifts() { if (S.lng >= 3) return; S.lng = 3; for (const t of ['work', 'bowl']) S.boxes.push({ id: nid('b'), type: 'furn', furn: { type: t } }); }
export function tutTick() { if (S.stage === 1 && S.g1 < SG.G1.length) { const k = SG.g1tick(); if (k) cbs.sound('good'); return k; } if (SG.prim()) return; const t = TUT[S.tut]; if (t && t[2]()) { S.tut++; cbs.sound('good'); if (S.tut === 6 && !S.reqs.length) addReq(true); if (S.tut === TUT.length) { say('Já sabes o essencial. Agora faz crescer o data center.', 'good'); if (S.stage < 3) return true; say('Chegou uma bancada de oficina e uma taça para um gato. Na cidade percebes porquê.'); gifts(); S.nextJob = 60; } return true; } }
export const fits = (h, r) => { const d = dev(h); if (!d) return [ck(false, 'Escolher o servidor')]; const c = capacity(d), w = hostWhy(d), q = d.prof === 'cont' ? .7 : 1; return [ck(!w, w || d.name + ' pronto'), ck(c.cpu >= r.cpu * q && c.ram >= r.ram * q && c.disk >= r.disk, `Cabe: ${r.cpu} vCPU, ${r.ram} GB RAM, ${r.disk >= 1000 ? r.disk / 1000 + ' TB' : r.disk + ' GB'}`), ...(r.gpu ? [ck(spec(d).gpu, 'Servidor com GPUs')] : [])]; };
let lastW = ''; export function dirtyWorld() { const s = S.devs.map(d => d.disks ? d.disks.map(k => k ? k.ok ? 1 : 0 : 2).join('') : '').join('|') + S.cables.length + S.boxes.length; if (s === lastW) return false; lastW = s; return true; }

// ---------- Catálogo de planos ----------
export const stat = (k, n = 1) => { S.st[k] = (S.st[k] || 0) + n; };
export const fair = p => p.k === 'site' ? 24 : 12 + p.cpu * 7 + p.ram * 2 + Math.round(p.disk / 10);
const mkIdx = () => S.rivals.reduce((a, r) => a + r.price, 0) / S.rivals.length;
export const appeal = p => Math.max(0, Math.min(1.4, 1.75 - p.price / (fair(p) * mkIdx())));
export const demand = p => appeal(p) * (.35 + S.rep / 5) * (1 + level() * .25) * (S.mk.promo > 0 ? 1.8 : 1) * (S.mk.boom > 0 ? 2.5 : 1) * (S.svcs.some(s => s.tpl === 'site' && !s.why) ? 1.25 : 1) * 1.6; // clientes novos por dia
export const subsOf = p => S.svcs.filter(s => s.plan === p.id);
export const planSpec = p => p.k === 'site' ? { cpu: 1, ram: 2, disk: 20, port: 443, mbps: 12, os: '' } : { cpu: p.cpu, ram: p.ram, disk: p.disk, port: p.os === 'Windows Server' ? 3389 : 22, mbps: 6 + p.cpu * 3, os: p.os };
export function planHost(p) { const q = planSpec(p); return S.devs.filter(d => spec(d).k === 'server' && !d.noPlan && !exclusive(d) && !hostWhy(d) && !needUpd(d)).map(d => ({ d, c: capacity(d) })).filter(o => o.c.cpu >= q.cpu && o.c.ram >= q.ram && o.c.disk >= q.disk).sort((a, b) => b.c.ram - a.c.ram)[0]?.d; }
function market() { for (const k in S.mk) if (S.mk[k] > 0) S.mk[k]--; if (S.biz.shut) return;
  for (const p of S.plans) { if (!p.on || Math.random() > demand(p) / 24) continue; const h = planHost(p); if (!h) { if (p.full !== S.day) { p.full = S.day; say(`O plano ${p.name} teve um cliente, mas não há servidor com espaço.`, 'bad'); } continue; } const q = planSpec(p); S.fw[q.port] = true; S.svcs.push({ id: nid('v'), k: p.k === 'site' ? 'app' : 'vps', plan: p.id, client: D.someone(p.k === 'site'), name: `Plano ${p.name}`, host: h.id, cpu: q.cpu, ram: q.ram, disk: q.disk, port: q.port, mbps: q.mbps, pay: p.price, sat: 80, up: 0, tot: 0 }); CL.planned(S.svcs.at(-1)); stat('subs'); dirty = true; say(`${S.svcs.at(-1).client} subscreveu o plano ${p.name}, a ${p.price} € por dia.`, 'good'); cbs.sound('cash'); }
  for (const q of [...S.reqs]) if (q.exp < 5000 && !q.via && q.exp < 1500 && Math.random() < .035) { const r = D.R(S.rivals); S.reqs = S.reqs.filter(x => x !== q); r.q += .05; note(`${rname(r)} foi mais rápida e ficou com ${q.who}.`, 'bad'); } }
const churn = s => { const p = S.plans.find(p => p.id === s.plan); s.pay = p ? p.price : s.pay; const over = p ? p.price / (fair(p) * mkIdx()) : 1; return Math.random() < .0015 + Math.max(0, over - 1.2) * .03 + (s.sat < 40 ? .02 : 0); };
// ---------- Rivais ----------
export const rname = r => V.RIVALS.find(v => v.id === r.id).name;
export const myScore = () => S.rep * 1.1 * Math.log2(1 + S.svcs.length) * .75 + income() / 900;
export function shares() { const L = [{ id: 'me', name: S.name, v: myScore() }, ...S.rivals.map(r => ({ id: r.id, name: rname(r), v: Math.max(.5, r.q * (1.75 - r.price * .75)), r }))], t = L.reduce((a, l) => a + l.v, 0); return L.map(l => ({ ...l, p: l.v / t * 100 })).sort((a, b) => b.v - a.v); }
export const rank = () => shares().findIndex(l => l.id === 'me') + 1;
function rivalDay() { BZ.daily(); for (const r of S.rivals) { const b = V.RIVALS.find(v => v.id === r.id); r.q = Math.max(3, r.q * 1.012 + (Math.random() - .45) * .25); if (r.war > 0 && --r.war === 0) say(`${b.name} acabou com os saldos.`); r.price = r.war ? b.price * .72 : Math.max(.65, Math.min(1.35, r.price + (b.price - r.price) * .3 + (Math.random() - .5) * .08)); }
  if (S.day < 4) return; const r = D.R(S.rivals), n = rname(r), z = Math.random(); if (z < .16) { r.war = 3; r.price *= .72; say(`${n} entrou em saldos durante 3 dias. Os teus planos parecem mais caros.`, 'bad'); } else if (z < .3) { r.q *= .88; S.mk.boom = 24; for (let i = 0; i < 2 && canReq(); i++) addReq(); say(`${n} teve uma falha enorme. Os clientes deles estão a procurar alternativa.`, 'good'); } else if (z < .5) { const v = S.svcs.filter(s => s.client && s.k !== 'own' && s.sat < 50); if (v.length) { const s = D.R(v); CL.left(s, 'rival'); endSvc(s); r.q += .15; S.rep = Math.max(0, S.rep - .1); say(`${n} levou ${s.client}, que estava descontente contigo.`, 'bad'); } } else if (z < .58) { r.q += .5; say(`${n} abriu uma sala nova.`); } }
export const promoCost = () => 350 * (level() + 1), lureCost = () => 500 * (level() + 1);
export function promo() { const c = promoCost(); if (S.mk.promo > 0) return 'Já tens uma campanha a correr.'; if (S.money < c) return 'Não tens dinheiro que chegue.'; pay(-c); S.mk.promo = 48; say('A campanha está na rua: mais clientes durante 2 dias.', 'good'); }
export function lure(id) { const r = S.rivals.find(r => r.id === id), c = lureCost(); if (!r) return; if (!canReq()) return S.biz.shut ? 'Tens os pedidos fechados. Abre-os primeiro.' : `Já tens ${MAXR} pedidos à espera. Trata de algum primeiro.`; if (S.mk.lure > 0) return 'Espera um dia antes de tentares outra vez.'; if (S.money < c) return 'Não tens dinheiro que chegue.'; pay(-c); S.mk.lure = 24; if (Math.random() > .3 + S.rep * .09) { say(`O cliente de ${rname(r)} ouviu a proposta, mas ficou onde está.`); return; } let q; do q = D.makeRequest(level()); while (q.k === 'code'); q.id = nid('q'); q.pay = Math.round(q.pay * 1.1); q.exp = 3000; q.via = 'conquista a ' + rname(r); CL.assign(q); S.reqs.push(q); r.q = Math.max(3, r.q - .35); say(`${q.who} quer trocar ${rname(r)} por ti.`, 'good'); cbs.sound('mail'); }
// ---------- Objetivos e conquistas ----------
const GX9 = () => V.GOALS({ S, spec, RT, income, rank, hall2, bkFresh, WK, OP, VP, FAR, CA });
// três objetivos à vista ao mesmo tempo: se um não te interessa, os outros andam na mesma
export function goals() { const L = GX9().filter(g => g.st <= S.stage && !S.gd?.[g.id]); return L.slice(0, 3).map(g => { const [a, b] = g.f(); return { id: g.id, t: g.t, d: g.d, a: Math.max(0, a), b, r: g.r }; }); }
export function goal() { const L = goals(); if (L.length) return { ...L[0], n: Object.keys(S.gd || {}).length + 1, of: GX9().length }; const b = Math.round(7500 * 1.4 ** S.gx / 500) * 500; return { t: `${b.toLocaleString('pt-PT')} € por dia`, d: 'Continua a crescer.', a: Math.round(income()), b, r: Math.round(b * 1.2) }; }
export function goalTick() { achTick(); if (S.tut < TUT.length) return; if (!S.gd) { S.gd = {}; const all = GX9(); for (const g of all) { const [a, b] = g.f(); if (g.old !== undefined && g.old < (S.gi || 0) || S.gi > 0 && a >= b) S.gd[g.id] = 1; } } const L = goals(), g = L.length ? L.find(g => g.a >= g.b) : [goal()].find(g => g.a >= g.b); if (g) { if (g.id) S.gd[g.id] = S.day; else S.gx++; pay(g.r); say(`Objetivo cumprido: ${g.t}. Ganhaste ${g.r} €.`, 'good'); cbs.sound('win'); } }
function achTick() { const A = { S, RT, spec, comfort, rank, OP, LD }; for (const k in V.ACH) { let ok = 0; try { ok = !S.ach[k] && V.ACH[k][2](A); } catch { } if (!ok) continue; const r = V.prize(k); S.ach[k] = S.day; S.money += r; S.today.in += r; note(`Conquista: ${V.ACH[k][0]}, ganhaste ${r} €.`, 'good'); cbs.ach?.(k); } }

export { IP, ISP, HD };
