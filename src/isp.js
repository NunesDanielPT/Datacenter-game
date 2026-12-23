// Operadores de internet: dois contratos possíveis, um por cada tomada da parede (NET1 e NET2)
import * as X from './sim.js';
import * as D from './data.js';
import * as OP from './telco.js';
const S = () => X.S, R = a => a[Math.floor(Math.random() * a.length)];
export const PROV = [
  { id: 'mare', name: 'Fibra Maré', d: 'O equilíbrio entre preço e confiança.', k: 1, fail: .035, fid: 8, max: 3 }, { id: 'raio', name: 'Relâmpago Telecom', d: 'Cara, mas quase nunca falha.', k: 1.55, fail: .008, fid: 12, max: 3 },
  { id: 'poupa', name: 'NetPoupa', d: 'Baratíssima. Cai muitas vezes.', k: .55, fail: .13, fid: 4, max: 2 }, { id: 'serra', name: 'Cooperativa da Serra', d: 'Local, sem fidelização e simpática.', k: .9, fail: .06, fid: 0, max: 1 },
  { id: 'own', name: 'A tua própria rede', d: 'És tu o operador. Só pagas a manutenção.', k: .04, fail: 0, fid: 0, max: 3, own: 1 },
  { id: 'orbita', name: 'Satélite Órbita', d: 'Vem do céu: os cortes de fibra na rua não a afetam. Só até 1 Gb/s.', k: 2.4, fail: .015, fid: 6, max: 0, sky: 1 },
];
export const prov = id => PROV.find(p => p.id === id), day = l => l ? Math.round(D.ISP[l.t].day * prov(l.p).k * (1 - (l.disc || 0))) : 0, setup = (p, t) => Math.round((60 + D.ISP[t].up * p.k) / 10) * 10;
export function migrate(s) { if (!s.lines) { const only2 = s.cables.some(c => [c.a, c.b].some(e => e[0] === 'isp' && e[1] === 1)) && !s.cables.some(c => [c.a, c.b].some(e => e[0] === 'isp' && e[1] === 0)), l = { p: 'mare', t: s.isp || 0, down: 0, end: 0 }; s.lines = only2 ? [null, l] : [l, null]; } }
export const up = i => { const l = S().lines[i]; return !!l && !(l.down > 0) && (l.p !== 'own' || OP.online()); }, linked = i => up(i) && !!X.RT.link['isp.' + i], total = () => S().stage === 1 && !S().oldr ? 2 : S().lines.reduce((a, l) => a + day(l), 0);
export const cap = () => { const on = [0, 1].filter(linked); return (on.length ? on : [0, 1].filter(up)).reduce((a, i) => a + D.ISP[S().lines[i].t].g, 0); };
export const two = () => [0, 1].every(linked) && S().lines[0].p !== S().lines[1].p;
function drop(i, h) { const l = S().lines[i], o = 1 - i, was = linked(i), safe = linked(o); l.down = h * 60; X.touch(); if (was && safe) { X.stat('isp2'); X.say(`${prov(l.p).name} falhou, mas a ligação da ${prov(S().lines[o].p).name} aguentou tudo.`, 'good'); } else X.say(`${prov(l.p).name} está em baixo. Voltam dentro de umas ${h} horas.${S().lines[o] ? '' : ' Com um segundo operador isto não te parava.'}`, 'bad'); }
export function hour() { const L = S().lines; if (S().day > 2 && Math.random() < .0016) { const v = [0, 1].filter(i => up(i) && !prov(L[i].p).sky && !prov(L[i].p).own); if (v.length) { X.say('Uma máquina das obras cortou a fibra da rua.', 'bad'); v.forEach(i => drop(i, 3)); } } L.forEach((l, i) => { if (l && !(l.down > 0) && S().day > 1 && Math.random() < prov(l.p).fail / 24) drop(i, 2 + Math.floor(Math.random() * 4)); }); }
export function tick(m) { S().lines.forEach(l => { if (l?.down > 0) { l.down -= m; if (l.down <= 0) { l.down = 0; const c = day(l); X.pay(c); X.touch(); X.say(`${prov(l.p).name} voltou e devolveu-te ${c} € pelo incómodo.`, 'good'); } } }); }
export const quit = l => l && l.end > S().day ? Math.round((l.end - S().day) * day(l) * .5) : 0;
export const C7 = {
  ispSet(i, id, t) { i = +i ? 1 : 0; t = +t; const p = prov(id), l = S().lines[i], s = S(); if (!p || !D.ISP[t] || t > p.max) return; if (p.own && !OP.online()) return { e: 'A tua rede de operador ainda não está a funcionar.' }; if (l && l.p === id && l.t === t) return; if (!l && s.lines[1 - i]?.p === id) return { e: 'Dois contratos com o mesmo operador caem ao mesmo tempo. Escolhe outro.' }; const same = l?.p === id, fee = same ? 0 : quit(l), c = same ? Math.max(0, setup(p, t) - setup(p, l.t)) : setup(p, t); if (s.money < c + fee) return { e: 'Não tens dinheiro que chegue.' }; X.pay(-(c + fee)); s.lines[i] = { p: id, t, down: same ? l.down : 0, end: s.day + p.fid, disc: same ? l.disc : 0, ask: same ? l.ask : 0 }; return { t: `${p.name} a ${D.ISP[t].g} Gb/s na tomada NET${i + 1}.`, s: 'cash' }; },
  ispEnd(i) { i = +i ? 1 : 0; const s = S(), l = s.lines[i]; if (!l) return; if (!s.lines[1 - i]) return { e: 'Ficavas sem internet nenhuma.' }; const f = quit(l); if (s.money < f) return { e: 'Não tens dinheiro para sair do contrato.' }; X.pay(-f); s.lines[i] = null; return { t: f ? `Contrato terminado, com ${f} € de multa.` : 'Contrato terminado.' }; },
  ispAsk(i) { const l = S().lines[+i ? 1 : 0]; if (!l) return; if (l.ask && S().day - l.ask < 5) return { e: 'Pediste desconto há pouco. Tenta daqui a uns dias.' }; l.ask = S().day; if (Math.random() < .55 && (l.disc || 0) < .3) { const d = R([.05, .1, .15]); l.disc = Math.min(.3, (l.disc || 0) + d); return { t: `Conseguiste menos ${Math.round(d * 100)}% na mensalidade.`, s: 'good' }; } return { e: `${prov(l.p).name} não desceu o preço.` }; },
};
