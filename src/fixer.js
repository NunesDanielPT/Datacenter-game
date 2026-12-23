// Quem trata sozinho da bancada: computadores dos clientes, máquinas avariadas e discos. O progresso vê-se na bancada e no PC
import * as X from './sim.js';
import * as D from './data.js';
import * as SG from './stage.js';
import * as FX from './fix.js';
const S = () => X.S, MIN = { hw: 75, virus: 40, clean: 35, jam: 30, install: 55, build: 95, wifi: 35, disk: 70, dev: 130 };
export const team = () => S().staff.filter(p => p.role === 'rep'), max = () => [0, 1, 2, 4][S().stage], ready = () => S().stage > 1 || S().g1 >= 6 || S().oldr;
export const kindOf = it => it.k === 'pc' ? it.tk : it.k, who = id => team().find(p => p.fx?.id === id), pct = p => p.fx ? Math.min(99, Math.floor(p.fx.t / p.fx.T * 100)) : 0;
export const job = p => p.fx && FX.items().find(q => q.id === p.fx.id), leftOf = p => p.fx ? Math.ceil((p.fx.T - p.fx.t) / X.pace(p)) : 0;
// primeiro quem está à espera, depois as máquinas, por fim os discos
const next = () => FX.items().filter(q => !who(q.id) && !(S().skip || []).includes(q.id)).sort((a, b) => (a.k === 'pc' ? 0 : a.k === 'dev' ? 1 : 2) - (b.k === 'pc' ? 0 : b.k === 'dev' ? 1 : 2) || (a.exp || 0) - (b.exp || 0))[0];
export function tick(m) { const s = S(), h = s.t / 60; if (h < 8 || h >= 20) return; for (const p of team()) { if (p.fx && !job(p)) p.fx = null; if (!p.fx) { const it = next(); if (!it) continue; p.fx = { id: it.id, t: 0, T: MIN[kindOf(it)] || 60 }; X.touch(); } p.fx.t += m * X.pace(p); if (p.fx.t >= p.fx.T) done(p); } }
function done(p) { const s = S(), it = job(p), f = it.f; p.fx = null; X.pay(-Math.round(it.k === 'dev' ? 20 : it.k === 'disk' ? 9 : it.tk === 'hw' ? 8 : 0)); const win = Math.random() < (f.m ? .2 : .8 + p.sk * .035 + (s.tool?.sold ? .05 : 0)); X.touch();
  if (!win) { f.tries = (f.tries || 0) + 1; if (it.k === 'pc' && f.tries > 2) { SG.pcFail(s.tik.find(q => q.id === it.id)); return; } if (it.k !== 'pc' && f.tries > 1) { (s.skip ||= []).push(it.id); if (s.skip.length > 40) s.skip.shift(); X.say(`${p.name} não conseguiu salvar: ${it.name}. Ficou de lado, para reciclares ou tentares tu.`, 'bad'); return; } X.note?.(`${p.name} vai tentar outra vez: ${it.name}.`); return; }
  X.staffXp(p); X.stat('fix'); if (it.k === 'pc') { SG.pcDone(s.tik.find(q => q.id === it.id), Math.random() < .4 + p.sk * .1); return; }
  if (it.k === 'disk') { s.broken = s.broken.filter(b => b.id !== it.id); s.stock[it.t] = (s.stock[it.t] || 0) + 1; X.say(`${p.name} recuperou um ${D.PARTS[it.t].name}. Está no stock.`, 'good'); } else { const b = s.boxes.find(b => b.id === it.id); if (b) delete b.dev.fault; X.say(`${p.name} reparou: ${it.name}. Está pronto a montar.`, 'good'); } }
