// SimasTelas: salas exclusivas (SimasTurbo, 137 Records)
// - presença no Firestore (telasOn/{CID}) pro lobby mostrar quem tá em cada sala, ping e quem tá ao vivo
// - chat da sala (telasChat) que zera todo dia (só mostra o dia de hoje; workflow apaga os antigos de madrugada)
// - arquivos: sobem pro Litterbox (até 1 GB, somem sozinhos em 24h); reserva: Cloudinary
(function () {
  const SALAS = { simasturbo: { nome: 'SimasTurbo', ic: '🌈', cor: '#ff6ec7' }, '137records': { nome: '137 Records', ic: '<img src="/simastelas/logo-137.jpg" alt="" style="width:18px;height:18px;border-radius:5px;vertical-align:-4px">', cor: '#5cf2b0', tema137: true } };
  const S = SALAS[ROOM] || { nome: ROOM, ic: '📺', cor: '#ffd23f' };
  const cfg = { apiKey: "AIzaSyA0G_qSK5eEVzGnLskGS8leXCwC7XNzK0A", authDomain: "simasfitness2.firebaseapp.com", projectId: "simasfitness2", storageBucket: "simasfitness2.firebasestorage.app", messagingSenderId: "1068623437415", appId: "1:1068623437415:web:63ccdb065e991452563ec2" };
  if (typeof firebase === 'undefined') return;
  if (!firebase.apps.length) firebase.initializeApp(cfg);
  const auth = firebase.auth(), db = firebase.firestore(), FV = firebase.firestore.FieldValue;
  const hoje = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);   // dia em Brasília
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tam = b => b > 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';

  // ---------- visual ----------
  const css = `
#salaTag{display:inline-flex;align-items:center;gap:6px;margin:6px 0 0;font:800 12px system-ui;color:#fff;text-decoration:none;background:#1e1b28;border:1px solid #2a2733;border-radius:999px;padding:4px 10px}
#salaTag:hover{border-color:${S.cor}}
#chatBtn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:10px;background:#1e1b28;border:1px solid ${S.cor};color:#fff;border-radius:12px;padding:10px 14px;font:800 14px system-ui;cursor:pointer}
#chatBtn:hover,#chatBtn.on{background:${S.cor};color:#111}
#chatBtn.flut{position:fixed;left:16px;bottom:16px;width:auto;z-index:900}
#chatBtn .n{display:none;margin-left:6px;background:#e40303;border-radius:999px;padding:0 7px;font-size:12px}
#chatBtn.tem .n{display:inline-block}
#chatBox{position:fixed;right:0;top:58px;bottom:0;width:min(380px,100vw);z-index:950;background:#15131d;border-left:1px solid #2a2733;display:none;flex-direction:column;font-family:system-ui,sans-serif;color:#eee;box-shadow:-10px 0 30px rgba(0,0,0,.5)}
#chatBox.aberto{display:flex}
#chatBox header{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:3px solid ${S.cor}}
#chatBox header b{font-size:15px}#chatBox header small{color:#9a95a8;font-size:11px;display:block}
#chatBox header button{margin-left:auto;background:none;border:0;color:#aaa;font-size:24px;cursor:pointer}
#chatMsgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
.cm{background:#1e1b28;border-radius:12px;padding:8px 10px;max-width:92%;align-self:flex-start;word-wrap:break-word}
.cm.eu{align-self:flex-end;background:#2a1f3a}
.cm .q{font-size:11px;font-weight:800;margin-bottom:2px}.cm .q i{font-style:normal;color:#777;font-weight:600;margin-left:6px}
.cm .tx{font-size:14px;white-space:pre-wrap}
.cm img,.cm video{max-width:100%;max-height:260px;border-radius:8px;display:block;margin-top:4px}
.cm audio{width:100%;margin-top:4px}
.cm a.arq{display:flex;gap:8px;align-items:center;margin-top:4px;background:#0d0c12;border:1px solid #2a2733;border-radius:8px;padding:8px;color:#fff;text-decoration:none;font-size:13px}
.cm a.arq span{color:#9a95a8;font-size:11px}
#chatVazio{color:#777;text-align:center;font-size:13px;margin:auto}
#chatForm{display:flex;gap:6px;padding:10px;border-top:1px solid #2a2733;align-items:flex-end}
#chatForm textarea{flex:1;min-width:0;resize:none;max-height:120px;background:#0d0c12;border:1px solid #333;border-radius:14px;color:#fff;padding:9px 12px;font:14px system-ui;outline:none}
#chatForm button,#chatForm label{background:#1e1b28;border:1px solid #333;border-radius:50%;width:40px;height:40px;flex:none;display:grid;place-items:center;color:#fff;cursor:pointer;font-size:17px}
#chatForm button[type=submit]{background:${S.cor};border:0;color:#111}
#chatUp{padding:0 12px 8px;font-size:12px;color:#9a95a8;display:none}
#chatUp.on{display:block}#chatUp .bar{height:5px;background:#2a2733;border-radius:4px;margin-top:4px;overflow:hidden}#chatUp .bar i{display:block;height:100%;width:0;background:${S.cor}}
#chatBox.solta{outline:3px dashed ${S.cor};outline-offset:-8px}`;
  const st = document.createElement('style'); st.textContent = css + (S.tema137 ? `
/* tema da 137 Records: verde/água neon da logo */
.sbar,.sb-gaveta,.natal-luzes,#natal-neve{display:none!important}
#chatBox{top:0!important}
:root{--rainbow:linear-gradient(90deg,#b8ffd0,#5cf2b0,#2fd6c4,#5cf2b0,#b8ffd0)!important}
body{background:radial-gradient(900px 400px at 15% -100px,rgba(92,242,176,.12),transparent 70%),#0a100e!important}
.side,.side-head{background-color:#0c1412!important;border-color:#16302a!important}
.logo137{display:flex;align-items:center;gap:10px;font:900 22px system-ui;background:linear-gradient(180deg,#d4ffe4,#5cf2b0 55%,#2fd6c4);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 8px rgba(92,242,176,.45))}
.logo137 img{width:38px;height:38px;border-radius:10px;box-shadow:0 0 14px rgba(92,242,176,.5)}
button.primary,.btn-primary{background:linear-gradient(90deg,#5cf2b0,#2fd6c4)!important;color:#062019!important}
` : ''); document.head.appendChild(st);
  if (S.tema137) {
    const troca = [
      [/Faz live ai primo/g, 'Bah, faz live aí, guri'], [/ai primo/g, 'aí, guri'], [/primo/gi, 'guri'], [/mermao|mermão/gi, 'tchê'], [/caralho/gi, 'bah'],
      [/carregando a sala…/g, 'carregando a sala, tchê…'], [/entrando…/g, 'chegando, tchê…'], [/Bota um nick aí/g, 'Bota um apelido aí'],
      [/Não achei câmera/g, 'Bah, não achei câmera'], [/Liga a câmera primeiro/g, 'Liga a câmera antes, guri'], [/Copiado! Cola no Discord/g, 'Copiado, tchê! Cola no Discord'],
      [/camera de volta 📷/g, 'câmera de volta, tri 📷'], [/Sem permissão pro microfone/g, 'Bah, tá sem permissão pro microfone'], [/le essa porra/g, 'lê isso aqui, tchê, bah'],
      [/arrombado/gi, 'loco de especial'], [/PUTA Q PARIU/g, 'BAH, TCHÊ'], [/ninguém aqui/g, 'não tem vivente aqui'], [/Tá indo sem som da tela/g, 'Bah, tá indo sem som da tela']
    ];
    const gaucho = t => troca.reduce((a, [r, v]) => a.replace(r, v), t);
    if (typeof toast === 'function') { const t0 = toast; window.toast = toast = m => t0(gaucho(String(m))); }
    const walk = n => { if (n.nodeType === 3) { const v = gaucho(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(n.tagName) && n.id !== 'chatMsgs') n.childNodes.forEach(walk); };
    walk(document.body); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(walk))).observe(document.body, { childList: true, subtree: true });
    const tl = document.querySelector('.center-msg h1, .empty h1'); 
  }
  if (S.tema137) { const lg = document.querySelector('.side-head .logo'); if (lg) lg.outerHTML = '<div class="logo137" title="137 Records"><img src="/simastelas/logo-137.jpg" alt="137">137 Records</div>'; const fav = document.querySelector('link[rel~="icon"]'); if (fav) fav.href = '/simastelas/logo-137.jpg'; }

  // nome da sala + volta pro lobby
  const head = document.querySelector('.side-head');
  if (head) { const a = document.createElement('a'); a.id = 'salaTag'; a.href = '/simastelas/salas/'; a.innerHTML = `${S.ic} ${esc(S.nome)} <span style="color:#9a95a8;font-weight:600">· ${S.tema137 ? 'trocar de sala, tchê' : 'trocar sala'}</span>`; head.appendChild(a); }
  document.title = S.nome + ' · SimasTelas';

  const btn = document.createElement('button'); btn.id = 'chatBtn'; btn.innerHTML = '💬 chat da sala<span class="n">0</span>';
  const box = document.createElement('div'); box.id = 'chatBox';
  const G = !!S.tema137;   // 137 = guris do sul: tudo em gauchês
  const T = { vazio: G ? 'bah, ninguém falou nada hoje, tchê 🧉' : 'ninguém falou nada hoje ainda 🦗', ph: G ? 'manda a letra, guri...' : 'manda a braba...', sub: G ? 'zera todo dia, tchê · arquivo até 1 GB, some em 24h' : 'zera todo dia (meia-noite) · arquivo até 1 GB, some em 24h', con: G ? 'peraí, guri, o chat tá conectando…' : 'chat ainda conectando…', nao: G ? 'bah, não foi, tenta de novo tchê' : 'não enviou, tenta de novo', sub2: G ? 'subindo' : 'subindo', falha: G ? 'deu ruim, tchê, não subiu ' : 'não deu pra subir ', gb: G ? 'bah, guri, máximo 1 GB por arquivo' : 'máximo 1 GB por arquivo' };
  box.innerHTML = `<header><div><b>${S.ic} chat · ${esc(S.nome)}</b><small>${T.sub}</small></div><button aria-label="fechar">×</button></header>
<div id="chatMsgs"><div id="chatVazio">${T.vazio}</div></div>
<div id="chatUp"><span></span><div class="bar"><i></i></div></div>
<form id="chatForm"><label title="mandar arquivo">📎<input type="file" hidden multiple></label><textarea rows="1" maxlength="2000" placeholder="${T.ph}"></textarea><button type="submit" title="enviar">➤</button></form>`;
  if (head) head.appendChild(btn); else { btn.classList.add('flut'); document.body.appendChild(btn); }
  document.body.appendChild(box);
  const msgsEl = box.querySelector('#chatMsgs'), ta = box.querySelector('textarea'), fileIn = box.querySelector('input[type=file]');
  let aberto = false, naoLidas = 0, uid = null;
  const abrir = v => { aberto = v; box.classList.toggle('aberto', v); btn.classList.toggle('on', v); if (v) { naoLidas = 0; badge(); msgsEl.scrollTop = msgsEl.scrollHeight; setTimeout(() => ta.focus(), 30); } };
  const badge = () => { btn.classList.toggle('tem', naoLidas > 0); btn.querySelector('.n').textContent = naoLidas > 99 ? '99+' : naoLidas; };
  btn.onclick = () => abrir(!aberto);
  box.querySelector('header button').onclick = () => abrir(false);
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); box.querySelector('#chatForm').requestSubmit(); } });
  ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; });

  const meuNome = () => (typeof nick !== 'undefined' && nick) || 'anônimo';
  async function enviar(txt, arq) {
    if (!uid) { toast && toast(T.con); return; }
    await db.collection('telasChat').add({ sala: ROOM, dia: hoje(), nome: meuNome().slice(0, 30), cid: CID, txt: (txt || '').slice(0, 2000), arq: arq || null, t: FV.serverTimestamp() });
  }
  box.querySelector('#chatForm').onsubmit = e => { e.preventDefault(); const t = ta.value.trim(); if (!t) return; ta.value = ''; ta.style.height = 'auto'; enviar(t).catch(() => toast && toast(T.nao)); };

  // ---------- upload ----------
  const upEl = box.querySelector('#chatUp');
  function sobe(url, fd, onp) {
    return new Promise((ok, erro) => { const x = new XMLHttpRequest(); x.open('POST', url); x.upload.onprogress = e => e.lengthComputable && onp(e.loaded / e.total); x.onload = () => x.status < 300 ? ok(x.responseText) : erro(new Error(x.status + '')); x.onerror = () => erro(new Error('rede')); x.send(fd); });
  }
  async function mandarArquivo(f) {
    if (f.size > 1e9) { toast && toast(T.gb); return; }
    upEl.classList.add('on'); const lbl = upEl.querySelector('span'), bar = upEl.querySelector('i');
    const prog = p => { bar.style.width = (p * 100).toFixed(0) + '%'; lbl.textContent = `subindo ${f.name} · ${(p * 100).toFixed(0)}%`; };
    prog(0);
    let url = null;
    try {
      const fd = new FormData(); fd.append('reqtype', 'fileupload'); fd.append('time', '24h'); fd.append('fileToUpload', f, f.name);
      const r = (await sobe('https://litterbox.catbox.moe/resources/internals/api.php', fd, prog)).trim();
      if (/^https?:\/\//.test(r)) url = r;
    } catch (e) { }
    if (!url && f.size <= 100e6) {   // reserva: Cloudinary (até 100 MB)
      try { const fd = new FormData(); fd.append('file', f); fd.append('upload_preset', 'nv5gv6px'); fd.append('folder', 'simastelas'); const r = JSON.parse(await sobe('https://api.cloudinary.com/v1_1/k4mjzxdz/auto/upload', fd, prog)); url = r.secure_url; } catch (e) { }
    }
    upEl.classList.remove('on');
    if (!url) { toast && toast(T.falha + f.name + ' 😩'); return; }
    await enviar('', { url, nome: f.name.slice(0, 120), tam: f.size, tipo: (f.type || '').slice(0, 60) });
  }
  const varios = async fs => { for (const f of fs) await mandarArquivo(f); };
  fileIn.onchange = () => { varios([...fileIn.files]); fileIn.value = ''; };
  box.addEventListener('dragover', e => { e.preventDefault(); box.classList.add('solta'); });
  box.addEventListener('dragleave', () => box.classList.remove('solta'));
  box.addEventListener('drop', e => { e.preventDefault(); box.classList.remove('solta'); varios([...e.dataTransfer.files]); });
  ta.addEventListener('paste', e => { const fs = [...(e.clipboardData || {}).files || []]; if (fs.length) { e.preventDefault(); varios(fs); } });

  // ---------- mensagens ----------
  function render(docs) {
    if (!docs.length) { msgsEl.innerHTML = '<div id="chatVazio">' + T.vazio + '</div>'; return; }
    const perto = msgsEl.scrollHeight - msgsEl.scrollTop - msgsEl.clientHeight < 80;
    msgsEl.innerHTML = docs.map(d => {
      const h = d.t && d.t.toDate ? d.t.toDate().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';
      let a = '';
      if (d.arq && /^https:\/\//.test(d.arq.url)) {
        const u = esc(d.arq.url), t = d.arq.tipo || '';
        if (t.startsWith('image/')) a = `<a href="${u}" target="_blank" rel="noopener"><img src="${u}" loading="lazy" alt=""></a>`;
        else if (t.startsWith('video/')) a = `<video src="${u}" controls preload="metadata"></video>`;
        else if (t.startsWith('audio/')) a = `<audio src="${u}" controls preload="none"></audio>`;
        a += `<a class="arq" href="${u}" target="_blank" rel="noopener" download>📄 <div>${esc(d.arq.nome)}<br><span>${tam(d.arq.tam || 0)} · baixar</span></div></a>`;
      }
      return `<div class="cm ${d.cid === CID ? 'eu' : ''}"><div class="q" style="color:${colorOf(d.nome || '?')}">${esc(d.nome || '?')}<i>${h}</i></div>${d.txt ? `<div class="tx">${esc(d.txt)}</div>` : ''}${a}</div>`;
    }).join('');
    if (perto || !aberto) msgsEl.scrollTop = msgsEl.scrollHeight;
  }
  let dia = null, unsub = null, primeira = true;
  function ouvir() {
    if (dia === hoje()) return; dia = hoje(); primeira = true;
    if (unsub) unsub();
    unsub = db.collection('telasChat').where('sala', '==', ROOM).where('dia', '==', dia).onSnapshot(s => {
      const docs = s.docs.map(x => x.data()).sort((a, b) => ((a.t && a.t.toMillis()) || 9e15) - ((b.t && b.t.toMillis()) || 9e15));
      if (!primeira && !aberto) { const novas = s.docChanges().filter(c => c.type === 'added' && c.doc.data().cid !== CID).length; if (novas) { naoLidas += novas; badge(); } }
      primeira = false; render(docs);
    }, e => console.warn('chat', e));
  }
  setInterval(ouvir, 60000);   // virou o dia: chat limpo

  // ---------- presença (pro lobby) ----------
  const ref = db.collection('telasOn').doc(CID);
  function presenca() {
    if (!uid) return;
    let ping = null; try { ping = myPing(); } catch (e) { }
    const live = !!(B.screen || B.cam);
    ref.set({ sala: ROOM, nome: meuNome().slice(0, 30), ping: typeof ping === 'number' ? Math.round(ping) : null, net: typeof netMs === 'number' ? netMs : null, live, dono: !!(typeof hub !== 'undefined' && hub), cel: !!(typeof IS_MOBILE !== 'undefined' && IS_MOBILE), t: FV.serverTimestamp() }).catch(() => { });
  }
  addEventListener('pagehide', () => { try { ref.delete(); } catch (e) { } });

  auth.onAuthStateChanged(u => { if (u) { uid = u.uid; ouvir(); presenca(); } });
  auth.signInAnonymously().catch(e => console.warn('auth', e));
  setInterval(presenca, 15000);
})();
