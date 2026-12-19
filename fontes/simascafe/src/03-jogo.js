/* ================= estado, regras e simulação ================= */
const KEY = 'simascafe-v1';
let S = null;        // meu café (save)
let V = null;        // o café que tá na tela (o meu ou o de um amigo)
let VIS = null;      // visita: {f: info do amigo, S: save dele}
const ENT = [];      // gente andando no café da tela
const FX = [];       // textinho subindo (+12, -2...)
const OCC = new Map(); // cadeira ocupada: id da cadeira -> cliente

function novo() {
  const t = now(), it = [];
  let nid = 1; const add = (k, x, y, o) => it.push(Object.assign({ i: nid++, k, x, y }, o || {}));
  add('fogao1', 0, 1); add('fogao1', 0, 2);
  add('balc1', 0, 4); add('balc1', 0, 5, { f: { r: 'cafe', q: 10 } });
  add('mesa1', 4, 4); add('cad1', 3, 4); add('cad1', 5, 4);
  add('mesa1', 5, 6); add('cad1', 4, 6); add('cad1', 6, 6);
  add('mesa1', 6, 2); add('cad1', 6, 3); add('cad1', 7, 2);
  add('planta', 7, 0); add('planta', 0, 7);
  return { v: 1, nome: '', nc: '', look: Object.assign({}, LOOK0), lv: 1, xp: 0, c: 1500, g: 5, hum: 55, N: 8, piso: 'piso0', par: 'par0', it, nid, inv: {}, tem: { piso0: 1, par0: 1 },
    func: [{ k: 'sibito' }], st: { cook: 0, cr: {}, serv: 0, earn: 0, buy: {}, visit: 0, gorj: 0, hire: 0, exp: 0, ajuda: 0, roubo: 0, perd: 0 },
    m: { i: 0, b: 0 }, d: { day: dayKey(), g: {}, a: {}, r: {}, tot: { a: 0, r: 0 } }, log: [], unread: 0, mural: [], proc: [], last: t, som: 1 };
}
function norm(F) {
  const b = novo(); F = Object.assign({}, b, F || {});
  F.look = Object.assign({}, LOOK0, F.look || {}); F.st = Object.assign({}, b.st, F.st || {}); F.st.cr = F.st.cr || {}; F.st.buy = F.st.buy || {};
  F.N = clamp(F.N | 0, 8, N_MAX); F.it = Array.isArray(F.it) ? F.it.filter(o => o && CAT[o.k]) : b.it;
  F.inv = F.inv || {}; F.tem = Object.assign({ piso0: 1, par0: 1 }, F.tem || {}); F.func = Array.isArray(F.func) ? F.func : []; F.mural = Array.isArray(F.mural) ? F.mural : []; F.log = Array.isArray(F.log) ? F.log : [];
  F.m = Object.assign({ i: 0, b: 0 }, F.m || {}); F.d = Object.assign({ day: dayKey(), g: {}, a: {}, r: {}, tot: { a: 0, r: 0 } }, F.d || {});
  F.nid = Math.max(F.nid | 0, ...F.it.map(o => o.i + 1), 1);
  for (const o of F.it) if (o.s && o.s.prep) { o.s.prep = 0; o.s.t = now(); }  // fechou no meio do preparo: já começa a cozinhar
  return F;
}
function daily() { if (S.d.day != dayKey()) S.d = { day: dayKey(), g: {}, a: {}, r: {}, tot: { a: 0, r: 0 } }; }
let dirty = 0; function save() { dirty = 1; }
function log(msg, k = '', t = now()) { S.log.unshift({ t, msg, k }); S.log.length = Math.min(S.log.length, 80); S.unread++; save(); }

/* ---------- mapa e caminhos ---------- */
function mapa(F) { const N = F.N, m = new Array(N * N).fill(null), b = new Uint8Array(N * N); for (const o of F.it) { if (o.x < 0 || o.y < 0 || o.x >= N || o.y >= N) continue; const C = CAT[o.k]; if (C.chao) { if (!m[o.y * N + o.x]) m[o.y * N + o.x] = null; continue; } m[o.y * N + o.x] = o; b[o.y * N + o.x] = 1; } F._m = m; F._b = b; }
function itemEm(F, x, y) { if (!F._m) { if (!F.N) return (F.it || []).find(o => o.x == x && o.y == y && !CAT[o.k].chao) || null; mapa(F); } if (x < 0 || y < 0 || x >= F.N || y >= F.N) return null; return F._m[y * F.N + x]; }
const livre = (F, x, y) => x >= 0 && y >= 0 && x < F.N && y < F.N && !F._b[y * F.N + x];
const D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
function rota(F, sx, sy, alvo) { // BFS; alvo(x,y) diz se chegou; pode terminar num tile bloqueado se for o alvo
  const N = F.N, prev = new Int32Array(N * N).fill(-2), q = [sy * N + sx]; prev[q[0]] = -1;
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % N, y = (i / N) | 0;
    if (alvo(x, y) && h > 0 || (h == 0 && alvo(x, y))) { const p = []; let k = i; while (k != -1) { p.unshift([k % N, (k / N) | 0]); k = prev[k]; } p.shift(); return p; }
    for (const [dx, dy] of D4) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const j = ny * N + nx; if (prev[j] != -2) continue; if (F._b[j] && !alvo(nx, ny)) continue; prev[j] = i; if (F._b[j]) { const p = []; let k = j; while (k != -1) { p.unshift([k % N, (k / N) | 0]); k = prev[k]; } p.shift(); return p; } q.push(j); }
  }
  return null;
}
function vizLivre(F, x, y) { return D4.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => livre(F, a, b)); }
function alcanca(F) { const N = F.N, ok = new Uint8Array(N * N), q = [PORTA_X]; ok[PORTA_X] = 1; for (let h = 0; h < q.length; h++) { const i = q[h], x = i % N, y = (i / N) | 0; for (const [dx, dy] of D4) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const j = ny * N + nx; if (ok[j] || F._b[j]) continue; ok[j] = 1; q.push(j); } } return ok; }
function conexo(F) { mapa(F); const ok = alcanca(F), N = F.N; for (const o of F.it) { const tp = CAT[o.k].tp; if (!['fogao', 'balcao', 'cad'].includes(tp)) continue; if (!D4.some(([dx, dy]) => { const a = o.x + dx, b = o.y + dy; return a >= 0 && b >= 0 && a < N && b < N && ok[b * N + a]; })) return false; } return true; }
function cadeirasUteis(F) { mapa(F); const ok = alcanca(F), N = F.N; return F.it.filter(o => CAT[o.k].tp == 'cad' && dirCad(o, F) >= 0 && D4.some(([dx, dy]) => { const a = o.x + dx, b = o.y + dy; return a >= 0 && b >= 0 && a < N && b < N && ok[b * N + a]; })); }
function humCap(F) { let s = 0; for (const o of F.it) s += CAT[o.k].hum || 0; return Math.min(100, 50 + Math.min(50, s)); }

/* ---------- fogão ---------- */
const durDe = (it) => REC[it.s.r].t * (1 - (CAT[it.k].vel || 0));
function estFogao(it) { if (!it.s) return 'vazio'; if (it.s.prep) return 'prep'; const e = now() - it.s.t, d = durDe(it); if (e < d) return 'coz'; if (e < d + estraga(it.s.r)) return 'pronto'; return 'estragou'; }
function balcaoPra(F, r, de) { // balcão que aceita o prato r: primeiro um que já tem esse prato (e cabe mais), senão um vazio; entre eles, o mais perto de `de` (fogão)
  const d = o => de ? Math.abs(o.x - de.x) + Math.abs(o.y - de.y) : 0;
  const bs = F.it.filter(o => CAT[o.k].tp == 'balcao').sort((a, b) => d(a) - d(b));
  return bs.find(o => o.f && o.f.r == r && o.f.q > 0 && o.f.q + REC[r].q <= REC[r].q * 3) || bs.find(o => !o.f || o.f.q <= 0) || null;
}

/* ---------- XP, nível, missão ---------- */
function addXp(n) { if (!n) return; S.xp += n; let sub = 0; while (S.xp >= need(S.lv)) { S.xp -= need(S.lv); S.lv++; sub = 1; S.g += 2; S.c += S.lv * 25; } if (sub) { sfx.lvl(); fila.push(() => subiuNivel(S.lv)); prox(); } save(); }
function metric(k) {
  if (k.startsWith('cook_')) return S.st.cr[k.slice(5)] || 0;
  if (k.startsWith('buy_')) return S.st.buy[k.slice(4)] || 0;
  return { serv: S.st.serv, visit: S.st.visit, hire: S.st.hire, gorj: S.st.gorj, cook: S.st.cook, earn: S.st.earn, exp: S.st.exp, hum: Math.floor(S.hum), lv: S.lv }[k] || 0;
}
const ABS = k => k == 'hum' || k == 'lv';
function misProg() { const m = misAtual(S.m); return { m, v: Math.min(m.n, ABS(m.k) ? metric(m.k) : metric(m.k) - (S.m.b || 0)) }; }
function checaMis() { if (VIS) return; const { m, v } = misProg(); if (v >= m.n) { S.c += m.c; S.g += m.g || 0; toast('🏅 missão feita: ' + m.t + ' (+' + m.c + ' moedas' + (m.g ? ', +' + m.g + ' grana' : '') + ')'); sfx.lvl(); S.m.i++; S.m.b = metric(misAtual(S.m).k); addXp(m.xp); save(); hud(); } }

/* ---------- pessoas ---------- */
let eid = 1;
function lookAleat() { return { sk: pick(PELES), hr: pick(CAB_COR), hs: ri(0, 6), cam: pick(ROUPA), cal: pick(CALCA), chap: Math.random() < .15 ? 2 : Math.random() < .03 ? 5 : 0, ocu: Math.random() < .15 ? 1 : 0, bar: Math.random() < .12 ? 1 : 0, fem: Math.random() < .45 ? 1 : 0 }; }
function pessoaNova(tp, L, x, y, o) { const e = Object.assign({ id: eid++, tp, L, cx: x + .5, cy: y + .5, path: [], spd: tp == 'cli' ? 2.2 : 3.1, dir: 0, st: 'livre', alpha: 1, seed: Math.random() * 10, falaT: now() + rnd(3e3, 12e3) }, o || {}); ENT.push(e); return e; }
function anda(e, dt) { // segue o caminho
  if (!e.path.length) return true;
  const [tx, ty] = e.path[0], gx = tx + .5, gy = ty + .5, dx = gx - e.cx, dy = gy - e.cy, d = Math.hypot(dx, dy), passo = e.spd * dt / 1000;
  if (Math.abs(dx) > Math.abs(dy)) e.dir = dx > 0 ? 0 : 2; else if (Math.abs(dy) > .001) e.dir = dy > 0 ? 1 : 3;
  if (d <= passo) { e.cx = gx; e.cy = gy; e.path.shift(); return !e.path.length; }
  e.cx += dx / d * passo; e.cy += dy / d * passo; return false;
}
const tileDe = e => [Math.floor(e.cx), Math.floor(e.cy)];
function vaiPara(e, alvo) { const [x, y] = tileDe(e); const p = rota(V, clamp(x, 0, V.N - 1), clamp(y, 0, V.N - 1), alvo); if (!p) return false; e.path = p; return true; }
function fala(e, s, ms) { e.fala = { s, ate: now() + (ms || 3500) }; }
function fx(cx, cy, s, cor) { const p = P(cx, cy, 60); FX.push({ x: p[0], y: p[1], s, cor: cor || '#ffd23a', t0: performance.now() }); }
function olhaPra(e, x, y) { const dx = x + .5 - e.cx, dy = y + .5 - e.cy; if (Math.abs(dx) > Math.abs(dy)) e.dir = dx > 0 ? 0 : 2; else e.dir = dy > 0 ? 1 : 3; }

function terminaChef() { // o chef vai sumir (troca de tela, decorar, aba fechada): termina na hora o que ele tava fazendo, senão o fogão travava em "preparando"
  const ch = ENT.find(e => e.tp == 'chef'); if (!ch || ch.dono !== S) return;
  const tks = (ch.task ? [ch.task] : []).concat(ch.fila || []);
  for (const tk of tks) { const it = tk.it; it._fila = 0;
    if (tk.tp == 'prep' && it.s && it.s.prep) { it.s.prep = 0; it.s.t = now(); }
    else if (tk.fase == 'leva' && tk.r) { const b = S.it.includes(tk.b) && (!tk.b.f || tk.b.f.q <= 0 || tk.b.f.r == tk.r) ? tk.b : balcaoPra(S, tk.r, tk.it); if (b) { if (b.f && b.f.r == tk.r && b.f.q > 0) b.f.q += REC[tk.r].q; else b.f = { r: tk.r, q: REC[tk.r].q }; S.st.cook++; S.st.cr[tk.r] = (S.st.cr[tk.r] || 0) + 1; addXp(REC[tk.r].xp); } }
  }
  ch.task = null; ch.fila = []; save();
}
function montaGente() {
  terminaChef();
  ENT.length = 0; OCC.clear(); mapa(V); for (const o of V.it) o._fila = 0;
  const F = V, chefL = VIS ? VIS.f.look : S.look;
  const ch = pessoaNova('chef', chefL, 1, 1, { nome: VIS ? VIS.f.n : (S.nome || 'chef'), spd: 2.4, fila: [], dono: V });
  pos(ch);
  for (const f of F.func || []) { const g = f.k ? GALERA[f.k] : null; if (!g && !f.uid) continue; const L = g ? Object.assign({}, g.look, { av: 1 }) : Object.assign({}, f.look || LOOK0, { av: 1 }); const e = pessoaNova('gar', L, 2, 2, { nome: g ? g.n : f.n, gk: f.k || null, fr: g ? g.fr : ['bora trabalhar', 'mesa 3 saindo', 'tô no corre'] }); pos(e); }
  spawnT = now() + 1500;
}
let decoT0 = 0;
function reajusta() { // saiu do modo decorar: mantém todo mundo e só arruma quem ficou em lugar que mudou
  const F = S, pausa = decoT0 ? now() - decoT0 : 0; decoT0 = 0; mapa(F); for (const o of F.it) o._fila = 0;
  const N = F.N, ok = alcanca(F), noLivre = e => { const [x, y] = tileDe(e); if (x >= 0 && y >= 0 && x < N && y < N && ok[y * N + x]) return; let m = null, md = 1e9; for (let i = 0; i < N * N; i++) if (ok[i]) { const d = Math.abs(i % N + .5 - e.cx) + Math.abs(((i / N) | 0) + .5 - e.cy); if (d < md) { md = d; m = i; } } if (m != null) { e.cx = m % N + .5; e.cy = ((m / N) | 0) + .5; } else pos(e); };
  OCC.clear(); const uteis = cadeirasUteis(F);
  const senta = (e, cad) => { e.cad = cad; OCC.set(cad.i, e); e.cx = cad.x + .5; e.cy = cad.y + .5; e.path = []; const o = dirCad(cad, F); e.dir = o < 0 ? 0 : o; };
  for (const e of ENT.filter(e => e.tp == 'cli')) {
    if (e.tW) e.tW += pausa; if (e.eatT) e.eatT += pausa;
    if (e.st == 'sai') { noLivre(e); e.path = rota(F, ...tileDe(e), (a, b) => a == PORTA_X && b == 0) || []; continue; }
    const tem = e.cad && F.it.includes(e.cad) && uteis.includes(e.cad) && !OCC.has(e.cad.i);
    if (e.st == 'entra') { if (tem) { OCC.set(e.cad.i, e); noLivre(e); if (!vaiPara(e, (x, y) => x == e.cad.x && y == e.cad.y)) { OCC.delete(e.cad.i); saiCliente(e); } } else { e.cad = null; noLivre(e); saiCliente(e); } continue; }
    if (tem) { senta(e, e.cad); continue; }
    if (e.st == 'come') { pagar(e); e.cad = null; noLivre(e); saiCliente(e); continue; } // já tinha comida: paga antes de sair
    const outra = uteis.find(c => !OCC.has(c.i));
    if (outra) senta(e, outra); else { e.cad = null; noLivre(e); saiCliente(e); }
  }
  for (const e of ENT) {
    if (e.tp == 'gar') { noLivre(e);
      if (e.st == 'pega') { const b = e.balc; if (F.it.includes(b) && b.f && b.f.q > 0) { const [x, y] = tileDe(e); const p = rota(F, x, y, (a, bb) => Math.abs(a - b.x) + Math.abs(bb - b.y) == 1 && livre(F, a, bb)); if (p) { e.path = p; continue; } } if (e.cli) e.cli.gar = null; e.cli = null; e.st = 'livre'; e.path = []; }
      else if (e.st == 'leva') { if (e.cli && e.cli.st == 'espera' && e.cli.cad) vaiAoCliente(e, F); else { if (e.cli) e.cli.gar = null; devolve(e, F); } }
      else e.path = [];
    } else if (e.tp == 'chef') { noLivre(e); const tk = e.task; e.path = []; if (tk && tk.ate) tk.ate += pausa;
      if (tk && !F.it.includes(tk.it)) { e.task = null; }
      else if (tk && tk.fase == 'vai') { const it = tk.it; vaiPara(e, (a, b) => Math.abs(a - it.x) + Math.abs(b - it.y) == 1 && livre(F, a, b)); tk.ini = now(); }
      e.fila = (e.fila || []).filter(f => F.it.includes(f.it)); for (const f of e.fila) f.it._fila = 1; if (e.task) e.task.it._fila = 1;
    }
  }
}
function refazGarcons() { // contratou/demitiu: só troca os garçons, cliente e chef continuam
  if (VIS) return;
  for (const e of ENT.filter(e => e.tp == 'gar')) { if (e.cli) e.cli.gar = null; devolve(e, S); ENT.splice(ENT.indexOf(e), 1); }
  mapa(S); for (const f of S.func || []) { const g = f.k ? GALERA[f.k] : null; if (!g && !f.uid) continue; const L = g ? Object.assign({}, g.look, { av: 1 }) : Object.assign({}, f.look || LOOK0, { av: 1 }); const e = pessoaNova('gar', L, 2, 2, { nome: g ? g.n : f.n, gk: f.k || null, fr: g ? g.fr : ['bora trabalhar', 'mesa 3 saindo', 'tô no corre'] }); pos(e); }
}
function pos(e) { // larga a pessoa num tile livre aleatório perto do meio
  const N = V.N, ok = alcanca(V), L = []; for (let i = 0; i < N * N; i++) if (ok[i]) L.push(i);
  const i = L.length ? pick(L) : PORTA_X; e.cx = i % N + .5; e.cy = ((i / N) | 0) + .5;
}
let spawnT = 0;
function intervaloCliente(F, nCad) { return Math.max(1400, 9000 / (1 + nCad / 3)) / (.5 + (F.hum || 50) / 100); }
function comidaTotal(F) { let q = 0; for (const o of F.it) if (o.f && o.f.q > 0) q += o.f.q; return q; }
function chegaCliente(F) {
  const cads = cadeirasUteis(F).filter(o => !OCC.has(o.i)); if (!cads.length) return;
  const cad = pick(cads); let L = lookAleat(), nome = null, fr = null;
  const r = Math.random();
  if (r < .07) { const livres = GAL_ORD.filter(k => !(F.func || []).some(f => f.k == k)); if (livres.length) { const k = pick(livres); L = Object.assign({}, GALERA[k].look, { av: 0 }); nome = GALERA[k].n; fr = GALERA[k].fr; } }
  else if (r < .14 && typeof NET != 'undefined' && NET && NET.PL && NET.PL.length) { const f = pick(NET.PL); if (f.look) { L = Object.assign({}, f.look, { av: 0 }); nome = f.n; } }
  const e = pessoaNova('cli', L, PORTA_X, 0, { st: 'entra', cad, alpha: 0, nome, fr, tW: 0 });
  OCC.set(cad.i, e);
  if (!vaiPara(e, (x, y) => x == cad.x && y == cad.y)) { OCC.delete(cad.i); ENT.splice(ENT.indexOf(e), 1); }
}
function saiCliente(e, raiva) {
  if (e.cad) OCC.delete(e.cad.i); e.cad = null; e.st = 'sai';
  if (raiva) { e.raiva = 1; fala(e, pick(FALA_RAIVA), 3000); if (!VIS) { S.hum = Math.max(0, S.hum - 2); S.st.perd++; save(); } fx(e.cx, e.cy, '😡 -2', '#ff6a5a'); sfx.no(); }
  const [x, y] = tileDe(e);
  // sai da cadeira pra um tile livre do lado e vai pra porta
  const p = rota(V, x, y, (a, b) => a == PORTA_X && b == 0); e.path = p || [[PORTA_X, 0]];
}

/* ---------- o que cada um faz a cada quadro ---------- */
function tickGente(dt, t) {
  const F = V, N = F.N;
  // clientes chegando
  if (now() > spawnT) { const nc = cadeirasUteis(F).length, nCli = ENT.filter(e => e.tp == 'cli').length; spawnT = now() + intervaloCliente(F, nc) * (comidaTotal(F) || VIS ? 1 : 2.5) * rnd(.6, 1.4); if (nCli < nc && (F.func || []).length) chegaCliente(F); }
  for (let k = ENT.length - 1; k >= 0; k--) {
    const e = ENT[k];
    if (e.fala && now() > e.fala.ate) e.fala = null;
    if (e.tp == 'cli') {
      if (e.st == 'entra') { e.alpha = Math.min(1, e.alpha + dt / 400); if (anda(e, dt)) { if (!e.cad || !F.it.includes(e.cad)) { saiCliente(e); continue; } e.st = 'espera'; e.tW = now(); const o = dirCad(e.cad, F); e.dir = [0, 1, 2, 3][o < 0 ? 0 : o]; if (e.fr && Math.random() < .7) fala(e, pick(e.fr)); } }
      else if (e.st == 'espera') { const w = now() - e.tW; if (w > 22e3 && !e.reclamou) { e.reclamou = 1; fala(e, pick(FALA_ESP)); } if (w > 70e3) saiCliente(e, 1); if (!e.cad || !F.it.includes(e.cad)) saiCliente(e); }
      else if (e.st == 'come') { if (now() > e.eatT) { pagar(e); saiCliente(e); } }
      else if (e.st == 'sai') { if (anda(e, dt)) { e.alpha -= dt / 350; if (e.alpha <= 0) ENT.splice(k, 1); } }
    } else if (e.tp == 'gar') tickGarcom(e, dt, F);
    else if (e.tp == 'chef') tickChef(e, dt, F);
    if ((e.tp == 'gar' || e.tp == 'chef') && now() > e.falaT) { e.falaT = now() + (e.gk == 'sibito' ? rnd(6e3, 13e3) : rnd(12e3, 30e3)); if (e.fr && Math.random() < .8) fala(e, pick(e.fr)); }
  }
}
function pagar(e) {
  const R = REC[e.comida]; let v = R.p; const gorjeta = Math.random() < (V.hum > 75 ? .3 : .12);
  if (gorjeta) v = Math.round(v * 1.5);
  fx(e.cx, e.cy, '+' + v + (gorjeta ? ' gorjeta!' : ''), '#ffd23a');
  if (Math.random() < .35) fala(e, pick(e.fr && Math.random() < .5 ? e.fr : FALA_COME), 2600);
  if (VIS) return;
  S.c += v; S.st.serv++; S.st.earn += v; S.hum = Math.min(humCap(S), S.hum + .6); sfx.coin(); addXp(1); save(); hud();
}
function tickGarcom(e, dt, F) {
  if (e.st == 'livre') {
    if (e.path.length) { anda(e, dt); return; }
    const esp = ENT.filter(c => c.tp == 'cli' && c.st == 'espera' && !c.gar && c.cad).sort((a, b) => a.tW - b.tW);
    for (const c of esp) {
      const bs = F.it.filter(o => CAT[o.k].tp == 'balcao' && o.f && o.f.q > 0 && !o._res);
      if (!bs.length) break;
      // balcão mais perto
      const [x, y] = tileDe(e); bs.sort((a, b) => Math.abs(a.x - x) + Math.abs(a.y - y) - (Math.abs(b.x - x) + Math.abs(b.y - y)));
      for (const b of bs) { const p = rota(F, clamp(x, 0, F.N - 1), clamp(y, 0, F.N - 1), (a, bb) => Math.abs(a - b.x) + Math.abs(bb - b.y) == 1 && livre(F, a, bb)); if (p) { e.path = p; e.st = 'pega'; e.balc = b; e.cli = c; c.gar = e; return; } }
    }
    if (Math.random() < dt / 5000) { const [x, y] = tileDe(e); const L = vizLivre(F, x, y); if (L.length) e.path = [pick(L)]; }
  } else if (e.st == 'pega') {
    if (!anda(e, dt)) return;
    const b = e.balc; olhaPra(e, b.x, b.y);
    if (!F.it.includes(b) || !b.f || b.f.q <= 0) { e.st = 'livre'; if (e.cli) e.cli.gar = null; return; }
    const r = b.f.r;
    if (!VIS) { b.f.q--; if (b.f.q <= 0) b.f = null; save(); }
    e.leva = r;
    vaiAoCliente(e, F);
  } else if (e.st == 'leva') {
    if (!e.cli || e.cli.st != 'espera' || !e.cli.cad) { const outro = ENT.find(c => c.tp == 'cli' && c.st == 'espera' && !c.gar && c.cad); if (outro) { e.cli = outro; outro.gar = e; vaiAoCliente(e, F); } else { devolve(e, F); } return; }
    if (!anda(e, dt)) return;
    const c = e.cli; olhaPra(e, c.cad.x, c.cad.y);
    c.st = 'come'; c.comida = e.leva; c.eatT = now() + rnd(4.5e3, 8e3); c.gar = null;
    e.leva = null; e.cli = null; e.st = 'livre'; e.path = [];
  }
}
function vaiAoCliente(e, F) { const c = e.cli, [x, y] = tileDe(e); const p = rota(F, x, y, (a, b) => Math.abs(a - c.cad.x) + Math.abs(b - c.cad.y) == 1 && livre(F, a, b)); if (p) { e.path = p; e.st = 'leva'; } else { c.gar = null; devolve(e, F); } }
function devolve(e, F) { if (!VIS && e.leva) { const [gx, gy] = tileDe(e), b = balcaoPra(F, e.leva, { x: gx, y: gy }); if (b) { if (b.f && b.f.r == e.leva) b.f.q++; else b.f = { r: e.leva, q: 1 }; save(); } } e.leva = null; e.cli = null; e.st = 'livre'; }

/* ---------- chef: fila de tarefas ---------- */
function tarefa(tp, it, extra) { const ch = ENT.find(e => e.tp == 'chef'); if (!ch) return; if (ch.fila.some(f => f.it == it)) return; ch.fila.push(Object.assign({ tp, it }, extra || {})); it._fila = 1; }
function tickChef(e, dt, F) {
  if (e.task) {
    const tk = e.task;
    if (tk.fase == 'vai') { tk.ini = tk.ini || now(); if (!anda(e, dt) && now() - tk.ini < 15e3) return; e.path = []; tk.fase = 'faz'; tk.ate = now() + tk.dur; olhaPra(e, tk.it.x, tk.it.y); if (tk.txt) fala(e, tk.txt, tk.dur); return; }
    if (tk.fase == 'faz') { e.mexe = 1; if (now() < tk.ate) return; e.mexe = 0; fimTarefa(e, tk, F); return; }
    if (tk.fase == 'leva') { tk.ini2 = tk.ini2 || now(); if (!anda(e, dt) && now() - tk.ini2 < 15e3) return; e.path = []; fimLeva(e, tk, F); return; }
    return;
  }
  if (e.fila && e.fila.length) {
    const tk = e.fila.shift(); tk.it._fila = 0; if (!F.it.includes(tk.it)) return;
    const [x, y] = tileDe(e), it = tk.it;
    const p = rota(F, clamp(x, 0, F.N - 1), clamp(y, 0, F.N - 1), (a, b) => Math.abs(a - it.x) + Math.abs(b - it.y) == 1 && livre(F, a, b));
    tk.fase = 'vai'; tk.dur = tk.tp == 'prep' ? REC[tk.r].pas.length * 900 : 700; tk.txt = tk.tp == 'prep' ? REC[tk.r].pas.join('... ') + '...' : tk.tp == 'limpa' ? 'eca, que nojo' : null;
    e.path = p || []; e.task = tk; return;
  }
  if (F === S) { const esq = F.it.find(o => o.s && o.s.prep && CAT[o.k].tp == 'fogao'); if (esq) { e.fila.push({ tp: 'prep', it: esq, r: esq.s.r }); esq._fila = 1; return; } }
  if (!e.path.length && Math.random() < dt / 4000) { const [x, y] = tileDe(e); const L = vizLivre(F, x, y); if (L.length) e.path = [pick(L)]; }
  anda(e, dt);
}
function fimTarefa(e, tk, F) {
  const it = tk.it;
  if (tk.tp == 'prep') { if (it.s && it.s.prep) { it.s.prep = 0; it.s.t = now(); sfx.cook(); save(); } e.task = null; return; }
  if (tk.tp == 'limpa') { it.s = null; e.task = null; sfx.click(); save(); return; }
  if (tk.tp == 'serve') {
    if (estFogao(it) != 'pronto') { e.task = null; return; }
    const r = it.s.r, b = balcaoPra(F, r, it);
    if (!b) { toast('não tem balcão livre pra pôr a ' + REC[r].n + '. compra outro balcão ou espera esvaziar'); sfx.no(); e.task = null; return; }
    it.s = null; e.leva = r; save();
    const [x, y] = tileDe(e); const p = rota(F, x, y, (a, bb) => Math.abs(a - b.x) + Math.abs(bb - b.y) == 1 && livre(F, a, bb));
    tk.fase = 'leva'; tk.b = b; tk.r = r; e.path = p || []; return;
  }
  e.task = null;
}
function fimLeva(e, tk, F) {
  const b = tk.b, r = tk.r; olhaPra(e, b.x, b.y);
  let alvo = F.it.includes(b) && (!b.f || b.f.q <= 0 || b.f.r == r) ? b : balcaoPra(F, r, tk.it);
  if (!alvo) { toast('sumiu o balcão, a comida foi pro lixo'); e.leva = null; e.task = null; return; }
  if (alvo.f && alvo.f.r == r && alvo.f.q > 0) alvo.f.q += REC[r].q; else alvo.f = { r, q: REC[r].q };
  e.leva = null; e.task = null; S.st.cook++; S.st.cr[r] = (S.st.cr[r] || 0) + 1;
  fx(b.x + .5, b.y + .5, '+' + REC[r].xp + ' XP', '#7fe0ff'); addXp(REC[r].xp); sfx.ding(); save(); hud(); checaMis();
}

/* ---------- enquanto tava fora ---------- */
function simFora(gap) {
  if (gap < 15e3) return null;
  const cads = cadeirasUteis(S).length, W = (S.func || []).length;
  const ant = { c: S.c, serv: S.st.serv, hum: S.hum };
  let tot = comidaTotal(S);
  if (cads && W && tot) {
    const porMin = Math.min(cads * 1.6, W * 3.5) * (.5 + S.hum / 100), cap = Math.floor(porMin * gap / MIN);
    let n = Math.min(cap, tot), ganho = 0;
    const bs = S.it.filter(o => o.f && o.f.q > 0);
    for (let k = 0; n > 0 && bs.length; k++) { const b = bs[k % bs.length]; if (!b.f || b.f.q <= 0) { bs.splice(k % bs.length, 1); k--; continue; } b.f.q--; ganho += REC[b.f.r].p; S.st.serv++; n--; if (b.f.q <= 0) b.f = null; }
    ganho = Math.round(ganho * 1.05); S.c += ganho; S.st.earn += ganho; S.xp += S.st.serv - ant.serv; while (S.xp >= need(S.lv)) { S.xp -= need(S.lv); S.lv++; S.g += 2; S.c += S.lv * 25; }
    if (cap > tot && gap > 30 * MIN) S.hum = Math.max(10, S.hum - Math.min(6, (cap - tot) / 40)); else S.hum = Math.min(humCap(S), S.hum + Math.min(10, (S.st.serv - ant.serv) * .05));
  } else if (cads && W && gap > 30 * MIN) S.hum = Math.max(10, S.hum - Math.min(8, gap / HORA));
  return { gap, serv: S.st.serv - ant.serv, ganho: S.c - ant.c, hum: S.hum - ant.hum };
}
