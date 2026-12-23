// A carreira: etapas, horário, dinheiro de cada um, mochila, computadores de clientes e contratos. Só regras.
import * as CA from './casa.js';
import { CARS } from './data4.js';
import * as X from './sim.js';
import * as D from './data.js';
import * as V from './data3.js';
import * as E from './data2.js';
import { HQ, SPOT, OFF3, OWN, DROP } from './cityplan.js';
import * as CL from './clients.js';
import * as OC from './oldcar.js';
import * as HS from './homesrv.js';
import * as RP from './fixer.js';
import { make } from './fix.js';
const S = () => X.S, R = a => a[Math.floor(Math.random() * a.length)], ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), cl = (v, a, b) => Math.max(a, Math.min(b, v)), num = v => Number.isFinite(+v), clean = s => String(s ?? '').replace(/[<>&"'`]/g, '').trim().slice(0, 16);
// ---------- sítios. Coordenadas da sala; off soma-se para dar o lugar na cidade ----------
export const ST = {
  1: { name: 'Garagem de casa', lot: 'gar', off: [1032.9, 53.4], b: [-7, -5.5, -.4, 3.3], h: 2.85, front: 3.5, door: [-4.9, -1.9], slots: [0, 1], F: [-6.9, -5.4, -.45, 3.2], keep: [[-5.1, -2.6, -3.3, .3], [-1.8, -5.5, -.4, -2.9], [-7, -5.5, -2.6, -4.85], [-7, -.4, -6, 3.3], [-5, 2, -1.8, 3.4], [-1, 1.5, -.4, 3.1]], wc: [-1.02, -3.62], bench: [-6.55, .75, 1.9], shelf: [-4.45, -5.2], desk: [-.98, -.6, 3], spawn: [-3.3, 1.5], box: [-6.5, 2.8], drop: [-3.4, 2.6], rent: 0, kw: 1.7, crac: 0, staff: 0, park: OWN.gar, desc: 'Escura, apertada e cheia de tralha. Mas é tua, e não paga renda.', has: ['Um PC velho e uma bancada', 'Computadores e impressoras dos vizinhos', 'Assistências em lojas do bairro', 'O teu primeiro servidor, numa mesa'] },
  2: { name: 'Armazém velho', lot: 'arm', off: [1086.7, 51.2], b: [-7, -5.5, 6, 5.5], h: 4.1, front: 5.7, door: [-3.6, .4], slots: [0, 1, 2, 3, 4, 5, 6, 7], F: [-6.9, -5.4, 5.95, 5.4], keep: [[-5.1, -2.6, 1.5, .3], [3.0, .8, 6, 3.6], [-7, -5.5, -2.6, -4.85], [-7, .9, -6, 4], [-3.7, 4.4, .5, 5.5]], wc: [5.42, 1.58], wcr: [3.9, .9, 3.5, 2.32, 3.2], bench: [-6.55, 2.3, 2.8], shelf: [-4.45, -5.2], desk: [5.42, -2.4, 3], spawn: [-1.6, 3.4], box: [-6.5, 4.9], drop: [-1.6, 4.6], rent: 65, kw: 9, crac: 2, staff: 2, park: OWN.arm, price: 3500, rep: 2.9, n: 10, desc: 'Zona industrial. Há ferrugem e humidade, mas cabe o dobro da ambição.', has: ['O teu primeiro rack a sério', '8 lugares para racks', 'Até 2 aparelhos de ar condicionado', 'Espaço para 2 empregados', 'Quadro elétrico de 9 kW'] },
  3: { name: 'Edifício novo', off: [...OFF3], rise: .11, park: HQ.park.map(p => [...p]), price: 32000, rep: 3.6, n: 18, desc: 'Novo, luminoso e quase vazio. O resto constróis tu.', has: ['Até 32 racks, em duas salas', 'Receção com portas automáticas, cais e oficina', 'Uma nave de vidro para mobilares e dividires', 'Podes construir um piso de cima', 'Equipa grande'] },
};
export const st = () => ST[S().stage] || ST[3], small = () => S().stage < 3, off = () => st().off || [0, 0];
// na garagem não há servidores: só o PC velho e a bancada (menos em jogos da 1.0 que já lá tinham racks)
export const kwMax = () => S().stage === 2 && S().wk?.d.quad ? 15 : st().kw;
export const prim = () => S().stage === 1 && !S().oldr;
const GEAR = ['rack', 'fw1', 'sw24', 's0'];
// lixo que já lá estava: leva-se à mão para os contentores
const TRASH0 = () => [['bag', -2.35, 3.0], ['bag', -2.6, -3.9], ['tyre', -1.15, 2.95], ['tyre', -1.75, 2.75], ['tyre', -1.2, 2.35], ['card', -2.5, -4.6], ['card', -5.9, 2.9], ['tv', -5.6, .9], ['tins', -5.4, 1.9], ['card', -2.2, .6]].map(([k, x, z], i) => ({ id: 'x' + i, k, x, z }));
export const TRN = { bag: 'Saco de lixo', tyre: 'Pneu velho', card: 'Caixa vazia', tv: 'Televisão avariada', tins: 'Latas de tinta secas' };
const litter = k => { const s = S(); if (s.stage === 1 && s.trash.length < 14) s.trash.push({ id: X.nid('x'), k, x: -5.7 + Math.random() * 1.2, z: 1.2 + Math.random() * 1.6 }); };
// na garagem tudo o que se compra vem de carrinha e fica à porta
export const byCar = () => S().stage === 1, STOPX = DROP.x;
export function arrive(o) { const s = S(); if (byCar()) { s.dq.push(o); X.say('Encomenda feita. A carrinha vem já a caminho.', 'good'); } else s.boxes.push({ id: X.nid('b'), ...o }); }
export function parcel(k, id, n) { const s = S(), q = s.dq.find(o => o.type === 'parcel'); if (q) { (q.in[k] ||= {})[id] = (q.in[k][id] || 0) + n; return; } const o = { type: 'parcel', in: { comp: {}, kit: {}, oc: {} } }; o.in[k][id] = n; s.dq.push(o); X.say('Encomenda feita. A carrinha vem já a caminho.', 'good'); }
export function road(dt) { const s = S(); if (!s.dlv) { if (s.dq.length) s.dlv = { t: 0, un: 0 }; return; } const d = s.dlv; d.t += dt; if (d.t > 11.5 && !d.un) { d.un = 1; const L = s.dq; s.dq = []; L.forEach((o, i) => { const x = STOPX - 1.5 + (i % 4) * .95, z = DROP.z - 2.05 - Math.floor(i / 4) * .8; if (o.food) s.drops.push({ id: X.nid('k'), k: 'saco', in: o.food, x, z }); else s.boxes.push({ id: X.nid('b'), ...o, at: [x, z] }); }); X.say('A carrinha descarregou à porta da garagem.', 'good'); X.LV.bell = 1; } if (d.t > 23) s.dlv = null; }
export const BAG = 8, MS = 1440;
export const SHOPF = ['garrafa', 'sandes', 'fruta', 'bolacha', 'batata', 'massa', 'choco', 'cola', 'sumo', 'energ', 'cerveja'], ORDF = ['pizza', 'hamb', 'frango', 'sopa', 'sandes', 'garrafa', 'cola', 'cafe'];
export const now = () => S().day * MS + S().t;
// ---------- jogo novo e jogos antigos ----------
export function career(s) { const g = ST[1]; Object.assign(s, { stage: 1, money: 390, g1: 0, gate: 0, cracs: 0, lng: 3, zones: [0], furn: [{ id: 'm0', type: 'desk', x: g.desk[0], z: g.desk[1], r: g.desk[2] }], t: 8.4 * 60, boxes: [], stock: {} }); return s; }
export function migrate(s) { s.stage ||= 3; s.g1 ??= 9; if (s.wal) { s.money += Math.round(Object.values(s.wal).reduce((a, b) => a + (+b || 0), 0)); for (const k of ['wal', 'perm', 'wage', 'duty', 'td']) delete s[k]; } s.bed = []; s.wake ||= 0; s.bag ||= {}; s.drops ||= []; s.ord ||= null; s.tik ||= []; s.nextTik ??= 200; s.gate ??= 1; s.ren ||= []; s.sum ||= null; s.debt ||= 0; s.tool ||= {}; s.ad ||= 0; if (s.stage === 1 && s.oldr === undefined) { s.oldr = s.racks.length || s.devs.length || s.svcs.length ? 1 : 0; if (!s.oldr) s.boxes = s.boxes.filter(b => !GEAR.includes(b.type)); } s.oldr ||= 0; s.dq ||= []; s.dlv ||= null; if (s.stage === 1) { if (s.g1v !== 2 && s.g1 > 1 && s.g1 < 9) s.g1++; s.trash ||= TRASH0(); } s.g1v = 2; s.trash ||= []; OC.migrate(s); HS.migrate(s); HQ.park = st0(s).park; for (const v of s.svcs) if (v.k !== 'own' && !v.plan) v.till ??= s.day + ri(2, 7); }
const st0 = s => ST[s.stage] || ST[3];
// ---------- quem mexe em quê ----------
let actor = '@'; export const setActor = a => { actor = a || '@'; }, who = () => actor;
// há um só dinheiro, o da empresa, e todos os jogadores o usam
const spend = c => S().money >= c ? (X.pay(-c), 'ok') : 'no';
export const NOPE = () => 'Não há dinheiro que chegue.';
export function buyFood(k) { const f = V.FOOD[k]; if (!f) return { e: 'Isso não existe.' }; const r = spend(f.price); if (r === 'no') return { e: NOPE() }; if (f.a) X.stat('beer'); X.stat('food'); return { ok: 1, t: '' }; }
// ---------- horário ----------
// os clientes aparecem de dia; não há ponto para picar
export const open = () => { const h = S().t / 60; return h >= 8 && h < 20; };
export const night = () => { const h = S().t / 60; return h >= 18 || h < 6; };
export function sleeping() { const s = S(); return s.bed.length > 0 && s.bed.length >= (X.LV.np || 1); }
// chamado a cada passo, com os minutos que passaram
export function tick(m, t0) { const s = S(), t = s.t; if (t0 >= 0 && t0 < 1200 && t >= 1200) X.say('São 20 horas. Os clientes já foram para casa: quando quiseres, vai dormir.', 'info'); OC.tick(m); HS.tick(m); RP.tick(m);
  if (t0 < 480 && t >= 480 && s.bed.length) { s.bed = []; s.wake++; }
  if (s.ord && (s.ord.t -= m) <= 0) { const o = s.ord; s.ord = null; if (byCar()) { s.dq.push({ food: o.in }); X.say('A comida vem a chegar de carrinha.', 'good'); return; } const p = drop0(); s.drops.push({ id: X.nid('k'), k: 'saco', in: o.in, x: p[0], z: p[1] }); X.say('Chegou a comida. O saco está à entrada.', 'good'); X.LV.bell = 1; }
  // um passo que precisa de um computador na bancada nunca pode ficar sem nenhum
  if (lacks()) { s.wt = (s.wt || 0) + m; if (s.wt > 8 && open()) { s.wt = 0; ticket(s.g1 === 7 ? 'build' : s.g1 === 1 ? 'hw' : undefined); } } else s.wt = 0;
  if (open() && s.stage < 3 && s.g1 > 1) { s.nextTik -= m * 3 * (s.ad > s.day ? 1.9 : 1); if (prim() && s.g1 === 7 && !s.tik.some(q => q.k === 'build')) ticket('build'); if (s.nextTik <= 0) { s.nextTik = (s.stage === 1 ? 210 : 640) + Math.random() * 380; if (s.tik.filter(q => !q.out).length < 4) ticket(); } }
  for (const q of [...s.tik]) if ((q.exp -= m) <= 0) { s.tik = s.tik.filter(k => k !== q); s.rep = Math.max(0, s.rep - .06); X.say(`${q.who} fartou-se de esperar e levou ${art(q)} ${q.pc}.`, 'bad'); }
  if (s.stage < 3 && X.RT.w / 1000 > kwMax() && !s.ev.cut) { s.ev.cut = 45; s.ev.cutT = 0; X.touch(); X.say(`Disparou o quadro: este sítio só aguenta ${String(kwMax()).replace('.', ',')} kW. Desliga máquinas ou muda de instalações.`, 'bad'); } }
export const lacks = () => { const s = S(); return s.stage === 1 && (s.g1 === 7 ? !s.tik.some(q => q.k === 'build') : (s.g1 === 1 || s.g1 === 6) && !s.tik.length); };
export const drop0 = () => st().drop || [9.4, 15.1];
export function newDay() { const s = S(); s.sum = { d: s.day - 1, i: s.hist.at(-1)?.i || 0, o: s.hist.at(-1)?.o || 0 };
  if (s.debt > 0) { const c = Math.min(s.debt, Math.ceil(s.loan / 20)); X.pay(-c); s.debt = Math.max(0, s.debt - c); X.note(`Prestação do banco: ${c} €.`); if (!s.debt) X.say('Acabaste de pagar o empréstimo.', 'good'); }
  if (s.stage === 1 && s.devs.filter(d => X.RT.d[d.id]?.pw).length > 4 && Math.random() < .4) { X.pay(-25); X.say('Os vizinhos queixaram-se do barulho das ventoinhas. Multa de 25 €.', 'bad'); }
  if (s.stage === 2 && Math.random() < .07 && s.money > 200) { if (s.alarm) X.say('Alguém tentou entrar no armazém esta noite, mas o alarme assustou-o.', 'good'); else { const v = Math.min(900, Math.round(s.money * .08)); X.pay(-v); X.say(`Assalto ao armazém durante a noite. Levaram ${v} € em material. Um alarme ajudava.`, 'bad'); } }
  if (s.stage === 2 && Math.random() < .12) { const [x0, z0, x1, z1] = st().b; for (let i = 0; i < 4; i++) s.mess.push({ id: X.nid('o'), x: x0 + 1 + Math.random() * (x1 - x0 - 2), z: z0 + 1 + Math.random() * (z1 - z0 - 2), k: 'w', s: .8 + Math.random() }); X.say('Choveu e entrou água no armazém. Passa a esfregona.', 'bad'); }
  contracts(); }
// ---------- computadores que os clientes deixam ----------
const WHO = ['Dona Rosa', 'Senhor Abílio', 'Tiago do 3.º', 'Dona Graça', 'Senhor Fernando', 'Marta', 'Avó Celeste', 'Carlos do talho', 'Joana', 'Professor Matias', 'Sofia', 'Senhor Joaquim'], PCN = ['portátil', 'computador', 'computador da loja', 'portátil da neta', 'computador do escritório']; export const art = q => q.pc === 'impressora' ? 'a' : 'o';
const TK = { hw: [['Não liga de maneira nenhuma. Ontem estava bom.', 'Desliga-se sozinho ao fim de dez minutos.', 'Cheirou a queimado e apagou-se.', 'Entornei-lhe café. Só um bocadinho.'], [55, 95]], virus: [['Abrem-se janelas de publicidade por todo o lado.', 'Está lentíssimo e a ventoinha não se cala.', 'Diz que ganhei um telemóvel. Cliquei.'], [30, 48]], clean: [['Aquece tanto que se desliga. E faz barulho de avião.', 'O gato dorme em cima dele há cinco anos.'], [22, 34]], jam: [['Engoliu uma folha e agora só apita.', 'Imprime metade e pára.'], [20, 32]], install: [['Quero isto como novo, mas não me percas as fotografias.', 'Aparece um ecrã azul e não passa dali.'], [45, 65]], build: [['Comprei as peças todas pela internet e agora não sei montar isto.', 'O meu filho quer um computador para jogos. Trago as peças numa caixa.'], [85, 130]], wifi: [['Em casa não apanha a internet em condições.', 'A rede cai sempre que a minha filha vê filmes.'], [26, 40]] };
export function ticket(k) { const s = S(), who = R(WHO.filter(w => !s.tik.some(q => q.who === w))); k ||= R(['hw', 'hw', 'hw', 'virus', 'virus', 'clean', 'jam', 'install', 'install', 'wifi', ...(s.g1 > 7 ? ['build'] : [])]); const q = { id: X.nid('t'), who, pc: k === 'jam' ? 'impressora' : k === 'build' ? 'computador por montar' : R(PCN), k, txt: R(TK[k][0]), pay: ri(...TK[k][1]), exp: 2 * MS + ri(0, 900) }; if (k === 'hw') { q.f = make('pc', null); q.f.n = 9; } s.tik.push(q); X.say(`${who} deixou ${art(q)} ${q.pc} na bancada: "${q.txt}"`, 'mail'); return q; }
export function pcDone(q, st5) { const s = S(), tip = st5 && Math.random() < (s.stage === 1 && s.trash.length < 4 ? .65 : .3) ? ri(1, 3) * 5 : 0; s.tik = s.tik.filter(k => k !== q); X.pay(q.pay + tip); X.stat('pcfix'); if (Math.random() < .35) litter(q.k === 'build' ? 'card' : 'bag'); if (q.k === 'build') X.stat('built'); s.rep = Math.min(5, s.rep + .03); X.say(`${q.who} levou ${art(q)} ${q.pc} a funcionar. +${q.pay} €${tip ? ` e ${tip} € de gorjeta` : ''}`, 'good'); }
export function pcFail(q) { const s = S(); s.tik = s.tik.filter(k => k !== q); s.rep = Math.max(0, s.rep - .08); X.say(`${q.who} levou ${art(q)} ${q.pc} sem estar pront${art(q)}, e não vai dizer bem de ti.`, 'bad'); }
// ---------- contratos ----------
export function contracts() { const s = S(); for (const q of [...s.ren]) { const v = s.svcs.find(v => v.id === q.v); if (!v) { s.ren = s.ren.filter(k => k !== q); continue; } if (q.day + 2 <= s.day) { s.ren = s.ren.filter(k => k !== q); s.rep = Math.max(0, s.rep - .08); X.say(`${v.client} não teve resposta tua e saiu.`, 'bad'); CL.left(v, 'quit'); X.endSvc(v); } }
  for (const v of s.svcs) { if (v.k === 'own' || v.plan || !v.till || v.till > s.day || s.ren.some(q => q.v === v.id)) continue; const z = Math.random() + (v.sat - 60) / 160 + CL.luck(v), up = v.cpu && ['vps', 'app'].includes(v.k), k = v.sat < 35 && Math.random() < .7 || z < .08 ? 'quit' : z < .4 ? 'less' : z > .72 && up ? 'more' : 'renew'; const q = { id: X.nid('u'), v: v.id, k, day: s.day, pay: Math.round(v.pay * (k === 'less' ? R([.75, .8, .85]) : k === 'more' ? 1.75 : k === 'quit' ? .7 : 1)) }; if (k === 'more') Object.assign(q, { cpu: v.cpu * 2, ram: v.ram * 2, disk: Math.round((v.disk || 40) * 1.5) }); s.ren.push(q); X.say(`${v.client}: ${{ quit: 'quer acabar o contrato', less: 'quer pagar menos', more: 'quer uma máquina maior', renew: 'quer renovar o contrato' }[k]}. Vê em Contratos.`, 'mail'); } }
const redo = (v, pay) => { CL.renewed(v, v.pay < pay * .7); v.pay = pay; v.till = S().day + ri(6, 12); v.ry = (v.ry || 0) + 1; X.stat('renew'); };
export const fitsMore = q => { const v = S().svcs.find(v => v.id === q.v), d = v && X.dev(v.host); if (!d) return 'Sem servidor'; const c = X.capacity(d); return c.cpu < q.cpu - v.cpu ? 'Falta processador' : c.ram < q.ram - v.ram ? 'Falta memória' : c.disk < q.disk - (v.disk || 0) ? 'Falta disco' : ''; };
export const needN = i => { const s = S(), g = ST[i]; return [[`${g.price.toLocaleString('pt-PT')} €`, s.money >= g.price], [`Reputação ${String(g.rep).replace('.', ',')}`, s.rep >= g.rep], [`${g.n} trabalhos feitos (tens ${works()})`, works() >= g.n], ...(i === 2 ? [['Carro ou carrinha para levar as coisas', s.cars.some(c => !CARS[c.type].bike)]] : [])]; };
export const works = () => { const q = S().st; return (q.pcfix || 0) + (q.job || 0) + S().done; };
export const loanMax = () => [0, 2500, 9000, 30000][S().stage];
export const C10 = {
  bed(on) { const s = S(); s.bed = s.bed.filter(w => w !== actor); if (!on) return { ok: 1 }; if (!night()) return { e: 'Ainda é cedo para dormir. A partir das 18 horas já podes.' }; s.bed.push(actor); return { ok: 1 }; },
  // gorjetas e comida para quem está na rua
  tip(n) { n = n === 5 ? 5 : 1; if (S().money < n) return { e: NOPE() }; X.pay(-n); X.stat('tip'); return { ok: 1 }; },
  tipFood(k) { const b = S().bag[actor] ||= [], i = b.indexOf(k); if (i < 0) return; b.splice(i, 1); X.stat('tip'); return { ok: 1 }; },
  loan(n) { const s = S(); if (s.debt > 0) return { e: 'Acaba primeiro de pagar o que deves.' }; n = cl(Math.round(+n) || 0, 100, loanMax()); s.loan = Math.round(n * 1.15); s.debt = s.loan; X.pay(n); return { t: `O banco emprestou ${n} €. Pagas ${Math.ceil(s.loan / 20)} € por dia, durante 20 dias.`, s: 'cash' }; },
  repay() { const s = S(); if (!s.debt) return; if (s.money < s.debt) return { e: 'Não chega para pagar tudo.' }; X.pay(-s.debt); s.debt = 0; return { t: 'Dívida paga.', s: 'good' }; },
  // mochila
  bagBuy(k) { const s = S(), b = s.bag[actor] ||= []; if (!SHOPF.includes(k)) return; if (b.length >= BAG) return { e: 'A mochila está cheia.' }; const r = buyFood(k); if (r.e) return r; b.push(k); return { ok: 1, s: 'coin', t: r.t || `${V.FOOD[k].name} na mochila.` }; },
  bagUse(i) { const b = S().bag[actor] ||= [], k = b[i]; if (!k) return; b.splice(i, 1); return { ok: 1, k }; },
  bagDrop(i, x, z) { const s = S(), b = s.bag[actor] ||= [], k = b[i]; if (!k || !num(x) || !num(z)) return; if (s.drops.length > 60) s.drops.shift(); b.splice(i, 1); s.drops.push({ id: X.nid('k'), k, x: +x, z: +z }); return { s: 'tap' }; },
  pick(id) { const s = S(), d = s.drops.find(q => q.id === id), b = s.bag[actor] ||= []; if (!d) return { e: 'Já não está aí.' }; const L = d.in ? [...d.in] : [d.k], n = Math.min(L.length, BAG - b.length); if (!n) return { e: 'A mochila está cheia.' }; b.push(...L.splice(0, n)); if (d.in && L.length) d.in = L; else s.drops = s.drops.filter(q => q !== d); return { t: d.in ? `${n} ${n === 1 ? 'coisa' : 'coisas'} na mochila.${L.length ? ' O resto não coube.' : ''}` : `${V.FOOD[d.k].name} na mochila.`, s: 'tap' }; },
  order(L) { const s = S(); L = (Array.isArray(L) ? L : []).filter(k => ORDF.includes(k)).slice(0, 8); if (!L.length) return { e: 'Escolhe primeiro o que queres.' }; if (s.ord) return { e: 'Já vem uma encomenda a caminho.' }; const c = L.reduce((a, k) => a + V.FOOD[k].price, 0) + 3, r = spend(c); if (r === 'no') return { e: NOPE() }; X.stat('food'); s.ord = { t: 25 + Math.random() * 20, in: L }; return { ok: 1, t: `Encomenda feita, ${c} €. Chega daqui a meia hora.`, s: 'cash' }; },
  // lixo e encomendas
  trashTake(id) { const s = S(), t = s.trash.find(q => q.id === id); if (!t) return { e: 'Já não está aí.' }; s.trash = s.trash.filter(q => q !== t); return { carry: { type: 'trash', k: t.k }, s: 'tap' }; },
  trashPut(c, x, z) { if (c?.type !== 'trash' || !TRN[c.k] || !num(x) || !num(z)) return { e: 'Aí não.' }; S().trash.push({ id: X.nid('x'), k: c.k, x: +x, z: +z }); return { s: 'thud' }; },
  trashBin(c) { if (c?.type !== 'trash') return { e: 'Isto não é lixo.' }; const s = S(); X.stat('trash'); const n = s.trash.length; return { t: n ? `Fora daqui. Faltam ${n}.` : 'A garagem está um brinco!', s: n ? 'thud' : 'win' }; },
  unpack(c) { if (c?.type !== 'parcel') return { e: 'Isto não se abre aqui.' }; const s = S(), L = []; for (const [k, n] of Object.entries(c.in?.comp || {})) if (s.comp[k] !== undefined) { s.comp[k] += cl(Math.round(+n) || 0, 0, 40); L.push(n); } for (const [k, n] of Object.entries(c.in?.kit || {})) if (s.kit[k] !== undefined) { s.kit[k] += cl(Math.round(+n) || 0, 0, 20); L.push(n); } for (const k in c.in?.oc || {}) if (OC.OP[k]) { s.oc.h[k] = 1; L.push(1); } litter('card'); return { t: `Material arrumado: ${L.reduce((a, b) => a + b, 0)} peças. Ficou a caixa vazia.`, s: 'plug' }; },
  gate() { if (!small()) return; S().gate = S().gate ? 0 : 1; return { s: 'slide' }; },
  // computadores
  tikDone(id, err) { const q = S().tik.find(k => k.id === id); if (!q || q.k === 'hw') return; if (S().lock) delete S().lock[id]; pcDone(q, !(+err > 1)); return { ok: 1 }; }, tikBack(id) { const q = S().tik.find(k => k.id === id); if (q) pcFail(q); return { ok: 1 }; },
  // contratos
  renew(id, a) { const s = S(), q = s.ren.find(k => k.id === id), v = q && s.svcs.find(k => k.id === q.v); if (!v) return; const end = () => { s.ren = s.ren.filter(k => k !== q); }, bye = m => { end(); CL.left(v, 'quit'); X.endSvc(v); X.say(m, 'bad'); return { ok: 1 }; }, luck = .25 + v.sat / 160 + Math.min(.15, (v.ry || 0) * .04) + CL.luck(v);
    if (a === 'ok') { if (q.k === 'quit') return bye(`O contrato com ${v.client} acabou.`); if (q.k === 'more') { const e = fitsMore(q); if (e) return { e: `${e} no servidor. Faz-lhe um upgrade primeiro.` }; Object.assign(v, { cpu: q.cpu, ram: q.ram, disk: q.disk }); } redo(v, q.pay); end(); X.touch(); return { t: `${v.client} assinou por mais uns dias, a ${v.pay} € por dia.`, s: 'cash' }; }
    if (a === 'mid') { if (q.try) return { e: 'Já fizeste uma contraproposta.' }; q.try = 1; const p = q.k === 'less' ? Math.round((q.pay + v.pay) / 2) : q.k === 'quit' ? Math.round(v.pay * .8) : Math.round(q.pay * 1.12); if (Math.random() < luck * (q.k === 'quit' ? .75 : 1)) { if (q.k === 'more') { q.pay = p; return { t: `${v.client} aceita pagar ${p} €. Falta assinares.`, s: 'good' }; } redo(v, p); end(); return { t: `${v.client} aceitou ${p} € por dia.`, s: 'cash' }; } if (q.k === 'more' || q.k === 'renew') return { e: `${v.client} não aceita mais do que ${q.pay} €.` }; return bye(`${v.client} não gostou da contraproposta e saiu.`); }
    if (a === 'keep') { if (q.k === 'more') { redo(v, v.pay); v.sat = Math.max(0, v.sat - 12); end(); return { t: `${v.client} fica como está, mas queria mais.` }; } if (Math.random() < luck * .8) { redo(v, v.pay); end(); return { t: `${v.client} resmungou, mas ficou ao preço antigo.`, s: 'good' }; } return bye(`${v.client} não aceitou e foi para a concorrência.`); }
    return bye(`O contrato com ${v.client} acabou.`); },
  ad() { const s = S(); if (s.ad > s.day) return { e: 'O anúncio ainda está colado.' }; if (s.money < 20) return { e: 'O anúncio custa 20 €.' }; X.pay(-20); s.ad = s.day + 3; return { t: 'Anúncio colado no café e no mercado. Dura três dias.', s: 'good' }; },
  toolBuy(k) { const s = S(); if (k !== 'sold' || s.tool.sold) return; if (s.money < 140) return { e: 'Custa 140 €.' }; X.pay(-140); s.tool.sold = 1; return { t: 'Estação de solda nova na bancada.', s: 'good' }; },
  alarm() { const s = S(); if (s.alarm) return; if (s.money < 850) return { e: 'O alarme custa 850 €.' }; X.pay(-850); s.alarm = 1; return { t: 'Alarme montado.', s: 'good' }; },
  // mudar de casa
  moveUp() { const s = S(), i = s.stage + 1, g = ST[i]; if (!g) return; const n = needN(i).find(q => !q[1]); if (n) return { e: 'Ainda falta: ' + n[0].toLowerCase() + '.' }; X.pay(-g.price); OC.sold(); HS.moved(); s.stage = i; s.gate = 1; HQ.park = g.park; s.mess = []; s.trash = []; s.drops = []; s.dlv = null; for (const o of s.dq) if (o.type) s.boxes.push({ id: X.nid('b'), ...o }); s.dq = []; for (const b of s.boxes) delete b.at; s.ord = null; s.cars.forEach((c, k) => { if (!c.by) c.x = -999; void k; }); s.cars.forEach(c => { if (!c.by) [c.x, c.z, c.a] = OC.parkAt(c); });
    const keep = s.furn.filter(f => f.type !== 'desk'); for (const f of keep) s.boxes.push({ id: X.nid('b'), type: 'furn', furn: { type: f.type } });
    if (i === 3) { s.cracs = Math.max(1, s.cracs); s.zones = [...new Set([0, ...D.ZONES.map((z, k) => k).filter(k => s.racks.some(r => D.ZONES[k].slots.includes(r.slot)))])]; CA.setup(s); s.furn.forEach(f => { f.id = X.nid('m'); }); for (const t of ['work', 'bowl', 'board']) s.boxes.push({ id: X.nid('b'), type: 'furn', furn: { type: t } }); } else s.furn = [{ id: X.nid('m'), type: 'desk', x: g.desk[0], z: g.desk[1], r: g.desk[2] }];
    if (i === 2 && !s.racks.length) { for (const t of GEAR) s.boxes.push({ id: X.nid('b'), type: t }); X.say('A Padaria Trigo Novo fechou a loja antiga e ofereceu-te um rack, um servidor e material de rede usados. Estão à entrada.', 'good'); } s.oldr = 0; X.stat('move'); X.say(`Mudaste-te para: ${g.name}. Os clientes nem deram por isso.`, 'good'); X.say(i === 3 ? 'Carrega em O para construir: paredes, móveis, chão e piso de cima.' : 'Carrega em O para comprar e mudar móveis de sítio.', 'info'); return { ok: 1, s: 'win' }; },
};
// ---------- primeiros passos na garagem ----------
export const G1 = [
  ['Abre a garagem', 'Aponta para o portão e carrega em E. Com ele aberto, os vizinhos sabem que estás cá.', () => S().gate > 0, 'gate'],
  ['O primeiro computador', 'Deixaram-te um computador avariado. Vai à bancada, carrega em E e repara-o. Se falhares, podes tentar outra vez.', () => (S().st.pcfix || 0) > 0, 'bench'],
  ['Arruma a garagem', 'Pega em três coisas velhas (E) e leva-as aos contentores, lá fora à direita. Com a garagem limpa, os vizinhos dão mais gorjetas.', () => (S().st.trash || 0) > 2, 'gate'],
  ['Come qualquer coisa', 'Sai pelo portão: o Mini Mercado é a porta ao lado, à direita. B abre a mochila. Também podes encomendar com K.', () => (S().st.food || 0) > 0, 'gate'],
  ['Vai a casa de um cliente', 'Carrega em K, aceita uma assistência e vai de bicicleta: está à porta. Na bicicleta só cabem peças pequenas.', () => (S().st.job || 0) > 0, 'gate'],
  ['Acaba o dia', 'Depois das 18 horas, entra em casa para dormir.', () => S().day > 1, 'bed'],
  ['Ganha nome no bairro', 'Trata de mais duas coisas que os vizinhos te deixem na bancada.', () => (S().st.pcfix || 0) > 2, 'bench'],
  ['Monta um computador de raiz', 'Um vizinho trouxe as peças numa caixa. Monta-as na bancada, pela ordem certa.', () => (S().st.built || 0) > 0, 'bench'],
  ['O carro do avô', 'Debaixo da lona está um carro parado há anos. Aponta para ele e destapa-o. Depois compras as peças aos poucos, ou pagas a um mecânico.', () => S().oc.st > 0, 'ocar'],
  ['Põe o carro a andar', 'Compra as peças na loja do PC, ou usadas na Sucata do Aires, e monta-as no carro. Ou paga ao mecânico. No fim, dá à chave.', () => S().oc.st > 1, 'ocar'],
  ['O teu primeiro servidor', 'O carro saiu e ficou uma mesa no lugar dele. Dona Graça vai deixar lá o PC antigo: instala-lhe o sistema para alojar sites e serviços.', () => S().hs.st > 1, 'hsrv'],
  ['O primeiro site', 'No PC, em Servidor, aceita um pedido do bairro e espera que acabe de instalar.', () => (S().st.hosted || 0) > 0, 'pc'],
];
export function g1tick() { const s = S(); if (s.stage !== 1 || s.g1 >= G1.length || !G1[s.g1][2]()) return false; s.g1++; X.stat('g1'); if (s.g1 === 1 && !s.tik.length) ticket('hw'); if (s.g1 === 4) s.nextJob = 0; if (s.g1 === G1.length) X.say('Já tens um servidor a dar dinheiro. Junta para o armazém: é lá que cabem os racks.', 'good'); return true; }
export const tut = () => { const s = S(); return s.stage === 1 && s.g1 < G1.length ? { t: lacks() ? [G1[s.g1][0], 'O cliente levou o que cá tinha. Vem já outro a caminho: espera um pouco e volta à bancada.', G1[s.g1][2], G1[s.g1][3]] : G1[s.g1], n: s.g1 + 1, of: G1.length } : prim() ? { t: ['Junta para o armazém', `Tens ${Math.max(0, Math.floor(s.money)).toLocaleString('pt-PT')} de ${ST[2].price.toLocaleString('pt-PT')} €, reputação ${s.rep.toFixed(1).replace('.', ',')} de ${String(ST[2].rep).replace('.', ',')} e ${Math.min(works(), ST[2].n)} de ${ST[2].n} trabalhos. No PC: Empresa, Instalações.`], n: G1.length + 1, of: G1.length + 1 } : X.TUT[s.tut] ? { t: X.TUT[s.tut], n: s.tut + 1, of: X.TUT.length } : null; };
void SPOT;
