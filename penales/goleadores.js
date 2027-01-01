// Apodo opcional y tabla de goleadores. Solo funciona donde está el servidor (Vercel).
window.Goleadores = ({ $, show, shirt, datos, equipos }) => {
  if (/\.github\.io$/.test(location.hostname)) return null;
  const KEY = 'goleador1';
  let yo = null; try { yo = JSON.parse(localStorage.getItem(KEY)); } catch {}
  const guardar = v => { yo = v; try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch {} };
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), n = v => Math.max(0, Math.floor(+v) || 0);
  const pedir = async d => {
    try {
      const r = await fetch('/api/goles', d ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) } : {});
      const j = await r.json(); return r.ok ? j : { error: j.error || 'falla' };
    } catch { return { error: 'red' }; }
  };
  const AVISO = { apagada: 'La tabla todavía no está encendida. Probá más tarde.', red: 'No hay conexión. Probá de nuevo en un rato.', espera: 'Demasiados intentos seguidos. Esperá un rato.', forma: 'Usá de 3 a 12 letras o números.', malo: 'Ese apodo no se puede usar. Elegí otro.', usado: 'Ese apodo ya lo tiene alguien. Probá con otro.', retirado: 'Tu apodo ya no está en la tabla. Podés elegir otro.' };
  const decir = e => AVISO[e] || 'Algo falló. Probá de nuevo en un rato.';
  const suma = async ver => { const r = await pedir({ que: 'suma', id: yo.id, clave: yo.clave, ver, ...datos() }); if (r.error === 'retirado') guardar(null); return r; };
  const lista = t => t?.length ? `<ol id="gol">${t.slice(0, 50).map((x, i) => `<li class="${yo && x.n === yo.apodo ? 'yo' : ''}"><em>${i + 1}</em>${shirt(x.e < equipos ? n(x.e) : 0)}<b>${esc(x.n)}</b><span>${n(x.a)} ataj.</span><strong>${n(x.g)}</strong></li>`).join('')}</ol>` : '<p><b>Todavía no hay goles anotados.</b> Podés ser el primero.</p>';
  let turno = 0;
  async function abrir(aviso) {
    const t = ++turno;
    show('<h2>Goleadores</h2><p id="gt"><b>Cargando…</b></p><button data-a="home">Volver</button>');
    const r = yo ? await suma(1) : await pedir();
    if (r.error === 'retirado') return t === turno && $('gt') && abrir(decir('retirado'));
    if (t !== turno || !$('gt')) return;
    if (r.error) { $('gt').innerHTML = `<b>${decir(r.error)}</b>`; return; }
    show(`<h2>Goleadores</h2>${lista(r.tabla)}` + (yo
      ? `<p><b>${esc(yo.apodo)}</b>: ${r.yo.g ? `vas ${n(r.yo.p)}.º con ${n(r.yo.g)} ${r.yo.g === 1 ? 'gol' : 'goles'}` : 'hacé goles en la copa o en línea para aparecer'}.</p><button data-a="home">Volver</button><button class="chico" data-a="olvidar">Borrar mi apodo</button>`
      : `<div id="alta"><input id="apodo" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Tu apodo" aria-label="Tu apodo"><button class="go" data-a="anotar">Anotarme</button></div><p id="av" role="status">${aviso || 'Cuentan los goles de la copa y en línea. El apodo lo ve cualquiera: no pongas tu nombre completo.'}</p><button data-a="home">Volver</button>`));
    const fila = $('in').querySelector('#gol .yo'), ol = $('gol'); if (fila) ol.scrollTop = fila.offsetTop - ol.offsetTop - ol.clientHeight / 2 + 22;
    $('apodo')?.addEventListener('keydown', e => { if (e.key === 'Enter') anotar(); });
  }
  let ocupado = false;
  async function anotar() {
    const i = $('apodo'); if (!i || ocupado) return;
    const apodo = i.value.trim(); if (apodo.length < 3) { $('av').innerHTML = `<b>${AVISO.forma}</b>`; i.focus(); return; }
    ocupado = true; $('av').innerHTML = '<b>Anotándote…</b>';
    const r = await pedir({ que: 'alta', apodo }); ocupado = false;
    if (r.error) { if ($('av')) $('av').innerHTML = `<b>${decir(r.error)}</b>`; return; }
    guardar({ id: r.id, clave: r.clave, apodo: r.apodo }); if ($('av')) abrir(); else suma();
  }
  async function olvidar(b) {
    if (!b.dataset.si) { b.dataset.si = 1; b.textContent = 'Tocá de nuevo para borrarlo'; return; }
    if (ocupado || !yo) return; ocupado = true; b.textContent = 'Borrando…';
    const r = await pedir({ que: 'baja', id: yo.id, clave: yo.clave }); ocupado = false;
    if (r.error) { b.textContent = 'No se pudo borrar. Probá de nuevo'; return; }
    guardar(null); if (b.isConnected) abrir();
  }
  return { abrir, anotar, olvidar, sumar: () => { if (yo) suma(); }, anotado: () => !!yo };
};
