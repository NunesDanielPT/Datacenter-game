// Obras no espaço: encomendam-se, vêm os pedreiros, demoram, e o sítio fica diferente
import * as X from './sim.js';
const S = () => X.S;
export const WORK = {
  epox: { st: 2, name: 'Chão pintado e nivelado', price: 1100, h: 9, d: 'Cimento polido e pintado, com os corredores marcados. O sítio fica mais confortável.', c: 6 },
  isol: { st: 2, name: 'Isolamento e paredes novas', price: 2400, h: 14, d: 'Paredes forradas e caiadas. A sala aquece menos e cada rack fica mais fresco.', c: 5 },
  quad: { st: 2, name: 'Quadro elétrico maior', price: 2900, h: 8, d: 'De 9 para 15 kW. Dá para encher os racks sem disparar.' },
  esc: { st: 2, name: 'Escritório envidraçado', price: 3600, h: 16, d: 'Uma divisória de vidro à volta da secretária. Dá lugar a mais uma pessoa na equipa.', c: 8 },
  oper: { st: 3, name: 'Ala do operador de internet', price: 18000, h: 26, d: 'Constrói-se uma ala nova, com entrada pela oficina: 4 lugares para racks, o quadro das fibras da rua e uma sala de controlo. É o que precisas para venderes internet.' },
  cont: { st: 3, name: 'Corredor frio fechado', price: 6200, h: 12, d: 'Portas e teto de vidro entre as filas. O quente de um rack deixa de aquecer o do lado.' },
  free: { st: 3, name: 'Ar da rua no telhado', price: 9800, h: 14, d: 'Quando lá fora está fresco, arrefece-se com ar da rua. O ar condicionado gasta menos 60% de eletricidade.' },
};
export function migrate(s) { s.wk ||= { d: {}, on: null, left: 0 }; }
export const has = k => !!S()?.wk?.d[k], cur = () => S().wk?.on, pct = () => { const k = cur(); return k ? Math.round(100 - S().wk.left / (WORK[k].h * 60) * 100) : 0; };
export const shift = () => { const h = S().t / 60; return h >= 8 && h < 19; }, list = () => Object.entries(WORK).filter(([, w]) => w.st === S().stage);
export const comfort = () => Object.entries(WORK).reduce((a, [k, w]) => a + (w.st === S().stage && has(k) ? w.c || 0 : 0), 0), left = () => { const h = S().wk.left / 60; return h > 11 ? `${Math.ceil(h / 11)} dias` : `${Math.max(1, Math.ceil(h))} h de trabalho`; };
export function tick(m) { const w = S().wk; if (!w.on || !shift()) return; w.left -= m; if (w.left > 0) return; const k = w.on; w.d[k] = 1; w.on = null; w.left = 0; X.touch(); X.stat('obra'); X.say(`Obra terminada: ${WORK[k].name}.`, 'good'); }
export function finish() { if (S().wk.on) S().wk.left = .01, S().wk.fast = 1; const w = S().wk, k = w.on; if (!k) return; w.d[k] = 1; w.on = null; w.left = 0; X.touch(); }
export const C21 = {
  work(k) { const w = WORK[k], s = S(); if (!w || w.st !== s.stage || has(k)) return; if (s.wk.on) return { e: 'Já há uma obra a decorrer. Espera que acabe.' }; if (s.money < w.price) return { e: 'Não tens dinheiro que chegue.' }; X.pay(-w.price); s.wk.on = k; s.wk.left = w.h * 60; return { t: `Os pedreiros vêm entre as 8 e as 19 horas. Contam acabar em ${left()}.`, s: 'cash' }; },
};
