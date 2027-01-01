const $ = s => document.querySelector(s), app = $('#app'), capa = $('#capa');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const leer = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, poner = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const letras = (n, a = 'abcdefghjkmnpqrstuvwxyz23456789') => [...crypto.getRandomValues(new Uint8Array(n))].map(x => a[x % a.length]).join('');
const nombre = s => String(s ?? '').normalize('NFC').replace(/[^\p{L}\p{N} .'-]/gu, '').replace(/ +/g, ' ').trim().slice(0, 12);
const FRASES = ['¡Vamooo!', '¡Qué suertudo!', 'Andá a estudiar', 'Esa la sabía'];
const ASIENTO = ['#1b1b3a', '#e0245e', '#0f86c4', '#0c8a43'];
let yo = { n: '', a: 4, id: letras(20), mudo: false, ...leer('dificil-yo') };
const guardarYo = () => poner('dificil-yo', yo);
let modo = null, cod = '', V = null, clave = '', hechas = 0, giro = 0, conectado = false, mia = -1;   // modo: null | solo | anfi | inv

// ---------- Sonido ----------
let ac; const au = () => { if (yo.mudo) return null; try { ac ??= new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch { return null; } };
function nota(f, t = 0, d = .18, v = .16, tipo = 'triangle', f2) { if (!au()) return; const n = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + d); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .008); g.gain.exponentialRampToValueAtTime(.0008, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d + .02); }
const son = { tic: () => nota(1250, 0, .035, .07, 'square'), toque: () => nota(520, 0, .07, .09), bien: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .085, .28)), mal: () => { nota(233, 0, .22, .15, 'sawtooth', 180); nota(175, .17, .4, .15, 'sawtooth', 110); }, pega: () => { nota(180, 0, .12, .3, 'sine', 70); nota(1568, .1, .4, .08); nota(2093, .18, .5, .07); }, sobre: () => { for (let i = 0; i < 9; i++) nota(700 + i * 190, i * .035, .05, .05, 'sawtooth'); }, apuro: () => nota(880, 0, .06, .08, 'square'), gana: () => [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => nota(f, i * .14, .45, .17)) };

// ---------- Piezas ----------
const cara = (a, x = '', k = 0) => `<span class="cara ${x}" style="--c:${CATS[a].c};--s:${ASIENTO[k]}">${personaje(a)}</span>`;
const estrella = on => `<svg class="est ${on ? 'on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800l3.100 6.500 7.100.9-5.200 4.900 1.300 7.100L12 17.700l-6.300 3.500L7 14.100 1.800 9.200l7.100-.9z"/></svg>`;
const ico = d => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SOL = (r, n = 32) => `<g>${[...Array(n)].map((_, i) => `<path transform="rotate(${i * 360 / n})" d="${i % 2 ? `M-${r * .075} -${r * .5}Q${r * .09} -${r * .68} -${r * .01} -${r * .8}T0 -${r}Q${r * .1} -${r * .8} ${r * .05} -${r * .68}T${r * .075} -${r * .5}z` : `M-${r * .08} -${r * .5}L0 -${r * 1.02}L${r * .08} -${r * .5}z`}"/>`).join('')}<circle r="${r * .5}"/></g>`;
const RUEDA = (() => {
  const s = 360 / 7, R = 190, pt = a => { const r = (a - 90) * Math.PI / 180; return `${(R * Math.cos(r)).toFixed(2)} ${(R * Math.sin(r)).toFixed(2)}`; };
  const gajo = i => `M0 0L${pt(i * s - s / 2)}A${R} ${R} 0 0 1 ${pt(i * s + s / 2)}z`;
  return `<svg id="disco" viewBox="-212 -212 424 424" aria-hidden="true"><circle r="210" fill="#1b1b3a"/><circle r="202" fill="#fff"/>${CATS.map((k, i) => `<path d="${gajo(i)}" fill="${k.c}"/><path d="${gajo(i)}" fill="${k.l}" opacity=".35" clip-path="url(#aro)"/><g transform="rotate(${i * s}) translate(-41 -172) scale(.41)">${DIB[i]}</g>`).join('')}
  <path d="${gajo(6)}" fill="#fff"/><g transform="rotate(${6 * s}) translate(0 -130)" fill="#ffc814" stroke="#e5a400" stroke-width="1">${SOL(46, 16)}<g stroke="none" fill="#1b1b3a"><circle cx="-8" cy="-3" r="3"/><circle cx="8" cy="-3" r="3"/><path d="M-8 7q8 8 16 0" fill="none" stroke="#1b1b3a" stroke-width="3" stroke-linecap="round"/></g></g>
  ${[...Array(7)].map((_, i) => `<path d="M0 0L${pt(i * s + s / 2)}" stroke="#fff" stroke-width="5"/><circle r="6" fill="#1b1b3a" transform="rotate(${i * s + s / 2}) translate(0 -196)"/>`).join('')}<clipPath id="aro"><path clip-rule="evenodd" d="M-190-190H190V190H-190zM0-96A96 96 0 1 0 0 96 96 96 0 1 0 0-96z"/></clipPath></svg>`;
})();
const aviso = (t, ms = 3200) => { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('on'), ms); };
const fondo = (f, c) => { document.body.dataset.f = f; document.body.style.setProperty('--c', c || '#ffc814'); $('meta[name=theme-color]').content = c || '#ffc814'; };
$('#fondo').innerHTML = `<svg viewBox="-100 -100 200 200">${SOL(98)}</svg>`;

// ---------- Inicio ----------
const ABANICO = [[3, -2.25, -25], [1, 2.25, 25], [0, -1.45, -15], [5, 1.45, 15], [2, -.72, -7], [4, .1, 2]];
const quien = () => `<label class="campo"><span>Tu apodo</span><input id="nom" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Ej.: Pato" value="${esc(yo.n)}"></label><div class="elige" role="radiogroup" aria-label="Tu personaje">${CATS.map((k, i) => `<button role="radio" aria-checked="${yo.a === i}" aria-label="${k.a}" data-a="cara" data-i="${i}">${cara(i)}</button>`).join('')}</div>`;
function inicio() {
  salir(); clave = 'inicio'; fondo('inicio');
  app.innerHTML = `<section class="ini"><h1>La difícil</h1><p class="baj">¿Cuánto sabés de Argentina?</p><div class="abanico">${ABANICO.map(([i, x, r], n) => `<div style="--x:${x};--r:${r}deg;--n:${n}">${figurita(i, n === 5 ? 'holo' : '')}</div>`).join('')}</div>
  <div class="panel">${quien()}<button class="go" data-a="crear">Jugar con amigos</button><div class="dos"><button data-a="codigo">Tengo un código</button><button data-a="solo">Jugar solo</button></div><div class="pie"><button data-a="reglas">Cómo se juega</button><button data-a="mudo">${yo.mudo ? 'Activar sonido' : 'Silenciar'}</button><a href="../">Otros juegos</a></div></div></section>`;
}
const hoja = (h, x = '') => { capa.innerHTML = `<div class="hoja ${x}" role="dialog" aria-modal="true">${h}</div>`; capa.className = 'on'; capa.removeAttribute('aria-hidden'); };
const cerrar = () => { capa.className = ''; capa.innerHTML = ''; capa.setAttribute('aria-hidden', 'true'); };
const REGLAS = `<h2>Cómo se juega</h2><ol class="reglas"><li><b>Girá la ruleta.</b> Sale una de las seis categorías. Si cae en el sol, elegís vos.</li><li><b>Contestan todos.</b> Hay 20 segundos y cuatro opciones.</li><li><b>Si giraste vos y acertás,</b> pegás la figurita de esa categoría.</li><li><b>Si acertás en el turno de otro,</b> ganás una estrella. Con tres, abrís un sobre con una figurita que te falta.</li><li><b>Gana</b> el primero que completa las seis.</li></ol><p class="chica">No pide datos personales. En línea, los celulares se conectan directo entre ellos: invitá a gente que conozcas. Las visitas se cuentan de forma anónima.</p><button class="go" data-a="cerrar">Entendido</button>`;
function pedirCodigo() { hoja(`<h2>Entrar a una sala</h2><label class="campo"><span>Código de 5 letras</span><input id="cod" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go"></label><button class="go" data-a="entrarCod">Entrar</button><button data-a="cerrar">Cancelar</button>`); $('#cod').focus(); }
const listo = () => { const i = $('#nom'); if (i) yo.n = nombre(i.value); if (!yo.n) { aviso('Escribí tu apodo para empezar'); i?.focus(); return false; } guardarYo(); return true; };
function invitado(c) {
  salir(); clave = 'invitado'; fondo('inicio'); cod = c;
  app.innerHTML = `<section class="ini inv"><h1>La difícil</h1><p class="baj">Te invitaron a jugar</p><div class="abanico">${ABANICO.slice(2).map(([i, x, r], n) => `<div style="--x:${x};--r:${r}deg;--n:${n}">${figurita(i, n === 3 ? 'holo' : '')}</div>`).join('')}</div><div class="panel">${quien()}<button class="go" data-a="entrar">Entrar a la sala</button><div class="dos"><button data-a="reglas">Cómo se juega</button><button data-a="inicio">Ir al inicio</button></div></div></section>`;
}

// ---------- Partida: anfitrión ----------
const M = Motor({ guardar: d => { if (modo === 'anfi') poner('dificil-sala', { cod, t: Date.now(), ...d }); }, alCambiar: () => { const E = M.E; if (!E || !E.js.length) return; for (const c of conexiones) enviar(c); mostrar(vista(0)); } });
let conexiones = new Set();
const vista = i => { const E = M.E; return { f: E.f, s: E.s, solo: E.solo, js: E.js.map(({ id, ...j }) => j), t: E.t, k: E.k, q: E.q, c: E.c, p: E.p, rev: E.rev, ya: E.ya, g: E.g, v: E.v, d: E.d, fin: E.fin, dur: E.dur, ms: E.hasta ? Math.max(0, E.hasta - Date.now()) : 0, yo: i }; };
const lugar = c => M.E ? M.E.js.findIndex(j => j.id === c.quien) : -1;
const enviar = c => { const i = lugar(c); if (i > 0) Red.mandarA(c, { t: 'e', e: vista(i) }); };
const decir = (j, r) => { for (const c of conexiones) Red.mandarA(c, { t: 'reac', j, r }); burbuja(j, r); };
const anfitrion = {
  conectado() { conectado = true; mostrar(vista(0)); },
  aviso(x) { if (x === 'ocupada') aviso('Recuperando la sala…'); },
  cierre(c) { conexiones.delete(c); const i = lugar(c); if (i > 0 && ![...conexiones].some(x => x.quien === c.quien)) { M.E.f === 'sala' ? M.sacar(i) : M.presencia(i, 0); } },
  mensaje(m, c) {
    if (!M.E) return;
    if (m.t === 'hola') {
      if (c.listo || typeof m.id !== 'string' || !/^[a-z0-9]{20}$/.test(m.id) || m.id === yo.id) return;
      c.quien = m.id; let i = lugar(c);
      if (i < 0) {
        if (M.E.f !== 'sala') { Red.mandarA(c, { t: 'no', r: 'empezada' }); return setTimeout(() => c.close(), 400); }
        if (M.E.js.length >= 4) { Red.mandarA(c, { t: 'no', r: 'llena' }); return setTimeout(() => c.close(), 400); }
        let n = nombre(m.n) || 'Invitado'; if (M.E.js.some(j => j.n === n)) n = n.slice(0, 10) + ' ' + (M.E.js.length + 1);
        c.listo = true; conexiones.add(c); M.sumar(n, Number.isInteger(m.a) && m.a >= 0 && m.a < 6 ? m.a : 0, c.quien); son.toque();
      } else { for (const x of conexiones) if (x.quien === c.quien) { conexiones.delete(x); x.close(); } c.listo = true; conexiones.add(c); M.E.js[i].on ? enviar(c) : M.presencia(i, 1); }
      return;
    }
    const i = lugar(c); if (!c.listo || i < 1) return;
    if (m.t === 'girar') M.girar(i, m.v); else if (m.t === 'elegir') M.elegir(i, m.c); else if (m.t === 'resp') M.responder(i, m.o, m.q);
    else if (m.t === 'reac' && Number.isInteger(m.r) && FRASES[m.r] && Date.now() - (c.dijo || 0) > 1500) { c.dijo = Date.now(); decir(i, m.r); }
  },
};
function crear(c, d) {
  cerrar(); modo = 'anfi'; cod = c || letras(5); conectado = false; conexiones = new Set(); history.replaceState(null, '', '#' + cod);
  if (d) M.retomar(d); else { M.sala([], false); M.sumar(yo.n, yo.a, yo.id); }
  Red.empezar(cod, true, anfitrion);
}
function solo() { modo = 'solo'; M.sala([], true); M.sumar(yo.n || 'Vos', yo.a, yo.id); M.arrancar(); }

// ---------- Partida: invitado ----------
const ent = (v, a, b, x = 0) => Number.isInteger(v) && v >= a && v <= b ? v : x, txt = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
function limpiar(e) {
  if (!e || typeof e !== 'object' || !['sala', 'girar', 'ruleta', 'elegir', 'pregunta', 'revela', 'fin'].includes(e.f) || !Array.isArray(e.js) || !e.js.length || e.js.length > 4) return null;
  const n = e.js.length, js = e.js.map(j => ({ n: nombre(j?.n) || 'Jugador', a: ent(j?.a, 0, 5), on: j?.on ? 1 : 0, al: [0, 1, 2, 3, 4, 5].map(i => j?.al?.[i] ? 1 : 0), es: ent(j?.es, 0, 3), b: ent(j?.b, 0, 999), vi: ent(j?.vi, 0, 999) }));
  const c = Number.isInteger(e.c) && e.c >= 0 && e.c < 6 ? e.c : null, p = e.p && Array.isArray(e.p.o) ? { t: txt(e.p.t, 180), o: [0, 1, 2, 3].map(i => txt(e.p.o[i], 90)) } : null;
  const r = e.rev, rev = r && typeof r === 'object' ? { ok: ent(r.ok, 0, 3), r: js.map((_, i) => ent(r.r?.[i], 0, 3, -1)), d: txt(r.d, 260), g: (Array.isArray(r.g) ? r.g : []).slice(0, 4).map(x => ({ j: ent(x?.j, 0, n - 1), c: ent(x?.c, 0, 5), s: x?.s ? 1 : 0 })) } : null;
  if (['pregunta', 'revela'].includes(e.f) && (c === null || !p || (e.f === 'revela' && !rev))) return null;
  return { f: e.f, s: ent(e.s, 0, 1e6), solo: false, js, t: ent(e.t, 0, n - 1), k: ent(e.k, 0, 9), q: ent(e.q, 0, 1e4), c, p, rev, ya: js.map((_, i) => e.ya?.[i] ? 1 : 0), g: ent(e.g, 0, 6), v: ent(e.v, 1, 12, 5), d: typeof e.d === 'number' && Math.abs(e.d) < .5 ? e.d : 0, fin: ent(e.fin, 0, n - 1, 0), dur: ent(e.dur, 0, 60000), ms: ent(e.ms, 0, 60000), yo: ent(e.yo, 0, n - 1) };
}
const NO = { empezada: 'La partida ya empezó. Esperá la próxima.', llena: 'La sala ya tiene cuatro jugadores.', cerrada: 'Quien creó la sala la cerró.' };
const visita = {
  conectado() { conectado = true; Red.mandar({ t: 'hola', id: yo.id, n: yo.n, a: yo.a }); },
  aviso(x) { if (x === 'nadie' && !V) estado('No encuentro esa sala. Revisá el código y que tu amigo tenga el juego abierto en la pantalla. Sigo probando…'); },
  cierre() { conectado = false; if (V) { document.body.classList.add('corte'); aviso('Se cortó. Reconectando…', 60000); } },
  mensaje(m) {
    if (m.t === 'no') { const r = NO[m.r] || 'No pudiste entrar.'; inicio(); return hoja(`<h2>${m.r === 'cerrada' ? 'Se terminó la partida' : 'No se puede entrar'}</h2><p>${r}</p><button class="go" data-a="cerrar">Listo</button>`); }
    if (m.t === 'e') { const v = limpiar(m.e); if (v) { if (document.body.classList.contains('corte')) { document.body.classList.remove('corte'); $('#aviso').classList.remove('on'); } try { sessionStorage.setItem('dificil-en', cod); } catch {} mostrar(v); } }
    if (m.t === 'reac' && Number.isInteger(m.r) && FRASES[m.r] && V?.js[m.j]) burbuja(m.j, m.r);
  },
};
const estado = t => { const e = $('#est'); if (e) e.textContent = t; };
function entrar(c) {
  cerrar(); modo = 'inv'; cod = c; V = null; clave = 'espera'; conectado = false; history.replaceState(null, '', '#' + cod); fondo('inicio');
  app.innerHTML = `<section class="ini espera"><h1>La difícil</h1><div class="gira">${figurita(yo.a, 'holo')}</div><div class="panel"><p id="est" role="status"><b>Entrando a la sala ${esc(cod.toUpperCase())}…</b></p><button data-a="inicio">Volver al inicio</button></div></section>`;
  Red.empezar(cod, false, visita);
}
function salir() { if (modo === 'anfi') { poner('dificil-sala', null); for (const c of conexiones) Red.mandarA(c, { t: 'no', r: 'cerrada' }); } M.parar(); if (modo && modo !== 'solo') Red.parar(); modo = null; V = null; mia = -1; conexiones = new Set(); cerrar(); document.body.classList.remove('corte'); clearInterval(apuro); $('#aviso').classList.remove('on'); try { sessionStorage.removeItem('dificil-en'); } catch {} if (location.hash) history.replaceState(null, '', location.pathname); }
const hacer = (m, f) => modo === 'inv' ? Red.mandar(m) : f();

// ---------- Pantallas de la partida ----------
const link = () => location.href.split('#')[0] + '#' + cod;
const filaJ = (j, i) => `<div class="jug ${i === V.t && V.f !== 'sala' ? 'turno' : ''} ${j.on ? '' : 'fuera'}" data-j="${i}">${cara(j.a, '', i)}<b>${esc(j.n)}</b><span class="pips" aria-label="${j.al.filter(Boolean).length} de 6 figuritas">${j.al.map((x, c) => `<i style="--c:${CATS[c].c}" class="${x ? 'on' : ''}"></i>`).join('')}</span><span class="ests" aria-label="${j.es} de 3 estrellas">${[0, 1, 2].map(n => estrella(n < j.es)).join('')}</span></div>`;
const album = j => `<div class="album" aria-label="Tu álbum">${CATS.map((k, c) => j.al[c] ? `<div class="pegada" style="--g:${(c * 37 % 7) - 3}deg">${figurita(c)}</div>` : `<div class="hueco" style="--c:${k.c}"><b>${c + 1}</b>${k.n}</div>`).join('')}</div>`;
const frases = () => V.solo ? '' : `<div class="frases">${FRASES.map((f, i) => `<button data-a="frase" data-i="${i}">${f}</button>`).join('')}</div>`;
const cruz = `<button class="cruz" data-a="dejar" aria-label="Salir de la partida">${ico('<path d="M6 6l12 12M18 6L6 18"/>')}</button>`;

function mostrar(v) {
  const antes = V; V = v; const f = v.f, k = f === 'sala' ? 'sala' : f === 'fin' ? 'fin' + v.s : f === 'pregunta' || f === 'revela' ? 'p' + v.q : 'tablero';
  const nuevo = k !== clave; clave = k; clearInterval(apuro);
  if (f === 'sala') return sala();
  if (f === 'fin') return nuevo && fin();
  if (k === 'tablero') { if (nuevo) tablero(); return ponerTablero(antes?.s !== v.s); }
  if (nuevo) { mia = -1; pregunta(); }
  ponerPregunta(antes?.s !== v.s || nuevo);
}
function sala() {
  const soy = V.yo === 0 && modo === 'anfi', n = V.js.length; fondo('sala');
  app.innerHTML = `<section class="sala">${cruz}<h2>${soy ? 'Invitá a tus amigos' : 'Ya estás adentro'}</h2><div class="codigo" aria-label="Código de la sala">${[...cod.toUpperCase()].map(l => `<span>${esc(l)}</span>`).join('')}</div>
  ${soy ? `<a class="go wsp" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('¿Cuánto sabés de Argentina? Entrá a jugar conmigo: ' + link())}">Invitar por WhatsApp</a><button data-a="copiar">Copiar el link</button>` : ''}
  <div class="sillas">${[0, 1, 2, 3].map(i => V.js[i] ? `<div class="silla">${cara(V.js[i].a, 'gde', i)}<b>${esc(V.js[i].n)}</b>${V.js[i].vi ? `<small>${V.js[i].vi} ${V.js[i].vi > 1 ? 'ganadas' : 'ganada'}</small>` : ''}</div>` : '<div class="silla libre"><span class="cara gde">?</span><b>Libre</b></div>').join('')}</div>
  <p class="nota" role="status">${soy ? (!conectado ? 'Abriendo la sala…' : n < 2 ? 'Cuando entre alguien vas a poder empezar. Después de mandar el link, volvé a esta pantalla.' : n < 4 ? 'Pueden empezar o esperar a alguien más.' : 'Sala completa.') : `Esperando a que ${esc(V.js[0].n)} empiece…`}</p>${soy ? `<button class="go" data-a="empezar" ${n < 2 ? 'disabled' : ''}>Empezar la partida</button>` : ''}</section>`;
}
function tablero() {
  fondo('tablero'); app.innerHTML = `<section class="tab">${cruz}<div class="jugs n${V.js.length}"></div><div class="rueda"><button id="disc" data-a="girar" aria-label="Girar la ruleta">${RUEDA}</button><span class="flecha"></span></div><div class="abajo"></div><div id="alb"></div></section>`; const r = $('#disco'); r.style.transition = 'none'; r.style.transform = `rotate(${giro}deg)`;
}
function ponerTablero(cambio) {
  $('.jugs').innerHTML = V.solo ? `<p class="marca"><b>${V.q}</b> ${V.q === 1 ? 'pregunta' : 'preguntas'}${leer('dificil-record') ? `<span>Tu récord: ${ent(leer('dificil-record'), 1, 999, 0)}</span>` : ''}</p>` : V.js.map(filaJ).join('');
  $('#alb').innerHTML = album(V.js[V.yo]); const soy = V.t === V.yo, j = V.js[V.t], ab = $('.abajo'), d = $('#disc');
  d.disabled = !(soy && V.f === 'girar'); $('.rueda').classList.toggle('lista', soy && V.f === 'girar');
  if (V.f === 'girar') { ab.innerHTML = soy ? `<button class="go" data-a="girar">${V.k ? 'Girar otra vez' : 'Girar la ruleta'}</button>` : `<p class="turno-de">${!V.js.some((x, i) => x.on && i !== V.yo) ? 'Esperando que vuelvan los demás' : `Le toca a <b>${esc(j.n)}</b>`}</p>${frases()}`; if (soy && cambio && !V.solo) { son.toque(); navigator.vibrate?.(60); } }
  if (V.f === 'ruleta') { ab.innerHTML = `<p class="turno-de">${soy ? 'Suerte…' : `Gira <b>${esc(j.n)}</b>`}</p>`; if (cambio) rodar(); }
  if (V.f === 'elegir') { ab.innerHTML = soy ? `<p class="turno-de"><b>¡Salió el sol!</b> Elegí la categoría</p><div class="cats">${CATS.map((k, c) => `<button style="--c:${k.c}" data-a="elegir" data-i="${c}" class="${V.js[V.yo].al[c] ? 'tengo' : ''}">${k.n}</button>`).join('')}</div>` : `<p class="turno-de"><b>¡Salió el sol!</b> ${esc(j.n)} elige la categoría</p>`; if (cambio) son.bien(); }
}
function rodar() {
  const r = $('#disco'), s = 360 / 7, meta = -V.g * s + V.d * s; let fin = giro - ((giro % 360) + 360) % 360 + meta; while (fin < giro + V.v * 360) fin += 360;
  const ms = calmo ? 300 : Math.min(3900, Math.max(300, V.ms - 350)), de = giro; giro = fin; void r.offsetWidth; r.style.transition = `transform ${ms}ms cubic-bezier(.13,.62,.12,1)`; r.style.transform = `rotate(${fin}deg)`;
  let u = null; const t0 = performance.now(), fl = $('.flecha'); (function paso() { if (!r.isConnected || performance.now() - t0 > ms) return; const m = new DOMMatrix(getComputedStyle(r).transform), a = Math.floor(((Math.atan2(m.b, m.a) * 180 / Math.PI + 360 + s / 2) % 360) / s); if (u !== null && a !== u) { son.tic(); if (!calmo) fl.animate([{ transform: 'rotate(-16deg)' }, { transform: 'none' }], 110); } u = a; requestAnimationFrame(paso); })();
}
let apuro = 0;
function pregunta() {
  const k = CATS[V.c]; cerrar(); fondo('preg', k.c);
  app.innerHTML = `<section class="preg" style="--c:${k.c};--o:${k.o};--l:${k.l}">${cruz}<header><h2>${k.n}</h2><div class="asoma">${personaje(V.c)}</div></header><div class="reloj" role="timer" aria-label="Tiempo"><i></i></div><p class="texto">${esc(V.p.t)}</p><div class="ops">${V.p.o.map((o, i) => `<button data-a="resp" data-i="${i}" style="--n:${i}"><span>${esc(o)}</span><em></em></button>`).join('')}</div><div class="quienes"></div><div class="res" aria-live="polite"></div></section>`;
  son.toque();
}
function ponerPregunta(cambio) {
  const ops = [...document.querySelectorAll('.ops button')], sec = $('.preg');
  if (V.f === 'pregunta') {
    if (cambio) { const b = $('.reloj i'), q = Math.min(V.ms, 20000); b.style.animationDuration = '20000ms'; b.style.animationDelay = `${V.ms - 20000}ms`; }
    const fin = performance.now() + V.ms; apuro = setInterval(() => { const q = fin - performance.now(); if (q < 5200 && q > 300 && mia < 0) { son.apuro(); sec.classList.add('apurate'); } }, 1000);
    if (V.ya[V.yo] && mia < 0) mia = -2;
    ops.forEach((b, i) => { b.disabled = mia !== -1; b.classList.toggle('mia', i === mia); });
    $('.quienes').innerHTML = V.solo ? '' : V.js.map((j, i) => `<span class="${V.ya[i] ? 'ya' : ''} ${j.on ? '' : 'fuera'}">${cara(j.a, '', i)}${esc(j.n)}</span>`).join(''); return;
  }
  if (!cambio) return; const R = V.rev, m = R.r[V.yo], bien = m === R.ok; sec.classList.add('visto'); $('.reloj i').style.animationPlayState = 'paused';
  ops.forEach((b, i) => { b.disabled = true; b.classList.remove('mia'); b.classList.add(i === R.ok ? 'si' : i === m ? 'no' : 'otra'); b.querySelector('em').innerHTML = V.solo ? '' : R.r.map((x, j) => x === i ? cara(V.js[j].a, '', j) : '').join(''); });
  $('.quienes').innerHTML = ''; const mios = R.g.filter(x => x.j === V.yo), otros = R.g.filter(x => x.j !== V.yo);
  const t = bien ? ['¡Bien ahí!', '¡Golazo!', '¡Esa!', '¡Tremendo!'][V.q % 4] : m < 0 ? 'Se acabó el tiempo' : ['Uh, no era', 'Por ahí no', 'Casi'][V.q % 3];
  const que = mios.length ? (mios[0].s ? 'Tres estrellas: abrís un sobre.' : `Pegás la figurita de ${CATS[mios[0].c].n}.`) : bien ? (V.js[V.yo].es ? `Sumás una estrella. Tenés ${V.js[V.yo].es} de 3.` : 'Sumás una estrella.') : '';
  $('.res').innerHTML = `<h3>${t}</h3><p>${[que, ...otros.map(x => `${esc(V.js[x.j].n)} ${x.s ? 'abre un sobre' : 'pega'}: ${CATS[x.c].n}.`)].filter(Boolean).join(' ')}</p>${R.d ? `<p class="dato">${esc(R.d)}</p>` : ''}${frases()}`;
  bien ? son.bien() : son.mal(); navigator.vibrate?.(bien ? 40 : [60, 50, 90]);
  if (mios.length) { const q = V.q; setTimeout(() => { if (V?.q === q && V.f === 'revela') ganar(mios[0]); }, 1300); }
}
function ganar(x) {
  const k = CATS[x.c]; capa.className = 'on premio'; capa.style.setProperty('--c', k.c);
  capa.innerHTML = `<div class="brillo"><svg viewBox="-100 -100 200 200">${[...Array(16)].map((_, i) => `<path transform="rotate(${i * 22.5})" d="M0 0L-11 -140H11z"/>`).join('')}</svg></div>` + (x.s ? `<div class="sobre"><div class="s1"><b>La difícil</b></div><div class="s2"><svg viewBox="-60 -60 120 120">${SOL(56)}</svg><b>La difícil</b><small>Trae 1 figurita</small></div></div>` : '') + `<div class="sale ${x.s ? 'tarde' : ''}">${figurita(x.c, 'holo')}</div><h3 class="${x.s ? 'tarde' : ''}">¡${k.n}!</h3>`;
  if (x.s) { son.sobre(); setTimeout(son.pega, 1150); } else son.pega();
  const e = capa.firstChild; setTimeout(() => { if (e.isConnected) cerrar(); }, x.s ? 4100 : 2700);
}
function burbuja(j, r) { const e = document.createElement('div'); e.className = 'burb'; e.style.setProperty('--s', ASIENTO[j]); e.innerHTML = `${cara(V.js[j].a, '', j)}<span><b>${esc(V.js[j].n)}</b> ${FRASES[r]}</span>`; document.body.append(e); setTimeout(() => e.remove(), 2600); }
function fin() {
  const w = V.js[V.fin], yoGane = V.fin === V.yo, rec = leer('dificil-record'), nuevo = V.solo && (!rec || V.q < rec); if (nuevo) poner('dificil-record', V.q); cerrar(); fondo('fin');
  const o = V.js.map((j, i) => ({ ...j, i })).sort((a, b) => (b.i === V.fin) - (a.i === V.fin) || b.al.filter(Boolean).length - a.al.filter(Boolean).length || b.b - a.b);
  app.innerHTML = `<section class="fin"><canvas id="papel" aria-hidden="true"></canvas><h1>${V.solo ? '¡Álbum completo!' : yoGane ? '¡Ganaste!' : `Ganó ${esc(w.n)}`}</h1><div class="podio">${figurita(w.a, 'holo')}</div>
  ${V.solo ? `<p class="nota"><b>${V.q} preguntas.</b> ${nuevo ? '¡Es tu nuevo récord!' : `Tu récord es ${rec}.`}</p>` : `<ol class="tabla">${o.map(j => `<li>${cara(j.a, '', j.i)}<b>${esc(j.n)}</b><span>${j.b} ${j.b === 1 ? 'acierto' : 'aciertos'}</span><strong>${j.al.filter(Boolean).length}/6</strong></li>`).join('')}</ol>`}
  ${V.solo ? '<button class="go" data-a="solo">Jugar de nuevo</button>' : modo === 'anfi' ? '<button class="go" data-a="revancha">Revancha</button><button data-a="otraSala">Sumar o cambiar jugadores</button>' : `<p class="nota">Esperando a que ${esc(V.js[0].n)} arranque la revancha…</p>`}<button data-a="inicio">Ir al inicio</button></section>`;
  yoGane ? son.gana() : son.toque(); if (!calmo) papelitos();
}
function papelitos() {
  const c = $('#papel'), g = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, P = [...Array(90)].map(() => ({ x: Math.random() * W, y: -Math.random() * H, v: 2 + Math.random() * 3, a: Math.random() * 6, w: 7 + Math.random() * 9, c: ['#fff', '#fff', '#ffc814', '#e0245e', '#1b1b3a'][Math.random() * 5 | 0] })), t0 = performance.now();
  (function p() { if (!c.isConnected) return; g.clearRect(0, 0, W, H); let q = 0; for (const o of P) { o.y += o.v; o.x += Math.sin(o.a += .05); if (o.y > H && performance.now() - t0 < 6000) o.y = -20; if (o.y < H) { q++; g.save(); g.translate(o.x, o.y); g.rotate(o.a); g.scale(1, Math.cos(o.a * 1.7)); g.fillStyle = o.c; g.fillRect(-o.w / 2, -o.w / 3, o.w, o.w * .66); g.restore(); } } if (q) requestAnimationFrame(p); })();
}

// ---------- Botones ----------
const ACC = {
  inicio, cerrar, reglas: () => hoja(REGLAS), codigo: () => listo() && pedirCodigo(), crear: () => listo() && crear(), solo: () => { if ($('#nom')) { yo.n = nombre($('#nom').value); guardarYo(); } solo(); },
  cara(b) { yo.a = +b.dataset.i; guardarYo(); document.querySelectorAll('.elige button').forEach(x => x.setAttribute('aria-checked', x === b)); },
  mudo(b) { yo.mudo = !yo.mudo; guardarYo(); b.textContent = yo.mudo ? 'Activar sonido' : 'Silenciar'; },
  entrarCod() { const c = $('#cod').value.toLowerCase().replace(/[^a-z0-9]/g, ''); if (c.length !== 5) { aviso('El código tiene 5 letras o números'); return $('#cod').focus(); } entrar(c); },
  entrar: () => listo() && entrar(cod),
  copiar(b) { navigator.clipboard?.writeText(link()).then(() => { b.textContent = 'Link copiado'; }, () => { b.textContent = link(); }); },
  empezar: () => M.E.js.length > 1 && M.arrancar(), revancha: () => { if (M.E.js.filter(j => j.on).length > 1) { M.E.js.filter(j => !j.on).forEach(j => M.sacar(M.E.js.indexOf(j))); M.arrancar(); } else ACC.otraSala(); }, otraSala: () => M.volverASala(),
  girar() { if (V?.f === 'girar' && V.t === V.yo) { const v = Math.random(); hacer({ t: 'girar', v }, () => M.girar(0, v)); } },
  elegir(b) { const c = +b.dataset.i; hacer({ t: 'elegir', c }, () => M.elegir(0, c)); },
  resp(b) { if (V?.f !== 'pregunta' || mia !== -1) return; mia = +b.dataset.i; son.toque(); document.querySelectorAll('.ops button').forEach((x, i) => { x.disabled = true; x.classList.toggle('mia', i === mia); }); const o = mia, q = V.q; hacer({ t: 'resp', o, q }, () => M.responder(0, o, q)); },
  frase(b) { const r = +b.dataset.i; if (Date.now() - (ACC.dijo || 0) < 1600) return; ACC.dijo = Date.now(); hacer({ t: 'reac', r }, () => decir(0, r)); },
  dejar: () => hoja(`<h2>¿Salir de la partida?</h2>${modo === 'anfi' ? '<p>Vos creaste la sala: si salís, se termina para todos.</p>' : ''}<button class="go" data-a="inicio">Salir</button><button data-a="cerrar">Seguir jugando</button>`),
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { au(); ACC[b.dataset.a](b); } else if (capa.classList.contains('premio')) cerrar(); });
document.addEventListener('keydown', e => { if (e.key === 'Enter') { if (e.target.id === 'cod') ACC.entrarCod(); if (e.target.id === 'nom') e.target.blur(); } if (e.key === 'Escape' && capa.querySelector('.hoja')) cerrar(); if (V?.f === 'pregunta' && /^[1-4]$/.test(e.key)) document.querySelectorAll('.ops button')[e.key - 1]?.click(); });
addEventListener('hashchange', () => { const c = enLink(); if (c && c !== cod) invitado(c); });
const enLink = () => (location.hash.toLowerCase().match(/^#([a-z0-9]{5})$/) || [])[1];
// la pantalla no se apaga en plena partida
let vela; const despierta = async () => { try { if (V && !document.hidden && (!vela || vela.released)) vela = await navigator.wakeLock?.request('screen'); } catch {} }; setInterval(despierta, 5000);
{ const c = enLink(), d = leer('dificil-sala'); let en = null; try { en = sessionStorage.getItem('dificil-en'); } catch {}
  if (c && d?.cod === c && d.E && Date.now() - d.t < 3 * 36e5) crear(c, d); else if (c && en === c && yo.n) entrar(c); else if (c) invitado(c); else inicio(); }
