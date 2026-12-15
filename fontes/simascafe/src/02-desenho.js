/* ================= desenho: isométrico, pessoas, móveis e comida ================= */
const TW = 64, TH = 32, WH = 104;
const P = (x, y, z = 0) => [(x - y) * TW / 2, (x + y) * TH / 2 - z];
function poly(c, pts, fill, stroke) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.stroke(); } }
function shade(hex, f) { // f>0 clareia, f<0 escurece
  let n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
  if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
  return '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
}
function box(c, x0, y0, x1, y1, z0, z1, top, left, right, line) {
  left = left || shade(top, -.18); right = right || shade(top, -.32);
  poly(c, [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], left);
  poly(c, [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], right);
  poly(c, [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], top);
  if (line) { c.lineWidth = 1; poly(c, [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], null, line); }
}
function ell(c, x, y, rx, ry, fill, stroke, lw) { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw || 1; c.strokeStyle = stroke; c.stroke(); } }
function cil(c, x, y, rx, h, cor) { // cilindro em pé, base em (x,y)
  const ry = rx / 2; c.fillStyle = shade(cor, -.25); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI); c.lineTo(x - rx, y - h); c.ellipse(x, y - h, rx, ry, 0, Math.PI, 0, true); c.closePath(); c.fill();
  const g = c.createLinearGradient(x - rx, 0, x + rx, 0); g.addColorStop(0, shade(cor, -.1)); g.addColorStop(.4, shade(cor, .15)); g.addColorStop(1, shade(cor, -.35));
  c.fillStyle = g; c.beginPath(); c.moveTo(x - rx, y); c.ellipse(x, y, rx, ry, 0, Math.PI, 0, true); c.lineTo(x + rx, y - h); c.ellipse(x, y - h, rx, ry, 0, 0, Math.PI, false); c.closePath(); c.fill();
  ell(c, x, y - h, rx, ry, shade(cor, .25));
}
function rr(c, x, y, w, h, r, fill, stroke) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.stroke(); } }

/* ---------------- comida ---------------- */
function prato(c, x, y, r) { ell(c, x, y, r, r * .5, '#e9e4dc'); ell(c, x, y - 1, r * .8, r * .38, '#ffffff'); }
function tigela(c, x, y, r, cor, borda) { c.fillStyle = borda || '#f4efe8'; c.beginPath(); c.ellipse(x, y - r * .35, r, r * .45, 0, 0, Math.PI); c.lineTo(x - r * .55, y + r * .3); c.lineTo(x + r * .55, y + r * .3); c.closePath(); c.fill(); ell(c, x, y - r * .35, r, r * .45, shade(borda || '#f4efe8', -.15)); ell(c, x, y - r * .38, r * .86, r * .36, cor); }
function comida(c, r, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  switch (r) {
    case 'cafe': ell(c, 0, 2, 11, 5, '#e9e4dc'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-7, -8); c.lineTo(7, -8); c.lineTo(5, 2); c.lineTo(-5, 2); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.beginPath(); c.arc(8, -3, 3.5, -1.4, 1.4); c.stroke(); ell(c, 0, -8, 7, 2.8, '#5a3214'); ell(c, -1, -8.5, 3, 1, '#8a5a34'); break;
    case 'paoq': prato(c, 0, 2, 13); [[-5, -1], [4, -1], [0, 2], [-1, -5], [6, 3], [-6, 3]].forEach(([a, b]) => { ell(c, a, b - 2, 4.2, 3.6, '#f2c44a'); ell(c, a - 1, b - 3.5, 1.8, 1.2, '#ffe9a0'); }); break;
    case 'coxinha': prato(c, 0, 2, 13); [[-5, 1], [5, 1], [0, -2]].forEach(([a, b]) => { c.fillStyle = '#d9822b'; c.beginPath(); c.moveTo(a, b - 10); c.quadraticCurveTo(a + 6, b - 2, a + 4, b + 1); c.quadraticCurveTo(a, b + 3, a - 4, b + 1); c.quadraticCurveTo(a - 6, b - 2, a, b - 10); c.fill(); ell(c, a - 1.5, b - 4, 1.5, 2.5, '#f0a650'); }); break;
    case 'misto': prato(c, 0, 2, 13); for (const [a, f] of [[-4, 1], [4, -1]]) { c.save(); c.translate(a, -1); c.scale(f, 1); poly(c, [[-7, 2], [6, -1], [-2, -9]], '#e8b866'); poly(c, [[-7, 0], [6, -3], [-2, -11]], '#f4a6a0'); poly(c, [[-7, -1], [6, -4], [-2, -12]], '#ffd94a'); poly(c, [[-7, -2], [6, -5], [-2, -13]], '#d9a050'); c.restore(); } break;
    case 'tapioca': prato(c, 0, 2, 13); c.fillStyle = '#fbf6ea'; c.beginPath(); c.ellipse(0, -2, 10, 6, 0, Math.PI, 0); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -2, 10, 4, 0, 0, Math.PI); c.fill(); ell(c, -3, -3, 3, 1.4, '#d23a4a'); ell(c, 3, -3, 3, 1.4, '#ffe066'); break;
    case 'pastel': prato(c, 0, 2, 13); [[-3, 0], [4, -3]].forEach(([a, b]) => { c.fillStyle = '#e9a940'; c.beginPath(); c.ellipse(a, b, 9, 5, -.2, 0, 7); c.fill(); c.strokeStyle = '#b97a20'; c.lineWidth = 1; for (let i = -6; i <= 6; i += 3) { c.beginPath(); c.moveTo(a + i, b + 3.5); c.lineTo(a + i + 1, b + 5); c.stroke(); } ell(c, a - 2, b - 2, 3, 1.2, '#ffd27a'); }); break;
    case 'gyn': c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(-6, -16); c.lineTo(6, -16); c.lineTo(5, 2); c.lineTo(-5, 2); c.closePath(); c.fill(); c.fillStyle = '#ff8fb0'; c.beginPath(); c.moveTo(-5.4, -11); c.lineTo(5.4, -11); c.lineTo(4.6, 1); c.lineTo(-4.6, 1); c.closePath(); c.fill(); ell(c, 0, -11, 5.4, 2, '#ffb6cb'); ell(c, 5, -15, 3.5, 3.5, '#7fd650'); ell(c, 5, -15, 2.2, 2.2, '#c6f58a'); c.strokeStyle = '#2a9de0'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-2, -11); c.lineTo(-5, -21); c.stroke(); break;
    case 'acai': tigela(c, 0, 0, 12, '#5a1f5c', '#7a3fa0'); ell(c, -4, -5, 2.6, 1.5, '#fff6c4'); ell(c, 2, -4, 2.6, 1.5, '#fff6c4'); ell(c, 5, -6, 2, 1.1, '#e0b060'); ell(c, -1, -7, 2, 1.1, '#e0b060'); break;
    case 'bolorolo': prato(c, 0, 2, 13); for (const a of [-4, 4]) { ell(c, a, -2, 7, 6, '#f2d39a'); c.strokeStyle = '#b5523a'; c.lineWidth = 1.2; c.beginPath(); for (let k = 0; k < 14; k++) { const ang = k * .7, rad = 0.5 + k * .42; c.lineTo(a + Math.cos(ang) * rad, -2 + Math.sin(ang) * rad * .85); } c.stroke(); } break;
    case 'feijoada': tigela(c, 0, 0, 12, '#2a1610', '#8a4a2a'); ell(c, -4, -5, 2.5, 1.2, '#7a3a2a'); ell(c, 3, -6, 2.5, 1.2, '#c86a4a'); ell(c, 6, -4, 3, 1.6, '#ff9a2a'); ell(c, 6, -4, 1.6, .8, '#ffd08a'); break;
    case 'monjaro': c.fillStyle = '#e8f8ff'; c.beginPath(); c.moveTo(-6, -15); c.lineTo(6, -15); c.lineTo(4.5, 2); c.lineTo(-4.5, 2); c.closePath(); c.fill(); c.fillStyle = '#7fd650'; c.beginPath(); c.moveTo(-5.5, -12); c.lineTo(5.5, -12); c.lineTo(4.2, 1); c.lineTo(-4.2, 1); c.closePath(); c.fill(); ell(c, 0, -15, 7, 3, '#ffffff'); ell(c, 0, -17, 5, 3, '#ffffff'); c.strokeStyle = '#ff4fa0'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(1, -17); c.lineTo(4, -26); c.stroke(); break;
    case 'picanha': c.fillStyle = '#a8692f'; c.beginPath(); c.ellipse(0, 1, 15, 7, 0, 0, 7); c.fill(); ell(c, 0, -1, 14, 6.4, '#c88a4f'); for (let i = -2; i <= 2; i++) { ell(c, i * 4.5, -2 - Math.abs(i) * .5, 3, 4, '#8a3a26'); ell(c, i * 4.5, -3, 2, 2.6, '#d2564a'); ell(c, i * 4.5 - 1, -5.4, 2, .8, '#fff2e0'); } break;
    case 'escond': c.fillStyle = '#f2ece2'; c.beginPath(); c.roundRect(-13, -6, 26, 10, 3); c.fill(); poly(c, [[-12, -6], [12, -6], [10, -11], [-10, -11]], '#e8b85a'); for (let i = -8; i <= 8; i += 4) ell(c, i, -9, 2.4, 1.2, '#c8862a'); break;
    case 'moqueca': tigela(c, 0, 0, 13, '#e8732a', '#6a3a24'); ell(c, -4, -5, 3, 1.6, '#fff0e0'); ell(c, 3, -6, 3.4, 1.6, '#fff0e0'); [[-6, -6], [1, -7], [6, -5]].forEach(([a, b]) => ell(c, a, b, 1.6, 1, '#2ea83a')); break;
    case 'galado': ell(c, 0, 2, 14, 6.5, '#e9e4dc'); c.fillStyle = '#c27a2a'; c.beginPath(); c.ellipse(0, -2, 12, 6, 0, 0, 7); c.fill(); ell(c, 0, -4, 11.5, 5.4, '#e8a64a'); c.strokeStyle = '#b8762a'; c.lineWidth = 1; for (let i = -8; i <= 8; i += 4) { c.beginPath(); c.moveTo(i - 2, -7); c.lineTo(i + 2, -1); c.stroke(); } poly(c, [[0, -4], [11, -4], [8, -1]], '#f6d79a'); break;
    default: prato(c, 0, 2, 12);
  }
  c.restore();
}
const ICO = {}; // cache de ícones em dataURL
function icoComida(r) { if (ICO['r' + r]) return ICO['r' + r]; const cv = document.createElement('canvas'); cv.width = 96; cv.height = 80; const c = cv.getContext('2d'); c.translate(48, 52); comida(c, r, 0, 0, 2.6); return ICO['r' + r] = cv.toDataURL(); }

/* ---------------- pessoas (chibi) ---------------- */
function cabelo(c, L, frente) {
  const h = L.hr; c.fillStyle = h;
  switch (L.hs | 0) {
    case 0: c.beginPath(); c.arc(0, -41, 11.4, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(11, -38); c.quadraticCurveTo(4, -46, -11, -38); c.closePath(); c.fill(); if (!frente) { c.beginPath(); c.arc(0, -40, 11.2, 0, 7); c.fill(); } break;
    case 1: c.beginPath(); c.arc(0, -41, 11.2, Math.PI * 1.08, Math.PI * 1.92); c.quadraticCurveTo(0, -46, -10.5, -44); c.closePath(); c.fill(); if (!frente) { c.beginPath(); c.arc(0, -40, 11, 0, 7); c.fill(); } break;
    case 2: c.beginPath(); c.moveTo(-12, -39); for (let i = 0; i <= 6; i++) { const a = Math.PI + i * Math.PI / 6; c.lineTo(Math.cos(a) * 15, -41 + Math.sin(a) * 14); c.lineTo(Math.cos(a + .26) * 10, -41 + Math.sin(a + .26) * 10); } c.lineTo(12, -39); c.closePath(); c.fill(); if (!frente) { c.beginPath(); c.arc(0, -40, 11.2, 0, 7); c.fill(); } break;
    case 3: c.beginPath(); c.arc(0, -41, 11.4, Math.PI, Math.PI * 2); c.closePath(); c.fill(); ell(c, -2, -54, 5.5, 5, h); if (!frente) { c.beginPath(); c.arc(0, -40, 11.2, 0, 7); c.fill(); } break;
    case 4: c.beginPath(); c.arc(0, -41, 12, Math.PI * .98, Math.PI * 2.02); c.lineTo(12.5, -24); c.lineTo(7, -26); c.lineTo(8, -38); c.quadraticCurveTo(0, -47, -8, -38); c.lineTo(-7, -26); c.lineTo(-12.5, -24); c.closePath(); c.fill(); if (!frente) { c.beginPath(); c.arc(0, -40, 12, 0, 7); c.fill(); rr(c, -12.5, -41, 25, 17, 6, h); } break;
  }
}
function chapeu(c, L, frente) {
  switch (L.chap | 0) {
    case 1: rr(c, -9, -52, 18, 7, 2, '#f7f7f7'); ell(c, -5, -58, 7, 6.5, '#ffffff'); ell(c, 5, -58, 7, 6.5, '#ffffff'); ell(c, 0, -62, 8, 7, '#ffffff'); c.strokeStyle = '#dcdcdc'; c.lineWidth = 1; c.beginPath(); c.moveTo(-9, -48); c.lineTo(9, -48); c.stroke(); break;
    case 2: c.fillStyle = L.cam == '#ffffff' ? '#e84a5f' : shade(L.cam, -.2); c.beginPath(); c.arc(0, -44, 11.6, Math.PI, 0); c.closePath(); c.fill(); if (frente) ell(c, 8, -44, 9, 3, shade(L.cam == '#ffffff' ? '#e84a5f' : L.cam, -.35)); else ell(c, -8, -44, 9, 3, shade(L.cam == '#ffffff' ? '#e84a5f' : L.cam, -.35)); break;
    case 3: poly(c, [[-9, -48], [-10, -60], [-5, -54], [0, -62], [5, -54], [10, -60], [9, -48]], '#ffd23a', '#c99a10'); ell(c, 0, -55, 1.8, 1.8, '#e8452b'); break;
    case 4: c.fillStyle = '#d42a2a'; c.beginPath(); c.moveTo(-11, -46); c.quadraticCurveTo(-2, -66, 14, -58); c.lineTo(11, -46); c.closePath(); c.fill(); rr(c, -12, -49, 24, 6, 3, '#ffffff'); ell(c, 14, -58, 3.4, 3.4, '#ffffff'); break;
    case 5: ell(c, 0, -49, 14, 4, '#1a1a1a'); rr(c, -8, -66, 16, 18, 2, '#1f1f1f'); rr(c, -8, -53, 16, 3, 1, '#c0392b'); break;
  }
}
function pessoa(c, X, Y, L, dir, t, pose, op) {
  op = op || {}; const frente = dir < 2, flip = dir == 1 || dir == 3;
  c.save(); c.translate(X, Y);
  if (op.alpha != null) c.globalAlpha = op.alpha;
  ell(c, 0, 0, 11, 4.6, 'rgba(0,0,0,.22)');
  if (flip) c.scale(-1, 1);
  const anda = pose == 'anda', senta = pose == 'senta', sw = anda ? Math.sin(t / 85) : 0, bob = anda ? Math.abs(Math.cos(t / 85)) * 1.6 : 0;
  if (senta) c.translate(0, -12);
  c.translate(0, -bob);
  // pernas
  const cal = L.cal || '#2d3a5a';
  if (senta) { const fx = frente ? 1 : -1; rr(c, -6, -12, 5, 6, 2, cal); rr(c, 1, -12, 5, 6, 2, cal); rr(c, -6 + fx * 3, -8, 5, 9, 2, cal); rr(c, 1 + fx * 3, -8, 5, 9, 2, cal); rr(c, -6 + fx * 3, 0, 6, 3, 1.5, '#222'); rr(c, 1 + fx * 3, 0, 6, 3, 1.5, '#222'); }
  else { rr(c, -6, -14 + sw * 2, 5, 13 - sw * 2, 2, cal); rr(c, 1, -14 - sw * 2, 5, 13 + sw * 2, 2, cal); rr(c, -6.5, -2 + sw * 0, 6, 3, 1.5, '#262626'); rr(c, .5, -2, 6, 3, 1.5, '#262626'); }
  // corpo
  const cam = L.cam || '#fff';
  rr(c, -8.5, -30, 17, 18, 6, cam); rr(c, -8.5, -30, 17, 18, 6, null, shade(cam, -.25));
  if (L.av && frente) { rr(c, -6, -24, 12, 13, 2, '#fafafa'); c.strokeStyle = '#ddd'; c.lineWidth = 1; c.beginPath(); c.moveTo(-6, -24); c.lineTo(-7, -29); c.moveTo(6, -24); c.lineTo(7, -29); c.stroke(); }
  if (L.av && !frente) { c.strokeStyle = '#eee'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-8, -20); c.lineTo(8, -20); c.stroke(); }
  // braços
  if (op.leva) { rr(c, 6, -28, 5, 11, 2.5, cam); rr(c, -11, -28, 5, 11, 2.5, cam); ell(c, 9, -18, 2.6, 2.6, L.sk); ell(c, -8, -18, 2.6, 2.6, L.sk); }
  else if (op.mexe) { const m = Math.sin(t / 70) * 3; rr(c, 6, -28 + m, 5, 10, 2.5, cam); rr(c, -11, -28, 5, 11, 2.5, cam); ell(c, 9, -18 + m, 2.6, 2.6, L.sk); ell(c, -8.5, -17, 2.6, 2.6, L.sk); }
  else { rr(c, 7, -28 - sw * 1.5, 4.5, 12, 2.5, cam); rr(c, -11.5, -28 + sw * 1.5, 4.5, 12, 2.5, cam); ell(c, 9.2, -16 - sw * 1.5, 2.4, 2.4, L.sk); ell(c, -9.2, -16 + sw * 1.5, 2.4, 2.4, L.sk); }
  // cabeça
  ell(c, 0, -34, 4, 2, shade(L.sk, -.2));
  ell(c, 0, -40, 11, 10.5, L.sk);
  if (frente) {
    if (L.bar) { c.fillStyle = L.hr; c.beginPath(); c.arc(1, -39, 10.6, .15, Math.PI - .15); c.quadraticCurveTo(1, -32, 10.4, -37); c.fill(); }
    const pisca = (t + (op.seed || 0) * 977) % 3200 < 120;
    if (pisca) { c.strokeStyle = '#222'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-3, -40); c.lineTo(0, -40); c.moveTo(5, -40); c.lineTo(8, -40); c.stroke(); }
    else { ell(c, -1.5, -40, 1.6, 2.2, '#222'); ell(c, 6.5, -40, 1.6, 2.2, '#222'); ell(c, -1, -40.8, .6, .7, '#fff'); ell(c, 7, -40.8, .6, .7, '#fff'); }
    const hum = op.cara || 0;
    c.strokeStyle = '#7a3a2a'; c.lineWidth = 1.3; c.beginPath();
    if (hum < 0) c.arc(3, -32.5, 2.6, Math.PI * 1.15, Math.PI * 1.85); else if (op.come) { ell(c, 3, -35, 2, 1.6, '#7a2a2a'); } else c.arc(3, -36.5, 2.6, Math.PI * .15, Math.PI * .85);
    c.stroke();
    if (hum < 0) { c.beginPath(); c.moveTo(-4, -44); c.lineTo(0, -43); c.moveTo(9, -44); c.lineTo(5, -43); c.stroke(); }
    ell(c, -4.5, -36.5, 2, 1.2, 'rgba(255,120,120,.35)'); ell(c, 9, -36.5, 1.6, 1.1, 'rgba(255,120,120,.35)');
    if (L.ocu) { c.fillStyle = 'rgba(20,20,30,.9)'; rr(c, -4.6, -42.5, 6, 4.6, 1.5, '#16161e'); rr(c, 3.5, -42.5, 6, 4.6, 1.5, '#16161e'); c.strokeStyle = '#16161e'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(1.4, -40.6); c.lineTo(3.5, -40.6); c.stroke(); }
  }
  cabelo(c, L, frente);
  chapeu(c, L, frente);
  if (op.leva) { comida(c, op.leva, 3, -22, .8); }
  c.restore();
}
function retrato(L, k) { // dataURL 64x64 do rosto
  const key = 'p' + (k || '') + JSON.stringify(L); if (ICO[key]) return ICO[key];
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#d8ecff'); g.addColorStop(1, '#a9cff5'); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  c.translate(64, 176); c.scale(2.35, 2.35); pessoa(c, 0, 0, L, 0, 1000, 'parado', { seed: 0 });
  return ICO[key] = cv.toDataURL();
}

/* ---------------- móveis ---------------- */
function dFogao(c, it, t, st) {
  const C = CAT[it.k], x = it.x, y = it.y;
  box(c, x + .1, y + .1, x + .9, y + .9, 0, 32, C.cor[0], C.cor[1], C.cor[2]);
  poly(c, [P(x + .17, y + .17, 32), P(x + .83, y + .17, 32), P(x + .83, y + .83, 32), P(x + .17, y + .83, 32)], '#2c2c31');
  for (const [a, b] of [[.33, .33], [.67, .33], [.33, .67], [.67, .67]]) { const p = P(x + a, y + b, 32); ell(c, p[0], p[1], 7, 3.4, '#46464e'); ell(c, p[0], p[1], 4, 1.9, '#1c1c20'); }
  // porta do forno (frente esquerda) e botões (frente direita)
  poly(c, [P(x + .22, y + .9, 6), P(x + .78, y + .9, 6), P(x + .78, y + .9, 24), P(x + .22, y + .9, 24)], '#26262c');
  poly(c, [P(x + .28, y + .9, 9), P(x + .72, y + .9, 9), P(x + .72, y + .9, 21), P(x + .28, y + .9, 21)], st == 'coz' ? 'rgba(255,140,40,.85)' : '#3d3f4a');
  for (const b of [.3, .5, .7]) { const p = P(x + .9, y + b, 26); ell(c, p[0], p[1], 2.4, 2.4, C.det || '#333'); }
  if (C.det) { const a = P(x + .1, y + .9, 30), b2 = P(x + .9, y + .9, 30); c.strokeStyle = C.det; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]); c.stroke(); }
  const m = P(x + .5, y + .5, 32);
  if (st == 'coz' || st == 'prep') {
    if (st == 'coz') { const p0 = P(x + .5, y + .5, 32); ell(c, p0[0], p0[1] + 1, 9, 4, 'rgba(255,120,20,.6)'); }
    cil(c, m[0], m[1], 12, 13, '#8f96a3'); ell(c, m[0], m[1] - 13, 10, 5, st == 'prep' ? '#e8d0a0' : '#c8742a');
    rr(c, m[0] - 17, m[1] - 9, 6, 2.5, 1, '#333'); rr(c, m[0] + 11, m[1] - 9, 6, 2.5, 1, '#333');
    if (st == 'coz') for (let i = 0; i < 3; i++) { const k = ((t / 1400) + i / 3) % 1; c.globalAlpha = (1 - k) * .55; ell(c, m[0] + Math.sin(t / 300 + i * 2) * 4 + (i - 1) * 5, m[1] - 18 - k * 26, 4 + k * 5, 3 + k * 3, '#ffffff'); c.globalAlpha = 1; }
  } else if (st == 'pronto') {
    comida(c, it.s.r, m[0], m[1] - 2, 1.05);
    const k = (t / 700) % 1; c.globalAlpha = .7 * (1 - k); c.fillStyle = '#fff6a0';
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + t / 900, rx = Math.cos(a) * 16, ry = Math.sin(a) * 8 - 10; c.beginPath(); c.moveTo(m[0] + rx, m[1] + ry - 4); c.lineTo(m[0] + rx + 1.5, m[1] + ry); c.lineTo(m[0] + rx, m[1] + ry + 4); c.lineTo(m[0] + rx - 1.5, m[1] + ry); c.fill(); }
    c.globalAlpha = 1;
  } else if (st == 'estragou') {
    cil(c, m[0], m[1], 12, 13, '#7b7f6a'); ell(c, m[0], m[1] - 13, 10, 5, '#7fa82a'); ell(c, m[0] - 3, m[1] - 14, 3, 1.5, '#b6d84a');
    for (let i = 0; i < 3; i++) { const a = t / 180 + i * 2.1; ell(c, m[0] + Math.cos(a) * 12, m[1] - 24 + Math.sin(a * 1.3) * 5, 1.6, 1.6, '#111'); }
  }
}
function dBalcao(c, it, t) {
  const C = CAT[it.k], x = it.x, y = it.y;
  box(c, x + .04, y + .04, x + .96, y + .96, 0, 30, C.cor[0], C.cor[1], C.cor[2]);
  if (C.neon) { for (const [a, b] of [[P(x + .04, y + .96, 29), P(x + .96, y + .96, 29)], [P(x + .96, y + .04, 29), P(x + .96, y + .96, 29)], [P(x + .04, y + .96, 3), P(x + .96, y + .96, 3)], [P(x + .96, y + .04, 3), P(x + .96, y + .96, 3)]]) { c.strokeStyle = (Math.floor(t / 600) % 2 ? '#ff4fd8' : '#3ad9ff'); c.lineWidth = 2.4; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
  else { poly(c, [P(x + .04, y + .96, 16), P(x + .96, y + .96, 16), P(x + .96, y + .96, 19), P(x + .04, y + .96, 19)], shade(C.cor[1], -.15)); poly(c, [P(x + .96, y + .04, 16), P(x + .96, y + .96, 16), P(x + .96, y + .96, 19), P(x + .96, y + .04, 19)], shade(C.cor[2], -.15)); }
  if (it.f && it.f.q > 0) { const m = P(x + .5, y + .5, 30), n = Math.min(3, Math.ceil(it.f.q / 6)); const off = [[0, 0], [-9, -4], [9, -4]]; for (let i = n - 1; i >= 0; i--) comida(c, it.f.r, m[0] + off[i][0], m[1] + 3 + off[i][1], .95); }
}
function dirCad(it, V) { // pra que lado fica a mesa: 0 +x, 1 +y, 2 -x, 3 -y, -1 nenhuma
  const ds = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  for (let d = 0; d < 4; d++) { const o = itemEm(V, it.x + ds[d][0], it.y + ds[d][1]); if (o && CAT[o.k].tp == 'mesa') return d; }
  return -1;
}
function dCadBase(c, it, o) {
  const C = CAT[it.k], x = it.x, y = it.y, cor = C.cor;
  if (C.banco) { const m = P(x + .5, y + .5, 0); rr(c, m[0] - 1.5, m[1] - 16, 3, 16, 1, '#777'); poly(c, [[m[0] - 7, m[1]], [m[0] + 7, m[1]], [m[0], m[1] - 3]], '#555'); cil(c, m[0], m[1] - 15, 9, 4, cor); return; }
  const leg = '#6a6a6a';
  if (!C.polt) for (const [a, b] of [[.3, .3], [.7, .3], [.3, .7], [.7, .7]]) box(c, x + a - .03, y + b - .03, x + a + .03, y + b + .03, 0, 12, C.gamer ? '#333' : (cor == '#f2f2ea' ? '#e0e0d8' : leg));
  else box(c, x + .22, y + .22, x + .78, y + .78, 0, 10, shade(cor, -.2));
  const s = C.polt ? .2 : .27;
  box(c, x + s, y + s, x + 1 - s, y + 1 - s, 12, C.polt ? 18 : 15, cor);
  if (C.polt) { // braços da poltrona
    if (o == 0 || o == 2) { box(c, x + .2, y + .18, x + .8, y + .3, 12, 26, shade(cor, .05)); box(c, x + .2, y + .7, x + .8, y + .82, 12, 26, shade(cor, .05)); }
    else { box(c, x + .18, y + .2, x + .3, y + .8, 12, 26, shade(cor, .05)); box(c, x + .7, y + .2, x + .82, y + .8, 12, 26, shade(cor, .05)); }
  }
}
function dCadEncosto(c, it, o) {
  const C = CAT[it.k], x = it.x, y = it.y, cor = C.cor; if (C.banco) return;
  const s = C.polt ? .2 : .27, h = C.polt ? 42 : C.gamer ? 46 : 36, e = .08;
  let r;
  if (o == 0 || o == -1) r = [x + s, y + s, x + s + e, y + 1 - s]; else if (o == 2) r = [x + 1 - s - e, y + s, x + 1 - s, y + 1 - s];
  else if (o == 1) r = [x + s, y + s, x + 1 - s, y + s + e]; else r = [x + s, y + 1 - s - e, x + 1 - s, y + 1 - s];
  box(c, r[0], r[1], r[2], r[3], 14, h, shade(cor, .08));
  if (C.gamer) { const a = P((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, h - 8); ell(c, a[0], a[1], 5, 5, ['#ff3a3a', '#3aff6a', '#3a8aff'][Math.floor(performance.now() / 500) % 3]); }
}
function encostoNaFrente(o) { return o == 2 || o == 3; }
function dMesa(c, it) {
  const C = CAT[it.k], x = it.x, y = it.y, m = P(x + .5, y + .5, 0);
  box(c, x + .44, y + .44, x + .56, y + .56, 0, 22, C.pe || '#7a7a7a');
  if (C.forma == 'r') {
    if (C.toalha) { c.fillStyle = shade(C.toalha, -.15); c.beginPath(); c.ellipse(m[0], m[1] - 24, 27, 13.5, 0, 0, Math.PI); c.lineTo(m[0] - 25, m[1] - 10); c.quadraticCurveTo(m[0], m[1] + 6, m[0] + 25, m[1] - 10); c.closePath(); c.fill(); ell(c, m[0], m[1] - 24, 27, 13.5, C.toalha); ell(c, m[0], m[1] - 25, 20, 10, '#ffffff'); }
    else { ell(c, m[0], m[1] - 22, 25, 12.5, shade(C.cor, -.2)); ell(c, m[0], m[1] - 25, 25, 12.5, C.cor); }
  } else box(c, x + .14, y + .14, x + .86, y + .86, 22, 26, C.cor);
}
const DECO = {
  planta(c, x, y, t) { box(c, x + .32, y + .32, x + .68, y + .68, 0, 15, '#c8693a'); const m = P(x + .5, y + .5, 15); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + Math.sin(t / 900 + i) * .05; ell(c, m[0] + Math.cos(a) * 9, m[1] - 10 + Math.sin(a) * 5 - (i % 2) * 6, 7, 4.5, i % 2 ? '#3d9a3a' : '#57b84a'); } ell(c, m[0], m[1] - 18, 6, 6, '#6ccf55'); },
  samam(c, x, y, t) { const m = P(x + .5, y + .5, 0); rr(c, m[0] - 1.5, m[1] - 40, 3, 40, 1, '#5a3a20'); poly(c, [[m[0] - 9, m[1]], [m[0] + 9, m[1]], [m[0], m[1] - 4]], '#4a2a18'); cil(c, m[0], m[1] - 40, 9, 8, '#b85a2a'); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; c.strokeStyle = i % 2 ? '#2f8a2f' : '#4fb04a'; c.lineWidth = 3; c.beginPath(); c.moveTo(m[0], m[1] - 48); c.quadraticCurveTo(m[0] + Math.cos(a) * 20, m[1] - 52 + Math.sin(a) * 6, m[0] + Math.cos(a) * 18, m[1] - 30 + Math.sin(a) * 5 + Math.sin(t / 700 + i) * 1.5); c.stroke(); } },
  abajur(c, x, y, t) { const m = P(x + .5, y + .5, 0); ell(c, m[0], m[1], 8, 4, '#333'); rr(c, m[0] - 1.2, m[1] - 50, 2.4, 50, 1, '#444'); c.fillStyle = 'rgba(255,230,140,.18)'; c.beginPath(); c.moveTo(m[0] - 10, m[1] - 44); c.lineTo(m[0] + 10, m[1] - 44); c.lineTo(m[0] + 26, m[1] - 4); c.lineTo(m[0] - 26, m[1] - 4); c.fill(); poly(c, [[m[0] - 7, m[1] - 62], [m[0] + 7, m[1] - 62], [m[0] + 12, m[1] - 46], [m[0] - 12, m[1] - 46]], '#ffe7a8', '#e0b860'); },
  tapete(c, x, y) { poly(c, [P(x + .05, y + .05, .5), P(x + .95, y + .05, .5), P(x + .95, y + .95, .5), P(x + .05, y + .95, .5)], '#a3242f'); poly(c, [P(x + .15, y + .15, .6), P(x + .85, y + .15, .6), P(x + .85, y + .85, .6), P(x + .15, y + .85, .6)], '#d4a43a'); poly(c, [P(x + .22, y + .22, .7), P(x + .78, y + .22, .7), P(x + .78, y + .78, .7), P(x + .22, y + .78, .7)], '#7a1a3a'); const m = P(x + .5, y + .5, .8); poly(c, [[m[0], m[1] - 8], [m[0] + 14, m[1]], [m[0], m[1] + 8], [m[0] - 14, m[1]]], '#e9c46a'); },
  palm(c, x, y, t) { box(c, x + .3, y + .3, x + .7, y + .7, 0, 14, '#d9a066'); const m = P(x + .5, y + .5, 14); c.strokeStyle = '#8a5a2a'; c.lineWidth = 5; c.beginPath(); c.moveTo(m[0], m[1]); c.quadraticCurveTo(m[0] + 6, m[1] - 30, m[0] + 2, m[1] - 58); c.stroke(); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + Math.sin(t / 1100) * .06; c.strokeStyle = i % 2 ? '#2e8b3a' : '#45a84a'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(m[0] + 2, m[1] - 58); c.quadraticCurveTo(m[0] + 2 + Math.cos(a) * 16, m[1] - 70 + Math.sin(a) * 6, m[0] + 2 + Math.cos(a) * 28, m[1] - 50 + Math.sin(a) * 9); c.stroke(); } },
  quadro(c, x, y) { const m = P(x + .5, y + .5, 0); c.strokeStyle = '#7a4a20'; c.lineWidth = 3; c.beginPath(); c.moveTo(m[0] - 12, m[1]); c.lineTo(m[0] - 3, m[1] - 50); c.moveTo(m[0] + 12, m[1]); c.lineTo(m[0] + 3, m[1] - 50); c.moveTo(m[0], m[1] - 2); c.lineTo(m[0], m[1] - 40); c.stroke(); rr(c, m[0] - 17, m[1] - 56, 34, 28, 2, '#5a3416'); const cs = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#24408e', '#732982']; cs.forEach((k, i) => { c.fillStyle = k; c.fillRect(m[0] - 15, m[1] - 54 + i * 4, 30, 4); }); c.fillStyle = '#fff'; c.font = '700 8px Fredoka,sans-serif'; c.textAlign = 'center'; c.fillText('SIMAS', m[0], m[1] - 38); },
  tv(c, x, y, t) { box(c, x + .2, y + .2, x + .8, y + .8, 0, 16, '#6a4528'); box(c, x + .26, y + .26, x + .74, y + .74, 16, 44, '#3a3a40'); const a = P(x + .26, y + .74, 19), b = P(x + .74, y + .74, 19), b2 = P(x + .74, y + .74, 41), a2 = P(x + .26, y + .74, 41); poly(c, [[a[0] + 3, a[1] - 3], [b[0] - 3, b[1] - 3], [b2[0] - 3, b2[1] + 3], [a2[0] + 3, a2[1] + 3]], Math.floor(t / 2000) % 4 ? '#3fae3f' : '#e8e8e8'); c.fillStyle = '#fff'; const k = (t / 1500) % 1; c.fillRect(a[0] + 6 + k * 20, a[1] - 12 + k * 5, 2.5, 2.5); const p = P(x + .5, y + .5, 44); c.strokeStyle = '#222'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] - 9, p[1] - 14); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 9, p[1] - 14); c.stroke(); },
  juke(c, x, y, t) { box(c, x + .2, y + .25, x + .8, y + .75, 0, 46, '#8a2a3a'); const m = P(x + .5, y + .75, 46); ell(c, m[0] + 6, m[1] - 4, 16, 10, '#b23a4a'); const cs = ['#ff4040', '#ffd23a', '#3ae06a', '#3a9aff', '#d23aff']; for (let i = 0; i < 5; i++) { const a = P(x + .26 + i * .12, y + .75, 10 + ((i + Math.floor(t / 250)) % 5) * 0), b = P(x + .26 + i * .12, y + .75, 40); c.strokeStyle = cs[(i + Math.floor(t / 300)) % 5]; c.lineWidth = 3; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } if (Math.floor(t / 400) % 2) { c.fillStyle = '#fff'; c.font = '700 12px sans-serif'; c.fillText('♪', m[0] + 14, m[1] - 22 - (t / 40) % 10); } },
  fliper(c, x, y, t) { box(c, x + .22, y + .25, x + .78, y + .75, 0, 58, '#1d2a6a'); const a = P(x + .26, y + .75, 32), b = P(x + .74, y + .75, 32), b2 = P(x + .74, y + .75, 52), a2 = P(x + .26, y + .75, 52); poly(c, [a, b, b2, a2], '#000'); for (let i = 0; i < 4; i++) { const k = ((t / 600 + i * .25) % 1); c.fillStyle = ['#ff3a3a', '#ffd23a', '#3aff6a', '#3a9aff'][i]; const p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - 6 - i * 3]; c.fillRect(p[0], p[1], 3, 3); } box(c, x + .22, y + .75, x + .78, y + .9, 20, 26, '#2a3a8a'); const p = P(x + .4, y + .82, 27); ell(c, p[0], p[1], 2.5, 2.5, '#ff3a3a'); },
  fonte(c, x, y, t) { const m = P(x + .5, y + .5, 0); ell(c, m[0], m[1], 30, 15, '#9aa3ad'); ell(c, m[0], m[1] - 8, 30, 15, '#c3cbd3'); ell(c, m[0], m[1] - 8, 25, 12.5, '#4aa8e8'); ell(c, m[0] - 6, m[1] - 9, 8, 3, '#8fd0ff'); const f = (t / 600) % 1; ell(c, m[0] + Math.cos(t / 900) * 14, m[1] - 8 + Math.sin(t / 900) * 6, 3, 1.5, '#ff8c2a'); rr(c, m[0] - 3, m[1] - 34, 6, 26, 2, '#c3cbd3'); ell(c, m[0], m[1] - 34, 8, 4, '#c3cbd3'); c.strokeStyle = 'rgba(150,210,255,.85)'; c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(m[0], m[1] - 36); c.quadraticCurveTo(m[0] + s * 12, m[1] - 46, m[0] + s * (16 + f * 2), m[1] - 12); c.stroke(); } },
  estat(c, x, y, t) { box(c, x + .25, y + .25, x + .75, y + .75, 0, 22, '#e8e2d8'); const m = P(x + .5, y + .5, 22); const g = '#e8b830', gs = '#b88a10'; ell(c, m[0], m[1] - 14, 13, 12, g); ell(c, m[0] + 9, m[1] - 28, 8, 8, g); poly(c, [[m[0] + 16, m[1] - 29], [m[0] + 23, m[1] - 27], [m[0] + 16, m[1] - 25]], '#ff9a2a'); ell(c, m[0] + 11, m[1] - 30, 1.6, 1.6, '#3a2a00'); poly(c, [[m[0] + 6, m[1] - 36], [m[0] + 9, m[1] - 42], [m[0] + 12, m[1] - 36]], '#e83a2a'); poly(c, [[m[0] - 12, m[1] - 18], [m[0] - 24, m[1] - 30], [m[0] - 18, m[1] - 12]], gs); },
  natal(c, x, y, t) { box(c, x + .32, y + .32, x + .68, y + .68, 0, 12, '#b2342a'); const m = P(x + .5, y + .5, 12); for (let i = 0; i < 4; i++) { const w = 26 - i * 5, yy = m[1] - 4 - i * 14; poly(c, [[m[0] - w, yy], [m[0] + w, yy], [m[0], yy - 22]], i % 2 ? '#1f7a33' : '#2a9a40'); } const cs = ['#ff3a3a', '#ffd23a', '#3a9aff', '#ff6ad2']; for (let i = 0; i < 12; i++) { const k = i / 12, w = 24 - k * 20, yy = m[1] - 8 - k * 52; ell(c, m[0] + Math.sin(i * 2.4) * w * .8, yy, 2.2, 2.2, Math.floor(t / 400 + i) % 3 ? cs[i % 4] : '#fff'); } c.fillStyle = '#ffe23a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3 : 7; c.lineTo(m[0] + Math.cos(a) * r, m[1] - 66 + Math.sin(a) * r); } c.fill(); },
  bandeira(c, x, y, t) { const m = P(x + .5, y + .5, 0); ell(c, m[0], m[1], 7, 3.5, '#666'); rr(c, m[0] - 1.5, m[1] - 70, 3, 70, 1, '#ccc'); const cs = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#24408e', '#732982']; for (let i = 0; i < 6; i++) { c.fillStyle = cs[i]; c.beginPath(); for (let k = 0; k <= 10; k++) { const xx = m[0] + 1.5 + k * 3.4, yy = m[1] - 68 + i * 4.2 + Math.sin(t / 250 - k * .7) * 2.2 * (k / 10); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } for (let k = 10; k >= 0; k--) { const xx = m[0] + 1.5 + k * 3.4, yy = m[1] - 68 + (i + 1) * 4.2 + Math.sin(t / 250 - k * .7) * 2.2 * (k / 10) + .5; c.lineTo(xx, yy); } c.fill(); } },
  neon(c, x, y, t) { const m = P(x + .5, y + .5, 0); rr(c, m[0] - 2, m[1] - 34, 4, 34, 1, '#333'); rr(c, m[0] - 26, m[1] - 60, 52, 26, 6, '#170f24'); const on = Math.floor(t / 150) % 23 != 0; c.font = '700 15px Fredoka,sans-serif'; c.textAlign = 'center'; const cs = ['#ff5a5a', '#ffa63a', '#ffe23a', '#5ee36a', '#5aa8ff']; 'SIMAS'.split('').forEach((ch, i) => { c.fillStyle = on ? cs[i] : '#444'; c.fillText(ch, m[0] - 18 + i * 9, m[1] - 41); }); c.strokeStyle = on ? '#ff4fd8' : '#444'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(m[0] - 24, m[1] - 58, 48, 22, 5); c.stroke(); },
  piano(c, x, y, t) { box(c, x + .1, y + .15, x + .9, y + .85, 0, 26, '#18181c'); for (const [a, b] of [[.15, .2], [.85, .2], [.15, .8], [.85, .8]]) box(c, x + a - .03, y + b - .03, x + a + .03, y + b + .03, 0, 8, '#111'); const a = P(x + .14, y + .85, 26), b = P(x + .86, y + .85, 26); for (let i = 0; i < 14; i++) { const k = i / 14, k2 = (i + .85) / 14; poly(c, [[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], [a[0] + (b[0] - a[0]) * k2, a[1] + (b[1] - a[1]) * k2], [a[0] + (b[0] - a[0]) * k2, a[1] + (b[1] - a[1]) * k2 + 4], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + 4]], '#f6f6f0'); } poly(c, [P(x + .1, y + .15, 26), P(x + .9, y + .15, 26), P(x + .8, y + .3, 52), P(x + .1, y + .3, 46)], '#26262c'); }
};
function dItem(c, it, t, V) {
  const C = CAT[it.k];
  if (C.tp == 'fogao') dFogao(c, it, t, estFogao(it));
  else if (C.tp == 'balcao') dBalcao(c, it, t);
  else if (C.tp == 'mesa') dMesa(c, it);
  else if (C.tp == 'cad') { const o = dirCad(it, V); dCadBase(c, it, o); if (!encostoNaFrente(o)) dCadEncosto(c, it, o); }
  else if (DECO[it.k]) DECO[it.k](c, it.x, it.y, t);
}
function icoItem(k) { // ícone pra loja / inventário
  if (ICO['i' + k]) return ICO['i' + k];
  const cv = document.createElement('canvas'); cv.width = 96; cv.height = 80; const c = cv.getContext('2d'); const C = CAT[k];
  if (C.tp == 'piso' || C.tp == 'par') { c.translate(48, 26); c.scale(.75, .75); for (let y = 0; y < 2; y++)for (let x = 0; x < 2; x++) { const v = { piso: k, par: 'par0' }; tilePiso(c, x, y, C.tp == 'piso' ? k : 'piso0', 0); } if (C.tp == 'par') { for (let x = 0; x < 2; x++) segPar(c, 'y', x, k, 70); for (let y = 0; y < 2; y++) segPar(c, 'x', y, k, 70); } }
  else { const alto = C.tp == 'deco' && ['palm', 'samam', 'bandeira', 'neon', 'abajur', 'natal', 'fliper', 'quadro'].includes(k); c.translate(48, alto ? 74 : 62); const z = alto ? .95 : C.chao ? 1.3 : 1.2; c.scale(z, z); const it = { k, x: 0, y: 0, f: C.tp == 'balcao' ? { r: 'coxinha', q: 12 } : null, s: null }; c.translate(0, -16); const V0 = { it: [] }; if (C.tp == 'cad') { dCadBase(c, it, 0); dCadEncosto(c, it, 0); } else dItem(c, it, 1000, V0); }
  return ICO['i' + k] = cv.toDataURL();
}

/* ---------------- piso e parede ---------------- */
function tilePiso(c, x, y, k, t) {
  const C = CAT[k] || CAT.piso0, pts = [P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)];
  let cor = (x + y) % 2 ? C.c[1] : C.c[0];
  if (C.arco) cor = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#24408e', '#732982'][(x + y) % 6];
  poly(c, pts, cor);
  if (C.tabua) { c.strokeStyle = shade(C.c[1], -.25); c.lineWidth = 1; for (let i = 1; i < 4; i++) { const a = P(x + i / 4, y), b = P(x + i / 4, y + 1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
  if (k == 'piso5') { c.strokeStyle = 'rgba(160,150,140,.35)'; c.lineWidth = 1; const a = P(x + .2, y + .1), b = P(x + .7, y + .9); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2 + 8, (a[1] + b[1]) / 2, b[0], b[1]); c.stroke(); }
  if (k == 'piso3') { const m = P(x + .5, y + .5); ell(c, m[0], m[1], 7, 3.5, null, 'rgba(255,255,255,.7)', 1.2); }
  c.lineWidth = .6; poly(c, pts, null, 'rgba(0,0,0,.08)');
}
function segPar(c, eixo, i, k, h) { // eixo 'x' = parede da esquerda (x=0, ao longo de y); 'y' = parede da direita (y=0, ao longo de x)
  const C = CAT[k] || CAT.par0; h = h || WH;
  const Q = (u, z) => eixo == 'x' ? P(0, i + u, z) : P(i + u, 0, z);
  const base = eixo == 'x' ? shade(C.c[0], -.12) : C.c[0];
  poly(c, [Q(0, 0), Q(1, 0), Q(1, h), Q(0, h)], base);
  if (C.list) for (let s = 0; s < 4; s++) poly(c, [Q(s / 4, 0), Q(s / 4 + .125, 0), Q(s / 4 + .125, h), Q(s / 4, h)], eixo == 'x' ? shade(C.c[1], -.12) : C.c[1]);
  if (C.tij) { c.strokeStyle = 'rgba(255,235,220,.45)'; c.lineWidth = 1; for (let r = 0; r < h / 9; r++) { const z = r * 9; let a = Q(0, z), b = Q(1, z); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); for (let s = 0; s < 3; s++) { const u = s / 3 + (r % 2) * .16; a = Q(u, z); b = Q(u, z + 9); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } } }
  if (C.cort) for (let s = 0; s < 6; s++) { const a = Q(s / 6, 0), b = Q(s / 6 + 1 / 12, 0), b2 = Q(s / 6 + 1 / 12, h), a2 = Q(s / 6, h); poly(c, [a, b, b2, a2], 'rgba(255,255,255,.07)'); }
  poly(c, [Q(0, 0), Q(1, 0), Q(1, 9), Q(0, 9)], eixo == 'x' ? '#5a3a24' : '#6b4630');
  poly(c, [Q(0, h - 6), Q(1, h - 6), Q(1, h), Q(0, h)], eixo == 'x' ? '#e8dcc8' : '#f6ecdc');
}
function janela(c, eixo, i, t) {
  const Q = (u, z) => eixo == 'x' ? P(0, i + u, z) : P(i + u, 0, z);
  poly(c, [Q(.14, 34), Q(.86, 34), Q(.86, 86), Q(.14, 86)], '#f4f0e8');
  const g = c.createLinearGradient(0, Q(0, 82)[1], 0, Q(0, 38)[1]); g.addColorStop(0, '#9fd6ff'); g.addColorStop(1, '#e4f6ff');
  poly(c, [Q(.19, 38), Q(.81, 38), Q(.81, 82), Q(.19, 82)], g);
  poly(c, [Q(.28, 70), Q(.36, 82), Q(.42, 82), Q(.3, 64)], 'rgba(255,255,255,.55)');
  c.strokeStyle = '#f4f0e8'; c.lineWidth = 2.2; let a = Q(.5, 38), b = Q(.5, 82); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); a = Q(.19, 60); b = Q(.81, 60); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  poly(c, [Q(.1, 32), Q(.9, 32), Q(.9, 35), Q(.1, 35)], '#d8ccb8');
}
function porta(c, i) {
  const Q = (u, z) => P(i + u, 0, z);
  poly(c, [Q(.1, 0), Q(.9, 0), Q(.9, 80), Q(.1, 80)], '#5a3216');
  poly(c, [Q(.16, 4), Q(.84, 4), Q(.84, 75), Q(.16, 75)], '#7a4420');
  poly(c, [Q(.24, 34), Q(.76, 34), Q(.76, 68), Q(.24, 68)], '#a9dcff');
  poly(c, [Q(.3, 50), Q(.4, 66), Q(.46, 66), Q(.34, 46)], 'rgba(255,255,255,.6)');
  const m = Q(.78, 30); ell(c, m[0], m[1], 2.2, 2.2, '#ffd23a');
  // plaquinha ABERTO
  const p = Q(.5, 56); c.save(); c.translate(p[0], p[1]); c.transform(1, .5, 0, 1, 0, 0); rr(c, -11, -5, 22, 10, 2, '#fff'); c.fillStyle = '#d42a2a'; c.font = '700 6.5px Fredoka,sans-serif'; c.textAlign = 'center'; c.fillText('ABERTO', 0, 2.5); c.restore();
  // toldo
  const cs = ['#e83a3a', '#fff'];
  for (let s = 0; s < 6; s++) poly(c, [P(i + s / 6 - .02, 0, 94), P(i + (s + 1) / 6 + .02, 0, 94), P(i + (s + 1) / 6 + .02, .32, 82), P(i + s / 6 - .02, .32, 82)], cs[s % 2]);
  for (let s = 0; s < 6; s++) { const a = P(i + s / 6 + .08, .32, 82); ell(c, a[0], a[1], 5.5, 3, cs[s % 2]); }
}
