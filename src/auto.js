// Resolução automática: baixa-a quando a placa não aguenta e volta a subi-la quando há folga
export const A = { s: 1, lo: 0, hi: 0, hold: 0, top: 1, topT: 0, base: 0, up: 0 };
export const reset = () => Object.assign(A, { s: 1, lo: 0, hi: 0, hold: 0, top: 1, topT: 0, base: 0, up: 0 });
export function step(fps, dt, want = 60) { const r = Math.round; if (A.hold > 0) { A.hold -= dt; return A.s; } if (A.topT > 0 && (A.topT -= dt) <= 0) A.top = 1;
  if (A.up > 0) A.up -= dt; A.lo = fps < want * .84 ? A.lo + dt : 0; A.hi = fps > want * .965 ? A.hi + dt : 0;
  if (A.lo > 2.4 && A.s > .66) { if (A.up > 0) { A.top = r((A.s - .1) * 10) / 10; A.topT = 120; } if (A.s === 1) A.base = fps; A.s = r((A.s - .1) * 10) / 10; A.lo = 0; A.hi = 0; if (A.s <= .7 && fps < A.base * 1.08) { A.s = 1; A.hold = 600; } } // se baixar não ajuda, o problema não é a placa
  else if (A.hi > 9 && A.s < A.top) { A.s = r((A.s + .1) * 10) / 10; A.hi = 0; A.up = 12; } return A.s; }
