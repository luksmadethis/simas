/* ================= tela: câmera, fundo, desenho por quadro, mouse/toque ================= */
const cv = $('#cv'), ctx = cv.getContext('2d');
const W0 = 1024, H0 = 600;
let K = 1, ESC = 1;            // K = resolução do canvas; ESC = escala do palco na janela
const cam = { x: 512, y: 300, z: 1 };
function ajustaTela() {
  const st = $('#stage'), wr = $('#wrap'), w = innerWidth, h = innerHeight;
  ESC = Math.min(w / 1024, h / 730); st.style.transform = 'scale(' + ESC + ')'; wr.style.width = 1024 * ESC + 'px'; wr.style.height = 730 * ESC + 'px'; wr.style.marginTop = Math.max(0, (h - 730 * ESC) / 2) + 'px';
  K = Math.min(2.5, Math.max(1, (devicePixelRatio || 1) * ESC)); cv.width = Math.round(W0 * K); cv.height = Math.round(H0 * K);
}
function centraliza() { const N = V.N; cam.z = clamp(Math.min(W0 / (N * TW + 160), (H0 - 150) / (N * TH + WH + 40)), .45, 1.7); cam.x = W0 / 2; cam.y = (H0 + 10) / 2 - ((N * TH - WH) / 2) * cam.z; }
const mundo = (sx, sy) => [(sx - cam.x) / cam.z, (sy - cam.y) / cam.z];
const tela = (wx, wy) => [wx * cam.z + cam.x, wy * cam.z + cam.y];
function tileEm(sx, sy) { const [wx, wy] = mundo(sx, sy); return [Math.floor((wy / 16 + wx / 32) / 2), Math.floor((wy / 16 - wx / 32) / 2)]; }

/* ---------- fundo guardado em imagem (só refaz quando muda o café) ---------- */
let BGO = null, BGR = null, bgKey = '';
const BS = 2;
function novoCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function montaFundo() {
  const F = V, N = F.N, key = N + F.piso + F.par + (VIS ? 'v' : '');
  if (key == bgKey) return; bgKey = key;
  const M = 7, ox = (N + M * 2) * 32 + 20, oy = M * 32 + 30, w = ox * 2, h = (N * 2 + M * 2) * 16 + oy + 20;
  // lá fora: grama, calçada, rua
  BGO = { c: novoCanvas(w * BS, h * BS), ox, oy, w, h };
  let c = BGO.c.getContext('2d'); c.scale(BS, BS); c.translate(ox, oy);
  for (let y = -M; y < N + M; y++) for (let x = -M; x < N + M; x++) {
    let cor;
    const fora = x < 0 || y < 0 || x >= N || y >= N;
    if (!fora) continue;
    if (y <= -4 && y >= -6) cor = (y == -5 ? '#55565c' : '#5d5e64');
    else if (y == -3 || y == -7) cor = '#b8b4ac';
    else if ((x >= -2 && x < N + 2 && y >= -2 && y < N + 2)) cor = (x + y) % 2 ? '#d9d2c4' : '#cfc7b8';
    else cor = (x * 7 + y * 13) % 5 == 0 ? '#86bb5f' : (x + y) % 2 ? '#8fc36a' : '#8abf65';
    poly(c, [P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)], cor);
  }
  // faixa da rua
  c.strokeStyle = '#f2e6a0'; c.lineWidth = 3; c.setLineDash([16, 14]); let a = P(-M, -4.5), b = P(N + M, -4.5); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]);
  // faixa de pedestre na frente da porta
  for (let i = 0; i < 6; i++) poly(c, [P(PORTA_X + .05 + i * .16, -6), P(PORTA_X + .13 + i * .16, -6), P(PORTA_X + .13 + i * .16, -3), P(PORTA_X + .05 + i * .16, -3)], 'rgba(255,255,255,.75)');
  // canteiros e árvores (só atrás das paredes, pra não tampar nada)
  for (const [x, y] of [[-3, 1], [-3, 4], [-3, N - 2], [N - 2, -2.6], [0, -2.6]]) arvore(c, x, y);
  for (let x = -M + 1; x < N + M; x += 4) poste(c, x, -2.6);
  // salão: piso e paredes
  BGR = { c: novoCanvas(w * BS, h * BS), ox, oy };
  c = BGR.c.getContext('2d'); c.scale(BS, BS); c.translate(ox, oy);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) tilePiso(c, x, y, F.piso, 0);
  // sombra da parede no chão
  c.fillStyle = 'rgba(0,0,0,.1)'; c.beginPath(); a = P(0, 0); c.moveTo(a[0], a[1]); b = P(N, 0); c.lineTo(b[0], b[1]); b = P(N, .35); c.lineTo(b[0], b[1]); b = P(.35, .35); c.lineTo(b[0], b[1]); b = P(.35, N); c.lineTo(b[0], b[1]); b = P(0, N); c.lineTo(b[0], b[1]); c.fill();
  // topo grosso das paredes
  poly(c, [P(-.18, -.18, WH), P(N, -.18, WH), P(N, 0, WH), P(0, 0, WH), P(0, N, WH), P(-.18, N, WH)], '#5a3a24');
  for (let i = 0; i < N; i++) { segPar(c, 'x', i, F.par); if (i % 3 == 1) janela(c, 'x', i); }
  for (let i = 0; i < N; i++) { segPar(c, 'y', i, F.par); if (i == PORTA_X) porta(c, i); else if (i % 3 == 1 && Math.abs(i - PORTA_X) > 1) janela(c, 'y', i); }
  poly(c, [P(N, -.18, 0), P(N, 0, 0), P(N, 0, WH), P(N, -.18, WH)], '#7a5236');
  poly(c, [P(-.18, N, 0), P(0, N, 0), P(0, N, WH), P(-.18, N, WH)], '#6a4630');
  // nome do café pintado na parede da esquerda
  const nome = (VIS ? VIS.f.nc : S.nc) || 'SimasCafé';
  c.save(); const pp = P(0, N * .55, 96); c.translate(pp[0], pp[1]); c.transform(1, -.5, 0, 1, 0, 0); c.font = '700 13px Fredoka,sans-serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(90,40,10,.75)'; c.fillText(nome.slice(0, 26), 0, 0); c.restore();
}
function arvore(c, x, y) { const m = P(x + .5, y + .5); ell(c, m[0], m[1], 16, 7, 'rgba(0,0,0,.18)'); rr(c, m[0] - 3, m[1] - 30, 6, 30, 2, '#7a4a24'); ell(c, m[0], m[1] - 44, 22, 19, '#3f8f34'); ell(c, m[0] - 8, m[1] - 50, 13, 11, '#4fa842'); ell(c, m[0] + 9, m[1] - 40, 12, 10, '#357d2c'); }
function poste(c, x, y) { const m = P(x + .5, y + .5); rr(c, m[0] - 1.6, m[1] - 64, 3.2, 64, 1, '#3a3a40'); rr(c, m[0] - 1.6, m[1] - 66, 14, 3, 1, '#3a3a40'); ell(c, m[0] + 12, m[1] - 61, 5, 2.4, '#fff3b0'); }

/* ---------- carros e gente passando na rua (enfeite) ---------- */
const RUA = [];
function tickRua(dt) {
  if (Math.random() < dt / 3500) { const vai = Math.random() < .5; RUA.push({ tp: Math.random() < .55 ? 'carro' : 'pe', x: vai ? -7 : V.N + 7, y: Math.random() < .5 ? -4.9 : -4.1, v: (vai ? 1 : -1) * rnd(1.2, 3.4), cor: pick(['#e74c3c', '#3498db', '#f1c40f', '#ecf0f1', '#2c3e50', '#9b59b6', '#27ae60']), L: lookAleat() }); const u = RUA[RUA.length - 1]; if (u.tp == 'pe') { u.y = Math.random() < .5 ? -2.5 : -7.4; u.v = Math.sign(u.v) * rnd(.8, 1.3); } }
  for (let i = RUA.length - 1; i >= 0; i--) { const u = RUA[i]; u.x += u.v * dt / 1000; if (u.x < -9 || u.x > V.N + 9) RUA.splice(i, 1); }
}
function carro(c, u, t) {
  const x = u.x, y = u.y, d = Math.sign(u.v);
  box(c, x - .6, y - .3, x + .6, y + .3, 4, 14, u.cor);
  box(c, x - .3 + d * .05, y - .26, x + .25 + d * .05, y + .26, 14, 24, shade(u.cor, .1));
  poly(c, [P(x - .25 + d * .05, y + .26, 15), P(x + .2 + d * .05, y + .26, 15), P(x + .2 + d * .05, y + .26, 22), P(x - .25 + d * .05, y + .26, 22)], '#9fd0ef');
  for (const [a, b] of [[-.4, .3], [.4, .3]]) { const p = P(x + a, y + b, 4); ell(c, p[0], p[1], 5, 4, '#1a1a1a'); }
}

/* ---------- desenho do quadro ---------- */
let hov = null, colocando = null; // colocando = {k, it (se movendo), x, y}
function frame(t) {
  const c = ctx; c.setTransform(K, 0, 0, K, 0, 0);
  c.fillStyle = '#8fc36a'; c.fillRect(0, 0, W0, H0);
  montaFundo();
  c.setTransform(K * cam.z, 0, 0, K * cam.z, K * cam.x, K * cam.y);
  c.imageSmoothingQuality = 'high';
  c.drawImage(BGO.c, -BGO.ox, -BGO.oy, BGO.w, BGO.h);
  // rua
  for (const u of RUA) { if (u.tp == 'carro') carro(c, u, t); else { const p = P(u.x + .5, u.y + .5); pessoa(c, p[0], p[1], u.L, u.v > 0 ? 3 : 1, t, 'anda', { seed: u.x }); } }
  c.drawImage(BGR.c, -BGR.ox, -BGR.oy, BGO.w, BGO.h);
  const F = V; mapa(F);
  // tapetes
  for (const o of F.it) if (CAT[o.k].chao && o !== (colocando && colocando.it)) { DECO[o.k](c, o.x, o.y, t); }
  // tudo em ordem de profundidade
  const L = [];
  for (const o of F.it) { if (CAT[o.k].chao || (colocando && o === colocando.it)) continue; L.push({ k: o.x + o.y + 1, f: () => dItem(c, o, t, F) }); if (CAT[o.k].tp == 'cad') { const d = dirCad(o, F); if (encostoNaFrente(d)) L.push({ k: o.x + o.y + 1.03, f: () => dCadEncosto(c, o, d) }); } }
  for (const e of ENT) {
    const sent = e.tp == 'cli' && (e.st == 'espera' || e.st == 'come') && e.cad;
    const k = sent ? e.cad.x + e.cad.y + 1.01 : e.cx + e.cy + .02;
    L.push({ k, f: () => { const p = sent ? P(e.cad.x + .5, e.cad.y + .5) : P(e.cx, e.cy); pessoa(c, p[0], p[1], e.L, e.dir, t, sent ? 'senta' : (e.path.length ? 'anda' : 'parado'), { seed: e.seed, alpha: e.alpha, leva: e.leva, mexe: e.mexe, cara: e.raiva || (e.st == 'espera' && now() - e.tW > 30e3) ? -1 : 0, come: e.st == 'come' }); if (e.st == 'come' && e.comida && e.cad) { const o = dirCad(e.cad, F), ds = D4[o < 0 ? 0 : o], q = P(e.cad.x + .5 + ds[0] * .62, e.cad.y + .5 + ds[1] * .62, 26); comida(c, e.comida, q[0], q[1], .55); } } });
  }
  if (colocando && colocando.x != null) { const o = Object.assign({}, colocando.it || { k: colocando.k, i: -1 }, { x: colocando.x, y: colocando.y }); if (!CAT[o.k].chao) L.push({ k: o.x + o.y + 1.05, f: () => { c.globalAlpha = .75; dItem(c, o, t, F); c.globalAlpha = 1; } }); }
  L.sort((a, b) => a.k - b.k); for (const d of L) d.f();
  // marcação do tile (decorar)
  if (colocando && colocando.x != null) { const ok = colocando.ok; poly(c, [P(colocando.x, colocando.y, 1), P(colocando.x + 1, colocando.y, 1), P(colocando.x + 1, colocando.y + 1, 1), P(colocando.x, colocando.y + 1, 1)], ok ? 'rgba(60,220,90,.35)' : 'rgba(240,60,50,.4)', ok ? '#2a9a3a' : '#c0392b'); if (CAT[colocando.k].chao) { c.globalAlpha = .7; DECO[colocando.k](c, colocando.x, colocando.y, t); c.globalAlpha = 1; } }
  if (hov && hov.it && !colocando) { const o = hov.it; c.lineWidth = 2 / cam.z; poly(c, [P(o.x, o.y, 1), P(o.x + 1, o.y, 1), P(o.x + 1, o.y + 1, 1), P(o.x, o.y + 1, 1)], 'rgba(255,230,80,.25)', '#ffd23a'); }
  // por cima: barrinhas, balões, nomes (em coordenada de tela, tamanho fixo)
  c.setTransform(K, 0, 0, K, 0, 0);
  overlay(c, t, F);
}
function balao(c, x, y, s, cor) {
  c.font = '600 12px Fredoka,sans-serif'; const w = Math.min(190, c.measureText(s).width + 16), linhas = quebra(c, s, 174), h = 8 + linhas.length * 14;
  const bx = x - w / 2, by = y - h - 8;
  rr(c, bx, by, w, h, 8, cor || '#fff'); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.stroke();
  c.fillStyle = cor || '#fff'; c.beginPath(); c.moveTo(x - 5, by + h - .5); c.lineTo(x, by + h + 7); c.lineTo(x + 5, by + h - .5); c.fill();
  c.fillStyle = '#3a2a20'; c.textAlign = 'center'; linhas.forEach((l, i) => c.fillText(l, x, by + 16 + i * 14));
}
function quebra(c, s, max) { const ws = s.split(' '), L = []; let l = ''; for (const w of ws) { const tt = l ? l + ' ' + w : w; if (c.measureText(tt).width > max && l) { L.push(l); l = w; } else l = tt; } if (l) L.push(l); return L.slice(0, 3); }
function etiqueta(c, x, y, s, fundo, cor) { c.font = '600 11px Fredoka,sans-serif'; const w = c.measureText(s).width + 10; rr(c, x - w / 2, y - 9, w, 16, 8, fundo || 'rgba(40,20,8,.75)'); c.fillStyle = cor || '#fff'; c.textAlign = 'center'; c.fillText(s, x, y + 3); }
function overlay(c, t, F) {
  const z = cam.z;
  for (const o of F.it) {
    const C = CAT[o.k];
    if (C.tp == 'fogao' && !MODO_CAPA) {
      const st = estFogao(o), [sx, sy] = tela(...P(o.x + .5, o.y + .5, 78));
      if (st == 'coz') { const d = durDe(o), e = now() - o.s.t, k = clamp(e / d, 0, 1); rr(c, sx - 30, sy - 7, 60, 14, 7, 'rgba(40,20,8,.8)'); rr(c, sx - 28, sy - 5, 56 * k, 10, 5, '#5fd35a'); c.font = '600 10.5px Fredoka,sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(fmtT(d - e), sx, sy + 3.5); }
      else if (st == 'prep') etiqueta(c, sx, sy, '🔪 preparando', '#fff3c4', '#7a4a00');
      else if (st == 'pronto') { const b = Math.abs(Math.sin(t / 260)) * 4; etiqueta(c, sx, sy - b, VIS ? '✅ ' + REC[o.s.r].n.split(' ')[0] + ' pronta' : '✅ pronto! clica', '#3cb34a'); }
      else if (st == 'estragou') etiqueta(c, sx, sy, '🤢 estragou', '#c0392b');
      if (o._fila && st != 'prep') etiqueta(c, sx + 26, sy - 22, '⏳', '#fff', '#333');
    } else if (C.tp == 'balcao' && o.f && o.f.q > 0) { const [sx, sy] = tela(...P(o.x + .5, o.y + .5, 58)); etiqueta(c, sx, sy, '×' + o.f.q, 'rgba(255,255,255,.92)', '#7a3d10'); }
  }
  for (const e of ENT) {
    const sent = e.tp == 'cli' && (e.st == 'espera' || e.st == 'come') && e.cad, p = sent ? P(e.cad.x + .5, e.cad.y + .5, 74) : P(e.cx, e.cy, 62), [sx, sy] = tela(...p);
    if (e.alpha < .5) continue;
    if (e.tp == 'cli' && e.st == 'espera' && !e.fala) { const w = clamp((now() - e.tW) / 70e3, 0, 1); c.beginPath(); c.arc(sx, sy - 6, 9, 0, 7); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(sx, sy - 6); c.arc(sx, sy - 6, 7, -Math.PI / 2, -Math.PI / 2 + (1 - w) * Math.PI * 2); c.fillStyle = w < .5 ? '#5fd35a' : w < .8 ? '#f2b33a' : '#e0533c'; c.fill(); }
    if (e.nome && (e.tp != 'cli' || hov && hov.e === e || e.fr)) etiqueta(c, sx, sy + 12 * z + 6, e.nome, e.tp == 'chef' ? 'rgba(160,80,0,.85)' : e.tp == 'gar' ? 'rgba(30,90,170,.85)' : 'rgba(120,30,140,.85)');
    if (e.fala) balao(c, sx, sy - 14, e.fala.s, e.gk == 'sibito' ? '#ffe3d9' : '#fff');
  }
  const tt = performance.now();
  for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i], k = (tt - f.t0) / 1400; if (k >= 1) { FX.splice(i, 1); continue; } const [sx, sy] = tela(f.x, f.y - k * 40); c.globalAlpha = 1 - k * k; c.font = '700 15px Fredoka,sans-serif'; c.textAlign = 'center'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(60,30,5,.85)'; c.strokeText(f.s, sx, sy); c.fillStyle = f.cor; c.fillText(f.s, sx, sy); c.globalAlpha = 1; }
}

/* ---------- mouse e toque ---------- */
const PTR = new Map(); let arrasto = null, pinca = null;
function ptTela(ev) { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * W0 / r.width, (ev.clientY - r.top) * H0 / r.height]; }
function itemNoPonto(sx, sy) {
  const F = V; const [wx, wy] = mundo(sx, sy); let best = null;
  for (const o of F.it) {
    const m = P(o.x + .5, o.y + .5, 0), tp = CAT[o.k].tp, h = tp == 'fogao' ? 56 : tp == 'balcao' ? 46 : tp == 'mesa' ? 34 : tp == 'cad' ? 40 : CAT[o.k].chao ? 4 : 64;
    const dx = Math.abs(wx - m[0]), dy = wy - m[1];
    const noLosango = Math.abs(dx) / 32 + Math.abs(dy) / 16 <= 1, emPe = dx < 26 && dy < 6 && dy > -h - 10;
    if (noLosango || emPe) { const k = o.x + o.y + (CAT[o.k].chao ? -50 : 0); if (!best || k > best.k) best = { o, k }; }
  }
  return best ? best.o : null;
}
function genteNoPonto(sx, sy) { const [wx, wy] = mundo(sx, sy); let best = null; for (const e of ENT) { const sent = e.tp == 'cli' && e.cad && (e.st == 'espera' || e.st == 'come'), m = sent ? P(e.cad.x + .5, e.cad.y + .5, 12) : P(e.cx, e.cy); if (Math.abs(wx - m[0]) < 12 && wy < m[1] + 2 && wy > m[1] - 56) { const k = e.cx + e.cy; if (!best || k > best.k) best = { e, k }; } } return best ? best.e : null; }
cv.addEventListener('pointerdown', ev => { cv.setPointerCapture(ev.pointerId); PTR.set(ev.pointerId, ptTela(ev)); escondePop(); if (PTR.size == 2) { const [a, b] = [...PTR.values()]; pinca = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cam.z }; arrasto = null; } else { const p = ptTela(ev); arrasto = { x: p[0], y: p[1], cx: cam.x, cy: cam.y, mov: 0 }; } });
cv.addEventListener('pointermove', ev => {
  const p = ptTela(ev); if (PTR.has(ev.pointerId)) PTR.set(ev.pointerId, p);
  if (pinca && PTR.size == 2) { const [a, b] = [...PTR.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomEm((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, pinca.z * d / pinca.d); return; }
  if (arrasto) { const dx = p[0] - arrasto.x, dy = p[1] - arrasto.y; if (Math.hypot(dx, dy) > 7) arrasto.mov = 1; if (arrasto.mov && !(colocando && ev.pointerType != 'mouse' && colocando.x != null && false)) { cam.x = arrasto.cx + dx; cam.y = arrasto.cy + dy; limitaCam(); } }
  mira(p[0], p[1]);
});
function fimPtr(ev) { const tinha = PTR.has(ev.pointerId); PTR.delete(ev.pointerId); if (PTR.size < 2) pinca = null; if (!tinha) return; if (arrasto && !arrasto.mov && PTR.size == 0) { const p = ptTela(ev); mira(p[0], p[1]); clique(p[0], p[1]); } if (PTR.size == 0) arrasto = null; }
cv.addEventListener('pointerup', fimPtr); cv.addEventListener('pointercancel', ev => { PTR.delete(ev.pointerId); arrasto = null; pinca = null; });
cv.addEventListener('pointerleave', () => { if (!PTR.size) { hov = null; cv.style.cursor = 'default'; } });
cv.addEventListener('wheel', ev => { ev.preventDefault(); const p = ptTela(ev); zoomEm(p[0], p[1], cam.z * (ev.deltaY < 0 ? 1.12 : 1 / 1.12)); }, { passive: false });
function zoomEm(sx, sy, z) { z = clamp(z, .4, 2.2); const [wx, wy] = mundo(sx, sy); cam.z = z; cam.x = sx - wx * z; cam.y = sy - wy * z; limitaCam(); }
function limitaCam() { const N = V.N, w = N * 32 * cam.z, cx0 = W0 / 2, cy0 = H0 / 2 - (N * 16 - WH / 2) * cam.z; cam.x = clamp(cam.x, cx0 - w - 100, cx0 + w + 100); cam.y = clamp(cam.y, cy0 - N * 16 * cam.z - 120, cy0 + N * 16 * cam.z + 120); }
function mira(sx, sy) {
  if (colocando) { const [x, y] = tileEm(sx, sy); colocando.x = x; colocando.y = y; colocando.ok = podeColocar(colocando, x, y); cv.style.cursor = colocando.ok ? 'pointer' : 'not-allowed'; return; }
  const e = genteNoPonto(sx, sy), o = e ? null : itemNoPonto(sx, sy);
  hov = e ? { e } : o ? { it: o } : null;
  cv.style.cursor = hov && (o && !VIS && ['fogao', 'balcao'].includes(CAT[o.k].tp) || modoDeco && o || VIS && o && ['fogao', 'balcao'].includes(CAT[o.k].tp) || e) ? 'pointer' : 'default';
}
