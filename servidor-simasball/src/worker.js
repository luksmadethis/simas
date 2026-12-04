import { criaJogo } from './jogo.js';
const N_SALAS = 6;
// salas criadas na América do Sul (São Paulo), perto da galera
const sala = (env, n) => env.SALA.get(env.SALA.idFromName('sam-sala-' + n), { locationHint: 'sam' });
const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };

// "navegador de mentira": tudo que o jogo tenta desenhar/tocar vira nada
function fake() { const f = function () { }; const P = new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive) return h => h === 'number' ? 0 : ''; if (k === Symbol.iterator) return function* () { }; if (k === 'contains') return () => true; if (k === 'then') return undefined; if (k === 'length') return 0; return P; }, set() { return true; }, apply() { return P; }, construct() { return P; }, has() { return true; } }); return P; }
function globais() { const P = fake(), mem = new Map(); return { document: P, window: { addEventListener() { } }, localStorage: { getItem: k => mem.has(k) ? mem.get(k) : null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) }, Audio: function () { return P; }, AudioContext: undefined, requestAnimationFrame() { }, addEventListener() { }, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, matchMedia: () => ({ matches: false, addEventListener() { } }), Peer: undefined, Worker: undefined, firebase: undefined, YT: undefined, fetch: () => Promise.reject(new Error('sem fetch')), open() { }, WebSocket: undefined }; }

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: { ...CORS, 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Allow-Headers': '*' } });
    if (url.pathname === '/salas') {
      const ls = await Promise.all(Array.from({ length: N_SALAS }, (_, i) => sala(env, i + 1).fetch('https://sala/info?n=' + (i + 1)).then(r => r.json()).catch(() => ({ n: i + 1, vazia: true }))));
      return new Response(JSON.stringify(ls), { headers: CORS });
    }
    const m = url.pathname.match(/^\/sala\/(\d)$/);
    if (m && +m[1] >= 1 && +m[1] <= N_SALAS) return sala(env, m[1]).fetch('https://sala/ws?n=' + m[1], req);
    return new Response('SimasBall server ok', { headers: CORS });
  }
};

export class Sala {
  constructor(state) { this.state = state; this.jogo = null; this.laco = null; }
  async fetch(req) {
    const url = new URL(req.url), n = +url.searchParams.get('n') || 1;
    if (url.pathname === '/info') { const i = this.jogo && this.jogo.info(); return new Response(JSON.stringify(i && (i.jog || i.esp) ? { ...i, n } : { n, vazia: true })); }
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('precisa de websocket', { status: 426 });
    const par = new WebSocketPair(), [cli, srv] = Object.values(par); srv.accept();
    if (!this.jogo) { this.jogo = criaJogo(globais()); this.jogo.srvInicia(n); this.laco = setInterval(() => { try { this.jogo && this.jogo.srvTick(); } catch (e) { console.log('tick', e && e.stack); } }, 1000 / 60); }
    const jogo = this.jogo, id = 'p' + Math.random().toString(36).slice(2, 10), c = jogo.srvConecta(id, srv);
    srv.addEventListener('message', e => { let d; try { d = JSON.parse(e.data); } catch (x) { return; } try { jogo.srvMsg(c, d); } catch (x) { console.log('msg', x && x.stack); } });
    let foi = false; const fecha = () => { if (foi) return; foi = true; c.open = false; try { jogo.srvSai(c); } catch (x) { } if (this.jogo === jogo && jogo.srvVazio()) { clearInterval(this.laco); this.laco = null; this.jogo = null; } };
    srv.addEventListener('close', fecha); srv.addEventListener('error', fecha);
    return new Response(null, { status: 101, webSocket: cli });
  }
}
