// Conteúdo da 0.3: programação, equipa, decoração, perfis de sistema
export const PORT = 5123, VERSION = __VERSION__;

// Blocos de código pela ordem certa. O jogador recebe-os baralhados.
export const FEATS = {
  login: { name: 'Entrada segura', lines: ['pedir(email, password)', 'conta = procurar_conta(email)', 'se nao existe(conta): mostrar("Conta desconhecida") e parar', 'se cifrar(password) != conta.password: mostrar("Errado") e parar', 'abrir_sessao(conta)'], why: 'Só se abre a sessão no fim, depois de procurar a conta e confirmar a password.' },
  cache: { name: 'Cache rápida', lines: ['pagina = memoria.procurar(endereco)', 'se existe(pagina): responder(pagina) e parar', 'pagina = base_de_dados.criar_pagina(endereco)', 'memoria.guardar(endereco, pagina)', 'responder(pagina)'], why: 'Primeiro vê-se se já está em memória. Só se não estiver é que se cria, guarda e responde.' },
  pagar: { name: 'Pagamentos', lines: ['total = somar(carrinho)', 'recibo = banco.cobrar(cartao, total)', 'se recibo.falhou: mostrar("Pagamento recusado") e parar', 'encomenda = guardar_encomenda(carrinho, recibo)', 'enviar_email(cliente, encomenda)'], why: 'Soma-se, cobra-se, confirma-se, e só depois se guarda e avisa o cliente.' },
  robos: { name: 'Travão a robôs', lines: ['ip = pedido.endereco', 'contador[ip] = contador[ip] + 1', 'se contador[ip] > 100: bloquear(ip) e parar', 'deixar_passar(pedido)'], why: 'É preciso saber quem é e contar antes de decidir se passa.' },
  aviso: { name: 'Notificações', lines: ['novidades = procurar_novidades()', 'para cada pessoa em subscritores:', '    escolhidas = filtrar(novidades, pessoa.gostos)', '    se tem(escolhidas): enviar(pessoa, escolhidas)', 'marcar_como_enviadas(novidades)'], why: 'Dentro do ciclo filtra-se antes de enviar. Só no fim se marcam como enviadas.' },
  busca: { name: 'Pesquisa', lines: ['texto = limpar(pedido.texto)', 'se vazio(texto): mostrar("Escreve algo") e parar', 'resultados = indice.procurar(texto)', 'ordenar(resultados, "mais parecido primeiro")', 'mostrar(resultados[1 ate 20])'], why: 'Limpa-se o texto, procura-se, ordena-se e só depois se mostra.' },
  escala: { name: 'Crescer sozinho', lines: ['a_cada_minuto:', '    carga = medir_cpu()', '    se carga > 80: ligar(nova_copia)', '    se carga < 20 e copias > 1: desligar(uma_copia)', '    registar(carga, copias)'], why: 'Mede-se dentro do ciclo antes de decidir ligar ou desligar cópias.' },
  copia: { name: 'Cópia inteligente', lines: ['mudancas = ficheiros_alterados_desde(ultima_copia)', 'pacote = comprimir(mudancas)', 'pacote = cifrar(pacote)', 'enviar(pacote, maquina_de_backups)', 'ultima_copia = agora()'], why: 'Comprime-se antes de cifrar, e a data só muda depois de enviar.' },
};
export const PROFILES = {
  geral: { name: 'Geral', desc: 'Serve para tudo.' },
  cont: { name: 'Contentores', desc: 'Sites e serviços gastam menos 30% de processador e memória.' },
  seguro: { name: 'Reforçado', desc: 'Bloqueia três vezes menos.' },
  rapido: { name: 'Desempenho', desc: 'Os clientes desta máquina ficam satisfeitos mais depressa.' },
};
export const INSTALL = ['A verificar os discos', 'A criar partições', 'A copiar o sistema', 'A configurar a rede', 'A instalar o hipervisor', 'A aplicar o perfil', 'A reiniciar'];

export const ROLES = {
  rep: { name: 'Reparações', wage: 35, color: 0x2f8f86, desc: 'Fica só na bancada: computadores dos clientes, máquinas avariadas e discos. Vês o progresso na bancada e no PC.' },
  tec: { name: 'Técnico', wage: 45, color: 0xc9531d, desc: 'Anda pela sala e trata de cabos avariados, discos mortos e servidores bloqueados. Compra as peças que faltarem.' },
  neg: { name: 'Negociador', wage: 60, color: 0x24425f, desc: 'Sai para visitar empresas e volta com contratos que pagam acima da tabela.' },
  dev: { name: 'Programador', wage: 70, color: 0x5b7f3a, desc: 'Acrescenta funções aos teus serviços, uma de cada vez.' },
  sup: { name: 'Apoio ao cliente', wage: 40, color: 0x8a4fc4, desc: 'Acalma os clientes: a satisfação sobe mais e desce menos.' },
};
export const PEOPLE = ['Marta Vilar', 'Diogo Sá', 'Beatriz Couto', 'Gonçalo Reis', 'Leonor Paz', 'Tomás Freire', 'Rita Salgado', 'André Mota', 'Catarina Luz', 'Hugo Varela', 'Sara Brito', 'Miguel Ramos', 'Iva Serrano', 'Paulo Neto', 'Clara Dias', 'Samuel Pires'];
const FN = ['Inês', 'Rita', 'Joana', 'Tiago', 'Pedro', 'Nuno', 'Carla', 'Rui', 'Lara', 'Vasco'], LN = ['Prata', 'Mourão', 'Seixas', 'Lobo', 'Pinto', 'Barros', 'Aguiar', 'Frade', 'Neves']; export const moreName = i => FN[(i * 7 + Date.now()) % 10] + ' ' + LN[(i * 5 + (Date.now() >> 3)) % 9];
export const COMPANIES = ['Conservas do Cabo', 'Metro da Serra', 'Teatro Lanterna', 'Vinhos Alto Xisto', 'Aeroclube do Tejo', 'Laticínios Pasto', 'Museu do Papel', 'Cerâmica Rubra', 'Festival Maré', 'Seguros Âncora'];

// w = largura, d = fundo, c = conforto, wall = vai na parede, flat = pode ter coisas em cima
export const FURN = {
  desk: { name: 'A tua secretária', w: 2.6, d: 1, seat: 1 },
  ws: { name: 'Posto de trabalho', price: 950, w: 1.5, d: .8, seat: 1, c: 1, desc: 'Secretária com PC. Dá lugar a mais um empregado e a mais um amigo no computador.' },
  sofa: { name: 'Sofá', price: 480, w: 2.2, d: .9, c: 4, use: 'sofa' }, rug: { name: 'Tapete', price: 160, w: 2.6, d: 1.8, c: 2, flat: 1 },
  bean: { name: 'Pufe', price: 90, w: .85, d: .85, c: 2, use: 'sofa' }, plant: { name: 'Planta grande', price: 75, w: .6, d: .6, c: 2 }, cactus: { name: 'Cato', price: 45, w: .4, d: .4, c: 1 },
  frig: { name: 'Frigorífico', price: 320, w: .72, d: .7, c: 3, use: 'fridge', desc: 'Sandes, sopa, pizza e fruta sem saíres.' }, vendm: { name: 'Máquina de vendas', price: 780, w: .8, d: .8, c: 3, use: 'vend', desc: 'Chocolates e bebidas frescas.' }, water: { name: 'Bebedouro', price: 95, w: .4, d: .4, c: 2, use: 'cooler', desc: 'Água à borla, sempre.' }, coffee: { name: 'Bancada de café', price: 390, w: 1.24, d: .6, c: 5, use: 'coffee' }, shelf: { name: 'Estante', price: 260, w: 1.1, d: .38, c: 2 }, lamp: { name: 'Candeeiro de pé', price: 120, w: .45, d: .45, c: 2 },
  arcade: { name: 'Arcade Chuva de Pacotes', price: 1400, w: .75, d: .85, c: 6, use: 'arcade', desc: 'Apanha os pacotes bons e foge dos vírus.' }, aqua: { name: 'Aquário', price: 1100, w: 1.3, d: .5, c: 7 }, meet: { name: 'Mesa de reuniões', price: 850, w: 2, d: 1.9, c: 4 },
  bar: { name: 'Bar', price: 1900, w: 2.4, d: 1.5, c: 6, use: 'bar', desc: 'Sumos, cerveja, vinho e cocktails.' }, bed: { name: 'Cama', price: 650, w: 1.5, d: 2.1, c: 3, use: 'bed', desc: 'Para dormir a sério. A sós, o tempo passa mais depressa.' },
  arcade2: { name: 'Arcade Quebra-Firewall', price: 1400, w: .75, d: .85, c: 6, use: 'arcade2', desc: 'Parte os blocos todos.' }, arcade3: { name: 'Arcade Cobra de Cabos', price: 1400, w: .75, d: .85, c: 6, use: 'arcade3', desc: 'Cresce sem te enrolares.' },
  juke: { name: 'Jukebox', price: 1200, w: .9, d: .6, c: 5, use: 'juke', desc: 'Música para a sala toda.' }, dance: { name: 'Pista de dança', price: 1600, w: 3, d: 3, c: 6, flat: 1, use: 'dance', desc: 'Música, luzes no chão e nove passos à escolha.' }, bike: { name: 'Bicicleta', price: 280, w: .5, d: 1.7, c: 2, bike: 1, use: 'bike', desc: 'Dá voltas à pista do terraço.' }, tv: { name: 'Televisão grande', price: 990, w: 1.9, d: .45, c: 5 },
  pool: { name: 'Mesa de bilhar', price: 2400, w: 2.6, d: 1.5, c: 8, use: 'pool', desc: 'A dois, ou contra o computador.' }, foos: { name: 'Matraquilhos', price: 1300, w: 1.5, d: .95, c: 6, use: 'foos', desc: 'Primeiro a chegar aos cinco golos.' }, dart: { name: 'Alvo de dardos', price: 180, w: .6, d: .06, wall: 1, c: 3, use: 'dart', desc: 'De 301 até zero, certo.' }, chair: { name: 'Cadeira de corrida', price: 150, w: .7, d: .7, c: 1, bike: 1, use: 'bike', desc: 'Cadeira de escritório com rodas a mais. Leva-a para a pista.' },
  work: { name: 'Bancada de oficina', price: 420, w: 1.7, d: .75, c: 2, use: 'work', desc: 'Para limpar, soldar e ressuscitar computadores antigos.' }, show: { name: 'Vitrina de clássicos', price: 520, w: 1.8, d: .5, c: 3, use: 'show', desc: 'Mostra os computadores que restauraste.' }, bowl: { name: 'Taça do gato', price: 25, w: .4, d: .4, c: 1, use: 'bowl', desc: 'Sem comida na taça, o gato amua.' },
  recep: { name: 'Balcão de receção', price: 780, w: 2.5, d: .95, c: 3, desc: 'Onde os clientes se apresentam.' }, wbar: { name: 'Balcão alto com bancos', price: 620, w: 4.4, d: 1.2, c: 4, use: 'stool', desc: 'Fica bem encostado a uma janela.' }, island: { name: 'Ilha com fruta e café', price: 1350, w: 2.5, d: 1.5, c: 7, use: 'snack', desc: 'Comida à borla para toda a gente.' }, kit: { name: 'Cozinha', price: 1700, w: 2.6, d: .64, c: 6, use: 'kit', desc: 'Lava-loiça, micro-ondas e armários.' },
  pod: { name: 'Cápsulas de sesta', price: 1500, w: 2.2, d: 1.1, c: 7, use: 'pod', desc: 'Duas camas fechadas, uma por cima da outra.' }, climb: { name: 'Parede de escalada', price: 1900, w: 3.1, d: .8, c: 6, use: 'climb', desc: 'Três metros, com colchão.' }, spa: { name: 'Jacúzi', price: 5200, w: 2.7, d: 2.9, c: 10, use: 'spa', desc: 'Água a 38 graus.' }, slide: { name: 'Escorrega em espiral', price: 4200, w: 6.6, d: 3.9, c: 10, out: 1, use: 'slide', desc: 'Só cabe no terraço.' },
  perg: { name: 'Pérgola com luzes', price: 2300, w: 6, d: 3.8, c: 5, out: 1, flat: 1, desc: 'Podes pôr coisas lá debaixo. Só no terraço.' }, tset: { name: 'Mesa de esplanada', price: 340, w: 2.1, d: 2.1, c: 3, use: 'sofa' }, arv: { name: 'Carvalho em vaso', price: 520, w: 1.6, d: 1.6, c: 6 }, musgo: { name: 'Parede de musgo', price: 640, w: 2.1, d: .1, wall: 1, c: 6 },
  rbench: { name: 'Bancada de reparações', price: 900, w: 2.9, d: .85, use: 'repair', big: 1, desc: 'O técnico de reparações vai ter com ela, esteja onde estiver.' }, rshelf: { name: 'Estante de peças', price: 420, w: 4.3, d: .55, use: 'store', big: 1, desc: 'Guarda peças e material avariado.' }, stair: { name: 'Escada', price: 1250, w: 1.1, d: 3.8, big: 1, desc: 'Liga os dois pisos.' },
  board: { name: 'Quadro branco', price: 120, w: 2.1, d: .06, wall: 1, c: 2, use: 'board', desc: 'Desenha e escreve com a equipa.' },
  art1: { name: 'Quadro Marés', price: 180, w: 1.1, d: .05, wall: 1, c: 2 }, art2: { name: 'Quadro Circuito', price: 180, w: 1.1, d: .05, wall: 1, c: 2 }, clock: { name: 'Relógio', price: 60, w: .45, d: .05, wall: 1, c: 1 }, neon: { name: 'Néon com o nome da empresa', price: 900, w: 2.2, d: .06, wall: 1, c: 5 },
};
export const WALLS = [['Branco', 0xe9ebe7], ['Areia', 0xe3d3b8], ['Salva', 0xb5c7b4], ['Terracota', 0xc98463], ['Azul noite', 0x37506b], ['Grafite', 0x4a5154]];
export const FLOORS = [['Carvalho', 0xffffff], ['Nogueira', 0x8f6a4f], ['Cinza', 0xa9b0b2], ['Alcatifa verde', 0x54786a, 1], ['Alcatifa azul', 0x4d6785, 1]];
export const PCS = [{ name: 'PC de escritório', price: 0, k: 1, desc: 'O que veio com a sala.' }, { name: 'PC de trabalho', price: 1200, k: 1.7, desc: 'Instalações e reposições 1,7× mais rápidas.' }, { name: 'Estação dupla', price: 3200, k: 2.6, desc: '2,6× mais rápido. Atualiza todas as máquinas com um clique.' }, { name: 'Posto de comando', price: 8000, k: 4, desc: 'Três ecrãs e luzes. 4× mais rápido.' }];
