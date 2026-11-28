// TEMA DE NATAL do Simas: neve caindo, pisca-pisca no menu (embaixo da linha arco-íris) e enfeites.
// Pra tirar depois do Natal: apaga a linha <script src="/natal.js..."> das páginas (ou deixa NATAL = false).
(function () {
  const NATAL = true;
  if (!NATAL || window.__natal) return; window.__natal = true;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = `
.natal-luzes{position:absolute;left:0;right:0;height:22px;pointer-events:none;z-index:5;overflow:hidden}
.natal-luzes svg{width:100%;height:100%;display:block}
.natal-luzes .fio{fill:none;stroke:#1d3b1d;stroke-width:1.6}
.natal-luzes .lamp{animation:natalPisca 1.6s ease-in-out infinite}
.natal-luzes .lamp.b{animation-delay:.8s}
@keyframes natalPisca{0%,100%{opacity:1;filter:drop-shadow(0 0 4px currentColor)}50%{opacity:.35;filter:none}}
.sbar .natal-luzes{top:100%;margin-top:1px}
body>.natal-luzes.topo{position:absolute;top:0;z-index:50}
#natal-neve{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99980}
.natal-gorro{position:relative}
@media (prefers-reduced-motion:reduce){.natal-luzes .lamp{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const CORES = ['#ff2b2b', '#ffd21a', '#2bd14b', '#2a8bff', '#ff6ec7', '#ff8c1a'];
  function luzes(cls) {
    const el = document.createElement('div'); el.className = 'natal-luzes ' + (cls || '');
    const w = Math.max(400, innerWidth), passo = 34, n = Math.ceil(w / passo) + 1;
    let fio = 'M0 4', lamps = '';
    for (let i = 0; i < n; i++) {
      const x = i * passo, xm = x + passo / 2;
      fio += ` Q${xm} 12 ${x + passo} 4`;
      const c = CORES[i % CORES.length];
      lamps += `<g class="lamp ${i % 2 ? 'b' : ''}" style="color:${c}"><rect x="${xm - 2}" y="7" width="4" height="3" fill="#2d4a2d"/><ellipse cx="${xm}" cy="14" rx="3.6" ry="5.2" fill="${c}"/></g>`;
    }
    el.innerHTML = `<svg viewBox="0 0 ${n * passo} 22" preserveAspectRatio="xMinYMin slice"><path class="fio" d="${fio}"/>${lamps}</svg>`;
    return el;
  }
  function montar() {
    const sbar = document.querySelector('.sbar');
    if (sbar) { if (getComputedStyle(sbar).position === 'static') sbar.style.position = 'relative'; sbar.appendChild(luzes()); }
    else document.body.prepend(luzes('topo'));
    if (calmo) return;
    // neve
    const cv = document.createElement('canvas'); cv.id = 'natal-neve'; document.body.appendChild(cv);
    const g = cv.getContext('2d'); let W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1);
    const flocos = [];
    const tam = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
    tam(); addEventListener('resize', tam);
    const N = Math.round(Math.min(90, W / 16));
    for (let i = 0; i < N; i++) flocos.push({ x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() * 2.4, v: 18 + Math.random() * 40, f: Math.random() * 6, a: 0.35 + Math.random() * 0.5 });
    let ult = performance.now();
    function loop(t) {
      const dt = Math.min(0.05, (t - ult) / 1000); ult = t;
      if (!document.hidden) {
        g.clearRect(0, 0, W, H);
        for (const p of flocos) {
          p.y += p.v * dt; p.f += dt; p.x += Math.sin(p.f) * 12 * dt;
          if (p.y > H + 5) { p.y = -5; p.x = Math.random() * W; }
          g.globalAlpha = p.a; g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
        }
        // sem neve em cima de vídeo/transmissão (SimasTelas, SimasTok, TV...)
        g.globalAlpha = 1;
        for (const v of document.querySelectorAll('video,iframe,canvas:not(#natal-neve)')) { const r = v.getBoundingClientRect(); if (r.width > 40 && r.height > 40 && r.bottom > 0 && r.top < H) g.clearRect(r.left - 2, r.top - 2, r.width + 4, r.height + 4); }
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }
  if (document.body) montar(); else document.addEventListener('DOMContentLoaded', montar);
})();
