// Conteúdo da 0.5: cidade, assistências a empresas, viaturas, clássicos e gato
export const CX = 1000; // a cidade fica longe do edifício, no mesmo mundo
// empresas que se visitam: [id, nome, tipo, cor, quem recebe, como fala da rede]
export const SITES = [
  { id: 'pad', name: 'Padaria Trigo Novo', t: 'bakery', col: 0xd9a55b, who: 'Dona Lurdes', w: 1 }, { id: 'cli', name: 'Clínica Boavida', t: 'clinic', col: 0x4f9fb0, who: 'Dr. Meireles', w: 1.4 },
  { id: 'esc', name: 'Escola do Largo', t: 'school', col: 0xe0b040, who: 'Professora Inês', w: 1.1 }, { id: 'gin', name: 'Ginásio Tração', t: 'gym', col: 0xd8392f, who: 'Bruno', w: 1.1 },
  { id: 'hot', name: 'Hotel Miradouro', t: 'hotel', col: 0x7a4f9a, who: 'Senhora Alda', w: 1.5 }, { id: 'mus', name: 'Museu do Papel', t: 'museum', col: 0x8a7a5a, who: 'Vicente', w: 1.2 },
  { id: 'ofi', name: 'Oficina Pistão', t: 'garage', col: 0x3a5a7a, who: 'Mestre Zé', w: 1 }, { id: 'seg', name: 'Seguros Âncora', t: 'office', col: 0x24425f, who: 'Filipa', w: 1.5 },
  { id: 'sup', name: 'Supermercado Cesto', t: 'market', col: 0x2fa35a, who: 'Gerente Rui', w: 1.3 }, { id: 'tea', name: 'Teatro Lanterna', t: 'theatre', col: 0x8f2418, who: 'Amélia', w: 1.4 },
];
export const DEVS = { router: 'Router', switch: 'Switch', server: 'Servidor', panel: 'Quadro elétrico', ap: 'Ponto de acesso Wi-Fi', printer: 'Impressora', pc1: 'Computador 1', pc2: 'Computador 2', pc3: 'Computador 3', sock1: 'Tomada de rede 1', sock2: 'Tomada de rede 2', sock3: 'Tomada de rede 3' };
// peças da mala: preço e se cabem na mota
export const KIT = { rj45: { name: 'Cabo e fichas RJ45', price: 6, s: 1 }, router: { name: 'Router', price: 85, s: 1 }, sw: { name: 'Switch de 16 portas', price: 110 }, ap: { name: 'Ponto de acesso Wi-Fi', price: 95, s: 1 }, psu: { name: 'Fonte de alimentação', price: 60 }, disk: { name: 'Disco SSD', price: 75, s: 1 } };
// d onde, s o que o cliente diz, r o que o teste mostra, p peça, m tarefa, $ valor, l nível de empresa mínimo
export const FAULTS = {
  cabo: { d: 'sock', s: 'Um dos computadores ficou sem rede de repente.', r: 'O testador mostra fios partidos na ficha.', p: 'rj45', m: 'crimp', fix: 'Cravar ficha nova', $: 70 },
  conf: { d: 'router', s: 'Mexeram no router e ninguém tem internet desde ontem.', r: 'O router liga, mas a configuração está errada.', m: 'config', fix: 'Configurar', $: 80 },
  router: { d: 'router', s: 'Ficámos todos sem internet. Cheirou a queimado.', r: 'O router não dá sinal de vida.', p: 'router', m: 'config', fix: 'Montar router novo e configurar', $: 150 },
  sw: { d: 'switch', s: 'Metade das máquinas perdeu a rede ao mesmo tempo.', r: 'Oito portas do switch estão mortas.', p: 'sw', fix: 'Trocar o switch', $: 170 },
  loop: { d: 'switch', s: 'A rede está lentíssima e as luzes piscam todas sem parar.', r: 'O switch está a receber as próprias mensagens: há um cabo em círculo.', m: 'loop', fix: 'Encontrar o cabo', $: 90 },
  wifi: { d: 'ap', s: 'O Wi-Fi cai a toda a hora, sobretudo à tarde.', r: 'O canal está cheio de redes vizinhas.', m: 'wifi', fix: 'Escolher outro canal', $: 75 },
  ap: { d: 'ap', s: 'O Wi-Fi desapareceu por completo.', r: 'O ponto de acesso não acende.', p: 'ap', m: 'wifi', fix: 'Montar um novo', $: 140 },
  disk: { d: 'server', s: 'O servidor faz uns estalos e os ficheiros demoram a abrir.', r: 'O disco está a morrer. Ainda dá para copiar os dados.', p: 'disk', fix: 'Copiar e trocar o disco', $: 150 },
  psu: { d: 'server', s: 'O servidor desligou-se e não volta a ligar.', r: 'A fonte não dá corrente.', p: 'psu', fix: 'Trocar a fonte', $: 140 },
  virus: { d: 'pc', s: 'Um computador está cheio de anúncios e a ventoinha não pára.', r: 'Há programas estranhos a correr.', m: 'virus', fix: 'Limpar o computador', $: 85 },
  jam: { d: 'printer', s: 'A impressora engoliu uma folha e agora só apita.', r: 'Papel encravado lá dentro.', m: 'jam', fix: 'Tirar o papel', $: 45 },
  luz: { d: 'panel', s: 'O quadro dispara sempre que ligamos tudo.', r: 'Há um circuito com fuga à terra.', m: 'breaker', fix: 'Descobrir o circuito', $: 95 },
};
// montagens completas: várias tarefas no mesmo sítio
export const INSTALLS = [['Rede nova no escritório', 'Mudámos a mobília toda e queremos a rede montada de raiz.', ['router', 'sw', 'cabo', 'cabo']], ['Wi-Fi para clientes', 'Queremos Wi-Fi a funcionar bem em todo o lado.', ['ap', 'conf']], ['Servidor recuperado', 'O servidor antigo está parado há meses. Conseguem pô-lo a andar?', ['psu', 'disk', 'virus']]];
export const CARS = { bici: { name: 'Bicicleta', max: 7.4, acc: 3, grip: 1.45, len: 1.7, wid: .5, base: 1.06, seats: 1, bike: 1, ped: 1 }, old: { name: 'Carro do avô', max: 19, acc: 3.8, grip: .95, len: 3.9, wid: 1.72, base: 2.25, seats: 2 }, van: { name: 'Carrinha', price: 5200, desc: 'Leva peças grandes e muita tralha.', max: 23, acc: 5.2, grip: 1, len: 4.25, wid: 1.95, base: 2.58, tank: 60, use: 1, seats: 3 }, mota: { name: 'Mota de aventura', price: 6800, max: 31, acc: 9.5, grip: 1.35, len: 2.2, wid: .8, base: 1.5, tank: 20, use: .55, seats: 2, bike: 1, desc: 'Muito mais rápida, mas só leva peças pequenas.' } };
// computadores antigos, inventados: nome, ano, valor restaurado
export const RETRO = { faisca: { name: 'Faísca 48', y: 1983, v: 240, col: 0x1c1d20 }, comodo: { name: 'Cómodo 64', y: 1984, v: 300, col: 0xb7a888 }, torre: { name: 'Torre Trovão 486', y: 1992, v: 260, col: 0xd9d2bd }, mala: { name: 'Portátil Mala', y: 1986, v: 420, col: 0xa9a28e }, pixel: { name: 'Consola Pixel', y: 1990, v: 340, col: 0xc9c6cf }, verde: { name: 'Terminal Verde', y: 1979, v: 520, col: 0xcfc7ad }, tijolo: { name: 'Telemóvel Tijolo', y: 1989, v: 280, col: 0x2a2d30 }, robo: { name: 'Robô Faz-Tudo', y: 1985, v: 650, col: 0x9fb0b8 } };
export const CATS = ['Bit', 'Pixel', 'Ping', 'Cache', 'Byte', 'Router', 'Sudo'];
