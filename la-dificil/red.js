// Sala en línea: el que la crea es el anfitrión y los demás (hasta 3) se conectan directo a su celular (WebRTC con PeerJS).
// De lo que llega no se confía en nada: solo JSON, mensajes chicos, campos conocidos y cantidad limitada.
const Red = (() => {
  const PRE = 'ladificil-';
  let peer = null, sala = null, anfi = false, al = {}, con = null, cs = new Set(), oido = 0, intento = 0, error = '';
  const mandarA = (c, m) => { if (c && c.open) try { c.send(m); } catch {} };
  function escuchar(c) {
    let cupo = 30, antes = Date.now();
    c.on('data', m => {
      const ya = Date.now(); cupo = Math.min(30, cupo + (ya - antes) / 150) - 1; antes = ya;
      if (cupo < 0) return c.close();
      if (!m || typeof m !== 'object' || Array.isArray(m) || typeof m.t !== 'string') return;
      if (!sala || (c !== con && !cs.has(c))) return; c.oido = oido = ya; if (m.t === 'eco') return; al.mensaje(m, c);
    });
    c.on('close', () => { const era = cs.delete(c) || c === con; if (c === con) con = null; if (era) al.cierre?.(c); });
    c.on('error', () => {});
  }
  function llamar() {
    if (anfi || !peer || !peer.open || (con && con.open)) return;
    intento = Date.now(); const c = peer.connect(PRE + sala, { reliable: true, serialization: 'json' }); con = c; escuchar(c);
    c.on('open', () => { if (c !== con) return c.close(); oido = Date.now(); error = ''; al.conectado(); });
  }
  function abrir() {
    const p = peer = anfi ? new Peer(PRE + sala, window.PEER_OPTS) : new Peer(window.PEER_OPTS); p.nacio = Date.now();
    p.on('open', () => { if (p !== peer) return; if (anfi) al.conectado(); else llamar(); });
    p.on('connection', c => {
      if (p !== peer || !anfi || c.serialization !== 'json' || cs.size >= 8) return c.close();
      cs.add(c); c.oido = Date.now(); escuchar(c); setTimeout(() => { if (!c.listo) { c.close(); cs.delete(c); } }, 15000);
    });
    p.on('error', e => { if (p !== peer) return; if (e.type === 'peer-unavailable') { error = 'nadie'; con = null; al.aviso?.('nadie'); } else if (e.type !== 'webrtc') { if (e.type === 'unavailable-id') al.aviso?.('ocupada'); p.destroy(); } });
  }
  setInterval(() => {
    if (!sala) return; const ya = Date.now();
    if (!peer || peer.destroyed) { if (!peer || ya - peer.nacio > 3000) abrir(); return; }
    if (peer.disconnected) try { peer.reconnect(); } catch { peer.destroy(); }
    if (anfi) { for (const c of cs) if (ya - c.oido > 11000) { c.close(); cs.delete(c); al.cierre?.(c); } else mandarA(c, { t: 'eco' }); }
    else { if (con && con.open && ya - oido > 11000) { const c = con; con = null; c.close(); al.cierre?.(c); } if ((!con || !con.open) && ya - intento > 7000) { con?.close(); con = null; llamar(); } mandarA(con, { t: 'eco' }); }
  }, 2000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { oido = Date.now(); for (const c of cs) c.oido = oido; } });
  return {
    empezar(s, a, h) { this.parar(); sala = s; anfi = a; al = h; abrir(); },
    parar() { const p = peer, viejas = [...cs, con]; sala = peer = con = null; cs = new Set(); if (p) setTimeout(() => { for (const c of viejas) c?.close(); p.destroy(); }, 300); },
    mandar: m => mandarA(con, m), mandarA, get viva() { return !!(con && con.open); }, get error() { return error; },
  };
})();
