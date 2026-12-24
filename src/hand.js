// O que cada um leva à cintura (8 quadrados, até 5 iguais em cada) e avarias peça a peça: fontes, ventoinhas e memórias. Só regras
import * as X from './sim.js';
import * as D from './data.js';
import * as FX from './fix.js';
const shelve = t => FX.shelve(t);

const S = () => X.S, R = a => a[Math.floor(Math.random() * a.length)], cap1 = t => t[0].toUpperCase() + t.slice(1);
export const N = 8, MAX = 5, P = t => D.PARTS[t];
export const bar = w => { w = "@" + String(w || "?").slice(0, 24); const h = S().hands ||= {}; return h[w] ||= Array(N).fill(0); };
export function migrate(s) { s.hands ||= {}; for (const d of s.devs) { d.br ||= []; d.tx ||= {}; } }
// põe na barra; devolve quantos couberam
export function give(w, t, n = 1, b = 0) { const L = bar(w); let g = 0; while (g < n) { let i = b ? -1 : L.findIndex(q => q && q.t === t && !q.b && q.n < MAX); if (i < 0) i = L.indexOf(0); if (i < 0) break; if (L[i]) L[i].n++; else L[i] = { t, n: 1, ...(b ? { b } : {}) }; g++; } return g; }
export const drop1 = (w, i) => { const L = bar(w), q = L[i]; if (!q) return; if (--q.n <= 0) L[i] = 0; };
// se a barra estiver cheia, vai para o stock ou para a prateleira dos avariados
const out = (w, t, bad) => { if (give(w, t, 1, bad ? FX.make('disk', t) : 0)) return bad ? 'na mão. Leva-a à bancada para a repararem' : 'na mão'; bad ? shelve(t) : S().stock[t]++; return bad ? 'na prateleira dos avariados' : 'no stock'; };
export const psuT = d => X.watts(d) > 1400 ? 'psu2' : 'psu1', brk = (d, k) => (d.br || []).find(b => b.k === k);
export const NAME = { psu: b => 'Fonte ' + (b.i + 1), fan: () => 'Ventoinha', ram: b => 'Memória no encaixe ' + (b.i + 1) };

// que peça serve em cada avaria
export const fits = (d, b, t) => { const g = P(t); return !!g && (b.k === 'ram' ? g.g === 'ram' : b.k === 'psu' ? t === b.t : t === 'fan'); };
export const psus = d => X.spec(d).ports.map((p, i) => p.t === 'c14' ? i : -1).filter(i => i >= 0);
// tudo o que se passa com uma máquina, em palavras simples
export function issues(d) { const L = [], sp = X.spec(d); if (d.fault) L.push({ k: 'board', t: 'Placa principal queimada', why: 'Não liga. É preciso tirar os cabos e levá-la à bancada.', a: 'devout', b: 'Desligar tudo e pegar nela' }); for (const b of d.br || []) { const n = NAME[b.k](b); L.push({ k: b.k, br: b, t: b.out ? `${n}: lugar vazio` : `${n} avariada`, why: { psu: psus(d).length > 1 ? 'A outra fonte está a aguentar tudo sozinha. Se falhar, a máquina apaga-se.' : 'É a única fonte: a máquina não liga sem ela.', fan: 'O ar não passa e a máquina vai bloquear com o calor.', ram: `Faltam ${P(b.t).gb} GB, e a máquina pode bloquear sem aviso.` }[b.k], a: b.out ? 'in' : 'out', need: b.t }); }
  (d.disks || []).forEach((k, i) => { if (k && !k.ok) L.push({ k: 'disk', i, t: `Disco da baia ${i + 1} avariado`, why: d.raid === 6 ? 'Os dados aguentam mais um azar. Não esperes por ele.' : 'Se morrer outro antes de o trocares, perdem-se os dados.', a: 'out', need: k.t }); else if (!k && d.gap?.[i]) L.push({ k: 'disk', i, t: `Baia ${i + 1} vazia`, why: 'Tiraste daqui um disco avariado. Falta pôr o novo.', a: 'in', need: d.gap[i] }); });
  if (d.dead) L.push({ k: 'dead', t: 'Os dados perderam-se', why: 'Troca os discos e repõe as cópias em Backups, no PC.' }); if (d.crash) L.push({ k: 'crash', t: 'Bloqueada', why: 'Deixou de responder. Reiniciar costuma chegar.', a: 'boot', b: 'Reiniciar' });
  for (const c of S().cables) if (c.bad && (c.a[0] === d.id || c.b[0] === d.id)) { const e = c.a[0] === d.id ? c.a : c.b, o = e === c.a ? c.b : c.a; L.push({ k: 'cable', c: c.id, t: `Cabo em ${sp.ports[e[1]].n} partido`, why: `Vai até ${X.label(o[0])}. Um novo custa 3 €.`, a: 'wire', b: 'Trocar o cabo' }); }
  const p = S().pb?.find(p => p.h === d.id); if (p) L.push({ k: 'slow', t: 'Há um cliente a queixar-se de lentidão', why: 'Isto não se vê por fora. Abre Diagnóstico no PC, em Máquinas.' }); return L; }
// uma peça avaria-se
export function breakPart(id) { const s = S(), L = s.devs.filter(d => (id ? d.id === id : X.FAR.near(d)) && ['server', 'storage', 'switch', 'fw'].includes(X.spec(d).k) && X.RT.d[d.id]?.pw && !d.fault && !d.svc && !(d.br || []).length); if (!L.length) return null; const d = R(L), O = []; const ps = psus(d); if (ps.length) O.push('psu', 'psu'); O.push('fan', 'fan'); if (X.spec(d).cp && X.dimms(d).filter(Boolean).length > 1) O.push('ram'); const k = R(O), b = { k }; if (k === 'psu') { b.i = Math.floor(Math.random() * ps.length); b.t = psuT(d); } else if (k === 'fan') b.t = 'fan'; else { const a = X.dimms(d); b.i = R(a.map((v, i) => v ? i : -1).filter(i => i >= 0)); b.t = a[b.i]; } (d.br ||= []).push(b); X.touch(); X.say(`${NAME[k](b)} avariada no ${d.name}. Vai lá e carrega em E para veres.`, 'bad'); return d; }
export function hour() { for (const d of S().devs) { if (!d.br?.length || d.crash || !X.RT.d[d.id]?.pw) continue; if (brk(d, 'fan') && Math.random() < .14 || brk(d, 'ram') && Math.random() < .07) { d.crash = true; X.touch(); X.say(`${d.name} bloqueou: ${brk(d, 'fan') ? 'sem ventoinha, aqueceu demais' : 'a memória avariada fez das suas'}.`, 'bad'); } } }
// o técnico troca a peça sozinho e guarda a velha para reparar
export function swap(d) { const b = d.br?.[0]; if (!b) return ''; if (!b.out) shelve(b.t); if (S().stock[b.t]) S().stock[b.t]--; else X.pay(-P(b.t).price); d.br = d.br.filter(q => q !== b); if (b.k === 'ram') X.dimms(d)[b.i] = b.t; X.touch(); return NAME[b.k](b).toLowerCase(); }
// velocidade de uma porta, em Mb/s
export const speed = (id, i) => { if (id === 'isp' || id === 'ope' || id.includes(':')) return Infinity; const d = X.dev(id), p = X.portsOf(id)[i], sp = X.spec(d); if (p.t !== 'sfp') return (sp.q10 ? 10 : 1) * 1000; const t = d.tx?.[i]; return Math.min(t ? P(t).g10 : 10, sp.q || 25) * 1000; };
const mine = (w, i) => bar(w)[i];
export const C25 = {
  hGrab(w, t, n, at) { const s = S(), L = bar(w); if (!P(t) || !s.stock[t]) return; n = Math.min(Math.max(1, +n || 1), MAX, s.stock[t]); at = Number.isInteger(at) && at >= 0 && at < N ? at : -1; let g = 0; if (at >= 0 && (!L[at] || L[at].t === t && !L[at].b)) { g = Math.min(n, MAX - (L[at]?.n || 0)); if (g > 0) L[at] = { t, n: (L[at]?.n || 0) + g }; } else g = give(w, t, n); if (g <= 0) return { e: 'A barra está cheia. Arruma alguma coisa primeiro.' }; s.stock[t] -= g; return { ok: 1, s: 'tap' }; },
  hStow(w, i) { const q = mine(w, i); if (!q) return; if (q.b) { S().broken.push({ id: X.nid('k'), t: q.t, f: q.b }); if (S().broken.length > 40) S().broken.shift(); } else S().stock[q.t] += q.n; bar(w)[i] = 0; return { ok: 1, s: 'tap', t: q.b ? `${P(q.t).name} na bancada. Repara tu, ou deixa para o técnico de reparações.` : '' }; },
  hMove(w, a, b) { const L = bar(w), p = L[a], q = L[b]; if (!p || a === b || !(b in L)) return; if (q && q.t === p.t && !q.b && !p.b) { const g = Math.min(p.n, MAX - q.n); q.n += g; p.n -= g; if (!p.n) L[a] = 0; } else { L[a] = q; L[b] = p; } return { ok: 1 }; },
  // tirar da máquina para a mão
  hOut(w, id, k, i) { const d = X.dev(id); if (!d) return; if (k === 'disk') { const o = d.disks?.[i]; if (!o) return; if (o.ok && S().svcs.some(v => v.host === id)) return { e: 'Há clientes a usar este disco.' }; d.disks[i] = null; if (!o.ok) (d.gap ||= {})[i] = o.t; X.touch(); return { ok: 1, s: 'unplug', t: `${P(o.t).name} ${out(w, o.t, !o.ok)}.` }; }
    if (k === 'tx') { const t = d.tx?.[i]; if (!t) return; if (X.cableAt(id, i)) return { e: 'Tira primeiro o cabo.' }; delete d.tx[i]; X.touch(); return { ok: 1, s: 'unplug', t: `${P(t).name} ${out(w, t)}.` }; }
    const b = (d.br || []).find(b => b.k === k && !b.out); if (!b) return; b.out = 1; if (k === 'ram') X.dimms(d)[b.i] = 0; X.touch(); return { ok: 1, s: 'unplug', t: `${cap1(P(b.t).name)} ${out(w, b.t, 1)}.` }; },
  // da mão para a máquina
  hIn(w, s, id, k, i) { const d = X.dev(id), q = mine(w, s); if (!d) return; if (!q) return { e: 'Não tens nada nesse quadrado.' }; if (q.b) return { e: 'Essa peça está avariada. Leva-a à bancada.' };
    if (k === 'disk') { if (P(q.t).g !== 'disk') return { e: 'Aqui só entram discos.' }; if (!d.disks || !(i in d.disks)) return; if (d.disks[i]?.ok) return { e: 'Esta baia está ocupada.' }; const o = d.disks[i]; drop1(w, s); d.disks[i] = { t: q.t, ok: true }; d.degr = 0; if (d.gap) delete d.gap[i]; let m = `${P(q.t).name} na baia ${i + 1}.`; if (o) m += ` O avariado ficou ${out(w, o.t, 1)}.`; if (d.dead) { d.dead = false; if (S().svcs.some(v => v.lost && v.host === id)) m = 'Disco novo, mas vazio. Repõe as cópias em Backups, no PC.'; } X.touch(); return { ok: 1, s: 'plug', t: m }; }
    if (k === 'tx') { const p = X.portsOf(id)[i]; if (p?.t !== 'sfp') return { e: 'Os transceivers só entram em portas SFP.' }; if (P(q.t).g !== 'tx') return { e: 'Aqui entra um transceiver.' }; if (P(q.t).g10 > (X.spec(d).q || 25)) return { e: `Esta máquina só aceita transceivers até ${X.spec(d).q || 25} Gb/s.` }; const o = d.tx?.[i]; if (o === q.t) return { e: 'Já tem um igual.' }; if (X.cableAt(id, i)) return { e: 'Tira primeiro o cabo.' }; drop1(w, s); (d.tx ||= {})[i] = q.t; if (o) out(w, o); X.touch(); return { ok: 1, s: 'plug', t: `${P(q.t).name} na porta ${p.n}. A outra ponta precisa de um igual.` }; }
    const b = (d.br || []).find(b => b.k === k); if (!b) return; if (!b.out) return { e: 'Tira primeiro a peça avariada.' }; if (!fits(d, b, q.t)) return { e: b.k === 'psu' ? `Esta máquina leva: ${P(b.t).name}.` : 'Essa peça não serve aqui.' }; drop1(w, s); if (k === 'ram') X.dimms(d)[b.i] = q.t; d.br = d.br.filter(o => o !== b); X.touch(); X.stat('swap'); return { ok: 1, s: 'plug', t: `${NAME[k](b)} nova. ${d.br.length ? 'Ainda falta uma coisa.' : `${d.name} está em ordem.`}` }; },
  devOut(id) { const d = X.dev(id); if (!d?.fault) return; S().cables = S().cables.filter(c => c.a[0] !== id && c.b[0] !== id); S().devs = S().devs.filter(q => q !== d); X.touch(); return { ok: 1, carry: { type: d.type, dev: d }, s: 'unplug' }; },
  wire(id, col) { const c = S().cables.find(c => c.id === id); if (!c?.bad) return; if (S().money < 3) return { e: 'Nem 3 € para um cabo.' }; X.pay(-3); c.bad = false; X.touch(); return { ok: 1, s: 'plug', t: 'Cabo novo.' }; },
};
