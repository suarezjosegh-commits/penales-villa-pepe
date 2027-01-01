// Conexión directa entre dos celulares (WebRTC con PeerJS). El que crea la tanda usa un nombre fijo
// y el otro lo busca. Cada uno manda su estado completo; si se corta, se reintenta solo.
const Directo = (() => {
  let peer = null, con = null, yo = {}, otro = null, avisar = () => {}, sala = null, lado = 0, oido = 0, intento = 0;
  const poner = p => { const habia = !!otro; otro = p; if (p || habia) avisar(); };
  const mandar = () => { if (con && con.open) try { con.send({ p: yo }); } catch {} };
  function usar(c) {
    c.on('open', () => { if (con && con !== c) con.close(); con = c; oido = Date.now(); mandar(); });
    c.on('data', d => { if (c !== con || !d || typeof d !== 'object') return; oido = Date.now(); if (d.p && typeof d.p === 'object') poner({ sameTab: false, presence: d.p }); });
    c.on('close', () => { if (c === con) { con = null; poner(null); } });
    c.on('error', () => {});
  }
  const llamar = () => { if (peer && peer.open && lado === 1 && !con) { intento = Date.now(); usar(peer.connect('villapepe-' + sala, { reliable: true })); } };
  function abrir() {
    const p = peer = lado ? new Peer(window.PEER_OPTS) : new Peer('villapepe-' + sala, window.PEER_OPTS);
    p.nacio = Date.now();
    p.on('open', llamar);
    p.on('connection', c => { if (p !== peer || lado) return c.close(); if (con && con.open && Date.now() - oido < 7000) { c.on('open', () => c.close()); return; } usar(c); });
    p.on('error', e => { if (p === peer && !['peer-unavailable', 'webrtc'].includes(e.type)) { p.destroy(); } });
  }
  function revisar() {
    if (!sala) return;
    const ya = Date.now();
    if (con && ya - oido > 9000) { const c = con; con = null; c.close(); poner(null); }
    if (!peer || peer.destroyed) { if (!peer || ya - peer.nacio > 2500) abrir(); return; }
    if (peer.disconnected && !(con && con.open)) { try { peer.reconnect(); } catch { peer.destroy(); } }
    if (!con && ya - intento > 6000) llamar();
    mandar();
  }
  setInterval(revisar, 2000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { oido = Math.max(oido, Date.now() - 6000); revisar(); } });
  return {
    directo: true,
    peers: () => otro ? [otro] : [],
    onPeers(f) { avisar = f; },
    async presence(x) { yo = { ...yo, ...x }; for (const k in yo) if (yo[k] === null) delete yo[k]; mandar(); },
    empezar(s, l) { this.parar(); sala = s; lado = l; abrir(); },
    parar() { mandar(); const p = peer; sala = con = peer = null; otro = null; if (p) setTimeout(() => p.destroy(), 300); }
  };
})();
