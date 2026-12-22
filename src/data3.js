// Conteúdo da 0.4: vida, bebidas e comida, danças, rivais, objetivos e conquistas
// f fome, s sede, e energia, a álcool, p xixi, c cocó
export const FOOD = {
  sandes: { name: 'Sandes mista', price: 4, f: 34, c: 14, col: 0xd9a55b }, sopa: { name: 'Sopa', price: 5, f: 30, s: 14, c: 10, p: 8, col: 0xd07a2c }, pizza: { name: 'Pizza', price: 9, f: 62, s: -8, c: 26, col: 0xe0a030 }, fruta: { name: 'Fruta', price: 2, f: 14, s: 8, c: 8, col: 0xd8392f },
  choco: { name: 'Chocolate', price: 2, f: 12, e: 5, s: -4, c: 5, col: 0x5a341c }, agua: { name: 'Água', price: 0, s: 40, p: 17, cup: 1, col: 0x9fd4e8 }, sumo: { name: 'Sumo', price: 3, s: 34, f: 5, p: 15, cup: 1, col: 0xf08a2c }, cola: { name: 'Refrigerante', price: 2, s: 26, e: 8, p: 15, cup: 1, col: 0x3a1c14 },
  cafe: { name: 'Café', price: 1, e: 26, s: 4, p: 12, c: 8, cup: 1, col: 0x4a2f1c }, energ: { name: 'Bebida energética', price: 4, e: 42, s: 10, p: 16, cup: 1, col: 0x6cc04a },
  cerveja: { name: 'Cerveja', price: 3, s: 14, a: 20, p: 22, cup: 1, col: 0xf2c230 }, vinho: { name: 'Copo de vinho', price: 5, s: 5, a: 27, p: 14, cup: 1, col: 0x7a1c2c }, cocktail: { name: 'Cocktail', price: 9, s: 8, a: 36, e: 5, p: 15, cup: 1, col: 0xe06a8a },
};
export const USES = { fridge: ['Frigorífico', ['sandes', 'sopa', 'pizza', 'fruta']], vend: ['Máquina de venda', ['choco', 'cola', 'energ']], cooler: ['Bebedouro', ['agua']], cafe: ['Café Central', ['cafe', 'sandes', 'sopa', 'sumo', 'cerveja', 'fruta']], coffee: ['Bancada de café', ['cafe', 'agua']], bar: ['Bar', ['agua', 'sumo', 'cerveja', 'vinho', 'cocktail']] };
export const NEEDS = [['f', 'Fome'], ['s', 'Sede'], ['p', 'Xixi'], ['c', 'Cocó'], ['e', 'Energia']];
export const DANCES = ['Aceno', 'Palmas', 'Disco', 'Robô', 'Onda', 'Saltos', 'Pião', 'Vitória', 'Passo lateral'];

export const RIVALS = [{ id: 'k1', name: 'NuvemBarata', price: .82, q: 5.2, col: '#2f6fde', d: 'Preços baixos, falhas frequentes.' }, { id: 'k2', name: 'Fortaleza IT', price: 1.18, q: 8.4, col: '#8f2418', d: 'Cara e muito fiável.' }, { id: 'k3', name: 'PlanetaServ', price: 1, q: 6.8, col: '#2fa35a', d: 'Faz de tudo, nem sempre bem.' }];
export const PLAN_NAMES = ['Semente', 'Rebento', 'Arbusto', 'Carvalho', 'Floresta', 'Sequoia'];

// [título, o que fazer, () => [atual, meta], prémio]
export const GOALS = X => { const S = X.S, n = k => S.svcs.filter(s => s.k === k).length, dv = k => S.devs.filter(d => X.spec(d).k === k).length; return [
  ['Três clientes contentes', 'Entrega 3 pedidos.', () => [S.done, 3], 300],
  ['Abre a loja', 'Cria um plano em Catálogo e ganha 2 subscritores.', () => [S.svcs.filter(s => s.plan).length, 2], 400],
  ['Contrata alguém', 'Vê os candidatos na app Equipa.', () => [S.staff.length, 1], 400],
  ['Dorme descansado', 'Tem 3 serviços com cópia de segurança em dia.', () => [S.svcs.filter(X.bkFresh).length, 3], 600],
  ['Escreve código', 'Programa 2 funções nos teus serviços.', () => [S.svcs.reduce((a, s) => a + (s.feats?.length || 0), 0), 2], 600],
  ['Vai a casa de um cliente', 'Aceita uma assistência na app Assistências, sai pela porta da rua e leva a carrinha.', () => [S.st.job || 0, 1], 500],
  ['Endereços certos', 'Entrega 2 pedidos com exigências de rede: IP, máscara e gateway.', () => [S.st.ipok || 0, 2], 700],
  ['500 € por dia', 'Chega a 500 € de receita diária.', () => [Math.round(X.income()), 500], 800],
  ['Mais espaço', 'Compra uma zona nova.', () => [S.zones.length, 2], 900],
  ['Ninguém nos apaga', 'Monta uma UPS.', () => [dv('ups'), 1], 700],
  ['Dez subscritores', 'Tem 10 clientes nos teus planos.', () => [S.svcs.filter(s => s.plan).length, 10], 1200],
  ['Vencer um rival', 'Ultrapassa uma empresa na quota de mercado.', () => [X.rank() < 4 ? 1 : 0, 1], 1500],
  ['Contratos de manutenção', 'Tem contrato com 3 empresas da cidade.', () => [Object.values(S.sites || {}).filter(r => r.c).length, 3], 2000],
  ['Cliente de rack inteiro', 'Entrega um rack completo a uma empresa.', () => [n('rack'), 1], 2500],
  ['Equipa completa', 'Tem 4 pessoas contigo.', () => [S.staff.length, 4], 2000],
  ['Sala 2', 'Abre a segunda sala.', () => [X.hall2() ? 1 : 0, 1], 4000],
  ['5000 € por dia', 'Chega a 5000 € de receita diária.', () => [Math.round(X.income()), 5000], 6000],
  ['Líder do mercado', 'Passa à frente de todos os rivais.', () => [X.rank() === 1 ? 1 : 0, 1], 10000]]; };
export const ACH = { // id: [nome, como se ganha, condição]
  luz: ['Faça-se luz', 'Liga a primeira máquina à eletricidade.', X => X.S.devs.some(d => X.RT.d[d.id]?.pw)], cli1: ['Primeiro cliente', 'Entrega um pedido.', X => X.S.done >= 1], cli25: ['Casa cheia', 'Entrega 25 pedidos.', X => X.S.done >= 25], rico: ['Pé-de-meia', 'Junta 50 000 €.', X => X.S.money >= 5e4], milhao: ['Milionário', 'Junta 1 000 000 €.', X => X.S.money >= 1e6], cabos: ['Esparguete', 'Tem 50 cabos ligados.', X => X.S.cables.length >= 50],
  rack5: ['Cinco de seguida', 'Tem 5 racks montados.', X => X.S.racks.length >= 5], cheio: ['Tetris', 'Enche 40 posições de um rack.', X => X.S.racks.some(r => X.S.devs.reduce((a, d) => a + (d.rack === r.id ? X.spec(d).u : 0), 0) >= 40)], gpu: ['Mente artificial', 'Monta um servidor de IA.', X => X.S.devs.some(d => d.type === 'gpu')], salva: ['Salvo pela cópia', 'Repõe dados de um backup.', X => X.S.st.rest >= 1], ddos: ['Porta fechada', 'Bloqueia um ataque.', X => X.S.st.ddos >= 1], escuro: ['Noite tranquila', 'Mantém todos os serviços online durante uma falha de luz.', X => X.S.st.dark >= 1],
  mes: ['Um mês de casa aberta', 'Chega ao dia 30.', X => X.S.day >= 30], conf: ['Escritório dos sonhos', 'Chega a 50 de conforto.', X => X.comfort() >= 50], mestre: ['Mestre', 'Tem um empregado com experiência máxima.', X => X.S.staff.some(p => p.sk >= 5)], num1: ['No topo', 'Lidera o mercado.', X => X.rank() === 1 && X.S.svcs.length > 5],
  wc: ['Alívio', 'Usa a casa de banho.', X => X.S.st.wc >= 1], maos: ['Mãos limpas', 'Lava as mãos 5 vezes.', X => X.S.st.hands >= 5], oops: ['Tarde demais', 'Não chegues a tempo à casa de banho.', X => X.S.st.oops >= 1], danca: ['Pista de dança', 'Dança 10 vezes.', X => X.S.st.dance >= 10], cesto: ['Mão quente', 'Marca 10 cestos.', X => X.S.st.hoop >= 10], volta: ['Volta ao terraço', 'Completa uma volta de bicicleta.', X => X.S.st.lap >= 1], rapido: ['Camisola amarela', 'Faz uma volta em menos de 11 segundos.', X => X.S.hi.lap && X.S.hi.lap < 11], arc: ['Ficha após ficha', 'Joga 10 vezes nas máquinas.', X => X.S.st.arc >= 10], job1: ['Mala às costas', 'Resolve uma assistência na cidade.', X => X.S.st.job >= 1], job20: ['Toda a gente te conhece', 'Resolve 20 assistências.', X => X.S.st.job >= 20], job5: ['Cinco estrelas', 'Consegue 5 assistências perfeitas.', X => X.S.st.job5 >= 5], contr: ['Avençado', 'Assina um contrato de manutenção.', X => Object.values(X.S.sites).some(r => r.c)], mota: ['Duas rodas', 'Compra a mota.', X => X.S.cars.some(c => c.type === 'mota')], multa: ['Pé pesado', 'És apanhado pelo radar.', X => X.S.st.fine >= 1], gato: ['Dono do servidor', 'Adota o gato.', X => X.S.cat.st], retro1: ['Ainda mexe', 'Restaura um computador antigo.', X => X.S.st.retro >= 1], museu: ['Museu vivo', 'Tem os 8 clássicos restaurados.', X => new Set(X.S.retro.filter(o => o.st > 2).map(o => o.k)).size >= 8], mesa: ['Bola oito', 'Ganha 3 jogos de mesa.', X => X.S.st.tbw >= 3], ip5: ['Endereço certo', 'Entrega 5 pedidos com exigências de rede.', X => X.S.st.ipok >= 5], sub: ['Dono da rede', 'Cria uma sub-rede tua.', X => X.S.st.net >= 1], ressaca: ['Nunca mais bebo', 'Adormece por causa do álcool.', X => X.S.st.drunk >= 1] };
