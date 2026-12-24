// Catálogo, clientes e receitas do jogo
import { FEATS } from './data2.js';
export const U = 0.04445;
export const SLOTS = []; // posições de rack na sala
for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) SLOTS.push({ row: r, i, x: -4.6 + i * 0.8, z: [-1.4, 2.0, 8.7, 12.1][r], flip: r % 2 === 1 });
for (let i = 0; i < 4; i++) SLOTS.push({ row: 4, i, x: -11.95 + i * 0.8, z: 8.7, flip: false }); // ala do operador
for (let i = 0; i < 8; i++) SLOTS.push({ row: 5, i, x: -8.6 + i * .8, z: -33.1, flip: false }); // segundo data center, do outro lado da rua
// zonas de espaço que se compram; a primeira já vem com a sala
const seq = (a, n) => Array.from({ length: n }, (_, i) => a + i);
export const ZONES = [
  { name: 'Fila A, primeira metade', slots: seq(0, 4), price: 0, rent: 20 },
  { name: 'Fila A, segunda metade', slots: seq(4, 4), price: 1800, rent: 15 },
  { name: 'Fila B, primeira metade', slots: seq(8, 4), price: 3500, rent: 20 },
  { name: 'Fila B, segunda metade', slots: seq(12, 4), price: 5500, rent: 20 },
  { name: 'Sala 2 com a fila C', slots: seq(16, 8), price: 18000, rent: 70 },
  { name: 'Sala 2, fila D', slots: seq(24, 8), price: 24000, rent: 60, needs: 4 },
];
export const HALL2 = 4;

const T = { po: 'pon', rj: 'rj45', sf: 'sfp', in: 'c14', out: 'c13' };
const p = (n, t, x, y, role = '') => ({ n, t, x, y, role });
const grid = (pre, t, n, x0, dx, role = '') => { // 2 filas, numeração como nos switches reais (ímpar em cima)
  const a = []; for (let i = 0; i < n; i++) a.push(p(pre + (i + 1), t, x0 + Math.floor(i / 2) * dx, i % 2 ? 0.0115 : 0.0315, role)); return a;
};
const row = (pre, t, n, x0, dx, y, role = '') => Array.from({ length: n }, (_, i) => p(pre + (i + 1), t, x0 + i * dx, y, role));

export const DEV = {
  sw24: { k: 'switch', name: 'Switch NX-24G', u: 1, price: 420, w: 45, desc: '24 portas RJ45 1 Gb + 4 SFP+ 10 Gb. 1 fonte.',
    ports: [p('CON', T.rj, -0.205, 0.0315, 'con'), p('MGMT', T.rj, -0.205, 0.0115, 'con'), ...grid('', T.rj, 24, -0.178, 0.0165), ...grid('SFP', T.sf, 4, 0.045, 0.019), p('PSU1', T.in, 0.185, 0.0222)] },
  sw48: { k: 'switch', name: 'Switch NX-48X', u: 1, price: 1900, w: 120, desc: '48 portas RJ45 10 Gb + 4 SFP+. 2 fontes (redundante).',
    ports: [...grid('', T.rj, 48, -0.21, 0.0143), ...grid('SFP', T.sf, 4, 0.136, 0.017), p('PSU1', T.in, 0.174, 0.0222), p('PSU2', T.in, 0.207, 0.0222)] },
  fw1: { k: 'fw', name: 'Firewall Muralha 100', u: 1, price: 750, w: 35, gbps: 2, desc: '2 WAN + 6 LAN + 2 SFP+, e WF1 para internet em fibra. Aguenta 2 Gb/s. 1 fonte.',
    ports: [p('CON', T.rj, -0.205, 0.0222, 'con'), ...row('WAN', T.rj, 2, -0.165, 0.021, 0.0222, 'wan'), ...row('LAN', T.rj, 6, -0.105, 0.0185, 0.0222, 'lan'), ...row('SFP', T.sf, 2, 0.03, 0.021, 0.0222, 'lan'), p('PSU1', T.in, 0.185, 0.0222), p('WF1', T.sf, 0.085, 0.0222, 'wan')] },
  fw2: { k: 'fw', name: 'Firewall Muralha 900', u: 2, price: 3900, w: 160, gbps: 20, desc: 'Para tráfego a sério: 20 Gb/s, anti-DDoS automático. 2 fontes.',
    ports: [p('CON', T.rj, -0.205, 0.062, 'con'), ...row('WAN', T.rj, 2, -0.165, 0.021, 0.062, 'wan'), ...row('LAN', T.rj, 8, -0.105, 0.0185, 0.062, 'lan'), ...row('SFP', T.sf, 4, 0.06, 0.02, 0.062, 'lan'), p('PSU1', T.in, 0.13, 0.024), p('PSU2', T.in, 0.19, 0.024), ...row('WF', T.sf, 2, -0.165, 0.024, 0.024, 'wan')] },
  fw3: { k: 'fw', name: 'Firewall Muralha 9000', u: 2, price: 14800, w: 340, gbps: 120, q: 100, desc: 'Toda em fibra e com 120 Gb/s: a que aguenta o contrato de 100 Gb/s. 2 fontes.',
    ports: [p('CON', T.rj, -0.205, 0.062, 'con'), ...row('WF', T.sf, 2, -0.165, 0.024, 0.062, 'wan'), ...row('LF', T.sf, 8, -0.105, 0.022, 0.062, 'lan'), ...row('LAN', T.rj, 4, -0.105, 0.0185, 0.03, 'lan'), p('PSU1', T.in, 0.13, 0.024), p('PSU2', T.in, 0.19, 0.024)] },
  s1: { k: 'server', name: 'Servidor Brisa R1', u: 1, price: 1200, w: 180, cpu: 8, ram: 32, ramMax: 128, bays: 4, desc: '8 núcleos, 32 GB RAM, 4 baias, 2 SFP+. 1 fonte. Bom para começar.',
    ports: [p('IPMI', T.rj, -0.195, 0.0222, 'mgmt'), p('ETH1', T.rj, -0.155, 0.0222), p('ETH2', T.rj, -0.137, 0.0222), p('PSU1', T.in, 0.185, 0.0222), ...row('SFP', T.sf, 2, -0.105, 0.02, 0.0222)] },
  s2: { k: 'server', name: 'Servidor Nortada R2', u: 2, price: 3600, w: 420, cpu: 32, ram: 128, ramMax: 768, bays: 12, desc: '32 núcleos, 128 GB RAM, 12 baias, 2 SFP+ de 10 Gb. 2 fontes.',
    ports: [p('IPMI', T.rj, -0.2, 0.018, 'mgmt'), ...row('ETH', T.rj, 4, -0.165, 0.0175, 0.018), ...row('SFP', T.sf, 2, -0.075, 0.02, 0.018), p('PSU1', T.in, 0.195, 0.024), p('PSU2', T.in, 0.195, 0.066)] },
  gpu: { k: 'server', name: 'Servidor IA Trovoada G4', u: 4, price: 16500, w: 2400, cpu: 64, ram: 512, ramMax: 1024, bays: 8, gpu: 4, desc: '64 núcleos, 512 GB, 4 GPUs para inteligência artificial. Aquece muito.',
    ports: [p('IPMI', T.rj, -0.2, 0.018, 'mgmt'), ...row('ETH', T.rj, 2, -0.165, 0.0175, 0.018), ...row('SFP', T.sf, 2, -0.11, 0.02, 0.018), p('PSU1', T.in, 0.13, 0.024), p('PSU2', T.in, 0.19, 0.024)] },
  st: { k: 'storage', name: 'Storage Arca 24', u: 4, price: 4800, w: 350, bays: 24, desc: '24 baias para discos, 2 SFP+. Para guardar muitos TB. 2 fontes.',
    ports: [p('IPMI', T.rj, -0.2, 0.03, 'mgmt'), ...row('ETH', T.rj, 2, -0.16, 0.0175, 0.03), ...row('SFP', T.sf, 2, -0.1, 0.02, 0.03), p('PSU1', T.in, 0.18, 0.04), p('PSU2', T.in, 0.18, 0.12)] },
  r4: { k: 'server', name: 'Servidor Vendaval R4', u: 4, price: 11500, w: 1100, cpu: 128, ram: 512, ramMax: 1024, bays: 8, desc: '128 núcleos para dezenas de clientes. 4 SFP+ e 2 fontes.',
    ports: [p('IPMI', T.rj, -0.2, 0.018, 'mgmt'), ...row('ETH', T.rj, 2, -0.165, 0.0175, 0.018), ...row('SFP', T.sf, 4, -0.11, 0.02, 0.018), p('PSU1', T.in, 0.13, 0.024), p('PSU2', T.in, 0.19, 0.024)] },
  fl: { k: 'storage', name: 'Storage Relâmpago 24', u: 2, price: 7900, w: 300, bays: 24, desc: '24 baias para SSD em 2U. Metade do espaço da Arca.',
    ports: [p('IPMI', T.rj, -0.2, 0.018, 'mgmt'), ...row('ETH', T.rj, 2, -0.165, 0.0175, 0.018), ...row('SFP', T.sf, 4, -0.11, 0.02, 0.018), p('PSU1', T.in, 0.195, 0.024), p('PSU2', T.in, 0.195, 0.066)] },
  tape: { k: 'tape', name: 'Robô de cassetes Arquivo', u: 4, price: 6800, w: 120, tb: 200, desc: '200 TB só para backups. Não tem discos que se avariem.',
    ports: [p('IPMI', T.rj, -0.2, 0.03, 'mgmt'), ...row('ETH', T.rj, 2, -0.16, 0.0175, 0.03), ...row('SFP', T.sf, 2, -0.1, 0.02, 0.03), p('PSU1', T.in, 0.18, 0.04), p('PSU2', T.in, 0.18, 0.12)] },
  sw32: { k: 'switch', name: 'Switch NX-32F', u: 1, price: 5200, w: 190, desc: '32 portas SFP+ para o centro da rede, com transceivers até 100 Gb/s. 2 fontes.',
    ports: [...grid('F', T.sf, 32, -0.2, 0.0215), p('PSU1', T.in, 0.174, 0.0222), p('PSU2', T.in, 0.207, 0.0222)] },
  kvm: { k: 'kvm', name: 'Consola de rack Farol', u: 1, price: 680, w: 30, desc: 'Gaveta com portátil. Aponta-lhe e carrega em E para gerires as máquinas, os endereços e as VPN. 1 fonte e 1 porta de rede.',
    ports: [p('ETH1', T.rj, -0.155, 0.0222), p('PSU1', T.in, 0.185, 0.0222)] },
  kvo: { k: 'kvm', isp: 1, name: 'Consola de ISP Service', u: 1, price: 1250, w: 35, desc: 'O computador de rack do teu operador. Só fala com as máquinas do ISP: router, BNG, OLT e o que estiver na ala. 1 fonte e 1 porta de rede.',
    ports: [p('ETH1', T.rj, -0.155, 0.0222), p('PSU1', T.in, 0.185, 0.0222)] },
  ups2: { k: 'ups', name: 'UPS Pilar 12000', u: 4, price: 4600, w: 60, wh: 12000, desc: 'Quatro vezes a bateria da 3000. 4 saídas para réguas.',
    ports: [p('IN', 'plug', -0.18, 0.05), ...['A', 'B', 'C', 'D'].map((n, i) => p('OUT-' + n, 'feed', -0.115 + i * .065, 0.05)), ...row('T', T.out, 4, -0.115, 0.036, 0.125)] },
  ups: { k: 'ups', name: 'UPS Pilar 3000', u: 2, price: 1400, w: 20, wh: 3000, desc: 'Bateria que segura tudo quando a luz falha. 2 saídas para réguas + 6 tomadas.',
    ports: [p('IN', 'plug', -0.18, 0.03), p('OUT-A', 'feed', -0.115, 0.03), p('OUT-B', 'feed', -0.05, 0.03), ...row('T', T.out, 3, 0.02, 0.036, 0.024), ...[4, 5, 6].map((n, i) => p('T' + n, T.out, 0.02 + i * 0.036, 0.062))] },
};
Object.assign(DEV, { // operador de internet
  rt1: { k: 'rtr', op: 1, name: 'Router de bordo Fronteira 40', u: 1, price: 4200, w: 160, g: 40, desc: 'Fala BGP com o resto do mundo. Aguenta 40 Gb/s. 3 fibras para fora (UP) e 2 para dentro (DN).',
    ports: [p('MGMT', T.rj, -0.205, 0.0222, 'con'), ...row('UP', T.sf, 3, -0.165, 0.024, 0.0222, 'up'), ...row('DN', T.sf, 2, -0.075, 0.024, 0.0222, 'dn'), p('PSU1', T.in, 0.15, 0.0222), p('PSU2', T.in, 0.2, 0.0222)] },
  bg1: { k: 'bng', op: 1, name: 'Servidor de sessões Portagem 1k', u: 1, price: 3600, w: 190, g: 10, sess: 1200, desc: 'O BNG: dá endereço, velocidade e conta a cada casa. Até 1200 assinantes e 10 Gb/s.',
    ports: [p('MGMT', T.rj, -0.205, 0.0222, 'con'), ...row('UP', T.sf, 2, -0.165, 0.024, 0.0222, 'up'), ...row('DN', T.sf, 4, -0.1, 0.024, 0.0222, 'dn'), p('PSU1', T.in, 0.15, 0.0222), p('PSU2', T.in, 0.2, 0.0222)] },
  ol1: { k: 'olt', op: 1, name: 'OLT Colmeia 4', u: 2, price: 5200, w: 240, desc: 'Transforma internet em luz para as casas. 4 saídas PON, uma por bairro, e 2 fibras para o BNG.',
    ports: [p('MGMT', T.rj, -0.205, 0.024, 'con'), ...row('UP', T.sf, 2, -0.165, 0.024, 0.024, 'up'), ...row('PON', T.po, 4, -0.165, 0.032, 0.064, 'pon'), p('PSU1', T.in, 0.15, 0.024), p('PSU2', T.in, 0.2, 0.024)] },
});
for (const k of ['sw32', 'r4', 'gpu', 'fl', 'rt1', 'bg1', 'ol1']) DEV[k].q = 100; for (const k of ['sw48', 'fw2', 'fw3']) DEV[k].q10 = 1;
// variantes: usam a caixa de outro modelo, com outras peças lá dentro
const like = (k, o) => ({ ...DEV[k], like: k, ...o }); Object.assign(DEV.s1, { cp: ['z8'] }); Object.assign(DEV.s2, { cp: ['z16', 'z16'] }); Object.assign(DEV.gpu, { cp: ['z32', 'z32'] }); Object.assign(DEV.r4, { cp: ['e64', 'e64'] });
Object.assign(DEV, {
  rt2: { ...DEV.rt1, name: 'Router de bordo Fronteira 200', u: 2, price: 16500, w: 420, g: 200, desc: 'Para quando a cidade inteira é tua. 200 Gb/s.', ports: DEV.rt1.ports.map(q => ({ ...q, y: 0.03 })) },
  bg2: { ...DEV.bg1, name: 'Servidor de sessões Portagem 8k', u: 2, price: 13800, w: 460, g: 60, sess: 8000, desc: 'Até 8000 assinantes e 60 Gb/s.', ports: DEV.bg1.ports.map(q => ({ ...q, y: 0.03 })) },
  ol2: { ...DEV.ol1, name: 'OLT Colmeia 8', price: 9400, w: 330, desc: '8 saídas PON: chega para a cidade toda.', ports: [...DEV.ol1.ports.filter(q => q.t !== 'pon'), ...row('PON', T.po, 8, -0.165, 0.032, 0.064, 'pon')] },
  s0: like('s1', { name: 'Servidor Sopro R1', price: 640, w: 120, cpu: 4, cp: ['z4'], ram: 16, dm: ['r16'], desc: '4 núcleos, 16 GB RAM, 4 baias. O mais barato que há.' }),
  s1b: like('s1', { name: 'Servidor Brisa R1 Épico', price: 3100, w: 300, cpu: 32, cp: ['e32'], ram: 128, dm: ['r64', 'r64'], desc: '32 núcleos UMD e 128 GB em 1U. Pequeno mas valente.' }),
  s2v: like('s2', { name: 'Servidor Nortada R2 Verde', price: 7400, w: 380, cpu: 96, cp: ['a48', 'a48'], ram: 256, dm: Array(4).fill('r64'), desc: '96 núcleos Unitel, 256 GB, 12 baias. Gasta menos do que a Nortada normal.' }),
  s2e: like('s2', { name: 'Servidor Nortada R2 Titã', price: 12800, w: 720, cpu: 128, cp: ['e64', 'e64'], ram: 512, dm: Array(8).fill('r64'), desc: '128 núcleos UMD e 512 GB em 2U, com 12 baias.' }),
  r4x: like('r4', { name: 'Servidor Furacão R4', tag: 'FURACÃO R4', price: 32000, w: 1500, cpu: 256, cp: ['e128', 'e128'], ram: 1024, dm: Array(8).fill('r128'), desc: '256 núcleos e 1 TB de RAM. Substitui um rack inteiro.' }),
  gpx: like('gpu', { name: 'Servidor IA Trovoada G4 Max', tag: 'TROVOADA MAX', price: 41000, w: 4200, cpu: 128, cp: ['e64', 'e64'], ram: 1024, dm: Array(8).fill('r128'), desc: '4 GPUs de topo, 128 núcleos e 1 TB de RAM. Precisa de muito frio.' }),
  st2: like('st', { name: 'Storage Arca 24 Max', price: 9800, w: 420, big: 'hdd24', desc: '24 baias, já com 8 discos de 24 TB.' }),
});
export const RACK = { name: 'Rack 42U', price: 900, desc: 'Armário de 42U com duas réguas de tomadas (A e B) atrás.' };
// peças: g = grupo; discos têm TB, memórias têm GB, processadores têm núcleos e watts
export const PARTS = {
  ssd: { g: 'disk', c: 'ssd', name: 'SSD Samsumo 1 TB', price: 95, tb: 1, desc: 'Rápido e barato. Para começar.' }, ssd2: { g: 'disk', c: 'ssd', name: 'SSD Kingstom 2 TB', price: 170, tb: 2, desc: 'O dobro do espaço por menos do dobro do preço.' }, ssd4: { g: 'disk', c: 'ssd', name: 'SSD Samsumo Pro 4 TB', price: 330, tb: 4, desc: 'Para servidores com muitos clientes.' }, nv8: { g: 'disk', c: 'nv', name: 'NVMe Micrónio 8 TB', price: 720, tb: 8, desc: 'O mais rápido, em pouco espaço.' }, nv15: { g: 'disk', c: 'nv', name: 'NVMe Solidigmo 15 TB', price: 1350, tb: 15, desc: 'Enche um servidor de dados.' },
  hdd4: { g: 'disk', c: 'hdd', name: 'Disco Oeste Digital 4 TB', price: 110, tb: 4, desc: 'Lento e económico.' }, hdd: { g: 'disk', c: 'hdd', name: 'Disco Siguente 8 TB', price: 190, tb: 8, desc: 'O clássico para storage.' }, hdd16: { g: 'disk', c: 'hdd', name: 'Disco Toxiba 16 TB', price: 340, tb: 16, desc: 'Muito espaço por baia.' }, hdd24: { g: 'disk', c: 'hdd', name: 'Disco Siguente Exo 24 TB', price: 560, tb: 24, desc: 'O maior de todos.' },
  r8: { g: 'ram', gb: 8, name: 'RAM Kingstom 8 GB', price: 35, desc: 'Para remediar.', col: 0x1b6b48 }, r16: { g: 'ram', gb: 16, name: 'RAM Kingstom 16 GB', price: 68, desc: 'Boa para servidores pequenos.', col: 0x1b6b48 }, r32: { g: 'ram', gb: 32, name: 'RAM Corsário 32 GB', price: 140, desc: 'A medida certa para quase tudo.', col: 0x24425f }, r64: { g: 'ram', gb: 64, name: 'RAM Corsário 64 GB', price: 290, desc: 'O dobro no mesmo encaixe.', col: 0x24425f }, r128: { g: 'ram', gb: 128, name: 'RAM Samsumo 128 GB', price: 640, desc: 'Para quem aluga muitas VPS.', col: 0x4a2f5a }, r256: { g: 'ram', gb: 256, name: 'RAM Hinix 256 GB', price: 1500, desc: 'Para máquinas monstruosas.', col: 0x5a1a16 },
  z4: { g: 'cpu', b: 'ANTEL', n: 4, w: 45, name: 'Antel Zéon Bronze 4', price: 110, desc: 'Fraquinho, mas gasta pouco.' }, z8: { g: 'cpu', b: 'ANTEL', n: 8, w: 65, name: 'Antel Zéon Bronze 8', price: 220, desc: 'O que vem nos servidores pequenos.' }, z16: { g: 'cpu', b: 'ANTEL', n: 16, w: 125, name: 'Antel Zéon Prata 16', price: 620, desc: 'Equilibrado.' }, z32: { g: 'cpu', b: 'ANTEL', n: 32, w: 205, name: 'Antel Zéon Ouro 32', price: 1700, desc: 'Força para dezenas de VPS.' }, z56: { g: 'cpu', b: 'ANTEL', n: 56, w: 330, name: 'Antel Zéon Platina 56', price: 3900, desc: 'Potente e quente.' },
  e16: { g: 'cpu', b: 'UMD', n: 16, w: 105, name: 'UMD Épico 16', price: 590, desc: 'Gasta menos do que o Prata.' }, e32: { g: 'cpu', b: 'UMD', n: 32, w: 170, name: 'UMD Épico 32', price: 1550, desc: 'Fresco e rápido.' }, e64: { g: 'cpu', b: 'UMD', n: 64, w: 260, name: 'UMD Épico 64', price: 3600, desc: 'O preferido das nuvens grandes.' }, e96: { g: 'cpu', b: 'UMD', n: 96, w: 340, name: 'UMD Épico 96', price: 6200, desc: 'Um exército de núcleos.' }, e128: { g: 'cpu', b: 'UMD', n: 128, w: 420, name: 'UMD Épico Titã 128', price: 9400, desc: 'O topo absoluto.' }, a48: { g: 'cpu', b: 'UNITEL', n: 48, w: 110, name: 'Unitel Verde 48', price: 2300, desc: 'Muitos núcleos com pouca luz.' },
  psu1: { g: 'mod', name: 'Fonte 800 W', price: 85, desc: 'Serve em quase todas as máquinas. Tem sempre uma de reserva.' }, psu2: { g: 'mod', name: 'Fonte 2000 W', price: 260, desc: 'Para os servidores grandes e os de inteligência artificial.' }, fan: { g: 'mod', name: 'Ventoinha de servidor', price: 18, desc: 'Barata, barulhenta e indispensável.' },
  tx25: { g: 'tx', g10: 25, name: 'Transceiver ótico 25 Gb/s', price: 90, desc: 'Entra numa porta SFP e transforma luz em rede. Precisas de um em cada ponta.' }, tx100: { g: 'tx', g10: 100, name: 'Transceiver ótico 100 Gb/s', price: 420, desc: 'Para o contrato de 100 Gb/s e o centro da rede. Só entra nas máquinas que o aguentam.' },
};
export const UPG = {
  crac: { name: 'Ar condicionado (+7 kW de frio)', price: 2400, max: 4 },
  gen: { name: 'Gerador a gasóleo', price: 7500, max: 1, desc: 'Arranca sozinho meia hora depois de a luz falhar.' },
};
export const ISP = [{ g: 1, day: 20, up: 0 }, { g: 5, day: 90, up: 900 }, { g: 20, day: 260, up: 3000 }, { g: 100, day: 800, up: 9000 }];
export const PORTS = { 22: 'Linux remoto (SSH)', 80: 'Site sem cadeado (HTTP)', 443: 'Site com cadeado (HTTPS)', 3389: 'Windows remoto', 3306: 'Base de dados', 1194: 'VPN', 25565: 'Servidor de jogo', 8443: 'API / IA', 587: 'Correio', 8000: 'Rádio' };
export const COLORS = [['Azul', 0x2f6fde], ['Amarelo', 0xf2c230], ['Vermelho', 0xd8392f], ['Verde', 0x2fa35a], ['Branco', 0xe9e9e6], ['Roxo', 0x8a4fc4], ['Laranja', 0xf08a2c], ['Preto', 0x24272a]];
export const OSES = ['Ubuntu Server', 'Debian', 'Windows Server'];
export const LEVEL_AT = [0, 2, 5, 9, 13];
export const LEVEL_NAME = ['Garagem', 'Alojamento', 'Profissional', 'Colocation', 'Hiperescala'];

const NAMES = ['Mariana Lopes', 'Rui Figueira', 'Inês Prata', 'Tiago Queirós', 'Helena Moura', 'Vasco Teles', 'Carla Simões', 'Nuno Barreto', 'Sofia Rebelo', 'Artur Pinhal', 'Joana Castelo', 'Bruno Sequeira'];
const FIRMS = ['Padaria Forno Novo', 'Clínica Vale Verde', 'Oficina Três Rodas', 'Editora Farol', 'Surf da Ria', 'Contas Certas Lda', 'Rádio Planalto', 'Hotel Penedo', 'Quinta da Lousa', 'Ginásio Tração'];
export const BIG = ['NuvemMar', 'BancoFicha', 'VideoTeia', 'Saúde Norte', 'Transportes Lince', 'Arquivo Nacional do Som', 'Observatório do Céu'];
const R = a => a[Math.floor(Math.random() * a.length)];
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// Receitas: "código" com espaços para escolher. ok = resposta certa, why = explicação para quem errar
export const RECIPES = {
  site: { name: 'Site', cpu: 1, disk: 20, mbps: 20, lines: [
    ['imagem', ['nginx', 'mysql', 'minecraft'], 'nginx', 'O nginx é o programa que mostra páginas web.'],
    ['memoria', ['512 MB', '2 GB', '16 GB'], '2 GB', '512 MB não chega e 16 GB é desperdício: 2 GB é o ideal para um site.'],
    ['porta', [22, 443, 3306], 443, 'O cliente pediu o cadeado no browser: isso é a porta 443 (HTTPS).'],
    ['se_falhar', ['nada', 'reiniciar'], 'reiniciar', 'Se o site cair, queremos que volte sozinho.']], ram: 2 },
  loja: { name: 'Loja online', cpu: 2, disk: 80, mbps: 40, ram: 4, lines: [
    ['imagem', ['loja-web', 'ftp', 'vpn'], 'loja-web', 'Para vender produtos é preciso a imagem de loja.'],
    ['memoria', ['1 GB', '4 GB', '64 GB'], '4 GB', 'Uma loja com carrinho precisa de cerca de 4 GB.'],
    ['porta', [80, 443, 22], 443, 'Há pagamentos: tem de ser com cadeado, porta 443.'],
    ['backup', ['nunca', 'todos_os_dias'], 'todos_os_dias', 'O cliente não pode perder encomendas: backup diário.'],
    ['quando_visitas > 80%', ['ignorar', 'criar_copia'], 'criar_copia', 'Nos saldos, uma segunda cópia aguenta as visitas.']] },
  bd: { name: 'Base de dados', cpu: 4, disk: 200, mbps: 10, ram: 16, lines: [
    ['imagem', ['nginx', 'mysql', 'streaming'], 'mysql', 'O MySQL é uma base de dados.'],
    ['memoria', ['2 GB', '16 GB'], '16 GB', 'As bases de dados vivem na memória: 16 GB.'],
    ['porta', [443, 3306, 25565], 3306, 'A porta da base de dados é a 3306.'],
    ['backup', ['nunca', 'todos_os_dias'], 'todos_os_dias', 'Dados de clientes: backup sempre.'],
    ['password', ['1234', 'gerar_forte'], 'gerar_forte', '1234 é a primeira que os piratas tentam.']] },
};
Object.assign(RECIPES, {
  mail: { name: 'E-mail da empresa', cpu: 2, disk: 150, mbps: 8, ram: 4, lines: [
    ['imagem', ['correio', 'nginx', 'mysql'], 'correio', 'É a imagem de servidor de e-mail.'], ['porta', [587, 25565, 80], 587, 'O correio com cifra usa a 587.'], ['filtro_de_lixo', ['desligado', 'ligado'], 'ligado', 'Sem filtro, a caixa enche-se de publicidade.'], ['tamanho_por_caixa', ['100_MB', '10_GB'], '10_GB', '100 MB enchem-se numa semana.']] },
  cam: { name: 'Videovigilância', cpu: 4, disk: 900, mbps: 180, ram: 8, lines: [
    ['imagem', ['camaras', 'vpn'], 'camaras', 'Grava e mostra as câmaras.'], ['porta', [443, 22], 443, 'Imagens privadas: com cadeado.'], ['guardar_durante', ['1_dia', '30_dias', 'para_sempre'], '30_dias', 'O cliente pediu um mês de gravações.'], ['gravar', ['sempre', 'so_movimento'], 'so_movimento', 'Assim cabe tudo no disco.']] },
  api: { name: 'API de encomendas', cpu: 4, disk: 60, mbps: 60, ram: 8, lines: [
    ['imagem', ['api-node', 'ftp'], 'api-node', 'É a imagem para APIs.'], ['porta', [8443, 3389], 8443, 'A API usa a 8443.'], ['chave_de_acesso', ['nenhuma', 'obrigatoria'], 'obrigatoria', 'Sem chave, qualquer pessoa fazia encomendas.'], ['quando_visitas > 80%', ['ignorar', 'criar_copia'], 'criar_copia', 'Na sexta há muitas encomendas.'], ['se_falhar', ['nada', 'reiniciar'], 'reiniciar', 'Tem de voltar sozinha.']] },
});
// Serviços nossos: ganham subscritores com o tempo
export const OWN = {
  site: { name: 'Site da empresa', lvl: 0, cpu: 1, ram: 2, disk: 20, port: 443, mbps: 10, cap: 0, price: 0, desc: 'Não dá dinheiro, mas traz mais clientes.', lines: [
    ['imagem', ['nginx', 'mysql'], 'nginx', 'nginx mostra páginas web.'], ['porta', [443, 3389], 443, '443 é a porta dos sites com cadeado.'], ['se_falhar', ['nada', 'reiniciar'], 'reiniciar', 'Assim volta sozinho.']] },
  jogo: { name: 'Servidor de jogos', lvl: 1, cpu: 4, ram: 16, disk: 100, port: 25565, mbps: 150, cap: 160, price: 2, desc: 'Um mundo aberto para jogadores pagarem mensalidade.', lines: [
    ['imagem', ['mundo-blocos', 'nginx'], 'mundo-blocos', 'É a imagem do jogo.'], ['porta', [443, 25565], 25565, 'Este jogo usa a porta 25565.'], ['max_jogadores', [10, 200], 200, 'Com 10 lugares não dá lucro.'], ['guardar_mundo', ['nunca', 'a_cada_10_min'], 'a_cada_10_min', 'Ninguém quer perder a casa que construiu.']] },
  vpn: { name: 'VPN privada', lvl: 1, cpu: 2, ram: 4, disk: 20, port: 1194, mbps: 300, cap: 220, price: 1.5, desc: 'Ligação segura por subscrição.', lines: [
    ['imagem', ['tunel-vpn', 'mysql'], 'tunel-vpn', 'É a imagem de VPN.'], ['porta', [1194, 80], 1194, 'A porta desta VPN é a 1194.'], ['cifra', ['nenhuma', 'forte'], 'forte', 'Uma VPN sem cifra não serve para nada.'], ['guardar_registos', ['sim', 'nao'], 'nao', 'Os clientes pagam pela privacidade.']] },
  radio: { name: 'Rádio online', lvl: 1, cpu: 2, ram: 4, disk: 60, port: 8000, mbps: 120, cap: 140, price: 1.2, desc: 'Música 24 horas por dia, sem anúncios.', lines: [
    ['imagem', ['radio-onda', 'mysql'], 'radio-onda', 'É a imagem da rádio.'], ['porta', [8000, 22], 8000, 'A rádio emite na 8000.'], ['som', ['64_kbps', '192_kbps'], '192_kbps', 'A 64 kbps parece um telefone.'], ['se_ficar_em_silencio', ['nada', 'tocar_reserva'], 'tocar_reserva', 'O silêncio afasta ouvintes.']] },
  cofre: { name: 'Cofre de passwords', lvl: 2, cpu: 2, ram: 8, disk: 40, port: 443, mbps: 20, cap: 260, price: 2.2, desc: 'Pouco tráfego e boa margem, mas não pode falhar.', lines: [
    ['imagem', ['cofre', 'ftp'], 'cofre', 'É a imagem do cofre.'], ['porta', [80, 443], 443, 'Passwords sem cadeado, nunca.'], ['cifra', ['no_servidor', 'no_telemovel'], 'no_telemovel', 'Assim nem nós conseguimos ler.'], ['segundo_fator', ['opcional', 'obrigatorio'], 'obrigatorio', 'Uma password roubada não chega para entrar.']] },
  escola: { name: 'Plataforma de cursos', lvl: 2, cpu: 8, ram: 32, disk: 900, port: 443, mbps: 700, cap: 450, price: 2.6, desc: 'Aulas em vídeo e exercícios.', lines: [
    ['imagem', ['aulas', 'vpn'], 'aulas', 'É a imagem dos cursos.'], ['porta', [443, 3306], 443, 'Com cadeado.'], ['video', ['ficheiro_inteiro', 'aos_bocados'], 'aos_bocados', 'Ninguém quer esperar pelo ficheiro todo.'], ['guardar_progresso', ['no_fim', 'a_cada_minuto'], 'a_cada_minuto', 'Se a net cair, o aluno não perde a aula.']] },
  nuvem: { name: 'Nuvem de fotos', lvl: 2, cpu: 4, ram: 16, disk: 2000, port: 443, mbps: 400, cap: 400, price: 2, desc: 'Precisa de 2 TB livres no servidor.', lines: [
    ['imagem', ['fotos-nuvem', 'vpn'], 'fotos-nuvem', 'É a imagem da galeria.'], ['porta', [443, 22], 443, 'Fotografias privadas: com cadeado.'], ['copias_de_cada_foto', [1, 2], 2, 'Se um disco morrer, a outra cópia salva-nos.'], ['limite_por_conta', ['sem_limite', '50_GB'], '50_GB', 'Sem limite, uma pessoa enche tudo.']] },
  video: { name: 'Streaming de vídeo', lvl: 3, cpu: 16, ram: 64, disk: 4000, port: 443, mbps: 2500, cap: 1100, price: 2.5, desc: 'Muito tráfego. Precisa de mais internet.', lines: [
    ['imagem', ['video-teia', 'nginx'], 'video-teia', 'É a imagem de streaming.'], ['porta', [443, 3306], 443, 'Com cadeado.'], ['qualidade', ['fixa_4K', 'automatica'], 'automatica', 'Automática adapta-se à internet de cada um.'], ['quando_visitas > 80%', ['ignorar', 'criar_copia'], 'criar_copia', 'Sexta à noite toda a gente liga ao mesmo tempo.']] },
  ia: { name: 'Assistente de IA', lvl: 4, cpu: 32, ram: 256, disk: 2000, port: 8443, mbps: 500, cap: 1500, price: 4, gpu: true, desc: 'Precisa de um servidor com GPUs.', lines: [
    ['imagem', ['modelo-lince', 'mysql'], 'modelo-lince', 'É o modelo de IA.'], ['processar_em', ['cpu', 'gpu'], 'gpu', 'Em CPU demorava minutos por resposta.'], ['porta', [8443, 25565], 8443, 'A API usa a 8443.'], ['limite_por_minuto', ['sem_limite', 60], 60, 'Sem limite, um robô gasta tudo sozinho.']] },
};

export function makeRequest(level, first) {
  const kinds = ['vps', 'vps']; if (level >= 1) kinds.push('app', 'app', 'app', 'code'); if (level >= 2) kinds.push('ded', 'stor', 'vps'); if (level >= 3) kinds.push('rack', 'rack'); if (level >= 4) kinds.push('ia', 'rack');
  const k = first ? 'vps' : R(kinds), who = R(NAMES);
  if (k === 'vps') {
    const cpu = first ? 2 : R(level > 1 ? [2, 4, 4, 8] : [1, 2, 2]), ram = first ? 4 : R(level > 1 ? [4, 8, 16, 32] : [2, 4, 8]), disk = first ? 50 : R([40, 80, 120, 250]), os = first ? OSES[0] : R(OSES);
    const why = R(['para pôr a minha aplicação online', 'para aprender Linux e fazer experiências', 'para o meu bot do Discord', 'para testar o projeto do curso', 'para correr o programa de faturação']);
    const w2 = os === 'Windows Server' ? 'para correr o programa de faturação' : why === 'para correr o programa de faturação' ? 'para pôr a minha aplicação online' : why;
    return { k, who, cpu, ram, disk, os, pay: 30 + cpu * 8 + ram * 2 + Math.round(disk / 10), subj: `Preciso de uma VPS de ${ram} GB`, txt: `Olá! Queria alugar uma VPS ${w2}. Preciso de ${cpu} vCPU, ${ram} GB de memória e ${disk} GB de disco, com ${os}. Conseguem?` };
  }
  if (k === 'app') {
    const t = R(level > 1 ? ['site', 'loja', 'bd', 'mail', 'cam', 'api'] : ['site', 'loja', 'mail']), f = R(FIRMS), rc = RECIPES[t];
    const txt = { site: `Somos a ${f} e queremos um site simples, daqueles com o cadeado no browser. Se for abaixo, que volte sozinho, que nós não percebemos nada disto.`, loja: `A ${f} vai vender online! Vai haver pagamentos, por isso tem de ser seguro. Não podemos perder encomendas, e nos saldos temos muitas visitas.`, mail: `Na ${f} ainda usamos e-mails gratuitos. Queremos correio com o nosso nome, caixas grandes e sem publicidade.`, cam: `A ${f} tem câmaras na loja e quer vê-las de qualquer lado. Precisamos de um mês de gravações, e só quando alguém se mexe.`, api: `As lojas da ${f} mandam encomendas por uma API. Tem de ser protegida, aguentar as sextas e nunca ficar parada.`, bd: `Precisamos de uma base de dados para as fichas da ${f}. São muitos dados, tem de ser rápida, segura e com cópias.` }[t];
    return { k, tpl: t, who: f, pay: { site: 70, loja: 130, bd: 210, mail: 95, cam: 190, api: 160 }[t], subj: rc.name + ' para ' + f, txt };
  }
  if (k === 'code') { const f = R(FIRMS), ft = R(Object.keys(FEATS)), once = 260 + level * 140 + ri(0, 9) * 10; return { k, feat: ft, who: f, pay: 0, once, subj: `Programar: ${FEATS[ft].name}`, txt: `O site da ${f} já funciona, mas falta-nos uma coisa: ${FEATS[ft].name.toLowerCase()}. Se escreverem o código, pagamos ${once} € de uma vez.` }; }
  if (k === 'ded') { const big = level > 2 && Math.random() < .6; const f = R(FIRMS);
    return { k, who: f, cpu: big ? 32 : 8, ram: big ? 128 : 64, tb: big ? 6 : 2, pay: big ? 620 : 260, subj: 'Servidor dedicado só para nós', txt: `A ${f} quer uma máquina inteira, sem partilhar com ninguém: no mínimo ${big ? 32 : 8} núcleos, ${big ? 128 : 64} GB de RAM e ${big ? 6 : 2} TB úteis em disco.` }; }
  if (k === 'stor') { const tb = R([24, 48, 80]); const f = R(BIG);
    return { k, who: f, tb, pay: 220 + tb * 7, subj: `${tb} TB para o nosso arquivo`, txt: `Na ${f} já não temos onde guardar ficheiros. Precisamos de ${tb} TB úteis num storage que aguente a morte de 2 discos ao mesmo tempo (RAID 6), ligado por fibra a 10 Gb.` }; }
  if (k === 'rack') { const n = ri(2, 4), tb = R([0, 40, 80]); const f = R(BIG);
    return { k, who: f, n, tb, pay: n * 520 + tb * 8 + 500, subj: 'Um rack inteiro para a nossa plataforma', txt: `A ${f} está a crescer e quer um rack só para si: ${n} servidores de 32 núcleos ou mais, switch próprio${tb ? `, ${tb} TB de storage` : ''}, alimentação dupla (régua A e régua B) e UPS. Se a luz falhar não podemos parar.` }; }
  const f = R(BIG); return { k: 'ia', who: f, pay: 3400, subj: 'Treinar o nosso modelo de IA', txt: `A ${f} quer um servidor com GPUs só para si, com 512 GB de RAM, alimentação dupla e ligação de fibra a 10 Gb.` };
}
export { FIRMS };
export const someone = firm => R(firm ? FIRMS : NAMES);
export { R, ri };

// o que se pode comprar em cada etapa: a garagem não tem servidores, o armazém tem os pequenos, o edifício tem tudo
const S2 = { dev: ['kvm', 'fw1', 'sw24', 's0', 's1', 's1b', 's2', 'st', 'ups'], part: ['ssd', 'ssd2', 'ssd4', 'hdd4', 'hdd', 'hdd16', 'r8', 'r16', 'r32', 'r64', 'z4', 'z8', 'z16', 'z32', 'e16', 'e32', 'psu1', 'psu2', 'fan', 'tx25'] };
export const needStage = t => t === 'rack' ? 2 : DEV[t] ? S2.dev.includes(t) ? 2 : 3 : PARTS[t] ? S2.part.includes(t) ? 2 : 3 : 1;
