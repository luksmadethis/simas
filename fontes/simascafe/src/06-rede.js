/* ================= rede: conta, save na nuvem, galera, visitas ================= */
const FB_CFG = { apiKey: "AIzaSyA0G_qSK5eEVzGnLskGS8leXCwC7XNzK0A", authDomain: "simasfitness2.firebaseapp.com", projectId: "simasfitness2", storageBucket: "simasfitness2.firebasestorage.app", messagingSenderId: "1068623437415", appId: "1:1068623437415:web:63ccdb065e991452563ec2" };
const MODO_CAPA = /[?&](capa|icone)\b/.test(location.search);
let NET = null;
try { if (!MODO_CAPA && window.firebase && firebase.initializeApp) { const app = firebase.apps.find(a => a.name == 'cafe') || firebase.initializeApp(FB_CFG, 'cafe'); NET = { au: app.auth(), fs: app.firestore(), uid: null, PL: [], proc: new Set(), un: null }; } } catch (e) { NET = null; }
const ON = !!NET;
const chave = n => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
const emailDe = n => chave(n) + '@simascafe.ofisimas.app', senhaDe = p => 'caf-' + p + '-simas';
const semTemp = (k, v) => k && k[0] == '_' ? undefined : v;
const G_MAX = 1, A_MAX = 3, R_MAX = 2, A_DIA = 15, R_DIA = 8;

let lastPush = 0, pushT = null;
function push(force) {
  if (!ON || !NET.uid || !S || !S.nome) return; const w = 4000 - (now() - lastPush);
  if (w > 0 && !force) { clearTimeout(pushT); pushT = setTimeout(push, w); return; }
  lastPush = now(); if (!VIS) S.last = now();
  NET.fs.collection('cafe').doc(NET.uid).set({ nick: S.nome, chave: chave(S.nome), nc: (S.nc || '').slice(0, 24), d: JSON.stringify(S, semTemp), lv: S.lv, hum: Math.round(S.hum), t: now(), lk: JSON.stringify(S.look) }).catch(e => console.warn('save', e));
}
setInterval(() => { if (!S || MODO_CAPA) return; if (!VIS) S.last = now(); if (!dirty) return; dirty = 0; if (ON) push(); else try { localStorage.setItem(KEY, JSON.stringify(S, semTemp)); } catch (e) { } }, 1000);
setInterval(() => { if (S && !ON && !MODO_CAPA) try { S.last = now(); localStorage.setItem(KEY, JSON.stringify(S, semTemp)); } catch (e) { } }, 5000);

/* ---------- a galera ---------- */
const online = f => f.t && now() - f.t < 90e3;
function lista() { const L = ON ? NET.PL : FAKE; return [...L].sort((a, b) => (online(b) - online(a)) || (b.lv - a.lv)); }
let plT = 0;
async function carregaPL() {
  if (!ON || !NET.uid || now() - plT < 5000) return; plT = now();
  try { const q = await NET.fs.collection('cafe').get(); const L = []; q.forEach(doc => { if (doc.id == NET.uid) return; const x = doc.data(); if (!x.nick) return; let look = null; try { look = JSON.parse(x.lk || 'null'); } catch (e) { } L.push({ uid: doc.id, n: x.nick, nc: x.nc || 'Café do ' + x.nick, lv: x.lv || 1, hum: x.hum || 50, t: x.t || 0, look: Object.assign({}, LOOK0, look || {}) }); }); NET.PL = L;
    // atualiza a cara dos amigos contratados
    let mud = 0; for (const f of S.func) if (f.uid) { const p = L.find(x => x.uid == f.uid); if (p && JSON.stringify(p.look) != JSON.stringify(f.look)) { f.look = p.look; f.n = p.n; mud = 1; } } if (mud && !VIS) { save(); refazGarcons(); }
    strip(); } catch (e) { console.warn('lista', e); }
}
function strip() {
  const L = lista(), eu = '<button class="fc' + (VIS ? '' : ' cur') + '" data-f=""><img src="' + retrato(S.look) + '" alt=""><span class="lv">' + S.lv + '</span><span class="fn">' + esc(S.nome || 'Eu') + '</span><span class="sub">teu café</span></button>';
  $('#fcards').innerHTML = eu + L.map(f => '<button class="fc' + (VIS && VIS.f.uid == f.uid ? ' cur' : '') + '" data-f="' + esc(f.uid) + '" title="' + esc(f.nc) + (online(f) ? ' · jogando agora' : f.t ? ' · visto ' + ago(f.t) : '') + '">' + (online(f) ? '<span class="ol"></span>' : '') + '<img src="' + retrato(f.look) + '" alt=""><span class="lv">' + f.lv + '</span><span class="fn">' + esc(f.n) + '</span><span class="sub">' + (S.d.g[f.uid] ? 'já deu gorjeta' : 'visitar') + '</span></button>').join('') + (!L.length ? '<div class="fc vz">ninguém mais tem café ainda.<br>manda o link pra galera!</div>' : '');
  $('#fcards').querySelectorAll('.fc[data-f]').forEach(b => b.onclick = () => { sfx.click(); const id = b.dataset.f; if (!id) { if (VIS) voltaCasa(); return; } const f = L.find(x => x.uid == id); if (f) visita(f); });
}
$('#aL').onclick = () => $('#fcards').scrollBy({ left: -276 }); $('#aR').onclick = () => $('#fcards').scrollBy({ left: 276 });
function galera() {
  if (ON) carregaPL(); const L = lista();
  modal(ON ? 'Galera do SimasCafé' : 'Galera', L.length ? L.map(f => '<div class="row"><img class="a" src="' + retrato(f.look) + '" alt=""><div class="grow"><b>' + esc(f.n) + '</b> · nível ' + f.lv + (online(f) ? ' <span style="color:#2a9a2a;font-size:12px;font-weight:600">● jogando agora</span>' : '') + '<div class="sub">' + esc(f.nc) + ' · humor ' + f.hum + (ON && f.t && !online(f) ? ' · visto ' + ago(f.t) : '') + '</div></div><button class="gbtn sm a" data-a="v:' + esc(f.uid) + '">visitar</button></div>').join('') : '<p>Ninguém mais tem café ainda. Manda o link pra galera: quem criar conta aparece aqui sozinho.</p>', a => { if (a.startsWith('v:')) { const f = L.find(x => x.uid == a.slice(2)); if (f) { closeM(); visita(f); } } });
}

/* ---------- visitar ---------- */
async function visita(f) {
  if (modoDeco) saiDeco(); escondePop();
  let F = null;
  if (ON) { try { const d = await NET.fs.collection('cafe').doc(f.uid).get(); if (!d.exists) { toast('esse café sumiu'); return; } F = norm(JSON.parse(d.data().d)); } catch (e) { toast('não deu pra abrir o café dele'); return; } }
  else F = f.F;
  if (NET && NET.un) { NET.un(); NET.un = null; }
  if (!VIS) S.last = now();
  VIS = { f, S: F }; daily(); S.st.visit++; save(); trocaVista(); sfx.click();
  if (ON) NET.un = NET.fs.collection('cafe').doc(f.uid).onSnapshot(d => { if (!VIS || VIS.f !== f || !d.exists) return; try { atualizaVisita(norm(JSON.parse(d.data().d))); } catch (e) { } }, () => { });
  checaMis();
}
function atualizaVisita(F2) {
  const F = VIS.S, mesmo = F.N == F2.N && F.it.length == F2.it.length && F2.it.every(o => { const a = F.it.find(x => x.i == o.i); return a && a.x == o.x && a.y == o.y && a.k == o.k; }) && F.piso == F2.piso && F.par == F2.par;
  if (!mesmo) { VIS.S = F2; trocaVista(); return; }
  for (const o of F2.it) { const a = F.it.find(x => x.i == o.i); a.s = o.s; a.f = o.f; }
  F.hum = F2.hum; F.func = F2.func; hud();
}
function voltaCasa() { if (NET && NET.un) { NET.un(); NET.un = null; } VIS = null; const r = simFora(now() - S.last); S.last = now(); save(); trocaVista(); if (r && r.serv) toast('enquanto tu tava fora: ' + r.serv + ' clientes atendidos, +' + fmt(r.ganho) + ' moedas'); }
function trocaVista() { V = VIS ? VIS.S : S; bgKey = ''; mapa(V); centraliza(); montaGente(); RUA.length = 0; tools(); hud(); faixa(); strip(); }
function faixa() {
  const fx = $('#faixa'); if (!VIS) { if (!modoDeco) fx.classList.add('hide'); return; }
  const f = VIS.f, u = f.uid; daily();
  const gj = S.d.g[u] || 0, aj = S.d.a[u] || 0, rb = S.d.r[u] || 0;
  fx.classList.remove('hide');
  fx.innerHTML = '<img src="' + retrato(f.look) + '" style="width:40px;height:40px;border-radius:8px" alt=""><span>café do <b>' + esc(f.n) + '</b><br><span class="hint">ajuda ' + aj + '/' + A_MAX + ' · roubo ' + rb + '/' + R_MAX + ' · clica no fogão pra ajudar e no balcão pra roubar</span></span><button class="gbtn sm v" id="vGo"' + (gj ? ' disabled' : '') + '>' + (gj ? 'gorjeta dada' : '💰 gorjeta') + '</button><button class="gbtn sm a" id="vRec">✍️ recado</button><button class="gbtn sm o" id="vVolta">🏠 voltar</button>';
  $('#vVolta').onclick = () => { sfx.click(); voltaCasa(); };
  $('#vGo').onclick = () => { if (S.d.g[u]) return; S.d.g[u] = 1; S.st.gorj++; S.c += 10; addXp(8); manda(f, 'gorjeta', { qtd: 20 }); sfx.coin(); toast('deu 20 de gorjeta pro ' + f.n + ' (+10 moedas, +8 XP pra ti)'); save(); hud(); faixa(); strip(); checaMis(); };
  $('#vRec').onclick = () => { modal('Recado pro ' + f.n, '<p>Escreve um recado (aparece nas notícias do café dele).</p><div style="display:flex;gap:6px"><input class="tx" id="rTx" maxlength="120" placeholder="teu café é uma bosta mas o pão de queijo é bom" aria-label="recado"><button class="gbtn" data-a="m">mandar</button></div>', a => { const m = $('#rTx').value.trim(); if (!m) return; manda(f, 'recado', { msg: m.slice(0, 120) }); toast('recado mandado'); closeM(); }); setTimeout(() => $('#rTx') && $('#rTx').focus(), 50); };
}
function cliqueVisita(o, sx, sy) {
  const C = CAT[o.k], f = VIS.f, u = f.uid; daily();
  if (C.tp == 'fogao' && estFogao(o) == 'coz') {
    const pode = (S.d.a[u] || 0) < A_MAX && S.d.tot.a < A_DIA, falta = durDe(o) - (now() - o.s.t), min = Math.round(clamp(durDe(o) * .1 / MIN, 2, 30));
    pop(sx, sy, '<b>' + esc(REC[o.s.r].n) + '</b><div class="hint">falta ' + fmtT(falta) + '. ajuda a mexer e adianta ' + min + ' min</div><div class="pb"><button class="gbtn sm v" data-a="aj"' + (pode ? '' : ' disabled') + '>dar uma mão (+5 moedas)</button></div>', a => {
      if (a != 'aj' || !pode) return; S.d.a[u] = (S.d.a[u] || 0) + 1; S.d.tot.a++; S.st.ajuda++; o.s.t -= min * MIN; S.c += 5; addXp(5); manda(f, 'ajuda', { k: String(o.i), qtd: min }); fx(o.x + .5, o.y + .5, '-' + min + ' min', '#7fe0ff'); sfx.cook(); save(); hud(); faixa();
    });
  } else if (C.tp == 'balcao' && o.f && o.f.q > 0) {
    const pode = (S.d.r[u] || 0) < R_MAX && S.d.tot.r < R_DIA, temSib = (VIS.S.func || []).some(x => x.k == 'sibito');
    pop(sx, sy, '<b>' + esc(REC[o.f.r].n) + '</b><div class="hint">' + o.f.q + ' porções.' + (temSib ? ' a Sibito trabalha aqui, cuidado' : '') + '</div><div class="pb"><button class="gbtn sm r" data-a="rb"' + (pode ? '' : ' disabled') + '>roubar uma (' + REC[o.f.r].p + ' moedas)</button></div>', a => {
      if (a != 'rb' || !pode) return; S.d.r[u] = (S.d.r[u] || 0) + 1; S.d.tot.r++;
      if (temSib && Math.random() < .35) { const multa = 15; S.c = Math.max(0, S.c - multa); manda(f, 'xingo', { qtd: multa }); const sib = ENT.find(e => e.gk == 'sibito'); if (sib) fala(sib, 'TÁ ROUBANDO PORRA?? PAGA AÍ ' + multa + ' CARALHO', 4500); sfx.xingo(); toast('a Sibito te pegou roubando e cobrou ' + multa + ' moedas'); }
      else { const v = REC[o.f.r].p; S.c += v; S.st.roubo++; addXp(2); o.f.q--; if (o.f.q <= 0) o.f = null; manda(f, 'roubo', { k: String(o.i), qtd: 1 }); fx(o.x + .5, o.y + .5, '+' + v, '#ffd23a'); sfx.coin(); }
      save(); hud(); faixa();
    });
  } else pop(sx, sy, '<b>' + esc(C.n) + '</b>' + (C.tp == 'fogao' ? '<div class="hint">' + (estFogao(o) == 'vazio' ? 'fogão parado' : estFogao(o) == 'pronto' ? 'comida pronta esperando o dono' : estFogao(o) == 'estragou' ? 'deixou estragar kkkk' : 'o chef tá preparando') + '</div>' : ''));
}
function manda(f, tipo, o) { if (!ON || !f.uid) return; NET.fs.collection('cafeAcao').add({ de: NET.uid, nick: S.nome.slice(0, 16), para: f.uid, tipo, k: (o.k || '').slice(0, 20), qtd: o.qtd | 0, msg: (o.msg || '').slice(0, 120), t: firebase.firestore.FieldValue.serverTimestamp() }).catch(e => console.warn('acao', e)); }
function aplica(a) {
  const nk = a.nick || 'alguém', t = a.t && a.t.toMillis ? a.t.toMillis() : now(), it = a.k ? S.it.find(o => String(o.i) == a.k) : null;
  if (a.tipo == 'gorjeta') { const v = clamp(a.qtd | 0, 0, 20); S.c += v; log(nk + ' passou no teu café e deixou ' + v + ' de gorjeta', 'good', t); }
  else if (a.tipo == 'ajuda') { if (it && it.s && !it.s.prep) it.s.t -= clamp(a.qtd | 0, 0, 30) * MIN; log(nk + ' deu uma mão na cozinha' + (it && it.s ? ' (' + REC[it.s.r].n + ')' : ''), 'good', t); }
  else if (a.tipo == 'roubo') { if (it && it.f && it.f.q > 0) { it.f.q--; if (it.f.q <= 0) it.f = null; } log(nk + ' roubou um salgado do teu balcão, safado', 'bad', t); }
  else if (a.tipo == 'xingo') { const v = clamp(a.qtd | 0, 0, 15); S.c += v; log('a Sibito pegou ' + nk + ' roubando, xingou até a 5ª geração e cobrou ' + v + ' moedas pra ti', 'good', t); }
  else if (a.tipo == 'recado') { S.mural.unshift({ n: nk, m: String(a.msg || '').slice(0, 120), t }); S.mural.length = Math.min(S.mural.length, 30); log(nk + ' deixou um recado: "' + String(a.msg || '').slice(0, 60) + '"', 'info', t); }
  else if (a.tipo == 'contrato') log(nk + ' te contratou como garçom no café dele', 'info', t);
  save(); hud();
  if (!VIS && $('#ov').classList.contains('hide') && a.tipo != 'contrato') toast('📰 ' + S.log[0].msg);
}
function ouveInbox() { NET.fs.collection('cafeAcao').where('para', '==', NET.uid).onSnapshot(q => { q.docChanges().forEach(ch => { if (ch.type != 'added' || NET.proc.has(ch.doc.id)) return; NET.proc.add(ch.doc.id); const id = ch.doc.id; if (!S.proc.includes(id)) { S.proc.push(id); if (S.proc.length > 200) S.proc.splice(0, S.proc.length - 200); aplica(ch.doc.data()); } ch.doc.ref.delete().catch(() => { }); }); }, e => console.warn('inbox', e)); }
function presenca() { if (!ON || !NET.uid || document.hidden) return; NET.fs.collection('jogando').doc('cafe_' + NET.uid).set({ j: 'cafe', t: now() }).catch(() => { }); }

/* ---------- entrar ---------- */
function telaLogin(msg) {
  $('#carr').classList.add('hide');
  modal('SimasCafé ☕', '<p>Entra com teu nick. Teu café fica salvo na nuvem e aparece pra toda a galera que joga.</p><p style="display:flex;gap:8px;flex-wrap:wrap"><input class="tx" id="lNick" maxlength="16" placeholder="nick" autocomplete="username" aria-label="Nick"><input class="tx" id="lPw" type="password" maxlength="40" placeholder="senha" autocomplete="current-password" aria-label="Senha"></p><p id="lErr" class="hint" style="color:#b3261e;min-height:20px">' + (msg || '') + '</p><div style="display:flex;gap:8px"><button class="gbtn" data-a="in">entrar</button><button class="gbtn o" data-a="novo">criar conta</button></div><p class="hint">O nick não muda depois. Senha de pelo menos 4 letras ou números.</p>', async a => {
    const nick = $('#lNick').value.trim(), pw = $('#lPw').value, err = $('#lErr'), k = chave(nick);
    if (k.length < 2 || k.length > 16) { err.textContent = 'nick de 2 a 16 letras/números'; return; } if (pw.length < 4) { err.textContent = 'senha muito curta'; return; }
    if (a == 'novo') { err.textContent = 'abrindo teu café...'; try { const cr = await NET.au.createUserWithEmailAndPassword(emailDe(nick), senhaDe(pw)); if (entrou) return; NET.uid = cr.user.uid; S = norm(null); S.nome = nick.slice(0, 16); S.nc = ('Café do ' + nick).slice(0, 24); entra(true); } catch (x) { err.textContent = x.code == 'auth/email-already-in-use' ? 'esse nick já tem dono, escolhe outro' : 'não deu pra criar (' + (x.code || 'erro') + ')'; } }
    else { err.textContent = 'entrando...'; try { await NET.au.signInWithEmailAndPassword(emailDe(nick), senhaDe(pw)); } catch (x) { err.textContent = /wrong-password|invalid-credential|user-not-found|invalid-login/.test(x.code || '') ? 'nick ou senha errados' : 'não deu pra entrar (' + (x.code || 'erro') + ')'; } }
  }, 1);
  setTimeout(() => { const i = $('#lNick'); if (i) i.focus(); const pw = $('#lPw'); if (pw) pw.onkeydown = e => { if (e.key == 'Enter') mAct('in'); }; }, 50);
}
let entrou = 0;
async function abreConta(u) {
  if (entrou) return; NET.uid = u.uid;
  try { const d = await NET.fs.collection('cafe').doc(u.uid).get(); if (entrou) return; if (d.exists) { S = norm(JSON.parse(d.data().d)); S.nome = d.data().nick || S.nome; return entra(false); } }
  catch (e) { console.warn(e); mLock = 0; return telaLogin('não deu pra carregar teu café, tenta de novo'); }
  S = norm(null); S.nome = (u.email || '').split('@')[0]; S.nc = 'Café do ' + S.nome; entra(true);
}
function entra(novoJ) {
  if (entrou) return; entrou = 1; mLock = 0; closeM(); iniciar(novoJ); push(1); ouveInbox(); carregaPL(); presenca();
  setInterval(carregaPL, 120e3); setInterval(() => { presenca(); push(); }, 25e3);
  addEventListener('visibilitychange', () => { if (document.hidden) push(1); else { carregaPL(); presenca(); } });
  setInterval(checaBuild, 60e3);
}
const meuBuild = (document.querySelector('meta[name=build]') || {}).content;
async function checaBuild() { try { const t = await (await fetch(location.pathname + '?b=' + now(), { cache: 'no-store' })).text(), m = t.match(/<meta name="build" content="(\d+)"/); if (m && meuBuild && m[1] !== meuBuild && $('#ov').classList.contains('hide') && !modoDeco && !VIS) { push(1); setTimeout(() => location.reload(), 900); } } catch (e) { } }
