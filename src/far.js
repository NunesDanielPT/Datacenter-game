// Segundo data center: o Armazém 7 reaberto do outro lado da rua. Tem luz, internet e problemas só dele, e aguenta os serviços quando o principal cai
import * as X from './sim.js';
import * as D from './data.js';
import * as LD from './load.js';
import * as FX from './fix.js';
import * as HD from './hand.js';
import * as OP from './telco.js';
const S = () => X.S, R = a => a[Math.floor(Math.random() * a.length)];
export const NAME = 'Armazém 7', PRICE = 18000, RENT = 95, NET = 70, FIB = 80, TEAM = 900, KW = 14, OFFS = [-4, -31.7], ROW = 5, DAYS = 5;
export const Z = () => S()?.dc2, on = () => S().stage === 3 && !!Z()?.on;
export function migrate(s) { const z = s.dc2 ||= {}; z.on ??= 0; z.gate ??= 0; z.care ??= 100; z.link ??= 0; z.rl ??= 0; z.lc ??= 0; z.pw ??= 0; z.temp ??= 21; z.fo ??= 1; z.dlv ??= 0; z.last ??= 0; z.syn ??= -1e9; z.fix ??= 0; z.ow ??= 0; }
export const farR = id => { const r = X.rackOf(id); return !!r && D.SLOTS[r.slot]?.row === ROW; }, far = d => !!d?.rack && farR(d.rack), near = d => !far(d);
// de que edifício é uma ponta de cabo
export const site = ([id, i]) => id === 'isp' ? i > 5 ? 2 : 1 : id === 'ope' ? 1 : id.includes(':') ? farR(id.split(':')[0]) ? 2 : 1 : far(X.dev(id)) ? 2 : 1;
// ow: a internet do armazém vem do teu próprio ISP, pela fibra entre os edifícios, e deixa de haver operador a cobrar
export const pwr = () => on() && !(Z().pw > 0), mine = () => on() && !!Z().ow, net = () => pwr() && (!Z().ow || fibre() && OP.core()), fibre = () => on() && !!(Z().link || Z().rl) && !Z().lc, sync = () => on() && now() - Z().syn < 1440;
const now = () => S().day * 1440 + S().t;
export const crew = () => S().staff.filter(p => p.role === 'gua'), max = () => on() ? 2 : 0;
// o primeiro faz o dia e o segundo a noite
export const duty = () => { const h = S().t / 60, d = h >= 8 && h < 20; return crew()[d ? 0 : 1] || null; };
export const devs = () => S().devs.filter(far), kw = () => devs().reduce((a, d) => a + (X.RT.d[d.id]?.pw && X.spec(d).k !== 'ups' ? X.watts(d) : 0), 0) / 1000;
export const cost = () => on() ? RENT + (Z().ow ? 0 : NET) + (Z().rl ? FIB : 0) : 0, day = () => cost() + crew().reduce((a, p) => a + p.wage, 0) + kw() * .3 * 24;
// ---------- passagem automática: o que cai num lado arranca no outro ----------
const VM = ['vps', 'app', 'own'], good = d => d && X.spec(d).k === 'server' && !X.hostWhy(d) && !X.exclusive(d) && !(d.osT > 0);
export const covered = () => { const L = S().svcs.filter(s => VM.includes(s.k) && near(X.dev(s.host) || {})), T = devs().filter(good).map(d => ({ ...X.capacity(d) })); let n = 0; for (const s of [...L].sort((a, b) => a.ram - b.ram)) { const t = T.find(c => c.cpu >= (s.cpu || 0) && c.ram >= (s.ram || 0) && c.disk >= (s.disk || 0)); if (t) { t.cpu -= s.cpu || 0; t.ram -= s.ram || 0; t.disk -= s.disk || 0; n++; } } return [n, L.length]; };
let dT = 0; function dr(m) { dT += m; if (dT < 5) return; const e = dT; dT = 0; const z = Z(); if (fibre()) z.syn = now(); if (!z.fo) return; let go = 0, back = 0, to = 0;
  for (const s of S().svcs) { if (!VM.includes(s.k) || s.mv || s.lost) continue; const h = X.dev(s.host), bad = !h || !!X.hostWhy(h);
    if (s.hm) { const o = X.dev(s.hm); if (!o) { delete s.hm; continue; } if (o.id === s.host) { delete s.hm; continue; } if (good(o) && fibre()) { s.hk = (s.hk || 0) + e; if (s.hk >= 30 && LD.room(o, s)) { s.host = o.id; delete s.hm; delete s.hk; back++; continue; } } else s.hk = 0; }
    if (!bad) { s.hd = 0; continue; } s.hd = (s.hd || 0) + e; if (s.hd < 10 || !sync()) continue; const me = h ? far(h) : false, T = S().devs.filter(d => far(d) !== me && good(d) && LD.room(d, s)).sort((a, b) => LD.real(a) - LD.real(b))[0]; if (!T) continue; if (s.hm === T.id) delete s.hm; else s.hm ||= s.host; s.host = T.id; s.hd = 0; s.hk = 0; go++; to = far(T) ? 2 : 1; X.recompute(); }
  if (go) { X.stat('dr', go); X.touch(); X.say(`${go} ${go > 1 ? 'serviços passaram' : 'serviço passou'} para ${to === 2 ? 'o ' + NAME : 'o edifício principal'} e continua${go > 1 ? 'm' : ''} no ar.`, 'good'); } if (back) { X.touch(); X.say(`${back} ${back > 1 ? 'serviços voltaram' : 'serviço voltou'} à máquina de origem.`, 'good'); } }
// ---------- o dia a dia: poucos problemas, e menos ainda com alguém a tomar conta ----------
const broken = () => { for (const d of devs()) { if (d.fault) return { t: 200, n: `${d.name}, avariado`, f() { delete d.fault; X.pay(-90); } }; if (d.crash) return { t: 25, n: `${d.name}, bloqueado`, f() { X.reboot(d); } }; const i = (d.disks || []).findIndex(k => k && !k.ok); if (i >= 0 && !d.svc) return { t: 50, n: `disco do ${d.name}`, f() { const t = d.disks[i].t; if (S().stock[t]) S().stock[t]--; else X.pay(-D.PARTS[t].price); FX.shelve(t); d.disks[i] = { t, ok: true }; d.degr = 0; if (d.dead) d.dead = false; } }; if (d.br?.length && !d.svc) return { t: 45, n: `peça do ${d.name}`, f() { HD.swap(d); } }; } const c = S().cables.find(c => c.bad && (site(c.a) === 2)); if (c) return { t: 30, n: 'um cabo', f() { c.bad = false; X.pay(-3); } }; if (Z().lc) return { t: 150, n: 'a fibra entre edifícios', f() { Z().lc = 0; } }; return null; };
export const issue = () => broken()?.n || '';
export function tick(m) { if (!on()) return; const z = Z(), p = duty(); if (z.pw > 0) { z.pw -= m; if (z.pw <= 0) { z.pw = 0; X.touch(); X.say(`A luz voltou ao ${NAME}.`, 'good'); } }
  const w = kw(), tg = z.pw > 0 ? 24 : 20 + 5 * Math.min(1, w / KW) + Math.max(0, w - KW) * 4; z.temp += (tg - z.temp) * Math.min(1, m / 120); z.care = Math.max(0, Math.min(100, z.care + (p ? m * .15 : -m * 100 / (DAYS * 1440))));
  if (p) { const b = broken(); if (!b) z.fix = 0; else { z.fix += m * X.pace(p); if (z.fix >= b.t) { z.fix = 0; b.f(); X.touch(); X.staffXp(p); X.say(`${p.name} resolveu no ${NAME}: ${b.n}.`, 'good'); } } } else z.fix = 0;
  dr(m); }
export function hour() { if (!on()) return; const z = Z(), L = devs().filter(d => X.RT.d[d.id]?.pw && X.spec(d).k === 'server'); if (duty()) for (const d of L) if (X.needUpd(d)) d.upd = S().day; if (z.temp > 35) { const d = R(L.filter(d => !d.crash)); if (d) { d.crash = true; X.touch(); X.say(`${d.name} bloqueou com o calor no ${NAME}. Há máquinas a mais para o ar condicionado de lá.`, 'bad'); } }
  // no máximo um problema de três em três dias; com o armazém cuidado, é raro
  if (!L.length || S().day - z.last < 3 || issue() || Math.random() > (z.care < 25 ? 3 : z.care < 60 ? 1.6 : 1) / (24 * 12)) return; happen(R(L)); }
export function happen(d, k) { const z = Z(); z.last = S().day; k ||= R(['crash', 'crash', 'crash', 'disk', 'disk', 'pw', fibre() ? 'lc' : 'crash', 'cable']); const on1 = duty() ? ` ${duty().name} vai tratar disso.` : ' Vai lá, ou contrata alguém para o sítio.'; if (k === 'disk') { const g = (d.disks || []).filter(q => q?.ok); if (g.length > 1) R(g).ok = false; else k = 'crash'; if (k === 'disk') X.say(`Disco avariado no ${d.name}, no ${NAME}.${on1}`, 'bad'); } if (k === 'cable') { const c = R(S().cables.filter(c => !c.bad && site(c.a) === 2 && X.RT.link[c.a.join('.')] && !c.a[0].includes(':') && !c.b[0].includes(':'))); if (c) { c.bad = true; X.say(`Um cabo de rede avariou no ${NAME}.${on1}`, 'bad'); } else k = 'crash'; } if (k === 'crash') { d.crash = true; X.say(`${d.name} bloqueou, no ${NAME}.${on1}`, 'bad'); } if (k === 'pw') { z.pw = 60 + Math.random() * 90; X.say(`Faltou a luz no ${NAME}. Costuma voltar em uma ou duas horas.`, 'bad'); } if (k === 'lc') { z.lc = 1; X.say(`Cortaram a fibra entre os dois edifícios.${duty() ? on1 : ' Funde-a na caixa que está na parede do ' + NAME + '.'}`, 'bad'); } X.touch(); }
export function alerts(a) { if (!on()) return; const z = Z(); if (z.pw > 0) a.push(`${NAME} sem luz`); if (z.lc) a.push(`Fibra cortada entre os dois edifícios`); if (z.ow && !z.lc && !(z.pw > 0) && !net()) a.push(`${NAME} sem internet: ${fibre() ? 'o teu ISP parou' : 'falta a fibra entre os edifícios'}`); if (z.temp > 29) a.push(`${NAME} a ${Math.round(z.temp)} °C`); if (z.care < 20 && !crew().length && devs().length) a.push(`${NAME} sem ronda há dias`); }
const C = n => S().money >= n ? 0 : { e: 'Não tens dinheiro que chegue.' };
export const C29 = {
  dcBuy() { const z = Z(); if (S().stage !== 3 || z.on) return; const e = C(PRICE); if (e) return e; X.pay(-PRICE); Object.assign(z, { on: 1, gate: 1, care: 100, last: S().day, pw: 0, lc: 0 }); S().gps = 'p:arm'; X.touch(); return { t: `O ${NAME} é teu outra vez. Tem 8 lugares para racks e já tem luz e internet.`, s: 'win' }; },
  dcGate() { if (on()) { Z().gate = Z().gate ? 0 : 1; return { s: 'gate' }; } }, dcSet(k) { const z = Z(); if (!on() || !['fo', 'dlv'].includes(k)) return; z[k] = z[k] ? 0 : 1; return { ok: 1, s: 'click' }; },
  dcCare() { if (!on()) return; Z().care = 100; X.stat('ronda'); return { t: 'Ronda feita. Está tudo limpo, apertado e a funcionar.', s: 'good' }; },
  dcNet() { const z = Z(); if (!on()) return; if (!z.ow) { if (!OP.core()) return { e: 'O teu ISP ainda não está a funcionar.' }; if (!fibre()) return { e: 'Liga primeiro os dois edifícios com fibra: é por ela que a tua internet lá chega.' }; } z.ow = z.ow ? 0 : 1; X.touch(); return { t: z.ow ? `O ${NAME} usa a tua internet. Deixas de pagar ${NET} € por dia.` : `Contrataste um operador para o ${NAME}, por ${NET} € por dia.`, s: 'good' }; },
  dcRent() { const z = Z(); if (!on() || z.link) return; z.rl = z.rl ? 0 : 1; X.touch(); return { t: z.rl ? `Fibra alugada por ${FIB} € por dia. Os dois edifícios já se copiam.` : 'Deixaste de alugar a fibra.', s: z.rl ? 'good' : 'click' }; },
  dcTeam() { const z = Z(); if (!on() || z.link && !z.lc) return; if (!OP.built()) return { e: 'Para teres fibra tua precisas da ala da internet. Até lá, podes alugar.' }; const c = z.lc ? 260 : TEAM, e = C(c); if (e) return e; X.pay(-c); z.link = 1; z.rl = 0; z.lc = 0; X.touch(); return { t: 'A equipa ligou os dois edifícios com fibra tua.', s: 'good' }; },
  dcFuse(err) { const z = Z(); if (!on()) return; if (z.lc) { z.lc = 0; X.touch(); X.stat('splice'); return { t: 'A fibra entre os edifícios está ligada outra vez.', s: 'win' }; } if (z.link) return; if (!OP.built()) return { e: 'Ainda não tens rede tua para trazer até aqui.' }; z.link = 1; z.rl = 0; X.touch(); X.stat('splice'); void err; return { t: 'Os dois edifícios ficaram ligados pela tua fibra. A partir de agora copiam-se sozinhos.', s: 'win' }; },
};
