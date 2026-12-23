// O carro do avô: está na garagem debaixo de uma lona. Destapa-se, arranja-se com peças (ou paga-se) e é o primeiro carro
import * as X from './sim.js';
import * as SG from './stage.js';
import { HQ, BAYS } from './cityplan.js';
const S = () => X.S;
export const OP = { bat: ['Bateria', 48], velas: ['Velas e cabos', 22], corr: ['Correia da ventoinha', 16], rad: ['Radiador', 70], trav: ['Travões', 38], pneus: ['Quatro pneus', 110] }, KS = Object.keys(OP);
export const used = k => Math.round(OP[k][1] * .6), left = () => KS.filter(k => !S().oc.m[k]), need = () => left().filter(k => !S().oc.h[k]), have = () => left().filter(k => S().oc.h[k]), onWay = k => [...S().dq, ...S().boxes].some(o => o.in?.oc?.[k]);
export const mec = () => Math.round(need().reduce((a, k) => a + OP[k][1], 0) * 1.4 + left().length * 35), ripe = () => S().g1 >= 8;
export function migrate(s) { s.oc ||= { st: s.stage === 1 && !s.oldr ? 0 : 3, h: {}, m: {}, mec: 0 }; }
// primeiro lugar livre da empresa; se estiverem todos ocupados, o lugar da rua mais perto
export const parkAt = me => { const [x0, z0] = HQ.park[0], busy = p => S().cars.some(c => c !== me && Math.hypot(c.x - p[0], c.z - p[1]) < 2.4); return HQ.park.find(p => !busy(p)) || BAYS.filter(b => b.k === 'pub').sort((p, q) => Math.hypot(p.x - x0, p.z - z0) - Math.hypot(q.x - x0, q.z - z0)).map(b => [b.x, b.z, b.a]).find(p => !busy(p)); };
export function tick(m) { const o = S().oc; if (o.st !== 1 || !(o.mec > 0) || (o.mec -= m) > 0) return; o.mec = 0; for (const k of KS) { o.m[k] = 1; delete o.h[k]; } X.say('O mecânico acabou o carro do avô. Só falta dar à chave.', 'good'); X.LV.bell = 1; }
export function sold() { const o = S().oc; if (o.st > 1) return; o.st = 3; X.pay(300); X.say('Um colecionador ficou com o carro do avô por 300 €.', 'good'); }
export const C12 = {
  ocOpen() { const o = S().oc; if (o.st !== 0) return; if (!ripe()) return { e: 'Trata primeiro dos vizinhos. O carro não foge.' }; o.st = 1; X.stat('oldcar'); return { ok: 1, s: 'whoosh', t: 'É o carro do avô! Falta-lhe quase tudo, mas a chapa está boa.' }; },
  ocBuy(k, here) { const o = S().oc; if (o.st !== 1 || !OP[k] || o.m[k] || o.h[k]) return; if (onWay(k)) return { e: 'Essa já vem a caminho.' }; if (o.mec > 0) return { e: 'O mecânico já está a tratar disso.' }; const p = here ? used(k) : OP[k][1]; if (S().money < p) return { e: 'Não tens dinheiro que chegue.' }; X.pay(-p); if (here) { o.h[k] = 1; return { ok: 1, s: 'cash', t: `${OP[k][0]} contigo. Monta no carro, na garagem.` }; } SG.parcel('oc', k, 1); return { ok: 1, s: 'coin' }; },
  ocFit(k) { const o = S().oc; if (o.st !== 1 || !o.h[k] || o.m[k]) return; delete o.h[k]; o.m[k] = 1; const n = left().length; return { ok: 1, s: 'plug', t: `${OP[k][0]} no sítio. ${n ? n === 1 ? 'Falta uma coisa.' : `Faltam ${n} coisas.` : 'Já só falta dar à chave!'}` }; },
  ocMec() { const o = S().oc, p = mec(); if (o.st !== 1 || o.mec > 0 || !left().length) return; if (S().money < p) return { e: 'Não tens dinheiro que chegue.' }; X.pay(-p); o.mec = 180; return { ok: 1, s: 'cash', t: 'O mecânico do bairro já meteu mãos à obra. Daqui a umas três horas está pronto.' }; },
  ocRun() { const s = S(), o = s.oc; if (o.st !== 1 || left().length) return; o.st = 2; const [x, z, a] = parkAt(); s.cars.push({ id: X.nid('v'), type: 'old', x, z, a }); X.stat('oldrun'); X.say('O carro do avô voltou a andar! Está estacionado à porta.', 'good'); return { ok: 1, s: 'win' }; },
};
