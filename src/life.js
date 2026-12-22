// Fome, sede, casa de banho, sono e álcool. São de cada jogador.
import * as V from './data3.js';
import { sfx } from './audio.js';
export const n = { f: 85, s: 80, p: 15, c: 10, e: 90, a: 0 }; let ctx, warn = {}, act = null; export const init = c => { ctx = c; };
export const load = o => { Object.assign(n, { f: 85, s: 80, p: 15, c: 10, e: 90, a: 0 }, o || {}); act = null; warn = {}; };
export const busy = () => act; export const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const R = { f: -100 / 900, s: -100 / 660, p: 100 / 900, c: 100 / 1500, e: -100 / 1300 }; // por segundo real
export function start(k, dur, o = {}) { act = { k, t: 0, dur, ...o }; } export function stop() { const a = act; act = null; a?.end?.(); }
const SAY = { f: ['Estás com fome. Há comida na cozinha da área de lazer.', 'Estás esfomeado e já não consegues correr.'], s: ['Estás com sede. O bebedouro é de graça.', 'Precisas mesmo de beber água.'], e: ['Estás cansado. Um café ou o sofá ajudam.', 'Mal te aguentas de pé.'], p: ['Precisas de ir à casa de banho.', 'Não aguentas muito mais!'], c: ['A barriga dá sinais. Casa de banho à vista?', 'Corre para a casa de banho!'] };
export function tick(dt) { if (act) { act.t += dt; act.tick?.(dt, act); if (act && act.dur && act.t >= act.dur) stop(); }
  n.a = Math.max(0, n.a - dt * .55); if (!ctx.on()) { Object.assign(n, { f: 90, s: 90, p: 5, c: 5, e: 90 }); return; } for (const k in R) n[k] = cl(n[k] + R[k] * dt * (k === 'e' && act?.rest ? 0 : 1));
  for (const k in SAY) { const v = k === 'p' || k === 'c' ? n[k] : 100 - n[k], l = v > 92 ? 2 : v > 75 ? 1 : 0; if (l > (warn[k] || 0)) { ctx.toast(SAY[k][l - 1], l > 1 ? 'bad' : 'info'); if (l > 1) sfx('belly'); } warn[k] = l; }
  if (!act) { if (n.p >= 100) { n.p = 5; ctx.accident('p'); } if (n.c >= 100) { n.c = 5; ctx.accident('c'); } if (n.e <= 0) ctx.faint('sono'); if (n.a >= 95) ctx.faint('copos'); } }
export function eat(k) { const f = V.FOOD[k]; for (const q of ['f', 's', 'e', 'p', 'c', 'a']) if (f[q]) n[q] = cl(n[q] + f[q], 0, q === 'a' ? 100 : q === 'p' || q === 'c' ? 97 : 100); }
export const slow = () => (n.f < 8 || n.e < 8 || n.s < 6 ? .68 : 1) * (n.a > 55 ? .85 : 1), canRun = () => n.f > 8 && n.e > 8 && n.c < 93;
