// Quem trata sozinho da bancada: computadores dos clientes, máquinas avariadas e discos. O progresso vê-se na bancada e no PC
import * as X from './sim.js';
import * as D from './data.js';
import * as SG from './stage.js';
import * as FX from './fix.js';
import * as CA from './casa.js';
const S = () => X.S, MIN = { hw: 75, virus: 40, clean: 35, jam: 30, install: 55, build: 95, wifi: 35, disk: 70, dev: 130 };
export const team = () => S().staff.filter(p => p.role === 'rep'), max = () => [0, 1, 2, 4][S().stage], ready = () => S().stage > 1 || S().g1 >= 6 || S().oldr;
export const kindOf = it => it.k === 'pc' ? it.tk : it.k, who = id => team().find(p => p.fx?.id === id), pct = p => p.fx ? Math.min(99, Math.floor(p.fx.t / p.fx.T * 100)) : 0;
export const job = p => p.fx && FX.items().find(q => q.id === p.fx.id), leftOf = p => p.fx ? Math.ceil((p.fx.T - p.fx.t) / X.pace(p)) : 0;
// primeiro quem está à espera, depois as máquinas, por fim os discos
// uma máquina avariada no rack passa à frente de tudo
export const down = () => S().devs.find(d => d.fault && X.FAR.near(d) && !d.hand && !d.svc && !S().staff.some(p => p.tr?.d === d.id));
const next = () => down() ? null : FX.items().filter(q => !who(q.id) && !FX.held(q) && !(S().skip || []).includes(q.id)).sort((a, b) => (a.k === 'pc' ? 0 : a.k === 'dev' ? 1 : 2) - (b.k === 'pc' ? 0 : b.k === 'dev' ? 1 : 2) || (a.exp || 0) - (b.exp || 0))[0];
export function tick(m) { const s = S(), h = s.t / 60; if (!s.rd) shelf(s); for (const k in s.lock) if (!FX.items().some(q => FX.lk(q) === k)) delete s.lock[k]; for (const b of s.boxes) if (b.hid && !team().some(p => p.tr?.b === b.id)) delete b.hid; if (h < 8 || h >= 20) return; for (const p of team()) { if (p.tr) continue; if (p.fx && (!job(p) || FX.held(job(p)))) p.fx = null; if (!p.fx) { const it = next(); if (!it) continue; p.fx = { id: it.id, t: 0, T: MIN[kindOf(it)] || 60 }; X.touch(); } p.fx.t += m * X.pace(p); if (p.fx.t >= p.fx.T) done(p); } }
// a viagem do reparador: buscar ao rack, levar à bancada e voltar a montar
export const errand = p => { if (!p.tr && !p.fx) { const d = down(); if (d) { p.tr = { st: 'get', d: d.id }; X.say(`${p.name} vai buscar ${d.name}, que avariou.`, 'info'); } } return p.tr; };
export const take = p => { const d = X.dev(p.tr.d); if (!d?.fault || d.hand || d.svc) { p.tr = null; return; } const b = FX.takeOut(d); p.tr = { st: 'bring', d: d.id, b: b.id }; };
const crate = p => S().boxes.find(b => b.id === p.tr?.b);
export const bench = p => { const b = crate(p); p.tr = null; if (b) { delete b.hid; p.fx = { id: b.id, t: 0, T: MIN.dev }; } X.touch(); };
export const mount = p => { const b = crate(p); p.tr = null; if (!b) return; const n = b.dev.name, r = FX.putBack(b); X.touch(); X.say(!r ? `O lugar de ${n} já está ocupado. ${p.name} deixou-o ${FX.hasShelf() ? 'na estante dos reparados' : 'no armazém'}.` : r[0] < r[1] ? `${p.name} montou ${n} no sítio, mas ${r[1] - r[0]} ${r[1] - r[0] > 1 ? 'cabos já não têm' : 'cabo já não tem'} onde ligar.` : `${p.name} montou ${n} no mesmo sítio, com ${r[0] === 1 ? 'o cabo' : `os ${r[0]} cabos`} que tinha.`, r && r[0] === r[1] ? 'good' : 'info'); };
export const homeOf = p => { const t = p.tr; return t.st === 'get' ? X.dev(t.d) : t.st === 'put' ? crate(p)?.dev.home : null; };
// quem já tinha a oficina montada recebe a estante dos reparados, se houver lugar para ela
function shelf(s) { if (s.stage !== 3 || !s.casa) return; s.rd = 1; if (FX.hasShelf()) return; const t = (x, z, r) => { const f = { id: X.nid('f'), type: 'rdone', x, z, r, l: 0 }; if (CA.why(f)) return 0; s.furn.push(f); X.touch(); return 1; }; if (t(-11.7, -.62, 0)) return; for (let z = -.6; z < 5.2; z += .3) for (let x = -12.2; x < -8; x += .3) for (const r of [0, 1, 2, 3]) if ((z < 0 || z > 4.8 || x < -12.8 || x > -8.2) && t(x, z, r)) return; }
function done(p) { const s = S(), it = job(p), f = it.f; p.fx = null; X.pay(-Math.round(it.k === 'dev' ? 20 : it.k === 'disk' ? 9 : it.tk === 'hw' ? 8 : 0)); const win = Math.random() < (f.m ? .2 : .8 + p.sk * .035 + (s.tool?.sold ? .05 : 0)); X.touch();
  if (!win) { f.tries = (f.tries || 0) + 1; if (it.k === 'pc' && f.tries > 2) { SG.pcFail(s.tik.find(q => q.id === it.id)); return; } if (it.k !== 'pc' && f.tries > 1) { (s.skip ||= []).push(it.id); if (s.skip.length > 40) s.skip.shift(); X.say(`${p.name} não conseguiu salvar: ${it.name}. Ficou de lado, para reciclares ou tentares tu.`, 'bad'); return; } X.note?.(`${p.name} vai tentar outra vez: ${it.name}.`); return; }
  X.staffXp(p); X.stat('fix'); if (it.k === 'pc') { SG.pcDone(s.tik.find(q => q.id === it.id), Math.random() < .4 + p.sk * .1); return; }
  if (it.k === 'disk') { s.broken = s.broken.filter(b => b.id !== it.id); s.stock[it.t] = (s.stock[it.t] || 0) + 1; X.say(`${p.name} recuperou um ${D.PARTS[it.t].name}. Está no stock.`, 'good'); } else { const b = s.boxes.find(b => b.id === it.id); if (b) FX.repaired(b); if (b && FX.canBack(b.dev)) { b.hid = 1; p.tr = { st: 'put', d: b.dev.id, b: b.id }; X.touch(); X.say(`${p.name} reparou: ${it.name}. Vai voltar a montá-lo.`, 'good'); return; } X.say(`${p.name} reparou: ${it.name}. ${FX.hasShelf() ? 'Está na estante dos reparados.' : 'Está pronto a montar.'}`, 'good'); } }
