/* ================= interface: HUD, janelas, loja, decorar, cliques ================= */
let AC; function bip(f, d = .08, tp = 'sine', v = .12, f2) { if (!S || !S.som) return; try { AC = AC || new AudioContext(); const o = AC.createOscillator(), g = AC.createGain(); o.type = tp; o.frequency.value = f; if (f2) o.frequency.exponentialRampToValueAtTime(f2, AC.currentTime + d); g.gain.value = v; g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + d); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) { } }
const sfx = { coin: () => { bip(988, .06, 'square', .05); setTimeout(() => bip(1319, .12, 'square', .05), 60); }, cook: () => bip(220, .25, 'sawtooth', .05, 440), ding: () => { bip(1046, .1, 'triangle', .12); setTimeout(() => bip(1568, .2, 'triangle', .1), 90); }, no: () => bip(160, .18, 'sawtooth', .06), lvl: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => bip(f, .16, 'triangle', .12), i * 110)), click: () => bip(520, .03, 'square', .04), xingo: () => { bip(140, .12, 'square', .07, 90); setTimeout(() => bip(120, .14, 'square', .07, 80), 130); } };

function toast(s) { const d = document.createElement('div'); d.textContent = s; $('#toast').appendChild(d); setTimeout(() => d.remove(), 2800); while ($('#toast').children.length > 3) $('#toast').firstChild.remove(); }
function hud() {
  if (!S) return; const F = VIS ? VIS.S : S;
  $('#hC').textContent = fmt(S.c); $('#hG').textContent = fmt(S.g);
  const h = Math.round(F.hum); $('#hH').textContent = h; $('#hHi').textContent = h >= 80 ? '😍' : h >= 60 ? '😊' : h >= 40 ? '😐' : h >= 20 ? '😠' : '🤬';
  $('#hL').textContent = S.lv; $('#hXi').style.width = (100 * S.xp / need(S.lv)) + '%'; $('#hX').textContent = fmt(S.xp) + ' / ' + fmt(need(S.lv));
  const { m, v } = misProg(); $('#mis').innerHTML = '🏅 <span><b>missão:</b> ' + esc(m.t) + ' <b>(' + fmt(v) + '/' + fmt(m.n) + ')</b></span>'; $('#mis').style.display = VIS ? 'none' : '';
  $('#placa').innerHTML = esc((VIS ? VIS.f.nc : S.nc) || 'SimasCafé') + '<small>' + (VIS ? 'café do ' + esc(VIS.f.n) + ' · nível ' + VIS.f.lv : 'teu café · ' + (F.func || []).length + ' garço' + ((F.func || []).length == 1 ? 'm' : 'ns')) + '</small>';
  const nb = $('#tNot small'); if (nb) { nb.textContent = S.unread; nb.style.display = S.unread ? '' : 'none'; }
}

/* ---------- janela (modal) ---------- */
let mCb = null, mLock = 0; const fila = [];
function modal(t, html, cb, lock) { $('#bt').textContent = t; $('#bb').innerHTML = html; $('#ov').classList.remove('hide'); mCb = cb || null; mLock = lock ? 1 : 0; $('#bx').style.display = lock ? 'none' : ''; $('#bb').scrollTop = 0; }
function closeM() { if (mLock) return; $('#ov').classList.add('hide'); mCb = null; setTimeout(prox, 60); }
function prox() { if (!$('#ov').classList.contains('hide') || !fila.length) return; fila.shift()(); }
$('#bx').onclick = () => { sfx.click(); closeM(); };
$('#ov').addEventListener('click', ev => { if (ev.target.id == 'ov' && !mLock) closeM(); const b = ev.target.closest('[data-a]'); if (b && !b.disabled && mCb) { sfx.click(); mCb(b.dataset.a, b); } });
const mAct = a => mCb && mCb(a);
addEventListener('keydown', ev => { if ((ev.key == 'r' || ev.key == 'R') && modoDeco && colocando && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) { girar(); return; } if (ev.key == 'Escape') { if (!$('#ov').classList.contains('hide')) closeM(); else if (colocando) cancelaColocar(); else if (modoDeco) saiDeco(); escondePop(); } });

/* ---------- popzinho em cima do que clicou ---------- */
let popCb = null;
function pop(sx, sy, html, cb) { const p = $('#pop'); p.innerHTML = html; p.classList.remove('hide'); popCb = cb; const w = p.offsetWidth, h = p.offsetHeight; p.style.left = clamp(sx - w / 2, 6, 1024 - w - 6) + 'px'; p.style.top = clamp(sy - h - 18, 50, 600 - h - 6) + 'px'; }
function escondePop() { $('#pop').classList.add('hide'); popCb = null; }
$('#pop').addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b && popCb && !b.disabled) { sfx.click(); const cb = popCb; escondePop(); cb(b.dataset.a); } });

/* ---------- barra de ferramentas ---------- */
const TOOLS = [['tLoja', '🏪', 'Loja', () => loja()], ['tRec', '📖', 'Receitas', () => livro()], ['tDeco', '🔨', 'Decorar', () => modoDeco ? saiDeco() : entraDeco()], ['tFunc', '🧑‍🍳', 'Garçons', () => garcons()], ['tChef', '👕', 'Chef', () => chefEd()], ['tMis', '🏅', 'Missões', () => missoes()], ['tNot', '📰', 'Notícias', () => noticias()], ['tGal', '🌎', 'Galera', () => galera()]];
function tools() { $('#tools').innerHTML = TOOLS.map(([id, e, n]) => '<button class="tb' + (id == 'tDeco' && modoDeco ? ' on' : '') + '" id="' + id + '"' + (VIS && !['tGal', 'tNot', 'tMis'].includes(id) ? ' disabled style="opacity:.45"' : '') + '><span class="e">' + e + '</span><span>' + n + '</span>' + (id == 'tNot' ? '<small style="display:none"></small>' : '') + '</button>').join(''); TOOLS.forEach(([id, , , f]) => $('#' + id).onclick = () => { sfx.click(); escondePop(); if (VIS && !['tGal', 'tNot', 'tMis'].includes(id)) return; f(); }); hud(); }
$('#bSom').onclick = () => { S.som = S.som ? 0 : 1; $('#bSom').textContent = S.som ? '🔊' : '🔇'; save(); };
$('#bAj').onclick = () => ajuda();
$('#zIn').onclick = () => zoomEm(W0 / 2, H0 / 2, cam.z * 1.2); $('#zOut').onclick = () => zoomEm(W0 / 2, H0 / 2, cam.z / 1.2); $('#zC').onclick = () => centraliza();
$('#zF').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) { } };
$('#placa').onclick = () => { if (!VIS) chefEd(); };
$('#pC').onclick = $('#pG').onclick = () => { if (!VIS) loja('fogao'); };
$('#pH').onclick = () => { const F = VIS ? VIS.S : S; toast('humor ' + Math.round(F.hum) + ' de ' + humCap(F) + ' possível. decoração sobe o máximo, cliente bem atendido sobe o humor'); };
$('#mis').onclick = () => missoes();

/* ---------- clique no café ---------- */
function clique(sx, sy) {
  if (!V) return;
  if (colocando) { if (colocando.x != null && colocando.ok) colocar(); else { sfx.no(); if (colocando.x != null) toast(colocando.motivo || 'não dá pra pôr aí'); } return; }
  const e = genteNoPonto(sx, sy);
  if (modoDeco) { const o = itemNoPonto(sx, sy); if (o) pegaItem(o); return; }
  if (e) return cliquePessoa(e, sx, sy);
  const o = itemNoPonto(sx, sy); if (!o) return;
  if (VIS) return cliqueVisita(o, sx, sy);
  const C = CAT[o.k];
  if (C.tp == 'fogao') {
    const st = estFogao(o);
    if (st == 'vazio') livro(o);
    else if (st == 'prep') toast('o chef tá preparando, calma');
    else if (st == 'coz') { const falta = durDe(o) - (now() - o.s.t), gg = Math.max(1, Math.ceil(falta / HORA)); pop(sx, sy, '<b>' + esc(REC[o.s.r].n) + '</b><div class="hint">fica pronto em ' + fmtT(falta) + ' · rende ' + REC[o.s.r].q + ' porções' + (C.vel ? '<br>⚡ esse fogão cozinha ' + Math.round(C.vel * 100) + '% mais rápido' : '') + '</div><div class="pb"><button class="gbtn sm v" data-a="ja"' + (S.g < gg ? ' disabled' : '') + '>terminar agora (' + gg + ' grana)</button><button class="gbtn sm r" data-a="fora">jogar fora</button></div>', a => { if (a == 'ja' && S.g >= gg) { S.g -= gg; o.s.t = now() - durDe(o); sfx.ding(); save(); hud(); } if (a == 'fora') { o.s = null; save(); } }); }
    else if (st == 'pronto') { tarefa('serve', o); toast('o chef vai levar a ' + REC[o.s.r].n + ' pro balcão'); }
    else if (st == 'estragou') { tarefa('limpa', o); toast('demorou demais e estragou. o chef vai limpar'); }
  } else if (C.tp == 'balcao') {
    if (o.f && o.f.q > 0) pop(sx, sy, '<b>' + esc(REC[o.f.r].n) + '</b><div class="hint">' + o.f.q + ' porções · ' + REC[o.f.r].p + ' moedas cada</div><div class="pb"><button class="gbtn sm r" data-a="fora">jogar fora</button></div>', a => { if (a == 'fora') { o.f = null; save(); } });
    else pop(sx, sy, '<b>' + esc(C.n) + '</b><div class="hint">vazio. cozinha alguma coisa no fogão e o chef traz pra cá</div>');
  } else pop(sx, sy, '<b>' + esc(C.n) + '</b>' + (C.hum ? '<div class="hint">+' + C.hum + ' no humor máximo</div>' : C.tp == 'cad' && dirCad(o, V) < 0 ? '<div class="hint" style="color:#c0392b">cadeira sem mesa do lado não serve pra nada</div>' : ''));
}
function cliquePessoa(e, sx, sy) {
  if (e.tp == 'gar' && e.gk == 'sibito') { fala(e, pick(GALERA.sibito.fr)); sfx.xingo(); return; }
  if (e.tp == 'gar' || e.tp == 'chef') { if (e.fr) fala(e, pick(e.fr)); else fala(e, VIS ? 'bem-vindo!' : 'fala chefe'); return; }
  if (e.tp == 'cli') { const t = e.st == 'espera' ? 'esperando a comida faz ' + fmtT(now() - e.tW) : e.st == 'come' ? 'comendo ' + REC[e.comida].n : 'de passagem'; pop(sx, sy, '<b>' + esc(e.nome || 'cliente') + '</b><div class="hint">' + t + '</div>'); }
}

/* ---------- livro de receitas ---------- */
function livro(fogao) {
  const vaz = S.it.filter(o => CAT[o.k].tp == 'fogao' && estFogao(o) == 'vazio').sort((a, b) => (CAT[b.k].vel || 0) - (CAT[a.k].vel || 0));
  const alvo = fogao || vaz[0] || null, vel = alvo ? CAT[alvo.k].vel || 0 : 0;
  const topo = alvo ? '<p class="hint">' + (fogao ? '' : 'tem ' + vaz.length + ' fogão vazio. ') + 'vai no <b>' + esc(CAT[alvo.k].n) + '</b>' + (vel ? ' · ⚡ cozinha ' + Math.round(vel * 100) + '% mais rápido (o tempo abaixo já tá com o desconto)' : '') + '</p>' : '<p class="hint">todos os fogões tão ocupados. dá pra olhar o cardápio mesmo assim</p>';
  modal('Livro de receitas', topo + '<div class="grid">' + REC_ORD.map(r => { const R = REC[r], lock = S.lv < R.lv, tt = R.t * (1 - vel); return '<div class="card' + (lock ? ' lock' : '') + '">' + (lock ? '<span class="tag">nível ' + R.lv + '</span>' : '') + '<img src="' + icoComida(r) + '" alt=""><b>' + esc(R.n) + '</b><div class="sub">⏱ ' + fmtT(tt) + (vel ? ' <s style="opacity:.6">' + fmtT(R.t) + '</s>' : '') + ' · rende ' + R.q + '<br>vende ' + R.p + ' cada · +' + R.xp + ' XP<br>lucro ' + fmt(R.q * R.p - R.cu) + '</div><button class="gbtn sm" data-a="' + r + '"' + (lock || S.c < R.cu || !alvo ? ' disabled' : '') + '>cozinhar (' + R.cu + ')</button></div>'; }).join('') + '</div>', a => {
    const R = REC[a]; if (!R || S.lv < R.lv || S.c < R.cu) return; const f = alvo && estFogao(alvo) == 'vazio' ? alvo : S.it.find(o => CAT[o.k].tp == 'fogao' && estFogao(o) == 'vazio'); if (!f) return;
    S.c -= R.cu; f.s = { r: a, t: now(), prep: 1 }; tarefa('prep', f, { r: a }); save(); hud(); closeM(); sfx.cook();
  });
}

/* ---------- loja ---------- */
let lojaTab = 'fogao';
function loja(tab) {
  lojaTab = tab || lojaTab; const tp = lojaTab;
  let html = '<div class="tabs">' + TIPOS_LOJA.map(([k, n]) => '<button class="tab' + (k == tp ? ' on' : '') + '" data-a="tab:' + k + '">' + n + '</button>').join('') + '<button class="tab' + (tp == 'exp' ? ' on' : '') + '" data-a="tab:exp">Expandir</button></div>';
  if (tp == 'exp') { const e = EXP[S.N]; html += e ? '<p>Teu salão tem <b>' + S.N + '×' + S.N + '</b>. Aumenta pra <b>' + (S.N + 1) + '×' + (S.N + 1) + '</b> e cabe mais mesa (mais cliente, mais grana).</p><p>Precisa nível <b>' + e.lv + '</b> e custa <b>' + fmt(e.p) + ' moedas</b>.</p><button class="gbtn v" data-a="exp"' + (S.lv < e.lv || S.c < e.p ? ' disabled' : '') + '>expandir o salão</button>' : '<p>Teu salão já tá no tamanho máximo (' + N_MAX + '×' + N_MAX + '). Respeita.</p>'; }
  else html += '<div class="grid">' + Object.keys(CAT).filter(k => CAT[k].tp == tp).map(k => { const C = CAT[k], lock = S.lv < C.lv, tem = (tp == 'piso' || tp == 'par') && S.tem[k], usando = S.piso == k || S.par == k; const preco = C.g ? C.g + ' grana' : C.p ? fmt(C.p) + ' moedas' : 'de graça'; const pode = !lock && (tem || (C.g ? S.g >= C.g : S.c >= (C.p || 0))); return '<div class="card' + (lock ? ' lock' : '') + '">' + (lock ? '<span class="tag">nível ' + C.lv + '</span>' : C.g ? '<span class="tag" style="background:#c9f2d4;color:#16803c">grana</span>' : C.nat ? '<span class="tag" style="background:#ffd6d6;color:#b3261e">natal</span>' : '') + '<img src="' + icoItem(k) + '" alt=""><b>' + esc(C.n) + '</b><div class="sub">' + (C.vel ? 'cozinha ' + Math.round(C.vel * 100) + '% mais rápido' : C.hum ? '+' + C.hum + ' humor máximo' : tp == 'cad' ? 'cliente senta aqui' : tp == 'mesa' ? 'põe cadeira do lado' : tp == 'balcao' ? 'onde a comida fica' : tp == 'fogao' ? 'cozinha 1 receita por vez' : '&nbsp;') + (S.inv[k] ? '<br>tens ' + S.inv[k] + ' guardado' : '') + '</div><div class="pr">' + (usando ? 'usando' : tem ? 'já é teu' : preco) + '</div><button class="gbtn sm' + (C.g ? ' v' : '') + '" data-a="c:' + k + '"' + (!pode || usando ? ' disabled' : '') + '>' + (tem ? 'usar' : 'comprar') + '</button></div>'; }).join('') + '</div>';
  modal('Loja do SimasCafé', html, (a) => {
    if (a.startsWith('tab:')) return loja(a.slice(4));
    if (a == 'exp') { const e = EXP[S.N]; if (!e || S.lv < e.lv || S.c < e.p) return; S.c -= e.p; S.N++; S.st.exp++; sfx.lvl(); toast('salão expandido pra ' + S.N + '×' + S.N + '!'); save(); trocaVista(); hud(); checaMis(); return loja('exp'); }
    if (a.startsWith('c:')) compra(a.slice(2));
  });
}
function compra(k) {
  const C = CAT[k]; if (!C || S.lv < C.lv) return;
  if (C.tp == 'piso' || C.tp == 'par') { if (!S.tem[k]) { if (C.g ? S.g < C.g : S.c < C.p) return; if (C.g) S.g -= C.g; else S.c -= C.p; S.tem[k] = 1; sfx.coin(); } if (C.tp == 'piso') S.piso = k; else S.par = k; bgKey = ''; save(); hud(); return loja(); }
  if (C.g ? S.g < C.g : S.c < C.p) return;
  if (C.g) S.g -= C.g; else S.c -= C.p; S.inv[k] = (S.inv[k] || 0) + 1; S.st.buy[C.tp] = (S.st.buy[C.tp] || 0) + 1; sfx.coin(); save(); hud();
  closeM(); entraDeco(); colocando = { k, novo: 1 }; toast('clica no chão onde quer pôr: ' + C.n); decoBar();
}

/* ---------- modo decorar ---------- */
let modoDeco = 0;
function entraDeco() { if (VIS) return; modoDeco = 1; escondePop(); tools(); decoBar(); $('#faixa').classList.remove('hide'); $('#faixa').innerHTML = '🔨 <span><b>modo decorar</b>: clica num móvel pra mudar de lugar ou 🔄 girar (tecla R). os cliente esperam lá fora</span><button class="gbtn sm v" id="fdOk">pronto</button>'; $('#fdOk').onclick = saiDeco; for (const e of ENT) if (e.tp == 'gar') { if (e.leva) devolve(e, S); e.st = 'livre'; e.cli = null; e.path = []; } ENT.splice(0, ENT.length, ...ENT.filter(e => e.tp != 'cli')); OCC.clear(); }
function saiDeco() { if (colocando) cancelaColocar(); modoDeco = 0; $('#deco').classList.add('hide'); $('#faixa').classList.add('hide'); tools(); montaGente(); save(); checaMis(); }
function decoBar() {
  if (!modoDeco) return; const ks = Object.keys(S.inv).filter(k => S.inv[k] > 0);
  $('#deco').classList.remove('hide');
  $('#deco').innerHTML = '<b style="flex:none;font-size:13px;color:#8a3d10">guardados:</b>' + (ks.length ? ks.map(k => '<button class="dv' + (colocando && colocando.k == k && !colocando.it ? ' on' : '') + '" data-k="' + k + '" title="' + esc(CAT[k].n) + '"><img src="' + icoItem(k) + '" alt="">×' + S.inv[k] + '</button>').join('') : '<span class="hint">nada guardado. compra na loja ou guarda um móvel</span>') + '<span style="flex:1"></span>' + (colocando ? '<button class="gbtn sm a" id="dvR" title="girar (tecla R)">🔄 girar</button>' : '') + (colocando ? '<button class="gbtn sm r" id="dvV">💰 vender (' + precoVenda(colocando.k).txt + ')</button>' : '') + (colocando ? '<button class="gbtn sm o" id="dvG">' + (colocando.it ? 'guardar esse' : 'cancelar') + '</button>' : '') + '<button class="gbtn sm" id="dvL">🏪 loja</button>';
  $('#deco').querySelectorAll('.dv').forEach(b => b.onclick = () => { sfx.click(); if (colocando) cancelaColocar(); colocando = { k: b.dataset.k }; decoBar(); });
  const gr = $('#dvR'); if (gr) gr.onclick = () => girar();
  const vv = $('#dvV'); if (vv) vv.onclick = () => vende();
  const g = $('#dvG'); if (g) g.onclick = () => { sfx.click(); if (colocando.it) guarda(colocando.it); else cancelaColocar(); };
  $('#dvL').onclick = () => loja();
}
function pegaItem(o) { if (colocando) return; colocando = { k: o.k, it: o, r: CAT[o.k].tp == 'cad' ? (orCad(o, S) < 0 ? 0 : orCad(o, S)) : o.r | 0, x: o.x, y: o.y, ok: true }; sfx.click(); decoBar(); }
function girar() { if (!colocando) return; colocando.r = ((colocando.r | 0) + 1) % 4; sfx.click(); if (colocando.x != null) colocando.ok = podeColocar(colocando, colocando.x, colocando.y); }
const VENDA = .5; // vende pela metade do que custou
function precoVenda(k) { const C = CAT[k]; if (C.g) { const v = Math.max(1, Math.floor(C.g * VENDA)); return { g: v, c: 0, txt: v + ' grana' }; } const v = Math.floor((C.p || 0) * VENDA); return { g: 0, c: v, txt: fmt(v) + ' moedas' }; }
function vende() {
  const cl = colocando; if (!cl) return; const C = CAT[cl.k], o = cl.it, pv = precoVenda(cl.k);
  if (o) {
    if (C.tp == 'fogao' && o.s && estFogao(o) != 'vazio') { toast('esvazia o fogão antes de vender'); sfx.no(); return; }
    if (o.f && o.f.q > 0) { toast('o balcão tem comida, deixa vender antes'); sfx.no(); return; }
    const sobra = S.it.filter(x => x !== o && CAT[x.k].tp == C.tp).length + (S.inv && Object.keys(S.inv).filter(k => CAT[k].tp == C.tp).reduce((a, k) => a + S.inv[k], 0));
    if ((C.tp == 'fogao' || C.tp == 'balcao') && !sobra) { toast('não dá pra vender teu único ' + (C.tp == 'fogao' ? 'fogão' : 'balcão') + ', gênio'); sfx.no(); return; }
  } else if (!(S.inv[cl.k] > 0)) return;
  modal('Vender móvel', '<div style="text-align:center"><img src="' + icoItem(cl.k) + '" alt="" style="width:110px;height:92px"><p>Vender <b>' + esc(C.n) + '</b> por <b>' + pv.txt + '</b>?<br><span class="hint">é metade do que custou. não tem volta</span></p><button class="gbtn r" data-a="sim">vender</button> <button class="gbtn o" data-a="nao">deixa quieto</button></div>', a => {
    if (a == 'nao') return closeM();
    if (a != 'sim') return;
    if (o) { S.it = S.it.filter(x => x !== o); mapa(S); } else { S.inv[cl.k]--; if (!S.inv[cl.k]) delete S.inv[cl.k]; }
    S.c += pv.c; S.g += pv.g; if (C.hum) S.hum = Math.min(S.hum, humCap(S));
    colocando = null; sfx.coin(); toast('vendeu ' + C.n + ' por ' + pv.txt); save(); hud(); closeM(); decoBar();
  });
}
function cancelaColocar() { colocando = null; decoBar(); cv.style.cursor = 'default'; }
function guarda(o) { if (CAT[o.k].tp == 'fogao' && o.s && estFogao(o) != 'vazio') { toast('esvazia o fogão antes de guardar'); return; } if (o.f && o.f.q > 0) { toast('o balcão tem comida, deixa vender antes'); return; } S.it = S.it.filter(x => x !== o); S.inv[o.k] = (S.inv[o.k] || 0) + 1; colocando = null; mapa(S); save(); decoBar(); }
function podeColocar(cl, x, y) {
  const F = S; cl.motivo = '';
  if (x < 0 || y < 0 || x >= F.N || y >= F.N) return false;
  if (x == PORTA_X && y == 0) { cl.motivo = 'aí é a porta, gênio'; return false; }
  const C = CAT[cl.k];
  const ocup = F.it.find(o => o.x == x && o.y == y && o !== cl.it && (!!CAT[o.k].chao == !!C.chao));
  if (ocup) { cl.motivo = 'já tem coisa aí'; return false; }
  if (C.chao) return true;
  // não pode trancar o caminho
  const ant = cl.it ? [cl.it.x, cl.it.y] : null, tmp = cl.it || { k: cl.k, i: -1 };
  if (!cl.it) F.it.push(tmp); const ox = tmp.x, oy = tmp.y; tmp.x = x; tmp.y = y;
  const ok = conexo(F);
  tmp.x = ant ? ant[0] : ox; tmp.y = ant ? ant[1] : oy; if (!cl.it) F.it.pop(); mapa(F);
  if (!ok) cl.motivo = 'assim tranca o caminho, animal';
  return ok;
}
function colocar() {
  const cl = colocando, x = cl.x, y = cl.y;
  if (cl.it) { cl.it.x = x; cl.it.y = y; if (cl.r != null) cl.it.r = cl.r; }
  else { if (!(S.inv[cl.k] > 0)) { cancelaColocar(); return; } S.inv[cl.k]--; if (!S.inv[cl.k]) delete S.inv[cl.k]; S.it.push({ i: S.nid++, k: cl.k, x, y, r: cl.r | 0 }); if (CAT[cl.k].tp == 'deco') { S.hum = Math.min(humCap(S), S.hum + (CAT[cl.k].hum || 0) * .5); } }
  sfx.click(); mapa(S); save(); hud();
  const k = cl.k; colocando = null;
  if (!cl.it && S.inv[k] > 0) colocando = { k, r: cl.r }; // continua pondo o mesmo tipo (e virado igual)
  decoBar();
}

/* ---------- garçons ---------- */
function garcons(tab) {
  const max = maxFunc(S.lv), n = S.func.length;
  let html = '<p>Tens <b>' + n + ' de ' + max + '</b> garçons (sobe de nível pra contratar mais). Quem mais tem garçom atende mais rápido.</p>';
  html += S.func.map((f, i) => { const g = f.k && GALERA[f.k], L = g ? Object.assign({}, g.look, { av: 1 }) : Object.assign({}, f.look || LOOK0, { av: 1 }); return '<div class="row"><img class="a" src="' + retrato(L) + '" alt=""><div class="grow"><b>' + esc(g ? g.n : f.n) + '</b><div class="sub">' + (g ? (f.k == 'sibito' ? 'barista mal-humorada. xinga todo mundo, mas trabalha' : 'da galera do Simas · "' + esc(g.fr[0]) + '"') : 'amigo do site, trabalha de graça') + '</div></div><button class="gbtn sm r" data-a="dem:' + i + '">demitir</button></div>'; }).join('');
  const t = tab || 'gal';
  html += '<h3 style="margin:14px 0 6px">Contratar</h3><div class="tabs"><button class="tab' + (t == 'gal' ? ' on' : '') + '" data-a="t:gal">Galera do Simas</button><button class="tab' + (t == 'ami' ? ' on' : '') + '" data-a="t:ami">Amigos do site</button></div>';
  if (t == 'gal') { const L = GAL_ORD.filter(k => !S.func.some(f => f.k == k)); const cg = custoGal(S.func.filter(f => f.k).length); html += L.length ? L.map(k => { const g = GALERA[k]; return '<div class="row"><img class="a" src="' + retrato(Object.assign({}, g.look, { av: 1 })) + '" alt=""><div class="grow"><b>' + g.n + '</b><div class="sub">"' + esc(g.fr[0]) + '"</div></div><button class="gbtn sm" data-a="gal:' + k + '"' + (n >= max || S.c < cg ? ' disabled' : '') + '>contratar (' + fmt(cg) + ')</button></div>'; }).join('') : '<p class="hint">já contratou a galera toda</p>'; }
  else { const L = (ON ? NET.PL : []).filter(f => !S.func.some(x => x.uid == f.uid)); html += !ON ? '<p class="hint">só funciona no site, com a galera que tem conta</p>' : L.length ? L.map(f => '<div class="row"><img class="a" src="' + retrato(Object.assign({}, f.look, { av: 1 })) + '" alt=""><div class="grow"><b>' + esc(f.n) + '</b><div class="sub">nível ' + f.lv + ' · ' + esc(f.nc || '') + '</div></div><button class="gbtn sm v" data-a="ami:' + f.uid + '"' + (n >= max ? ' disabled' : '') + '>contratar (de graça)</button></div>').join('') : '<p class="hint">ninguém mais tem café ainda. chama a galera!</p>'; }
  modal('Garçons', html, a => {
    if (a.startsWith('t:')) return garcons(a.slice(2));
    if (a.startsWith('dem:')) { const f = S.func[+a.slice(4)]; if (!f) return; S.func.splice(+a.slice(4), 1); toast(f.k == 'sibito' ? 'a Sibito saiu xingando até a tua mãe' : (f.k ? GALERA[f.k].n : f.n) + ' foi demitido'); save(); montaGente(); hud(); return garcons(t); }
    if (a.startsWith('gal:')) { const k = a.slice(4), cg = custoGal(S.func.filter(f => f.k).length); if (S.func.length >= max || S.c < cg) return; S.c -= cg; S.func.push({ k }); S.st.hire++; sfx.coin(); save(); montaGente(); hud(); checaMis(); toast(GALERA[k].n + ' contratado!'); return garcons(t); }
    if (a.startsWith('ami:')) { const f = NET.PL.find(x => x.uid == a.slice(4)); if (!f || S.func.length >= max) return; S.func.push({ uid: f.uid, n: f.n, look: f.look }); S.st.hire++; manda(f, 'contrato', {}); sfx.coin(); save(); montaGente(); hud(); checaMis(); toast(f.n + ' agora é teu garçom'); return garcons(t); }
  });
}

/* ---------- chef e nome do café ---------- */
function chefEd() {
  const L = S.look;
  const sw = (campo, lista, ehCor) => '<div class="sw' + (ehCor ? '' : ' txt') + '">' + lista.map((v, i) => { const val = ehCor ? v : i; const on = L[campo] == val; return '<button class="' + (on ? 'on' : '') + '" data-a="' + campo + ':' + val + '" ' + (ehCor ? 'style="background:' + v + '"' : '') + ' aria-label="' + campo + ' ' + (ehCor ? v : v) + '">' + (ehCor ? '' : esc(v)) + '</button>'; }).join('') + '</div>';
  modal('Teu chef e teu café', '<div style="display:flex;gap:16px;flex-wrap:wrap"><div style="flex:none;text-align:center"><img src="' + retrato(L, 'ed') + '" style="width:150px;height:150px;border-radius:14px" alt="teu chef"><div class="hint" style="margin-top:6px">' + esc(S.nome) + '</div></div><div class="grow" style="min-width:300px">' +
    '<b>Nome do café</b><div style="display:flex;gap:6px;margin:4px 0 10px"><input class="tx" id="nCafe" maxlength="24" value="' + esc(S.nc) + '" aria-label="nome do café"><button class="gbtn sm" data-a="nome">salvar</button></div>' +
    '<b>Pele</b>' + sw('sk', PELES, 1) + '<b>Cabelo</b>' + sw('hr', CAB_COR, 1) + sw('hs', ['curto', 'raspado', 'espetado', 'coque', 'comprido', 'rabo de cavalo', 'chanel']) + '<b>Camisa</b>' + sw('cam', ROUPA, 1) + '<b>Calça</b>' + sw('cal', CALCA, 1) +
    '<b>Chapéu</b><div class="sw txt">' + CHAPEUS.map(([n, g], i) => '<button class="' + (L.chap == i ? 'on' : '') + '" data-a="chap:' + i + '">' + n + (g && !S.tem['chap' + i] ? ' (' + g + 'G)' : '') + '</button>').join('') + '</div>' +
    '<b>Extras</b><div class="sw txt"><button class="' + (L.ocu ? 'on' : '') + '" data-a="ocu">óculos escuros</button><button class="' + (L.av ? 'on' : '') + '" data-a="av">avental</button><button class="' + (L.bar ? 'on' : '') + '" data-a="bar">barba</button><button class="' + (L.fem ? 'on' : '') + '" data-a="fem">cílios e batom</button></div></div></div>', a => {
      if (a == 'nome') { const v = $('#nCafe').value.trim().slice(0, 24); if (v) { S.nc = v; bgKey = ''; save(); hud(); toast('nome trocado'); } return; }
      const [k, v] = a.split(':');
      if (k == 'chap') { const i = +v, g = CHAPEUS[i][1]; if (g && !S.tem['chap' + i]) { if (S.g < g) { toast('precisa de ' + g + ' grana'); return; } S.g -= g; S.tem['chap' + i] = 1; } L.chap = i; }
      else if (k == 'ocu' || k == 'av' || k == 'bar' || k == 'fem') L[k] = L[k] ? 0 : 1;
      else L[k] = k == 'hs' ? +v : v;
      save(); hud(); const ch = ENT.find(e => e.tp == 'chef'); if (ch) ch.L = S.look; chefEd();
    });
}

/* ---------- missões, notícias, ajuda ---------- */
function missoes() {
  const { m, v } = misProg();
  modal('Missões', '<div class="row"><div style="font-size:36px">🏅</div><div class="grow"><b>' + esc(m.t) + '</b><div class="sub">progresso ' + fmt(v) + ' de ' + fmt(m.n) + ' · prêmio ' + fmt(m.c) + ' moedas' + (m.xp ? ', ' + m.xp + ' XP' : '') + (m.g ? ', ' + m.g + ' grana' : '') + '</div><div class="xbar" style="margin-top:6px"><i style="width:' + (100 * v / m.n) + '%"></i></div></div></div><p class="hint" style="margin-top:10px">Missões feitas: ' + S.m.i + '</p><div class="kv"><div><b>' + fmt(S.st.serv) + '</b><span>clientes atendidos</span></div><div><b>' + fmt(S.st.cook) + '</b><span>pratos feitos</span></div><div><b>' + fmt(S.st.earn) + '</b><span>moedas faturadas</span></div><div><b>' + fmt(S.st.perd) + '</b><span>cliente que foi embora puto</span></div></div>');
}
function noticias() {
  S.unread = 0; save(); hud();
  modal('Notícias do café', (S.mural.length ? '<h3 style="margin:0 0 6px">📌 Recados da galera</h3>' + S.mural.slice(0, 15).map(r => '<div class="log info"><time>' + ago(r.t) + '</time><b>' + esc(r.n) + ':</b> ' + esc(r.m) + '</div>').join('') + '<h3 style="margin:12px 0 6px">📰 O que rolou</h3>' : '') + (S.log.length ? S.log.slice(0, 40).map(l => '<div class="log ' + l.k + '"><time>' + ago(l.t) + '</time>' + esc(l.msg) + '</div>').join('') : '<p class="hint">nada ainda. quando a galera visitar teu café aparece aqui</p>'));
}
function ajuda() {
  modal('Como jogar o SimasCafé', '<p><b>Cozinha, serve, fatura.</b> Tudo anda em tempo real, até com o jogo fechado.</p><p>1. Clica num <b>fogão vazio</b> e escolhe a receita. O chef prepara e a comida cozinha sozinha.<br>2. Quando aparecer <b>✅ pronto</b>, clica no fogão: o chef leva pro <b>balcão</b>. Se demorar muito a comida <b>estraga</b>.<br>3. Os clientes entram, sentam em cadeira que tem <b>mesa do lado</b>, e os <b>garçons</b> levam a comida do balcão. Pagou, foi embora.<br>4. Sem comida no balcão o cliente espera, reclama e vai embora puto (o humor cai).<br>5. Usa a grana na <b>loja</b>: mais fogão, mais mesa, decoração (sobe o humor máximo), piso, parede e expandir o salão.<br>6. <b>Decorar</b> muda os móveis de lugar. <b>Garçons</b>: contrata a galera do Simas ou os amigos do site.<br>7. Embaixo tá a <b>galera</b>: visita o café dos amigos, dá gorjeta, deixa recado, ajuda na cozinha ou rouba um salgado (cuidado com a Sibito).</p><p class="hint">Dica: antes de sair, põe uma receita demorada no fogão e enche os balcões. Os garçons continuam vendendo enquanto tu tá fora.</p>');
}
function subiuNivel(lv) {
  const novas = REC_ORD.filter(r => REC[r].lv == lv).map(r => REC[r].n), itens = Object.keys(CAT).filter(k => CAT[k].lv == lv && CAT[k].p).map(k => CAT[k].n);
  modal('Subiu de nível!', '<div style="text-align:center"><div style="font-size:54px;line-height:1">⭐</div><div style="margin:4px 0;font-size:30px;font-weight:700;color:#a35c00">nível ' + lv + '</div><p>+2 grana · +' + lv * 25 + ' moedas' + (maxFunc(lv) > maxFunc(lv - 1) ? ' · <b>vaga pra mais 1 garçom</b>' : '') + '</p>' + (novas.length ? '<p>📖 receita nova: <b>' + novas.map(esc).join(', ') + '</b></p>' : '') + (itens.length ? '<p>🏪 na loja: ' + itens.map(esc).join(', ') + '</p>' : '') + (EXP[S.N] && EXP[S.N].lv == lv ? '<p>📐 já dá pra expandir o salão</p>' : '') + '<button class="gbtn" data-a="ok">bora</button></div>', a => { if (a == 'ok') closeM(); });
}
function enquantoFora(r) {
  const prontos = S.it.filter(o => CAT[o.k].tp == 'fogao' && estFogao(o) == 'pronto').length, estr = S.it.filter(o => CAT[o.k].tp == 'fogao' && estFogao(o) == 'estragou').length;
  modal('Enquanto tu tava fora', '<p>Tu sumiu por <b>' + fmtT(r.gap) + '</b>.</p><div class="kv"><div><b>' + fmt(r.serv) + '</b><span>clientes atendidos</span></div><div><b>' + fmt(r.ganho) + '</b><span>moedas faturadas</span></div><div><b>' + prontos + '</b><span>fogão com comida pronta</span></div><div><b>' + estr + '</b><span>comida que estragou</span></div></div>' + (r.hum < -1 ? '<p style="color:#c0392b">Acabou a comida e uns cliente foram embora puto. O humor caiu ' + Math.round(-r.hum) + '.</p>' : '') + S.log.slice(0, Math.min(6, S.unread)).map(l => '<div class="log ' + l.k + '"><time>' + ago(l.t) + '</time>' + esc(l.msg) + '</div>').join('') + '<div style="text-align:center;margin-top:10px"><button class="gbtn" data-a="ok">abrir o café</button></div>', a => { if (a == 'ok') closeM(); });
}
