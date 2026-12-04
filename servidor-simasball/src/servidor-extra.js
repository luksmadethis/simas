// ===== servidor (roda dentro do Durable Object da Cloudflare, no lugar do "dono da sala") =====
function srvInicia(n) { NET.on = NET.host = NET.conectado = true; NET.srv = false; NET.meuId = 'srv'; NET.sala = n; SALA = { n, nome: 'Sala ' + n, vagas: [], esp: [], ban: [], emJogo: false }; }
function srvLider() { if (!SALA) return; const hum = SALA.vagas.filter(v => !v.bot && v.id); let d = hum.find(v => v.dono); for (const v of SALA.vagas) if (v !== d) delete v.dono; if (!d && hum[0]) { d = hum[0]; d.dono = true; } SALA.nome = 'Sala ' + SALA.n + (d ? ' · ' + d.nome : ''); }
function srvConecta(id, ws) { const c = { peer: id, open: true, send(m) { try { ws.send(JSON.stringify(m)); } catch (e) { } }, close() { c.open = false; try { ws.close(); } catch (e) { } } }; c.send({ t: 'eu', id }); return c; }
function srvMsg(c, d) { if (!d || typeof d !== 'object' || !SALA) return; const v = SALA.vagas.find(x => x.id === c.peer), lider = !!(v && v.dono);
  switch (d.t) {
    case 'cfg': { if (!lider || SALA.emJogo) return; const k = d.cfg || {}; if (MODOS[k.jogo]) cfg.jogo = k.jogo; if (MAPAS[k.mapa]) cfg.mapa = k.mapa; if ([0, 1, 2].includes(k.nivel)) cfg.nivel = k.nivel; if (k.tipo === 'gols' || k.tipo === 'tempo') cfg.tipo = k.tipo; if ([0, 3, 5].includes(k.lim)) cfg.lim = k.lim; if (cfg.jogo === 'fifa') cfg.modo = 2; mandaSala(); return; }
    case 'bot': { if (!lider || SALA.emJogo || (d.time !== 'r' && d.time !== 'b')) return; if (SALA.vagas.filter(x => x.time === d.time).length >= cap()) return; botNovo(d.time); const b = SALA.vagas[SALA.vagas.length - 1]; if (Number.isInteger(d.pos) && d.pos >= 0 && d.pos < cap() && !SALA.vagas.some(x => x !== b && x.time === d.time && x.pos === d.pos)) b.pos = d.pos; mandaSala(); return; }
    case 'tira': { if (!lider) return; const a = SALA.vagas[d.i]; if (!a) return; if (a.bot) { if (SALA.emJogo) return; SALA.vagas.splice(d.i, 1); mandaSala(); } else if (a.id && a.id !== c.peer) { expulsa(a.id); srvLider(); mandaSala(); } return; }
    case 'tiraEsp': if (lider && d.id !== c.peer) expulsa(d.id); return;
    case 'iniciar': { if (!lider || SALA.emJogo) return; const todos = SALA.vagas.every(x => x.pronto || x.bot || x.dono), doisLados = ['r', 'b'].every(t => SALA.vagas.some(x => x.time === t)); if (!todos || !doisLados) return; SALA.emJogo = true; novaPartida(); return; }
  }
  hostRecebe(c, d);
  if (d.t === 'oi' || d.t === 'troca' || d.t === 'assistir') { srvLider(); mandaSala(); }
}
function srvSai(c) { hostSaiu(c.peer, c); srvLider(); mandaSala(); }
function srvVazio() { return NET.conns.size === 0; }
function srvTick() { if (E && !E.fim) simula(); }
return { srvInicia, srvConecta, srvMsg, srvSai, srvVazio, srvTick, info: () => SALA ? infoPub() : null };
