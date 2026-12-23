// Modo de teste: escreve-se /adminnunes no chat. Tudo fica de graça e pode-se saltar para qualquer etapa.
import * as X from './sim.js';
import * as D from './data.js';
import * as SG from './stage.js';
import * as OC from './oldcar.js';
import * as HS from './homesrv.js';
import * as LD from './load.js';
import * as WK from './works.js';
import * as OP from './telco.js';
const S = () => X.S, st = (k, n) => { const q = S().st; q[k] = Math.max(q[k] || 0, n); };
export const on = () => !!X.S.adm;
// cumpre o passo atual da garagem, tal como se tivesse sido jogado
function step() { const s = S(), i = s.g1; if (s.stage !== 1 || i >= SG.G1.length) return false; [() => { s.gate = 1; }, () => st('pcfix', 1), () => { st('trash', 3); s.trash = []; }, () => st('food', 1), () => st('job', 1), () => { if (s.day < 2) { s.day = 2; s.t = 8.2 * 60; } }, () => st('pcfix', 3), () => st('built', 1), () => { s.oc.st = Math.max(1, s.oc.st); }, () => { if (s.oc.st < 2) { s.oc.st = 1; for (const k of OC.KS) s.oc.m[k] = 1; OC.C12.ocRun(); } }, () => { s.oc.st < 2 && step9(); s.hs.st = Math.max(1, s.hs.st); if (s.hs.st === 1) HS.C13.hsOn(); }, () => { const h = s.hs; if (!h.rq.length) HS.ask('site'); const q = h.rq[0]; if (q) { HS.C13.hsTake(q.id); for (const v of h.sv) v.i = Math.min(v.i, .01); } st('hosted', 1); }][i]?.(); SG.g1tick(); return true; }
const step9 = () => { const s = S(); s.oc.st = 1; for (const k of OC.KS) s.oc.m[k] = 1; OC.C12.ocRun(); };
export function stage(n) { const s = S(); while (s.stage < n) { const g = SG.ST[s.stage + 1]; if (s.stage === 1) { s.g1 = SG.G1.length; if (!s.cars.some(c => c.type === 'van')) { const [x, z, a] = OC.parkAt(s.cars.length); s.cars.push({ id: X.nid('v'), type: 'van', x, z, a }); } } s.money = Math.max(s.money, 1e6); s.rep = Math.max(s.rep, g.rep); st('pcfix', g.n); const r = SG.C10.moveUp(); if (!r?.ok) return r || { e: 'Não deu para mudar.' }; } return { ok: 1 }; }
export const C14 = {
  adm(k) { const s = S(); if (k === 'on') { s.adm = 1; s.money = Math.max(s.money, 1e6); return { ok: 1 }; } if (!s.adm) return { e: 'Modo de teste desligado.' };
    if (k === 'off') { s.adm = 0; return { ok: 1, t: 'Modo de teste desligado. O dinheiro volta a contar.' }; }
    if (k === 'step') return step() ? { ok: 1, s: 'good' } : { e: 'Já não há passos. Muda de instalações.' };
    if (k === 'all') { for (let i = 0; i < 20 && step(); i++); return { ok: 1, s: 'win', t: 'Garagem completa.' }; }
    if (k === 's2' || k === 's3') return s.stage >= +k[1] ? { e: 'Já passaste por aí.' } : stage(+k[1]);
    if (k === 'car') { if (s.stage !== 1 || s.oc.st > 1) return { e: 'O carro já não está na garagem.' }; step9(); return { ok: 1 }; }
    if (k === 'dlv') { if (s.dlv) s.dlv.t = Math.max(s.dlv.t, 11); if (s.ord) s.ord.t = 0; return { ok: 1, t: 'A carrinha acelerou.' }; }
    if (k === 'tik') { if (s.stage > 2) X.addReq(); else SG.ticket(); return { ok: 1 }; }
    if (k === 'job') { s.nextJob = 0; return { ok: 1, t: 'Vem aí uma assistência.' }; }
    if (k === 'rep') { s.rep = 5; return { ok: 1, t: 'Reputação no máximo.' }; }
    if (k === 'day') { s.t = 1439; return { ok: 1, t: 'A passar para o dia seguinte.' }; } if (/^t\d+$/.test(k)) { s.t = Math.min(1439, +k.slice(1) * 60); return { ok: 1 }; }
    if (k === 'fault') { const L = s.devs.filter(d => X.RT.d[d.id]?.pw && !d.crash); if (s.stage === 1 && s.hs.st === 2) s.hs.dn = 1; else if (L.length) L[Math.floor(Math.random() * L.length)].crash = 1; else return { e: 'Não há nada ligado para avariar.' }; X.touch(); return { ok: 1, t: 'Avaria provocada.' }; }
    if (k === 'obr') { let n = 0; if (WK.cur()) { WK.finish(); n = 1; } for (const a of OP.AREA) { const q = s.op.ar[a.id]; if (q?.st === 1) { q.left = .01; s.t = Math.max(s.t, 480); n = 1; } } X.touch(); return n ? { ok: 1, t: 'Obras acabadas.', s: 'good' } : { e: 'Não há obras a decorrer.' }; }
    if (k === 'dia') return LD.trouble() ? { ok: 1 } : { e: 'Precisas de clientes em VPS, sites ou serviços teus.' };
    if (k === 'inv') { LD.breach(1); return s.hack ? { ok: 1 } : { e: 'Precisas de pelo menos cinco entregas e de clientes num servidor.' }; }
    if (k === 'fib') return OP.cut() ? { ok: 1 } : { e: 'Ainda não tens um bairro com assinantes.' };
    if (k === 'cut') { s.ev.cut = 60; s.ev.cutT = 0; X.touch(); return { ok: 1, t: 'Falhou a luz durante uma hora.' }; } },
};
// o painel que se abre no jogo
export const PANEL = () => { const s = S(), b = (k, t) => `<button data-adm="${k}">${t}</button>`; return `<div class="pad"><header><b>Modo de teste</b><button data-adm="x">Fechar (Esc)</button></header><p>Comprar não gasta dinheiro. Estás em: ${SG.st().name}${s.stage === 1 ? `, passo ${Math.min(s.g1 + 1, SG.G1.length)} de ${SG.G1.length}` : ''}.</p><h4>Etapas</h4><div>${s.stage === 1 ? b('step', 'Cumprir este passo') + b('all', 'Acabar a garagem') + (s.oc.st < 2 ? b('car', 'Arranjar o carro do avô') : '') : ''}${s.stage < 2 ? b('s2', 'Ir para o armazém') : ''}${s.stage < 3 ? b('s3', 'Ir para o edifício') : ''}${b('rep', 'Reputação 5')}</div><h4>Tempo</h4><div>${b('t8', '8 h')}${b('t13', '13 h')}${b('t18', '18 h')}${b('t22', '22 h')}${b('day', 'Dia seguinte')}</div><h4>Acontecimentos</h4><div>${b('tik', s.stage > 2 ? 'Pedido de cliente' : 'Computador para reparar')}${b('job', 'Assistência')}${b('dlv', 'Entregar já')}${b('fault', 'Avaria')}${b('cut', 'Falha de luz')}${s.stage > 1 ? b('obr', 'Acabar as obras') + b('dia', 'Queixa de cliente') + b('inv', 'Invasão') : ''}${s.stage > 2 ? b('fib', 'Cortar uma fibra') : ''}</div><footer>${b('off', 'Desligar o modo de teste')}</footer></div>`; };
