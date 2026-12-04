// servidor do SimasBall pra rodar numa máquina normal (Oracle em São Paulo), mesma lógica do Durable Object
import http from 'http';
import { WebSocketServer } from 'ws';
import { criaJogo } from '../src/jogo.js';
import { globais } from '../src/globais.js';
const N_SALAS = 6, PORTA = +process.env.PORTA || 8787;
const CORS = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const salas = new Map();   // n -> { jogo, laco }
function info(n) { const s = salas.get(n), i = s && s.jogo.info(); return i && (i.jog || i.esp) ? { ...i, n } : { n, vazia: true }; }
const srv = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'OPTIONS') { res.writeHead(204, { ...CORS, 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Allow-Headers': '*' }); return res.end(); }
  if (url.pathname === '/salas') { res.writeHead(200, CORS); return res.end(JSON.stringify(Array.from({ length: N_SALAS }, (_, i) => info(i + 1)))); }
  res.writeHead(200, CORS); res.end(JSON.stringify({ ok: true, salas: [...salas.keys()] }));
});
const wss = new WebSocketServer({ noServer: true, perMessageDeflate: false });
srv.on('upgrade', (req, sock, head) => {
  const m = new URL(req.url, 'http://x').pathname.match(/^\/sala\/(\d)$/), n = m && +m[1];
  if (!n || n < 1 || n > N_SALAS) return sock.destroy();
  wss.handleUpgrade(req, sock, head, ws => conecta(n, ws));
});
function conecta(n, ws) {
  try { ws._socket.setNoDelay(true); } catch (e) { }
  let s = salas.get(n);
  if (!s) { const jogo = criaJogo(globais()); jogo.srvInicia(n); s = { jogo }; s.laco = setInterval(() => { try { jogo.srvTick(); } catch (e) { console.log('tick', e && e.stack); } }, 1000 / 60); salas.set(n, s); }
  const jogo = s.jogo, id = 'p' + Math.random().toString(36).slice(2, 10), c = jogo.srvConecta(id, ws);
  ws.on('message', b => { let d; try { d = JSON.parse(b); } catch (x) { return; } try { jogo.srvMsg(c, d); } catch (x) { console.log('msg', x && x.stack); } });
  let foi = false; const fecha = () => { if (foi) return; foi = true; c.open = false; try { jogo.srvSai(c); } catch (x) { } if (salas.get(n) === s && jogo.srvVazio()) { clearInterval(s.laco); salas.delete(n); } };
  ws.on('close', fecha); ws.on('error', fecha);
}
srv.listen(PORTA, process.env.HOST || '127.0.0.1', () => console.log('SimasBall servidor na porta', PORTA));
