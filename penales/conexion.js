// Conexión directa entre dos celulares (WebRTC con PeerJS). El que crea la tanda usa un nombre fijo
// y el otro lo busca. Cada uno manda su estado completo; si se corta, se reintenta solo.
// Del rival no se confía en nada: solo texto JSON, se copian únicamente los campos conocidos y,
// si inunda de mensajes, se lo corta y no vuelve a entrar en esa sala.
const Directo = (() => {
  let peer = null, con = null, yo = {}, otro = null, avisar = () => {}, sala = null, lado = 0, oido = 0, intento = 0;
  const poner = p => { const habia = !!otro; otro = p; if (p || habia) avisar(); };
  const numero = v => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e4;
  const jugada = (o, ks) => { if (!o || typeof o !== 'object') return null; const r = {}; for (const k of ks) if (Object.hasOwn(o, k) && numero(o[k])) r[k] = o[k]; return r; };
  function limpiar(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
    const r = {};
    for (const k of ['side', 'team', 'm']) if (numero(d[k])) r[k] = d[k];
    for (const k of ['g', 'k']) if (typeof d[k] === 'string' && d[k].length <= 80) r[k] = d[k];
    r.sh = jugada(d.sh, ['n', 'x', 'y', 'T', 'c']); r.rs = jugada(d.rs, ['n', 'x', 'y', 't']);
    return r;
  }
  let echado = false, esperando = 0;
  const mandar = () => { if (con && con.open) try { con.send({ p: yo }); } catch {} };
  function usar(c) {
    if (echado || c.serialization !== 'json' || esperando > 3) return c.close();
    let cupo = 40, antes = Date.now(), contado = true; esperando++;
    const libre = () => { if (contado) { contado = false; esperando--; } };
    setTimeout(() => { libre(); if (!c.open) c.close(); }, 15000);
    c.on('open', () => { libre(); if (con && con !== c) con.close(); con = c; oido = Date.now(); mandar(); });
    c.on('data', d => { 
      if (echado) return;
      const ya = Date.now(); cupo = Math.min(40, cupo + (ya - antes) / 125) - 1; antes = ya;
      if (cupo < 0) { echado = true; c.close(); if (c === con) { con = null; poner(null); } return; }
      if (c !== con || !d || typeof d !== 'object') return;
      oido = ya; const p = limpiar(d.p); if (p) poner({ sameTab: false, presence: p });
    });
    c.on('close', () => { if (c === con) { con = null; poner(null); } });
    c.on('error', () => {});
  }
  const llamar = () => { if (peer && peer.open && lado === 1 && !con && !echado) { intento = Date.now(); usar(peer.connect('villapepe-' + sala, { reliable: true, serialization: 'json' })); } };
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
    empezar(s, l) { this.parar(); sala = s; lado = l; echado = false; abrir(); },
    parar() { mandar(); const p = peer; sala = con = peer = null; otro = null; if (p) setTimeout(() => p.destroy(), 300); }
  };
})();
