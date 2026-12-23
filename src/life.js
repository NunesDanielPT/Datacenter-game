// Fome, sede, casa de banho, sono e álcool. São de cada jogador.
import * as V from './data3.js';
import { sfx } from './audio.js';
export const n = { f: 85, s: 80, p: 15, c: 10, e: 90, a: 0 }; let ctx, warn = {}, act = null; export const init = c => { ctx = c; };
export const load = o => { Object.assign(n, { f: 85, s: 80, p: 15, c: 10, e: 90, a: 0 }, o || {}); act = null; warn = {}; };
export const busy = () => act; export const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
// por segundo real: leve (de origem) e realista
const RL = { 1: { f: -100 / 5400, s: -100 / 4500, p: 100 / 9000, c: 100 / 16000, e: -100 / 5400 }, 2: { f: -100 / 900, s: -100 / 660, p: 100 / 2600, c: 100 / 5200, e: -100 / 1300 } }, lvl = () => ctx?.lvl?.() || 1;
export function start(k, dur, o = {}) { act = { k, t: 0, dur, ...o }; } export function stop() { const a = act; act = null; a?.end?.(); }
const SAY = { f: ['Estás com fome. Vê o que tens na mochila (B).', 'Estás esfomeado e já não consegues correr.'], s: ['Estás com sede. Bebe qualquer coisa.', 'Precisas mesmo de beber água.'], e: ['Estás cansado. Um café ajuda, dormir ajuda mais.', 'Mal te aguentas de pé.'], p: ['Precisas de ir à casa de banho.', 'Não aguentas muito mais!'], c: ['A barriga dá sinais. Casa de banho à vista?', 'Corre para a casa de banho!'] };
export function tick(dt) { if (act) { act.t += dt; act.tick?.(dt, act); if (act && act.dur && act.t >= act.dur) stop(); }
  n.a = Math.max(0, n.a - dt * .55); if (!ctx.on()) { Object.assign(n, { f: 90, s: 90, p: 5, c: 5, e: 90 }); return; } const R = RL[lvl()], hard = lvl() > 1; for (const k in R) n[k] = cl(n[k] + R[k] * dt * (k === 'e' && act?.rest ? 0 : 1));
  for (const k in SAY) { const v = k === 'p' || k === 'c' ? n[k] : 100 - n[k], l = hard ? v > 92 ? 2 : v > 75 ? 1 : 0 : v > 90 ? 1 : 0; if (l > (warn[k] || 0)) { ctx.toast(SAY[k][l - 1], l > 1 ? 'bad' : 'info'); if (l > 1) sfx('belly'); } warn[k] = l; }
  if (!act) { if (hard) { if (n.p >= 100) { n.p = 5; ctx.accident('p'); } if (n.c >= 100) { n.c = 5; ctx.accident('c'); } if (n.e <= 0) ctx.faint('sono'); } if (n.a >= 95) ctx.faint('copos'); } }
export function eat(k) { const f = V.FOOD[k]; for (const q of ['f', 's', 'e', 'p', 'c', 'a']) if (f[q]) n[q] = cl(n[q] + f[q] * (q === 'p' || q === 'c' ? .55 : 1), 0, q === 'a' ? 100 : q === 'p' || q === 'c' ? 97 : 100); }
export const slow = () => (lvl() > 1 && (n.f < 8 || n.e < 8 || n.s < 6) ? .68 : 1) * (n.a > 55 ? .85 : 1), canRun = () => lvl() < 2 || n.f > 8 && n.e > 8 && n.c < 93;
