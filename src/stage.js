// A carreira: etapas, horário, dinheiro de cada um, mochila, computadores de clientes e contratos. Só regras.
import * as X from './sim.js';
import * as D from './data.js';
import * as V from './data3.js';
import * as E from './data2.js';
import { HQ, SPOT, OFF3 } from './cityplan.js';
import { make } from './fix.js';
const S = () => X.S, R = a => a[Math.floor(Math.random() * a.length)], ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), cl = (v, a, b) => Math.max(a, Math.min(b, v)), num = v => Number.isFinite(+v), clean = s => String(s ?? '').replace(/[<>&"'`]/g, '').trim().slice(0, 16);
// ---------- sítios. Coordenadas da sala; off soma-se para dar o lugar na cidade ----------
export const ST = {
  1: { name: 'Garagem de casa', lot: 'gar', off: [1030.5, 51], b: [-7, -5.5, -.4, 3.3], h: 2.85, front: 3.5, door: [-4.9, -1.9], slots: [0, 1], F: [-6.9, -5.4, -.45, 3.2], keep: [[-5.1, -2.6, -3.3, .3], [-1.8, -5.5, -.4, -2.9], [-7, -5.5, -2.6, -4.85], [-7, -.4, -6, 3.3], [-5, 2, -1.8, 3.4], [-1, 1.5, -.4, 3.1]], wc: [-1.02, -3.62], bench: [-6.55, .75, 1.9], shelf: [-4.45, -5.2], desk: [-.98, -.6, 3], spawn: [-3.3, 1.5], box: [-6.5, 2.8], drop: [-3.4, 2.6], rent: 0, kw: 1.7, crac: 0, staff: 0, park: [[1034.5, 59, Math.PI / 2], [1041, 59, Math.PI / 2]], desc: 'Escura, apertada e cheia de tralha. Mas é tua, e não paga renda.', has: ['2 lugares para racks', 'Sem ar condicionado', 'Quadro elétrico de 1,7 kW'] },
  2: { name: 'Armazém velho', lot: 'arm', off: [1079.5, 48.8], b: [-7, -5.5, 6, 5.5], h: 4.1, front: 5.7, door: [-3.6, .4], slots: [0, 1, 2, 3, 4, 5, 6, 7], F: [-6.9, -5.4, 5.95, 5.4], keep: [[-5.1, -2.6, 1.5, .3], [4.3, .2, 6, 3.3], [-7, -5.5, -2.6, -4.85], [-7, .9, -6, 4], [-3.7, 4.4, .5, 5.5], [1.9, 4.5, 6, 5.5]], wc: [5.35, 2.3], bench: [-6.55, 2.3, 2.8], shelf: [-4.45, -5.2], desk: [5.42, -2.4, 3], spawn: [-1.6, 3.4], box: [-6.5, 4.9], drop: [-1.6, 4.6], rent: 65, kw: 9, crac: 2, staff: 2, park: [[1077, 59, Math.PI / 2], [1084, 59, Math.PI / 2]], price: 6500, rep: 2.9, n: 6, desc: 'Zona industrial. Há ferrugem e humidade, mas cabe o dobro da ambição.', has: ['8 lugares para racks', 'Até 2 aparelhos de ar condicionado', 'Espaço para 2 empregados', 'Quadro elétrico de 9 kW'] },
  3: { name: 'Edifício novo', off: [...OFF3], rise: .11, park: HQ.park.map(p => [...p]), price: 32000, rep: 3.6, n: 18, desc: 'Tudo novo e luminoso, com zona de lazer, e espaço para crescer.', has: ['Até 32 racks, em duas salas', 'Escritório e zona de lazer', 'Armazém e oficina', 'Equipa grande'] },
};
export const st = () => ST[S().stage] || ST[3], small = () => S().stage < 3, off = () => st().off || [0, 0];
export const WAGE0 = 6, BAG = 8, MS = 1440;
export const SHOPF = ['garrafa', 'sandes', 'fruta', 'bolacha', 'batata', 'massa', 'choco', 'cola', 'sumo', 'energ', 'cerveja'], ORDF = ['pizza', 'hamb', 'frango', 'sopa', 'sandes', 'garrafa', 'cola', 'cafe'];
export const now = () => S().day * MS + S().t;
// ---------- jogo novo e jogos antigos ----------
export function career(s) { const g = ST[1]; Object.assign(s, { stage: 1, money: 350, g1: 0, cracs: 0, lng: 3, zones: [0], furn: [{ id: 'm0', type: 'desk', x: g.desk[0], z: g.desk[1], r: g.desk[2] }], t: 8.4 * 60, boxes: [], stock: {} }); return s; }
export function migrate(s) { s.stage ||= 3; s.g1 ??= 9; s.wal ||= { '@': 40 }; s.wal['@'] ??= 40; s.perm ||= {}; s.wage ??= WAGE0; s.duty ||= {}; s.bed = []; s.wake ||= 0; s.bag ||= {}; s.drops ||= []; s.ord ||= null; s.tik ||= []; s.nextTik ??= 200; s.gate ??= 1; s.ren ||= []; s.sum ||= null; s.debt ||= 0; HQ.park = st0(s).park; for (const v of s.svcs) if (v.k !== 'own' && !v.plan) v.till ??= s.day + ri(2, 7); }
const st0 = s => ST[s.stage] || ST[3];
// ---------- quem mexe em quê ----------
let actor = '@'; export const setActor = a => { actor = a || '@'; }, can = (w = actor) => w === '@' || !!S().perm[w], wal = w => S().wal[w] ??= 25;
export const SPEND = new Set(['buy', 'up', 'zone', 'furn', 'pc', 'hire', 'promo', 'lure', 'kit', 'carBuy', 'carHome', 'retroBuy', 'retroStep', 'solar', 'shBuy', 'coinSell', 'shSell', 'ispSet', 'ispAsk', 'ispEnd', 'pubBuy', 'compBuy', 'lotBuy', 'moveUp', 'loan', 'repay', 'takeOut', 'fixSell', 'sell', 'renew', 'fire']);
export const OWNER = new Set(['perm', 'wage']);
export const deny = op => OWNER.has(op) && actor !== '@' ? 'Só o dono pode mudar isto.' : SPEND.has(op) && !can() ? 'O dono ainda não te deu acesso ao dinheiro da empresa.' : '';
// paga do bolso; se não chegar e tiver acesso, usa o dinheiro da empresa
function spend(c) { const s = S(); if (!c) return ''; if (wal(actor) >= c) { s.wal[actor] -= c; day('out', c); return ''; } if (can() && s.money >= c) { X.pay(-c); return 'co'; } return 'no'; }
const day = (k, v, w = actor) => { const s = S(); const q = (s.td ||= {})[w] ||= { in: 0, out: 0, h: 0 }; q[k] += v; };
export const NOPE = () => can() ? 'Nem tu nem a empresa têm dinheiro para isto.' : 'O teu dinheiro não chega. Trabalha umas horas primeiro.';
export function buyFood(k) { const f = V.FOOD[k]; if (!f) return { e: 'Isso não existe.' }; const r = spend(f.price); if (r === 'no') return { e: NOPE() }; if (f.a) X.stat('beer'); X.stat('food'); return { ok: 1, t: r === 'co' ? `Pago com dinheiro da empresa: ${f.price} €.` : '' }; }
// ---------- horário ----------
export const open = () => Object.keys(S().duty).length > 0, onDuty = w => S().duty[w] !== undefined;
function leave(w, auto) { const s = S(), a = s.duty[w]; if (a === undefined) return; delete s.duty[w]; const h = Math.max(0, (now() - a) / 60), p = Math.min(Math.max(0, Math.floor(s.money)), Math.round(h * s.wage)); if (p) X.pay(-p); s.wal[w] = (s.wal[w] || 0) + p; day('in', p, w); day('h', h, w); return `${auto ? 'Turno terminado' : 'Saíste'} ao fim de ${h.toFixed(1).replace('.', ',')} h. Recebeste ${p} € de ordenado.`; }
export const night = () => { const h = S().t / 60; return h >= 18 || h < 6; };
export function sleeping() { const s = S(); return s.bed.length > 0 && s.bed.length >= (X.LV.np || 1); }
// chamado a cada passo, com os minutos que passaram
export function tick(m, t0) { const s = S(), t = s.t; if (t0 < 540 && t >= 540 && !open()) X.say('São 9 horas. Está na hora de entrar ao serviço.', 'info'); if (t0 < 1080 && t >= 1080 && open()) X.say('São 18 horas. Já podes sair, ou ficar a fazer horas.', 'info');
  if (t0 < 480 && t >= 480 && s.bed.length) { s.bed = []; s.wake++; }
  if (s.ord && (s.ord.t -= m) <= 0) { const o = s.ord; s.ord = null; const p = drop0(); s.drops.push({ id: X.nid('k'), k: 'saco', in: o.in, x: p[0], z: p[1] }); X.say('Chegou a comida. O saco está à entrada.', 'good'); X.LV.bell = 1; }
  if (open() && s.stage < 3 && s.g1 > 1) { s.nextTik -= m * 3; if (s.nextTik <= 0) { s.nextTik = (s.stage === 1 ? 330 : 640) + Math.random() * 380; if (s.tik.filter(q => !q.out).length < 4) ticket(); } }
  for (const q of [...s.tik]) if ((q.exp -= m) <= 0) { s.tik = s.tik.filter(k => k !== q); s.rep = Math.max(0, s.rep - .06); X.say(`${q.who} fartou-se de esperar e levou o computador.`, 'bad'); }
  if (s.stage < 3 && X.RT.w / 1000 > st().kw && !s.ev.cut) { s.ev.cut = 45; s.ev.cutT = 0; X.touch(); X.say(`Disparou o quadro: este sítio só aguenta ${String(st().kw).replace('.', ',')} kW. Desliga máquinas ou muda de instalações.`, 'bad'); } }
export const drop0 = () => st().drop || [9.4, 15.1];
export function newDay() { const s = S(); s.sum = { d: s.day - 1, i: s.hist.at(-1)?.i || 0, o: s.hist.at(-1)?.o || 0, p: s.td || {} }; s.td = {}; for (const w of Object.keys(s.duty)) { const m = leave(w, 1); if (m) X.note(m); }
  if (s.debt > 0) { const c = Math.min(s.debt, Math.ceil(s.loan / 20)); X.pay(-c); s.debt = Math.max(0, s.debt - c); X.note(`Prestação do banco: ${c} €.`); if (!s.debt) X.say('Acabaste de pagar o empréstimo.', 'good'); }
  if (s.stage === 1 && s.devs.filter(d => X.RT.d[d.id]?.pw).length > 4 && Math.random() < .4) { X.pay(-25); X.say('Os vizinhos queixaram-se do barulho das ventoinhas. Multa de 25 €.', 'bad'); }
  if (s.stage === 2 && Math.random() < .07 && s.money > 200) { if (s.alarm) X.say('Alguém tentou entrar no armazém esta noite, mas o alarme assustou-o.', 'good'); else { const v = Math.min(900, Math.round(s.money * .08)); X.pay(-v); X.say(`Assalto ao armazém durante a noite. Levaram ${v} € em material. Um alarme ajudava.`, 'bad'); } }
  if (s.stage === 2 && Math.random() < .12) { const [x0, z0, x1, z1] = st().b; for (let i = 0; i < 4; i++) s.mess.push({ id: X.nid('o'), x: x0 + 1 + Math.random() * (x1 - x0 - 2), z: z0 + 1 + Math.random() * (z1 - z0 - 2), k: 'w', s: .8 + Math.random() }); X.say('Choveu e entrou água no armazém. Passa a esfregona.', 'bad'); }
  contracts(); }
// ---------- computadores que os clientes deixam ----------
const WHO = ['Dona Rosa', 'Senhor Abílio', 'Tiago do 3.º', 'Dona Graça', 'Senhor Fernando', 'Marta', 'Avó Celeste', 'Carlos do talho', 'Joana', 'Professor Matias', 'Sofia', 'Senhor Joaquim'], PCN = ['portátil', 'computador', 'computador da loja', 'portátil da neta', 'computador do escritório'];
const TK = { hw: [['Não liga de maneira nenhuma. Ontem estava bom.', 'Desliga-se sozinho ao fim de dez minutos.', 'Cheirou a queimado e apagou-se.', 'Entornei-lhe café. Só um bocadinho.'], [55, 95]], virus: [['Abrem-se janelas de publicidade por todo o lado.', 'Está lentíssimo e a ventoinha não se cala.', 'Diz que ganhei um telemóvel. Cliquei.'], [30, 48]], wifi: [['Em casa não apanha a internet em condições.', 'A rede cai sempre que a minha filha vê filmes.'], [26, 40]] };
export function ticket(k) { const s = S(), who = R(WHO.filter(w => !s.tik.some(q => q.who === w))); k ||= Math.random() < .55 ? 'hw' : Math.random() < .6 ? 'virus' : 'wifi'; const q = { id: X.nid('t'), who, pc: R(PCN), k, txt: R(TK[k][0]), pay: ri(...TK[k][1]), exp: 2 * MS + ri(0, 900) }; if (k === 'hw') { q.f = make('pc', null); q.f.n = 9; } s.tik.push(q); X.say(`${who} deixou o ${q.pc} na bancada: "${q.txt}"`, 'mail'); return q; }
export function pcDone(q, st5) { const s = S(), tip = st5 && Math.random() < .35 ? ri(1, 3) * 5 : 0; s.tik = s.tik.filter(k => k !== q); X.pay(q.pay + tip); X.stat('pcfix'); s.rep = Math.min(5, s.rep + .03); X.say(`${q.who} levou o ${q.pc} a funcionar. +${q.pay} €${tip ? ` e ${tip} € de gorjeta` : ''}`, 'good'); }
export function pcFail(q) { const s = S(); s.tik = s.tik.filter(k => k !== q); s.rep = Math.max(0, s.rep - .08); X.say(`${q.who} levou o ${q.pc} avariado, e não vai dizer bem de ti.`, 'bad'); }
// ---------- contratos ----------
export function contracts() { const s = S(); for (const q of [...s.ren]) { const v = s.svcs.find(v => v.id === q.v); if (!v) { s.ren = s.ren.filter(k => k !== q); continue; } if (q.day + 2 <= s.day) { s.ren = s.ren.filter(k => k !== q); s.rep = Math.max(0, s.rep - .08); X.say(`${v.client} não teve resposta tua e saiu.`, 'bad'); X.endSvc(v); } }
  for (const v of s.svcs) { if (v.k === 'own' || v.plan || !v.till || v.till > s.day || s.ren.some(q => q.v === v.id)) continue; const z = Math.random() + (v.sat - 60) / 160, up = v.cpu && ['vps', 'app'].includes(v.k), k = v.sat < 35 && Math.random() < .7 || z < .08 ? 'quit' : z < .4 ? 'less' : z > .72 && up ? 'more' : 'renew'; const q = { id: X.nid('u'), v: v.id, k, day: s.day, pay: Math.round(v.pay * (k === 'less' ? R([.75, .8, .85]) : k === 'more' ? 1.75 : k === 'quit' ? .7 : 1)) }; if (k === 'more') Object.assign(q, { cpu: v.cpu * 2, ram: v.ram * 2, disk: Math.round((v.disk || 40) * 1.5) }); s.ren.push(q); X.say(`${v.client}: ${{ quit: 'quer acabar o contrato', less: 'quer pagar menos', more: 'quer uma máquina maior', renew: 'quer renovar o contrato' }[k]}. Vê em Contratos.`, 'mail'); } }
const redo = (v, pay) => { v.pay = pay; v.till = S().day + ri(6, 12); v.ry = (v.ry || 0) + 1; X.stat('renew'); };
export const fitsMore = q => { const v = S().svcs.find(v => v.id === q.v), d = v && X.dev(v.host); if (!d) return 'Sem servidor'; const c = X.capacity(d); return c.cpu < q.cpu - v.cpu ? 'Falta processador' : c.ram < q.ram - v.ram ? 'Falta memória' : c.disk < q.disk - (v.disk || 0) ? 'Falta disco' : ''; };
export const needN = i => { const s = S(), g = ST[i]; return [[`${g.price.toLocaleString('pt-PT')} €`, s.money >= g.price], [`Reputação ${String(g.rep).replace('.', ',')}`, s.rep >= g.rep], [`${g.n} trabalhos feitos (tens ${works()})`, works() >= g.n]]; };
export const works = () => { const q = S().st; return (q.pcfix || 0) + (q.job || 0) + S().done; };
export const loanMax = () => [0, 2500, 9000, 30000][S().stage];
export const C10 = {
  clock() { const s = S(); if (onDuty(actor)) return { t: leave(actor), s: 'cash' }; const h = s.t / 60; if (h < 6 || h >= 23) return { e: 'A esta hora não há trabalho. Vai dormir.' }; s.duty[actor] = now(); X.stat('clock'); return { t: h < 9.5 ? 'Entraste ao serviço. Bom trabalho!' : `Entraste às ${Math.floor(h)}:${String(Math.floor(s.t % 60)).padStart(2, '0')}. Hoje dormiste bem.`, s: 'relay' }; },
  bed(on) { const s = S(); s.bed = s.bed.filter(w => w !== actor); if (!on) return { ok: 1 }; if (!night()) return { e: 'Ainda é cedo para dormir. A partir das 18 horas já podes.' }; if (onDuty(actor)) X.note(leave(actor, 1)); s.bed.push(actor); return { ok: 1 }; },
  // dinheiro
  takeOut(n) { const s = S(); n = cl(Math.round(+n) || 0, 0, 500); if (!n) return; if (s.money < n) return { e: 'A empresa não tem esse dinheiro.' }; X.pay(-n); s.wal[actor] = wal(actor) + n; return { t: `Tiraste ${n} € da empresa para ti.`, s: 'cash' }; },
  putIn(n) { const s = S(); n = Math.round(+n) || 0; if (n <= 0 || wal(actor) < n) return { e: 'Não tens esse dinheiro contigo.' }; s.wal[actor] -= n; X.pay(n); return { t: `Puseste ${n} € na empresa.`, s: 'coin' }; },
  give(w, n) { const s = S(); n = Math.round(+n) || 0; if (s.wal[w] === undefined || w === actor || n <= 0 || n > 500) return; if (wal(actor) < n) return { e: 'Não tens esse dinheiro contigo.' }; s.wal[actor] -= n; s.wal[w] += n; return { t: `Deste ${n} €.`, s: 'coin' }; },
  perm(w, on) { const s = S(); if (typeof w !== 'string' || w === '@') return; s.perm[w] = on ? 1 : 0; X.say(on ? `${clean(w)} já pode usar o dinheiro da empresa.` : `${clean(w)} deixou de poder usar o dinheiro da empresa.`); return { ok: 1 }; },
  wage(n) { S().wage = cl(Math.round(+n) || 0, 0, 40); return { ok: 1 }; },
  loan(n) { const s = S(); if (s.debt > 0) return { e: 'Acaba primeiro de pagar o que deves.' }; n = cl(Math.round(+n) || 0, 100, loanMax()); s.loan = Math.round(n * 1.15); s.debt = s.loan; X.pay(n); return { t: `O banco emprestou ${n} €. Pagas ${Math.ceil(s.loan / 20)} € por dia, durante 20 dias.`, s: 'cash' }; },
  repay() { const s = S(); if (!s.debt) return; if (s.money < s.debt) return { e: 'Não chega para pagar tudo.' }; X.pay(-s.debt); s.debt = 0; return { t: 'Dívida paga.', s: 'good' }; },
  // mochila
  bagBuy(k) { const s = S(), b = s.bag[actor] ||= []; if (!SHOPF.includes(k)) return; if (b.length >= BAG) return { e: 'A mochila está cheia.' }; const r = buyFood(k); if (r.e) return r; b.push(k); return { ok: 1, s: 'coin', t: r.t || `${V.FOOD[k].name} na mochila.` }; },
  bagUse(i) { const b = S().bag[actor] ||= [], k = b[i]; if (!k) return; b.splice(i, 1); return { ok: 1, k }; },
  bagDrop(i, x, z) { const s = S(), b = s.bag[actor] ||= [], k = b[i]; if (!k || !num(x) || !num(z)) return; if (s.drops.length > 60) s.drops.shift(); b.splice(i, 1); s.drops.push({ id: X.nid('k'), k, x: +x, z: +z }); return { s: 'tap' }; },
  pick(id) { const s = S(), d = s.drops.find(q => q.id === id), b = s.bag[actor] ||= []; if (!d) return { e: 'Já não está aí.' }; const L = d.in ? [...d.in] : [d.k], n = Math.min(L.length, BAG - b.length); if (!n) return { e: 'A mochila está cheia.' }; b.push(...L.splice(0, n)); if (d.in && L.length) d.in = L; else s.drops = s.drops.filter(q => q !== d); return { t: d.in ? `${n} ${n === 1 ? 'coisa' : 'coisas'} na mochila.${L.length ? ' O resto não coube.' : ''}` : `${V.FOOD[d.k].name} na mochila.`, s: 'tap' }; },
  order(L) { const s = S(); L = (Array.isArray(L) ? L : []).filter(k => ORDF.includes(k)).slice(0, 8); if (!L.length) return { e: 'Escolhe primeiro o que queres.' }; if (s.ord) return { e: 'Já vem uma encomenda a caminho.' }; const c = L.reduce((a, k) => a + V.FOOD[k].price, 0) + 3, r = spend(c); if (r === 'no') return { e: NOPE() }; X.stat('food'); s.ord = { t: 25 + Math.random() * 20, in: L }; return { ok: 1, t: `Encomenda feita, ${c} €${r === 'co' ? ' da empresa' : ''}. Chega daqui a meia hora.`, s: 'cash' }; },
  gate() { if (!small()) return; S().gate = S().gate ? 0 : 1; return { s: 'slide' }; },
  // computadores
  tikDone(id, err) { const q = S().tik.find(k => k.id === id); if (!q || q.k === 'hw') return; pcDone(q, !(+err > 1)); return { ok: 1 }; }, tikBack(id) { const q = S().tik.find(k => k.id === id); if (q) pcFail(q); return { ok: 1 }; },
  // contratos
  renew(id, a) { const s = S(), q = s.ren.find(k => k.id === id), v = q && s.svcs.find(k => k.id === q.v); if (!v) return; const end = () => { s.ren = s.ren.filter(k => k !== q); }, bye = m => { end(); X.endSvc(v); X.say(m, 'bad'); return { ok: 1 }; }, luck = .25 + v.sat / 160 + Math.min(.15, (v.ry || 0) * .04);
    if (a === 'ok') { if (q.k === 'quit') return bye(`O contrato com ${v.client} acabou.`); if (q.k === 'more') { const e = fitsMore(q); if (e) return { e: `${e} no servidor. Faz-lhe um upgrade primeiro.` }; Object.assign(v, { cpu: q.cpu, ram: q.ram, disk: q.disk }); } redo(v, q.pay); end(); X.touch(); return { t: `${v.client} assinou por mais uns dias, a ${v.pay} € por dia.`, s: 'cash' }; }
    if (a === 'mid') { if (q.try) return { e: 'Já fizeste uma contraproposta.' }; q.try = 1; const p = q.k === 'less' ? Math.round((q.pay + v.pay) / 2) : q.k === 'quit' ? Math.round(v.pay * .8) : Math.round(q.pay * 1.12); if (Math.random() < luck * (q.k === 'quit' ? .75 : 1)) { if (q.k === 'more') { q.pay = p; return { t: `${v.client} aceita pagar ${p} €. Falta assinares.`, s: 'good' }; } redo(v, p); end(); return { t: `${v.client} aceitou ${p} € por dia.`, s: 'cash' }; } if (q.k === 'more' || q.k === 'renew') return { e: `${v.client} não aceita mais do que ${q.pay} €.` }; return bye(`${v.client} não gostou da contraproposta e saiu.`); }
    if (a === 'keep') { if (q.k === 'more') { redo(v, v.pay); v.sat = Math.max(0, v.sat - 12); end(); return { t: `${v.client} fica como está, mas queria mais.` }; } if (Math.random() < luck * .8) { redo(v, v.pay); end(); return { t: `${v.client} resmungou, mas ficou ao preço antigo.`, s: 'good' }; } return bye(`${v.client} não aceitou e foi para a concorrência.`); }
    return bye(`O contrato com ${v.client} acabou.`); },
  alarm() { const s = S(); if (s.alarm || !can()) return; if (s.money < 850) return { e: 'O alarme custa 850 €.' }; X.pay(-850); s.alarm = 1; return { t: 'Alarme montado.', s: 'good' }; },
  // mudar de casa
  moveUp() { const s = S(), i = s.stage + 1, g = ST[i]; if (!g) return; const n = needN(i).find(q => !q[1]); if (n) return { e: 'Ainda falta: ' + n[0].toLowerCase() + '.' }; X.pay(-g.price); s.stage = i; s.gate = 1; HQ.park = g.park; s.mess = []; s.drops = []; s.ord = null; s.cars.forEach((c, k) => { if (!c.by) [c.x, c.z, c.a] = g.park[k % g.park.length]; });
    const keep = s.furn.filter(f => f.type !== 'desk'); for (const f of keep) s.boxes.push({ id: X.nid('b'), type: 'furn', furn: { type: f.type } });
    if (i === 3) { s.cracs = Math.max(1, s.cracs); s.zones = [...new Set([0, ...D.ZONES.map((z, k) => k).filter(k => s.racks.some(r => D.ZONES[k].slots.includes(r.slot)))])]; s.furn = [...E.FURN0, ...E.FURN1, ['board', 6.26, 8.4, 1]].map(([type, x, z, r]) => ({ id: X.nid('m'), type, x, z, r })); for (const t of ['work', 'bowl']) s.boxes.push({ id: X.nid('b'), type: 'furn', furn: { type: t } }); } else s.furn = [{ id: X.nid('m'), type: 'desk', x: g.desk[0], z: g.desk[1], r: g.desk[2] }];
    X.stat('move'); X.say(`Mudaste-te para: ${g.name}. Os clientes nem deram por isso.`, 'good'); return { ok: 1, s: 'win' }; },
};
// ---------- primeiros passos na garagem ----------
export const G1 = [
  ['Entra ao serviço', 'O relógio de ponto está ao lado da porta de casa. Aponta e carrega em E. Enquanto estás ao serviço, os clientes procuram-te e ganhas ordenado.', () => open(), 'clock'],
  ['O primeiro computador', 'Deixaram-te um computador avariado. Vai à bancada, carrega em E e repara-o.', () => (S().st.pcfix || 0) > 0, 'bench'],
  ['Come qualquer coisa', 'Sai pelo portão: o Mini Mercado é a porta ao lado, à esquerda. B abre a mochila. Também podes encomendar com K.', () => (S().st.food || 0) > 0, 'gate'],
  ['Vai a casa de um cliente', 'Carrega em K, aceita uma assistência e leva a carrinha, que está à porta.', () => (S().st.job || 0) > 0, 'gate'],
  ['Acaba o dia', 'Depois das 18 horas, sai no relógio de ponto e entra em casa para dormir.', () => S().day > 1, 'bed'],
  ['Ganha nome no bairro', 'Repara mais dois computadores.', () => (S().st.pcfix || 0) > 2, 'bench'],
];
export function g1tick() { const s = S(); if (s.stage !== 1 || s.g1 >= G1.length || !G1[s.g1][2]()) return false; s.g1++; X.stat('g1'); if (s.g1 === 1 && !s.tik.length) ticket('hw'); if (s.g1 === 3) s.nextJob = 0; if (s.g1 === G1.length) { for (const t of ['rack', 'fw1', 'sw24', 's0']) s.boxes.push({ id: X.nid('b'), type: t }); X.say('A Padaria Trigo Novo fechou a loja antiga e ofereceu-te o material de rede usado. Está à entrada.', 'good'); } return true; }
export const tut = () => { const s = S(); return s.stage === 1 && s.g1 < G1.length ? { t: G1[s.g1], n: s.g1 + 1, of: G1.length } : X.TUT[s.tut] ? { t: X.TUT[s.tut], n: s.tut + 1, of: X.TUT.length } : null; };
void SPOT;
