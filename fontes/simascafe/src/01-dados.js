'use strict';
/* ================= SimasCafé: dados ================= */
const $ = s => document.querySelector(s);
const now = () => Date.now();
const MIN = 60e3, HORA = 3600e3;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const fmt = n => Math.floor(n).toLocaleString('pt-BR');
function fmtT(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); if (s < 60) return s + 's'; const m = Math.floor(s / 60); if (m < 60) return m + 'min' + (s % 60 && m < 5 ? ' ' + s % 60 + 's' : ''); const h = Math.floor(m / 60); if (h >= 48) return Math.floor(h / 24) + ' dias' + (h % 24 ? ' e ' + h % 24 + 'h' : ''); return h + 'h' + (m % 60 ? ' ' + m % 60 + 'min' : ''); }
function ago(t) { const s = (now() - t) / 1000; if (s < 60) return 'agora'; if (s < 3600) return Math.floor(s / 60) + 'min atrás'; if (s < 86400) return Math.floor(s / 3600) + 'h atrás'; return Math.floor(s / 86400) + 'd atrás'; }
function dayKey(t = now()) { const d = new Date(t - 3 * HORA); return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate(); }

/* ---- receitas: t = tempo de preparo, cu = custo, q = porções, p = preço da porção, xp, pas = passos de preparo ---- */
const REC = {
  cafe:     { n: 'Cafezinho Coado na Raiva', lv: 1,  t: 1 * MIN,   cu: 8,    q: 10, p: 3,   xp: 2,  pas: ['moendo o grão', 'coando na raiva'] },
  paoq:     { n: 'Pão de Queijo da Vó',      lv: 1,  t: 5 * MIN,   cu: 25,   q: 12, p: 5,   xp: 4,  pas: ['sovando', 'enrolando bolinha'] },
  coxinha:  { n: 'Coxinha da Sibito',        lv: 2,  t: 15 * MIN,  cu: 60,   q: 16, p: 8,   xp: 8,  pas: ['desfiando o frango', 'modelando', 'fritando'] },
  misto:    { n: 'Misto Quente Prensado',    lv: 3,  t: 30 * MIN,  cu: 90,   q: 18, p: 10,  xp: 12, pas: ['montando', 'prensando'] },
  tapioca:  { n: 'Tapioca da Indonésia',     lv: 4,  t: 45 * MIN,  cu: 110,  q: 20, p: 11,  xp: 15, pas: ['peneirando', 'recheando'] },
  pastel:   { n: 'Pastel de Vento',          lv: 5,  t: 1 * HORA,  cu: 140,  q: 22, p: 13,  xp: 18, pas: ['abrindo a massa', 'enchendo de ar', 'fritando'] },
  gyn:      { n: 'Gyn do Gelado',            lv: 6,  t: 20 * MIN,  cu: 120,  q: 14, p: 15,  xp: 12, pas: ['quebrando gelo', 'batendo'] },
  acai:     { n: 'Açaí Monstrão',            lv: 7,  t: 2 * HORA,  cu: 220,  q: 26, p: 17,  xp: 28, pas: ['batendo o açaí', 'jogando granola'] },
  bolorolo: { n: 'Bolo de Rolo de Recife',   lv: 8,  t: 3 * HORA,  cu: 280,  q: 28, p: 20,  xp: 36, pas: ['assando camada', 'enrolando', 'fatiando'] },
  feijoada: { n: 'Feijoada de Domingo',      lv: 9,  t: 4 * HORA,  cu: 360,  q: 30, p: 24,  xp: 45, pas: ['cortando as carne', 'temperando', 'mexendo'] },
  monjaro:  { n: 'Shake de Monjaro',         lv: 11, t: 2 * HORA,  cu: 300,  q: 20, p: 30,  xp: 34, pas: ['batendo', 'rezando'] },
  picanha:  { n: 'Picanha do Luketa',        lv: 13, t: 6 * HORA,  cu: 520,  q: 32, p: 32,  xp: 60, pas: ['salgando', 'acendendo a brasa', 'fatiando'] },
  escond:   { n: 'Escondidinho do Dudu',     lv: 15, t: 8 * HORA,  cu: 640,  q: 34, p: 38,  xp: 75, pas: ['amassando mandioca', 'escondendo a carne', 'gratinando'] },
  moqueca:  { n: 'Moqueca do Matt',          lv: 17, t: 12 * HORA, cu: 820,  q: 36, p: 46,  xp: 95, pas: ['limpando o peixe', 'dendê', 'coentro (sim, coentro)'] },
  galado:   { n: 'Torta de Frango Galado',   lv: 20, t: 24 * HORA, cu: 1200, q: 40, p: 66,  xp: 140, pas: ['caçando o galado', 'montando', 'assando'] }
};
// ajuste de economia (15/12/2026: dono achou que o progresso tava lento demais)
const GANHO = 3, XP_MULT = 1.5;
for (const r in REC) { REC[r].p = Math.round(REC[r].p * GANHO); REC[r].xp = Math.round(REC[r].xp * XP_MULT); }
const REC_ORD = Object.keys(REC);
const estraga = r => 16 * HORA;   // depois de pronta, a comida aguenta 16h no fogão (pedido do dono, igual pra todas)

/* ---- catálogo: tp = fogao | balcao | mesa | cad | deco | piso | par ---- */
const CAT = {
  // fogões (vel = quanto mais rápido cozinha)
  fogao1: { tp: 'fogao', n: 'Fogão Velho de Guerra', lv: 1, p: 300, vel: 0, cor: ['#f4efe6', '#d8cfc0', '#c2b7a5'] },
  fogao2: { tp: 'fogao', n: 'Fogão Industrial', lv: 5, p: 1500, vel: .1, cor: ['#c9d1d8', '#9aa6b1', '#7f8b96'] },
  fogao3: { tp: 'fogao', n: 'Fogão Gourmet', lv: 10, p: 5000, vel: .2, cor: ['#3a3a42', '#26262c', '#1c1c21'], det: '#d23a3a' },
  fogao4: { tp: 'fogao', n: 'Fogão de Ouro do Ltzin', lv: 1, g: 25, vel: .3, cor: ['#ffe27a', '#e3b52a', '#c79613'] },
  // balcões
  balc1: { tp: 'balcao', n: 'Balcão de Madeira', lv: 1, p: 200, cor: ['#d9a66b', '#b07a42', '#93622f'] },
  balc2: { tp: 'balcao', n: 'Balcão Inox', lv: 4, p: 800, cor: ['#e5ebf0', '#aab5bf', '#8f9aa5'] },
  balc3: { tp: 'balcao', n: 'Balcão de Mármore', lv: 9, p: 2000, cor: ['#f6f3ee', '#cfc6bb', '#b8ad9f'] },
  balc4: { tp: 'balcao', n: 'Balcão Neon Simas', lv: 1, g: 10, cor: ['#2a1f3d', '#1c1430', '#140e24'], neon: 1 },
  // mesas
  mesa1: { tp: 'mesa', n: 'Mesinha de Plástico', lv: 1, p: 60, cor: '#f5f5f0', forma: 'q' },
  mesa2: { tp: 'mesa', n: 'Mesa de Madeira', lv: 3, p: 150, cor: '#b97a3e', forma: 'q' },
  mesa3: { tp: 'mesa', n: 'Mesa Redonda Chique', lv: 6, p: 400, cor: '#ffffff', toalha: '#e74c5b', forma: 'r' },
  mesa4: { tp: 'mesa', n: 'Mesa de Mármore', lv: 10, p: 900, cor: '#eeeae4', forma: 'r', pe: '#555' },
  mesa5: { tp: 'mesa', n: 'Mesa de Bar Cervejaria', lv: 1, g: 6, cor: '#e8c23a', forma: 'q', pe: '#c23a2a' },
  // cadeiras
  cad1: { tp: 'cad', n: 'Cadeira de Plástico', lv: 1, p: 40, cor: '#f2f2ea' },
  cad2: { tp: 'cad', n: 'Banquinho de Boteco', lv: 2, p: 80, cor: '#c0392b', banco: 1 },
  cad3: { tp: 'cad', n: 'Cadeira de Madeira', lv: 3, p: 120, cor: '#a8692f' },
  cad4: { tp: 'cad', n: 'Poltrona Vermelha', lv: 7, p: 350, cor: '#b3192a', polt: 1 },
  cad5: { tp: 'cad', n: 'Cadeira Gamer RGB', lv: 12, p: 800, cor: '#1d1d24', gamer: 1 },
  cad6: { tp: 'cad', n: 'Cadeira Rosa Pink', lv: 1, g: 4, cor: '#ff7ab6' },
  // decoração (hum = quanto sobe o teto do humor)
  planta: { tp: 'deco', n: 'Planta no Vaso', lv: 1, p: 80, hum: 2 },
  samam: { tp: 'deco', n: 'Samambaia Pendurada', lv: 2, p: 150, hum: 3 },
  abajur: { tp: 'deco', n: 'Luminária de Pé', lv: 2, p: 180, hum: 3 },
  tapete: { tp: 'deco', n: 'Tapete Persa (do Paraguai)', lv: 3, p: 220, hum: 3, chao: 1 },
  palm: { tp: 'deco', n: 'Palmeira de Recife', lv: 4, p: 350, hum: 4 },
  quadro: { tp: 'deco', n: 'Cavalete com Quadro do Simas', lv: 4, p: 400, hum: 4 },
  tv: { tp: 'deco', n: 'TV de Tubo Passando Futebol', lv: 5, p: 600, hum: 5 },
  juke: { tp: 'deco', n: 'Jukebox do Popai', lv: 6, p: 900, hum: 6 },
  fliper: { tp: 'deco', n: 'Fliperama de Ficha', lv: 8, p: 1200, hum: 7 },
  fonte: { tp: 'deco', n: 'Fonte com Peixinho', lv: 10, p: 2000, hum: 8 },
  estat: { tp: 'deco', n: 'Estátua do Galado', lv: 12, p: 3000, hum: 10 },
  natal: { tp: 'deco', n: 'Árvore de Natal', lv: 1, p: 500, hum: 6, nat: 1 },
  bandeira: { tp: 'deco', n: 'Bandeira Arco-Íris', lv: 1, p: 250, hum: 4 },
  neon: { tp: 'deco', n: 'Placa Neon SIMAS', lv: 1, g: 8, hum: 10 },
  piano: { tp: 'deco', n: 'Piano de Cauda', lv: 1, g: 15, hum: 14 },
  // pisos e paredes (pinta o café inteiro)
  piso0: { tp: 'piso', n: 'Xadrez Clássico', lv: 1, p: 0, c: ['#f4efe6', '#2f2f35'] },
  piso1: { tp: 'piso', n: 'Tábua Corrida', lv: 1, p: 300, c: ['#c8935a', '#b07c45'], tabua: 1 },
  piso2: { tp: 'piso', n: 'Vermelho e Branco', lv: 3, p: 500, c: ['#f7f1ea', '#d83a3a'] },
  piso3: { tp: 'piso', n: 'Azulejo da Vó', lv: 5, p: 800, c: ['#dfefff', '#7fb2e6'] },
  piso4: { tp: 'piso', n: 'Grama Sintética', lv: 6, p: 900, c: ['#5fbf4a', '#4ea83c'] },
  piso5: { tp: 'piso', n: 'Mármore Carrara', lv: 9, p: 2500, c: ['#f4f2ee', '#e2ddd5'] },
  piso6: { tp: 'piso', n: 'Pista de LED Arco-Íris', lv: 1, g: 12, c: ['#e40303', '#ff8c00'], arco: 1 },
  par0: { tp: 'par', n: 'Bege Sem Graça', lv: 1, p: 0, c: ['#f0e2c8', '#e3d1b0'] },
  par1: { tp: 'par', n: 'Listrado Rosinha', lv: 2, p: 300, c: ['#ffe3ec', '#ffc6d8'], list: 1 },
  par2: { tp: 'par', n: 'Tijolinho à Vista', lv: 3, p: 500, c: ['#c46a46', '#a8553a'], tij: 1 },
  par3: { tp: 'par', n: 'Verde Hospital', lv: 4, p: 500, c: ['#cfe8c2', '#b4d9a3'] },
  par4: { tp: 'par', n: 'Cortina Vermelha Chique', lv: 7, p: 1200, c: ['#8f1424', '#6c0e1b'], cort: 1 },
  par5: { tp: 'par', n: 'Roxo Balada', lv: 1, g: 6, c: ['#3b1f5c', '#2c1546'], list: 1 }
};
const TIPOS_LOJA = [['fogao', 'Fogões'], ['balcao', 'Balcões'], ['mesa', 'Mesas'], ['cad', 'Cadeiras'], ['deco', 'Decoração'], ['piso', 'Piso'], ['par', 'Parede']];
const MOVEL = k => CAT[k] && !['piso', 'par'].includes(CAT[k].tp);

/* ---- expansão do salão ---- */
const EXP = { 8: { lv: 3, p: 1000 }, 9: { lv: 5, p: 2500 }, 10: { lv: 7, p: 5000 }, 11: { lv: 9, p: 9000 }, 12: { lv: 12, p: 15000 }, 13: { lv: 15, p: 25000 }, 14: { lv: 18, p: 40000 }, 15: { lv: 20, p: 60000 } };
const N_MAX = 16, PORTA_X = 3;

/* ---- nível ---- */
const need = lv => Math.round(35 * Math.pow(lv, 1.5));
const maxFunc = lv => Math.min(8, 1 + Math.floor((lv + 1) / 3));

/* ---- a galera (garçons contratáveis e clientes famosos) ---- */
const GALERA = {
  sibito: { n: 'Sibito', look: { sk: '#e0ac7e', hr: '#2a160c', hs: 5, cam: '#2c2c2c', cal: '#3a2a20', chap: 0, ocu: 0, av: 1, fem: 1 }, fr: ['anda logo caralho', 'quer café? toma e vaza', 'aqui não tem wifi não porra', 'tá olhando o quê?', 'pediu, comeu, pagou, sumiu', 'mais um cliente chato do caralho', 'o café do porto era melhor', 'não, não tem leite vegetal', 'cardápio é esse, chora', 'se reclamar cuspo', 'puta que pariu que fila'] },
  dudu: { n: 'Dudu', look: { sk: '#f1c9a0', hr: '#4a2c17', hs: 2, cam: '#2b6fd6', cal: '#2d3a5a', chap: 2, ocu: 0 }, fr: ['aqui pagou papai', 'bora bora bora', 'quem é o pai?', 'hoje tem golpe nas vovó'] },
  gelado: { n: 'Gelado', look: { sk: '#f3d0b0', hr: '#c99a3a', hs: 0, cam: '#ffd23a', cal: '#4a4a4a', chap: 0, ocu: 1 }, fr: ['paga nada primo', 'tá NA COLA', 'gyn do gelado sai já', 'segurança sou eu'] },
  cas: { n: 'Cas', look: { sk: '#d8a27a', hr: '#2a1a10', hs: 0, cam: '#7b3fbf', cal: '#222', chap: 0, ocu: 0 }, fr: ['aí é brincadeira dj cas', 'a Ana não pode saber que eu tô aqui', 'tum tum tum', 'cadê o botijão'] },
  ltzin: { n: 'Ltzin', look: { sk: '#c98d62', hr: '#111', hs: 3, cam: '#e8452b', cal: '#1d1d1d', chap: 3, ocu: 1 }, fr: ['Depende...', 'Depende...', 'o rei de Recife chegou', 'depende do cliente'] },
  meco: { n: 'Meco', look: { sk: '#8d5a3a', hr: '#111', hs: 2, cam: '#1ea65a', cal: '#2b2b2b', chap: 2, ocu: 0 }, fr: ['solta o grave', 'BH É NÓIS', 'cadê meu paredão'] },
  poli: { n: 'Poli', look: { sk: '#f4cfae', hr: '#7a3b1c', hs: 6, cam: '#ff6fae', cal: '#4a3a6a', chap: 0, ocu: 0 }, fr: ['vou samplear esse barulho', 'tá no ar a Poli FM', 'que linda barriga'] },
  yori: { n: 'Yori', look: { sk: '#e8b68a', hr: '#2a1a10', hs: 1, cam: '#ff8c00', cal: '#3a4a2a', chap: 2, ocu: 0 }, fr: ['tem manga na Hilux', 'Juazeiro manda lembrança', 'trilha depois?'] },
  nauj: { n: 'Nauj', look: { sk: '#f0c49a', hr: '#5a3216', hs: 0, cam: '#00b4c8', cal: '#24324a', chap: 0, ocu: 1 }, fr: ['bora pro Rio', 'tá calor demais', 'pede um mate'] },
  alan: { n: 'Alan', look: { sk: '#eac099', hr: '#3a2210', hs: 3, cam: '#3a3a3a', cal: '#1a1a1a', chap: 2, ocu: 0 }, fr: ['racha de skate depois', 'manobrei a bandeja', 'kickflip no balcão'] },
  matt: { n: 'Matt', look: { sk: '#f6d6b8', hr: '#8a5a2a', hs: 1, cam: '#4a90e2', cal: '#2a2a3a', chap: 0, ocu: 1 }, fr: ['o CLAUDE-BOT faz melhor', 'bip bop', 'moqueca com coentro sim'] },
  nerivan: { n: 'Nerivan', look: { sk: '#c68b5e', hr: '#1a1a1a', hs: 2, cam: '#f0f0f0', cal: '#2a4a8a', chap: 0, ocu: 0 }, fr: ['saí da saidinha', 'vou ligar pra vovó', 'cadê o Ltzin'] },
  luketa: { n: 'Luketa', look: { sk: '#f2c8a2', hr: '#2b1a0e', hs: 0, cam: '#9b2bc2', cal: '#2a2a2a', chap: 0, ocu: 0 }, fr: ['segue a seta amarela', 'aprovado na caixinha', 'picanha só sai às 6h'] },
  xavier: { n: 'Xavier', look: { sk: '#e9b991', hr: '#3a2a1a', hs: 1, cam: '#2a9de0', cal: '#3a3a3a', chap: 2, ocu: 0 }, fr: ['piscina limpinha', 'orçamento pelo zap', 'casado e feliz'] }
};
const GAL_ORD = ['sibito', 'dudu', 'gelado', 'cas', 'ltzin', 'meco', 'poli', 'yori', 'nauj', 'alan', 'matt', 'nerivan', 'luketa', 'xavier'];
const custoGal = n => 150 + 150 * n;

/* ---- falas dos clientes ---- */
const FALA_ESP = ['cadê minha comida porra', 'demora hein', 'vou dar 1 estrela', 'tô com fome caralho', 'ô garçom!!', 'esqueceram de mim'];
const FALA_COME = ['hmm que delícia', 'melhor que o Café do Porto', 'isso aqui é bom pra porra', 'vou voltar amanhã', 'nota 10', 'a Sibito é grossa mas a comida é boa', 'tá aprovado', 'quem fez isso merece aumento'];
const FALA_RAIVA = ['nunca mais volto', 'que espelunca', 'vou no concorrente', 'demorou demais, fui'];

/* ---- missões em sequência (depois repete com meta maior) ---- */
const MIS = [
  { t: 'Prepara 2 Cafezinho', k: 'cook_cafe', n: 2, c: 60, xp: 15 },
  { t: 'Atende 10 clientes', k: 'serv', n: 10, c: 80, xp: 20 },
  { t: 'Compra mais 1 mesa', k: 'buy_mesa', n: 1, c: 60, xp: 15 },
  { t: 'Faz 3 Pão de Queijo da Vó', k: 'cook_paoq', n: 3, c: 120, xp: 25 },
  { t: 'Coloca 2 decorações no café', k: 'buy_deco', n: 2, c: 120, xp: 25 },
  { t: 'Visita o café de alguém da galera', k: 'visit', n: 1, c: 100, xp: 20 },
  { t: 'Contrata mais um garçom', k: 'hire', n: 1, c: 150, xp: 30, g: 1 },
  { t: 'Atende 60 clientes', k: 'serv', n: 60, c: 250, xp: 50 },
  { t: 'Faz 2 Coxinha da Sibito', k: 'cook_coxinha', n: 2, c: 200, xp: 40 },
  { t: 'Deixa o humor em 80', k: 'hum', n: 80, c: 250, xp: 50, g: 1 },
  { t: 'Dá gorjeta no café de 2 amigos', k: 'gorj', n: 2, c: 200, xp: 40 },
  { t: 'Cozinha 15 pratos', k: 'cook', n: 15, c: 400, xp: 80 },
  { t: 'Expande o salão', k: 'exp', n: 1, c: 500, xp: 100, g: 2 },
  { t: 'Ganha 5.000 moedas atendendo', k: 'earn', n: 5000, c: 600, xp: 120 },
  { t: 'Chega no nível 10', k: 'lv', n: 10, c: 1000, xp: 0, g: 3 }
];
function misAtual(m) {
  if (m.i < MIS.length) return MIS[m.i];
  const r = m.i - MIS.length, ciclo = Math.floor(r / 3) + 1, base = [
    { t: 'Atende N clientes', k: 'serv', n: 150, c: 500, xp: 100 },
    { t: 'Cozinha N pratos', k: 'cook', n: 25, c: 500, xp: 100 },
    { t: 'Ganha N moedas atendendo', k: 'earn', n: 8000, c: 700, xp: 120 }][r % 3];
  const n = base.n * ciclo;
  return { t: base.t.replace('N', fmt(n)), k: base.k, n, c: base.c * ciclo, xp: base.xp * ciclo, g: r % 3 == 2 ? 1 : 0 };
}

/* ---- look padrão do chef e opções do editor ---- */
const PELES = ['#f6d6b8', '#f1c27d', '#e0ac7e', '#c68b5e', '#8d5a3a', '#5c3a24'];
const CAB_COR = ['#1e130c', '#4a2c17', '#8a5a2a', '#c99a3a', '#e8d6a0', '#b3261e', '#6b3fa0', '#2a7de0', '#e84a8f', '#aaaaaa'];
const ROUPA = ['#ffffff', '#e84a5f', '#ff8c00', '#ffd23a', '#2ecc55', '#2a9de0', '#2b4fd6', '#9b2bc2', '#ff7ab6', '#2c2c2c', '#8a5a2a', '#1ea6a0'];
const CALCA = ['#2d3a5a', '#2b2b2b', '#5a4030', '#4a6a2a', '#f0f0f0', '#6a2a4a', '#1a4a8a'];
const CHAPEUS = [['nenhum', 0], ['de chef', 0], ['boné', 0], ['coroa', 8], ['gorro de natal', 0], ['cartola', 5]];
const LOOK0 = { sk: '#f1c27d', hr: '#4a2c17', hs: 0, cam: '#ffffff', cal: '#2d3a5a', chap: 1, ocu: 0, av: 1 };
