// O primeiro servidor: quando o carro do avô sai da garagem, fica lá uma mesa com o PC que uma cliente já não quer.
// Aloja sites e serviços pequenos do bairro. Tem limites a sério: processador, memória, disco, pó e cópias de segurança.
import * as X from './sim.js';
import * as SG from './stage.js';
const S = () => X.S, R = a => a[Math.floor(Math.random() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v));
// processador (núcleos), memória (GB), disco (GB) e quanto paga por dia
export const KIND = {
  site: { n: 'Site', c: .3, r: .5, d: 5, p: [6, 9], w: ['Barbearia Navalha', 'Florista Dália', 'Café Central', 'Rancho do Bairro'], t: ['Só preciso de uma página com o horário e fotografias.', 'Queria um site simples, para me encontrarem.'] },
  loja: { n: 'Loja online', c: 1, r: 2, d: 25, p: [14, 20], w: ['Livraria do Largo', 'Sapataria Sola', 'Vinhos da Encosta'], t: ['Quero vender pela internet. Se for abaixo, perco encomendas.'] },
  mail: { n: 'Correio', c: .5, r: 1, d: 40, p: [9, 13], w: ['Farmácia Central', 'Condomínio do 14', 'Oficina Pistão'], t: ['Queremos endereços de correio com o nosso nome.'] },
  foto: { n: 'Cópia de fotografias', c: .2, r: .5, d: 130, p: [8, 12], w: ['Dona Graça', 'Avó Celeste', 'Estúdio Lente'], t: ['Tenho medo de perder as fotografias todas.'] },
  jogo: { n: 'Servidor de jogos', c: 2, r: 4, d: 20, p: [18, 26], w: ['Tiago do 3.º', 'Os miúdos da escola'], t: ['Somos dez a jogar todas as noites. Não pode engasgar.'] },
  cam: { n: 'Câmaras da loja', c: 1.2, r: 1, d: 110, p: [13, 18], w: ['Mini Mercado', 'Carlos do talho'], t: ['Quero ver a loja no telemóvel e guardar uma semana de imagens.'] },
  marc: { n: 'Marcações', c: .4, r: 1, d: 8, p: [8, 12], w: ['Clínica Sorriso', 'Ginásio Suor'], t: ['As pessoas querem marcar pela internet, a qualquer hora.'] },
};
// melhoramentos que cabem nesta caixa: [nome, preço, máximo]
export const UP = { ram: ['Mais 8 GB de memória', 45, 3], disk: ['Mais um disco de 500 GB', 58, 3], cpu: ['Processador com mais 2 núcleos', 120, 2], ups: ['Bateria (UPS) para falhas de luz', 75, 1] };
export const caps = () => { const u = S().hs.up; return { c: 2 + u.cpu * 2, r: 4 + u.ram * 8, d: 250 + u.disk * 500 }; };
export const use = (L = S().hs.sv) => L.reduce((a, q) => ({ c: a.c + KIND[q.k].c, r: a.r + KIND[q.k].r, d: a.d + KIND[q.k].d }), { c: 0, r: 0, d: 0 });
export const load = () => { const c = caps(), u = use(); return Math.max(u.c / c.c, u.r / c.r); }, income = () => S().hs.sv.reduce((a, q) => a + (q.i > 0 ? 0 : q.pay), 0);
export const dayIn = () => S().stage === 1 && S().hs?.st === 2 && !S().hs.dn ? income() : 0;
export const lacksFor = k => { const c = caps(), u = use(), q = KIND[k]; return u.c + q.c > c.c * 1.15 ? 'processador' : u.r + q.r > c.r ? 'memória' : u.d + q.d > c.d ? 'disco' : ''; };
export const live = () => S().stage === 1 && S().hs.st > 0;
export function migrate(s) { s.hs ||= { st: 0, up: { ram: 0, disk: 0, cpu: 0, ups: 0 }, sv: [], rq: [], dn: 0, dust: 0, bk: 0, nx: 40, wt: 0 }; }
export function ask(k) { const h = S().hs, used = new Set([...h.sv, ...h.rq].map(q => q.who)); k = KIND[k] ? k : R(Object.keys(KIND)); const w = KIND[k].w.filter(n => !used.has(n)); if (!w.length) return; const [a, b] = KIND[k].p, q = { id: X.nid('h'), k, who: R(w), t: R(KIND[k].t), pay: a + Math.round(Math.random() * (b - a)), exp: 1440 + Math.random() * 900 }; h.rq.push(q); X.say(`${q.who} quer alojar: ${KIND[k].n.toLowerCase()}. Vê no PC, em Servidor.`, 'mail'); return q; }
const down = m => { const h = S().hs; if (h.dn) return; h.dn = 1; X.say(m, 'bad'); X.touch(); };
export function tick(m) { const s = S(), h = s.hs; if (s.stage !== 1 || s.oldr) return;
  if (!h.st) { if (s.oc.st >= 2 && (h.wt += m) > 12) { h.st = 1; X.say('Dona Graça comprou um portátil e deixou-te o computador antigo: "Faz dele o que quiseres." Está na mesa, onde estava o carro.', 'mail'); X.LV.bell = 1; } return; }
  if (h.st < 2) return;
  for (const q of h.sv) if (q.i > 0 && !h.dn && (q.i -= m) <= 0) { q.i = 0; X.stat('hosted'); X.say(`${q.who}: ${KIND[q.k].n.toLowerCase()} no ar. Paga ${q.pay} € por dia.`, 'good'); }
  if (h.bt > 0 && (h.bt -= m) <= 0) { h.bt = 0; h.bk = s.day; X.say('Cópia de segurança feita.', 'good'); }
  for (const q of [...h.rq]) if ((q.exp -= m) <= 0) h.rq = h.rq.filter(k => k !== q);
  if (SG.open() && (h.nx -= m) <= 0) { h.nx = 120 + Math.random() * 170; if (h.rq.length < 3) ask(); }
  if (!X.gridOn() && !h.up.ups) down('A luz foi abaixo e o servidor da garagem desligou-se. Liga-o na mesa.'); }
// chamado uma vez por hora de jogo
export function hour() { const s = S(), h = s.hs; if (s.stage !== 1 || h?.st !== 2) return; h.dust = Math.min(100, h.dust + .55 + (s.gate ? .35 : 0));
  if (h.dn) { for (const q of h.sv) q.sat = Math.max(0, q.sat - (q.k === 'loja' || q.k === 'jogo' ? 5 : 3)); } else { X.pay(income() / 24); for (const q of h.sv) if (!q.i) q.sat = Math.min(100, q.sat + 1.2); const ld = load(); if (h.sv.length && Math.random() < .004 + Math.max(0, ld - .8) * .22 + h.dust / 100 * .03) down(ld > .95 ? 'O servidor da garagem bloqueou: tem trabalho a mais. Reinicia-o e pensa em mais memória ou processador.' : h.dust > 60 ? 'O servidor da garagem aqueceu e bloqueou. Está cheio de pó.' : 'O servidor da garagem bloqueou. Vai à mesa e reinicia-o.'); }
  if (h.sv.length > 1 && Math.random() < .0011) { if (h.bk && s.day - h.bk < 2) X.say('Um disco do servidor da garagem avariou, mas a cópia de segurança salvou tudo.', 'good'); else { const q = h.sv.reduce((a, b) => KIND[b.k].d > KIND[a.k].d ? b : a); h.sv = h.sv.filter(v => v !== q); s.rep = Math.max(0, s.rep - .1); X.say(`Um disco avariou e perderam-se os dados de ${q.who}. Sem cópia de segurança não havia nada a fazer.`, 'bad'); } }
  for (const q of [...h.sv]) if (q.sat < 15) { h.sv = h.sv.filter(v => v !== q); s.rep = Math.max(0, s.rep - .05); X.say(`${q.who} fartou-se das falhas e saiu.`, 'bad'); } }
// na mudança para o armazém, os clientes da garagem ajudam à festa
export function moved() { const s = S(), h = s.hs, n = h.sv.length; h.st = 0; h.wt = -1e9; if (!n) return; const v = Math.round(income() * 3); s.rep = Math.min(5, s.rep + n * .04); X.pay(v); h.sv = []; h.rq = []; X.say(`Os ${n} clientes do servidor da garagem pagaram ${v} € adiantados e vão recomendar-te.`, 'good'); }
export const C13 = {
  hsOn() { const h = S().hs; if (h.st === 1) { h.st = 2; h.nx = 90; X.stat('homesrv'); if (!h.rq.length) { ask('site'); ask('mail'); } return { ok: 1, s: 'win', t: 'Sistema instalado. É o teu primeiro servidor!' }; } if (!h.dn) return; if (!X.gridOn() && !h.up.ups) return { e: 'Não há luz.' }; h.dn = 0; return { ok: 1, s: 'plug', t: 'Servidor a trabalhar outra vez.' }; },
  hsTake(id) { const h = S().hs, q = h.rq.find(k => k.id === id); if (!q || h.st !== 2) return; const e = lacksFor(q.k); if (e) return { e: `Não chega o ${e === 'memória' ? 'espaço na memória' : e}. Melhora a máquina primeiro.` }; h.rq = h.rq.filter(k => k !== q); h.sv.push({ id: q.id, k: q.k, who: q.who, pay: q.pay, sat: 80, i: 25 }); return { ok: 1, s: 'good', t: `A instalar para ${q.who}.` }; },
  hsNo(id) { const h = S().hs; h.rq = h.rq.filter(k => k.id !== id); return { ok: 1 }; },
  hsEnd(id) { const h = S().hs, q = h.sv.find(k => k.id === id); if (!q) return; h.sv = h.sv.filter(k => k !== q); return { ok: 1, t: `${q.who} saiu do servidor.` }; },
  hsClean() { const h = S().hs; h.dust = 0; return { ok: 1, s: 'whoosh', t: 'Sem pó, respira muito melhor.' }; },
  hsUp(k) { const h = S().hs, u = UP[k]; if (!u || h.st !== 2) return; if (h.up[k] >= u[2]) return { e: 'Não cabe mais nesta caixa.' }; const p = u[1] * (1 + h.up[k] * .35) | 0; if (S().money < p) return { e: 'Não tens dinheiro que chegue.' }; X.pay(-p); h.up[k]++; return { ok: 1, s: 'cash', t: `${u[0]}: montado.` }; },
  hsBk() { const h = S().hs; if (h.st !== 2 || h.dn || h.bt > 0) return; h.bt = 45; return { ok: 1, t: 'A copiar tudo para um disco à parte. Demora três quartos de hora.' }; },
};
