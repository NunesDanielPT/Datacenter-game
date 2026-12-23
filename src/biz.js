// Outras maneiras de ganhar dinheiro, e quantas propostas o jogador quer receber
import * as X from './sim.js';
import * as D from './data.js';
import * as V from './data3.js';
import { SITES } from './data4.js';
import { SPOT } from './cityplan.js';
const S = () => X.S, R = a => a[Math.floor(Math.random() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v));
export const PACE = ['Nenhuns', 'Poucos', 'Alguns', 'Muitos'], KW = [0, .42, 1, 1.9], SOLAR = { max: 8, price: 2400 };
export function migrate(s) { const b = s.biz ||= {}; b.pace ??= 1; b.jpace ??= 1; b.spare ??= 0; b.px ??= 1; b.coin ??= 2900; b.coins ??= 0; b.solar ??= 0; b.cow ??= 0; b.sh ||= {}; b.hx ||= { px: [], coin: [] }; b.sp ||= {}; b.box ||= []; for (const r of s.rivals) b.sp[r.id] ??= Math.round(r.q * 4); }
// capacidade ligada que nenhum cliente está a usar
export function spare() { let v = 0, g = 0; for (const d of S().devs) { if (X.spec(d).k !== 'server' || d.dead || d.crash || !X.RT.d?.[d.id]?.pw || X.exclusive(d)) continue; v += Math.max(0, X.capacity(d).cpu); if ((D.DEV[d.type].like || d.type) === 'gpu') g += 4; } return { v, g }; }
export const sun = () => Math.max(0, Math.sin((S().t / 1440 - .25) * Math.PI * 2));
export const rate = { market: () => { const q = spare(); return q.v * .95 * S().biz.px + q.g * 48 * S().biz.px; }, mine: () => { const q = spare(); return (q.g * .021 + q.v * .00022); }, solar: () => S().biz.solar * 27, cow: () => { const b = S().biz; return b.cow ? Math.round(18 + X.comfort() * 2.1 * (.6 + S().rep / 8)) : 0; } };
export const income = () => { const b = S().biz; return b ? (b.spare === 1 ? rate.market() : 0) + rate.solar() + rate.cow() : 0; };
const P = (id) => SPOT[id];
export function parcels() { const s = S(), b = s.biz; while (b.box.length < 3) { const from = R(['shop', 'junk', 'cafe', ...SITES.map(q => q.id)]), to = R(SITES.map(q => q.id).filter(i => i !== from)), A = P(from), B = P(to), d = Math.abs(A.x - B.x) + Math.abs(A.z - B.z); if (d < 40) continue; const fr = Math.random() < .3; b.box.push({ id: X.nid('e'), from, to, pay: Math.round((28 + d * .42) * (fr ? 1.5 : 1) / 5) * 5, fr, what: R(['Um caixote com monitores', 'Documentos assinados', 'Um bolo de aniversário', 'Peças de servidor', 'Uma planta enorme', 'Um quadro embrulhado', 'Medicamentos', 'Uma guitarra', 'Cabos e fichas', 'Um aquário vazio']) }); } return b.box; }
export const nameOf = k => ({ shop: 'Peças & Cabos', junk: 'Sucata do Aires', cafe: 'Café Central' })[k] || SITES.find(q => q.id === k)?.name;
export function hour() { const s = S(), b = s.biz; if (b.spare === 1) X.pay(rate.market() / 24); if (b.spare === 2) b.coins += rate.mine() / 24; if (b.spare) X.pay(-spare().v * .07 / 24); if (b.solar) X.pay(rate.solar() / 24 * sun() * Math.PI); if (b.cow) { const h = Math.floor(s.t / 60); if (h >= 9 && h < 19) X.pay(rate.cow() / 10); if (h === 14 && Math.random() < .12) { const M = s.mess; if (M.length < 20) M.push({ id: X.nid('o'), x: 9 + Math.random() * 3, z: 8.5 + Math.random() * 3, k: 'w', s: .8 }); } }
  b.px = cl(b.px + (1 - b.px) * .06 + (Math.random() - .5) * .16, .45, 2.1); b.coin = cl(b.coin * (1 + (Math.random() - .497) * .045), 700, 14000); if (Math.floor(s.t / 60) % 4 === 0) { for (const k of ['px', 'coin']) { b.hx[k].push(+b[k].toFixed(2)); if (b.hx[k].length > 42) b.hx[k].shift(); } } if (b.del && b.del.t !== undefined) b.del.t += 60; }
export function daily() { const b = S().biz; for (const r of S().rivals) { const aim = r.q * 4 * (r.war ? .85 : 1); b.sp[r.id] = Math.max(4, Math.round((b.sp[r.id] + (aim - b.sp[r.id]) * .22) * (1 + (Math.random() - .48) * .1) * 100) / 100); } }
export const C8 = {
  // pedidos abertos ou fechados: ao reabrir, quem esperava aparece quase todo de seguida
  reqOpen() { const s = S(), b = s.biz; b.shut = b.shut ? 0 : 1; if (!b.shut) { s.nextReq = 3; b.rain = 6; } return { ok: 1, s: b.shut ? 'click' : 'good', t: b.shut ? 'Serviço indisponível: ninguém novo te faz pedidos.' : 'Voltaste a aceitar pedidos.' }; },
  bizSet(k, v) { const b = S().biz; v = +v; if (!['pace', 'jpace', 'spare', 'cow'].includes(k) || !(v >= 0 && v <= 3)) return; b[k] = Math.round(v); return { ok: 1 }; },
  solar() { const b = S().biz; if (b.solar >= SOLAR.max) return { e: 'O telhado já está cheio.' }; if (S().money < SOLAR.price) return { e: 'Não tens dinheiro que chegue.' }; X.pay(-SOLAR.price); b.solar++; return { t: 'Fila de painéis montada no telhado.', s: 'good' }; },
  coinSell() { const b = S().biz, v = Math.floor(b.coins * b.coin); if (v < 1) return { e: 'Ainda não tens nada para vender.' }; b.coins = 0; X.pay(v); X.stat('coin'); return { t: `Vendeste as moedas por ${v} €.`, s: 'cash' }; },
  shBuy(id, n) { const b = S().biz; n = Math.floor(+n); if (!b.sp[id] || !(n > 0 && n <= 1000)) return; const c = b.sp[id] * n * 1.01; if (S().money < c) return { e: 'Não tens dinheiro que chegue.' }; X.pay(-c); const h = b.sh[id] ||= { n: 0, c: 0 }; h.n += n; h.c += c; return { s: 'cash' }; },
  shSell(id) { const b = S().biz, h = b.sh[id]; if (!h?.n) return; const v = b.sp[id] * h.n * .99; X.pay(v); delete b.sh[id]; if (v > h.c) X.stat('stock'); return { t: `Vendeste por ${Math.round(v)} €, ${v >= h.c ? 'ganhaste' : 'perdeste'} ${Math.abs(Math.round(v - h.c))} €.`, s: v >= h.c ? 'cash' : 'bad' }; },
  delTake(id) { const b = S().biz, q = b.box.find(q => q.id === id); if (!q) return; if (b.del) return { e: 'Acaba primeiro a entrega que tens.' }; b.box = b.box.filter(k => k !== q); b.del = { ...q, got: 0 }; S().gps = 'p:' + q.from; return { t: `Vai buscar a encomenda: ${nameOf(q.from)}.` }; },
  delGet(at) { const b = S().biz, q = b.del; if (!q || q.got || q.from !== at) return; q.got = 1; q.t = 0; S().gps = 'p:' + q.to; return { t: `${q.what} contigo. Entrega em ${nameOf(q.to)}.`, s: 'tap' }; },
  delDone(at) { const b = S().biz, q = b.del; if (!q?.got || q.to !== at) return; const late = q.fr && q.t > 180, p = Math.round(q.pay * (late ? .6 : 1)); b.del = null; S().gps = null; X.pay(p); X.stat('parcel'); S().rep = Math.min(5, S().rep + .01); return { t: late ? `Entregue, mas tarde. +${p} €` : `Entregue! +${p} €`, s: 'cash' }; },
  delDrop() { S().biz.del = null; S().gps = null; return { t: 'Entrega cancelada.' }; },
};
