/* ================= início, loop e cafés de mentira (offline/teste) ================= */
function semente(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e6) / 1e6; }; }
function cafeFake(nome, lv, sem, opc) {
  const r = semente(sem || nome), F = norm(null); F.nome = nome; F.lv = lv; F.N = clamp(8 + Math.floor(lv / 3), 8, 13); F.hum = 50 + Math.floor(r() * 45);
  const pis = ['piso0', 'piso1', 'piso2', 'piso3', 'piso5', 'piso6'], pars = ['par0', 'par1', 'par2', 'par3', 'par4', 'par5'];
  F.piso = pis[Math.floor(r() * pis.length)]; F.par = pars[Math.floor(r() * pars.length)];
  F.it = []; let nid = 1; const add = (k, x, y, o) => { if (x == PORTA_X && y == 0) return; if (F.it.some(z => z.x == x && z.y == y && !CAT[z.k].chao)) return; F.it.push(Object.assign({ i: nid++, k, x, y }, o || {})); };
  const fg = lv >= 10 ? 'fogao3' : lv >= 5 ? 'fogao2' : 'fogao1', bc = lv >= 9 ? 'balc3' : lv >= 4 ? 'balc2' : 'balc1';
  const nf = 2 + Math.min(4, Math.floor(lv / 3)), dispo = REC_ORD.filter(k => REC[k].lv <= lv);
  for (let i = 0; i < nf; i++) { const rr2 = dispo[Math.floor(r() * dispo.length)], k = r(); add(i == 0 && opc && opc.ouro ? 'fogao4' : fg, 0, 1 + i, { s: k < .2 ? null : { r: rr2, t: now() - (k < .6 ? REC[rr2].t * r() : REC[rr2].t * 1.05) } }); }
  for (let i = 0; i < 2 + Math.floor(lv / 4); i++) { const rr2 = dispo[Math.floor(r() * dispo.length)]; add(bc, 1 + i, F.N - 1, { f: { r: rr2, q: 4 + Math.floor(r() * REC[rr2].q) } }); }
  const mesas = lv >= 10 ? ['mesa4', 'mesa3'] : lv >= 6 ? ['mesa3', 'mesa2'] : lv >= 3 ? ['mesa2', 'mesa1'] : ['mesa1'], cads = lv >= 12 ? ['cad5', 'cad4'] : lv >= 7 ? ['cad4', 'cad3'] : lv >= 3 ? ['cad3', 'cad2'] : ['cad1'];
  for (let y = 2; y < F.N - 2; y += 3) for (let x = 3; x < F.N - 1; x += 3) { const m = mesas[Math.floor(r() * mesas.length)], cd = cads[Math.floor(r() * cads.length)]; add(m, x, y); add(cd, x - 1, y); add(cd, x + 1, y); if (r() < .5) add(cd, x, y + 1); }
  const decos = ['planta', 'palm', 'abajur', 'juke', 'tv', 'quadro', 'bandeira', 'natal', 'fliper', 'samam', 'neon', 'estat', 'fonte', 'piano'].filter(k => CAT[k].lv <= lv || CAT[k].g);
  for (const [x, y] of [[F.N - 1, 0], [F.N - 1, 1], [F.N - 1, F.N - 1], [F.N - 2, 0], [1, 0], [0, F.N - 1], [5, 0], [F.N - 1, 4]]) if (r() < .8) add(decos[Math.floor(r() * decos.length)], x, y);
  if (r() < .6) add('tapete', PORTA_X, 1);
  F.func = [{ k: 'sibito' }]; const gs = GAL_ORD.slice(1); for (let i = 0; i < Math.min(4, Math.floor(lv / 3)); i++) F.func.push({ k: gs[Math.floor(r() * gs.length)] });
  F.func = F.func.filter((f, i, a) => a.findIndex(z => z.k == f.k) == i);
  mapa(F); if (!conexo(F)) F.it = F.it.filter(o => CAT[o.k].tp != 'deco' || CAT[o.k].chao);
  return F;
}
const FAKE = [];
function montaFake() { if (ON) return; [['dudu', 9], ['gelado', 4], ['ltzin', 14], ['cas', 6], ['poli', 11], ['meco', 3]].forEach(([k, lv], i) => { const g = GALERA[k], F = cafeFake(g.n, lv, k + dayKey()); FAKE.push({ uid: 'fake-' + k, n: g.n, nc: 'Café do ' + g.n, lv, hum: Math.round(F.hum), t: i < 2 ? now() : now() - (i + 1) * 3 * HORA, look: Object.assign({}, g.look, { av: 0 }), F }); }); }

/* ---------- loop ---------- */
let lastT = 0, lastReal = now(), seg = 0;
function loop(t) {
  const dt = Math.min(100, t - (lastT || t)); lastT = t;
  const gap = now() - lastReal; lastReal = now();
  if (gap > 8000 && S && !VIS && !MODO_CAPA) { const r = simFora(gap); if (r && r.serv) toast('enquanto a aba tava fechada: ' + r.serv + ' clientes, +' + fmt(r.ganho) + ' moedas'); montaGente(); hud(); }
  if (V) {
    if (!modoDeco) tickGente(dt, t); else for (const e of ENT) if (e.tp != 'cli') { if (e.tp == 'chef') tickChef(e, dt, V); else anda(e, dt); }
    tickRua(dt); frame(t);
  }
  seg += dt; if (seg > 1000) { seg = 0; if (S && !MODO_CAPA) { daily(); hud(); checaMis(); } }
  requestAnimationFrame(loop);
}

function iniciar(novoJ) {
  $('#carr').classList.add('hide'); $('#hud').classList.remove('hide'); $('#placa').classList.remove('hide');
  daily(); montaFake();
  const gap = now() - (S.last || now());
  const r = novoJ ? null : simFora(gap);
  S.last = now(); save();
  V = S; ajustaTela(); trocaVista();
  $('#bSom').textContent = S.som ? '🔊' : '🔇';
  if (r && r.gap > 2 * MIN) fila.push(() => enquantoFora(r));
  if (novoJ) fila.push(() => modal('Bem-vindo ao SimasCafé ☕', '<p>Esse é teu café. Já tem 2 fogão, 2 balcão, umas mesinha e a <b>Sibito</b> de garçonete (ela xinga todo mundo, mas trabalha).</p><p>Começa assim: <b>clica num fogão</b> e faz um <b>Cafezinho Coado na Raiva</b>. Fica pronto em 1 minuto.</p><div style="text-align:center"><button class="gbtn" data-a="ok">bora</button> <button class="gbtn o" data-a="aj">como joga?</button></div>', a => { if (a == 'ok') closeM(); else ajuda(); }));
  prox();
}

/* ---------- capa do link (og) e ícone: só pra gerar as imagens ---------- */
function modoCapa() {
  const ehIcone = /icone/.test(location.search);
  document.querySelectorAll('#hud,#topr,#zoom,#bar,#carr,#faixa,#deco').forEach(e => e.classList.add('hide'));
  if (ehIcone) {
    document.body.innerHTML = '<canvas id="ic" width="512" height="512"></canvas>'; document.documentElement.style.background = document.body.style.background = 'transparent'; const c = $('#ic').getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#ffcf6a'); g.addColorStop(1, '#e8831f'); rr(c, 0, 0, 512, 512, 110, g);
    c.translate(256, 330); comida(c, 'cafe', 0, 0, 15);
    c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(-60 + i * 60, -200 - (i % 2) * 20, 18, 34, 0, 0, 7); c.fill(); }
    window.PRONTO = 1; return;
  }
  S = norm(null); S.nome = 'Sibito'; S.som = 0;
  const F = cafeFake('SimasCafé', 12, 'capa-simas-3', { ouro: 1 }); F.nc = 'SimasCafé'; F.piso = 'piso2'; F.par = 'par4'; F.hum = 92;
  F.func = [{ k: 'sibito' }, { k: 'dudu' }, { k: 'gelado' }, { k: 'ltzin' }, { k: 'cas' }];
  F.it.forEach(o => { if (CAT[o.k].tp == 'fogao' && !o.s) o.s = { r: 'feijoada', t: now() - 30 * MIN }; });
  VIS = { f: { n: 'Simas', nc: 'SimasCafé', look: GALERA.luketa.look, lv: 12, uid: 'capa' }, S: F };
  V = F; ESC = 1200 / 1024; const st = $('#stage'); st.style.transform = 'scale(' + ESC + ')'; st.style.borderRadius = 0; $('#wrap').style.width = '1200px';
  K = 2; cv.width = W0 * K; cv.height = H0 * K;
  bgKey = ''; mapa(V); centraliza(); cam.z *= 1.12; cam.y += 42; cam.x += 0;
  montaGente();
  // enche as mesas de cliente comendo
  for (const cad of cadeirasUteis(F)) { if (Math.random() < .2) continue; const e = pessoaNova('cli', lookAleat(), cad.x, cad.y, { st: 'come', cad, alpha: 1, tW: now(), eatT: now() + 9e9, comida: pick(['cafe', 'paoq', 'coxinha', 'acai', 'feijoada', 'picanha', 'gyn']) }); OCC.set(cad.i, e); const o = dirCad(cad, F); e.dir = o < 0 ? 0 : o; }
  const ok = alcanca(F), livres = []; for (let i = 0; i < F.N * F.N; i++) if (ok[i]) livres.push([i % F.N, (i / F.N) | 0]);
  const poe = (e, tx, ty) => { if (!e || !livres.length) return; livres.sort((a, b) => Math.hypot(a[0] - tx, a[1] - ty) - Math.hypot(b[0] - tx, b[1] - ty)); const [x, y] = livres.shift(); e.cx = x + .5; e.cy = y + .5; e.path = []; e.spd = 0; e.dir = 0; };
  ENT.filter(e => e.tp == 'gar' || e.tp == 'chef').forEach((e, i) => poe(e, [6, 2, 9, 4, 8, 3][i % 6], [6, 3, 2, 8, 9, 5][i % 6]));
  const sib = ENT.find(e => e.gk == 'sibito'); if (sib) { fala(sib, 'quer café? toma e vaza', 9e9); }
  const lt = ENT.find(e => e.gk == 'ltzin'); if (lt) fala(lt, 'Depende...', 9e9);
  const lg = $('#logo'); lg.style.cssText = 'top:22px;font-size:88px;-webkit-text-stroke:5px #5a2c0c;text-shadow:0 7px 0 #3d1c06,0 12px 22px rgba(0,0,0,.45)';
  const sub = document.createElement('div'); sub.textContent = 'a cafeteria da galera'; sub.style.cssText = 'position:absolute;left:50%;top:118px;transform:translateX(-50%);font:600 26px Fredoka,sans-serif;color:#fff;background:rgba(90,40,10,.82);padding:4px 18px;border-radius:14px;white-space:nowrap'; $('#stage').appendChild(sub);
  let n = 0; const fr = t => { tickRua(16); frame(t); if (++n < 40) requestAnimationFrame(fr); else window.PRONTO = 1; }; for (let i = 0; i < 6; i++) tickRua(800); requestAnimationFrame(fr);
}

/* ---------- liga tudo ---------- */
addEventListener('resize', () => { if (!MODO_CAPA) ajustaTela(); });
document.fonts && document.fonts.ready.then(() => { bgKey = ''; });
if (MODO_CAPA) modoCapa();
else {
  ajustaTela();
  if (ON) { telaLogin(''); NET.au.onAuthStateChanged(u => { if (u && !entrou && u.email && u.email.endsWith('@simascafe.ofisimas.app')) abreConta(u); }); }
  else { let j = null; try { j = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } S = norm(j && j.v == 1 ? j : null); const novoJ = !j; if (novoJ) { S.nome = 'Chef'; S.nc = 'Meu SimasCafé'; } iniciar(novoJ); }
  requestAnimationFrame(loop);
}
