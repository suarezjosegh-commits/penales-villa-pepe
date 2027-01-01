// Reglas del juego. Corre solo en el celular del anfitrión (o en el único, si jugás solo).
// Cada turno: uno gira la ruleta y TODOS contestan. Si el que giró acierta, pega la figurita (y sigue hasta 2 seguidas).
// Los demás aciertos dan una estrella; con 3 estrellas se abre un sobre con una figurita que te falta. Gana el álbum completo.
const T = { girar: 14000, girarAusente: 2500, ruleta: 4300, elegir: 12000, leer: 1100, pregunta: 20000, revela: 5600, sobre: 2600 };
function Motor({ alCambiar, guardar }) {
  let E = null, P = null, reloj = 0;
  const azar = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  const mezclar = a => { for (let i = a.length - 1; i > 0; i--) { const j = azar(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const falta = j => [0, 1, 2, 3, 4, 5].filter(c => !j.al[c]);
  const presentes = () => E.js.filter(j => j.on).length;
  let mazos = {}; try { mazos = JSON.parse(localStorage.getItem('dificil-mazos')) || {}; } catch {}
  function carta(c) {
    const b = PREGUNTAS[CATS[c].id]; let m = mazos[c];
    if (!m || m.n !== b.length || !Array.isArray(m.q) || !m.q.length) m = mazos[c] = { n: b.length, q: mezclar([...b.keys()]) };
    const i = m.q.pop(); try { localStorage.setItem('dificil-mazos', JSON.stringify(mazos)); } catch {}
    return b[i] || b[0];
  }
  const avisar = () => { guardar?.({ E, P }); alCambiar(); };
  function fase(f, ms, sigue) { clearTimeout(reloj); E.f = f; E.s++; E.dur = ms; E.hasta = ms ? Date.now() + ms : 0; if (ms) reloj = setTimeout(sigue, ms); avisar(); }
  function turno() {
    E.c = E.p = E.rev = null; E.ya = [];
    const j = E.js[E.t]; if (!j.on && presentes()) return otro();
    fase('girar', E.solo ? 0 : j.on ? T.girar : T.girarAusente, () => girar(E.t, .6));
  }
  function otro() { E.k = 0; const n = E.js.length; for (let i = 1; i <= n; i++) { const t = (E.t + i) % n; if (E.js[t].on || i === n) { E.t = t; break; } } turno(); }
  function girar(j, fuerza) {
    if (E.f !== 'girar' || j !== E.t) return;
    E.g = azar(7); E.v = 5 + Math.round((Number(fuerza) || .5) * 3); E.d = (azar(70) - 35) / 100;
    fase('ruleta', T.ruleta, () => E.g === 6 ? fase('elegir', T.elegir, () => elegir(E.t, (falta(E.js[E.t])[0] ?? 0))) : preguntar(E.g));
  }
  function elegir(j, c) { if (E.f === 'elegir' && j === E.t && Number.isInteger(c) && c >= 0 && c < 6) preguntar(c); }
  function preguntar(c) {
    const q = carta(c), o = mezclar([1, 2, 3, 4]); P = { ok: o.indexOf(1), dato: q[5] || '', r: E.js.map(() => null), m: E.js.map(() => 0) };
    E.c = c; E.q++; E.p = { t: q[0], o: o.map(i => q[i]) }; E.ya = E.js.map(() => 0);
    fase('pregunta', T.leer + T.pregunta, revelar);
  }
  function responder(j, o, q) {
    if (E.f !== 'pregunta' || q !== E.q || P.r[j] !== null || !Number.isInteger(o) || o < 0 || o > 3) return;
    P.r[j] = o; P.m[j] = Date.now(); E.ya[j] = 1;
    if (E.js.every((x, i) => !x.on || P.r[i] !== null)) { clearTimeout(reloj); reloj = setTimeout(revelar, 450); }
    avisar();
  }
  function revelar() {
    if (E.f !== 'pregunta') return;
    const g = [], bien = E.js.map((_, i) => P.r[i] === P.ok), completo = [];
    E.js.forEach((j, i) => {
      if (!bien[i]) return; j.b++;
      if (i === E.t && !j.al[E.c]) { j.al[E.c] = 1; g.push({ j: i, c: E.c, s: 0 }); }
      else { j.es++; if (j.es >= 3) { j.es = 0; const f = falta(j); if (f.length) { const c = f[azar(f.length)]; j.al[c] = 1; g.push({ j: i, c, s: 1 }); } } }
      if (!falta(j).length) completo.push(i);
    });
    const mio = bien[E.t]; E.rev = { ok: P.ok, r: P.r.map(x => x === null ? -1 : x), d: P.dato, g };
    const gana = completo.length ? (completo.includes(E.t) ? E.t : completo.sort((a, b) => P.m[a] - P.m[b])[0]) : -1;
    fase('revela', T.revela + (g.some(x => x.s) ? T.sobre : 0), () => {
      if (gana >= 0) { E.fin = gana; E.js[gana].vi++; return fase('fin', 0); }
      if (!presentes()) return fase('girar', 0);
      if (mio && E.k < 1) { E.k++; turno(); } else otro();
    });
  }
  return {
    get E() { return E; },
    sala(js, solo) { E = { f: 'sala', s: 0, solo: !!solo, js, t: 0, k: 0, q: 0, c: null, p: null, rev: null, ya: [], g: 0, v: 5, d: 0, fin: -1, dur: 0, hasta: 0 }; avisar(); },
    sumar(n, a, id) { E.js.push({ id, n, a, on: 1, al: [0, 0, 0, 0, 0, 0], es: 0, b: 0, vi: 0 }); avisar(); return E.js.length - 1; },
    sacar(i) { E.js.splice(i, 1); avisar(); },
    arrancar() { for (const j of E.js) { j.al = [0, 0, 0, 0, 0, 0]; j.es = j.b = 0; } E.q = E.k = 0; E.fin = -1; E.t = azar(E.js.length); turno(); },
    presencia(i, on) {
      if (!E.js[i] || E.js[i].on === on) return; E.js[i].on = on;
      if (E.f === 'girar' && on && !E.solo && !E.hasta) return turno();
      if (E.f === 'girar' && !on && i === E.t) return turno();
      if (E.f === 'pregunta' && !on && E.js.every((x, k) => !x.on || P.r[k] !== null)) { clearTimeout(reloj); reloj = setTimeout(revelar, 450); }
      avisar();
    },
    volverASala() { clearTimeout(reloj); E.f = 'sala'; E.s++; E.js = E.js.filter((j, i) => !i || j.on); avisar(); },
    girar, elegir, responder, cambiar: avisar,
    // al recargar la página del anfitrión se retoma desde el turno en curso
    retomar(d) { E = d.E; P = d.P; E.js.forEach((j, i) => { if (i) j.on = 0; }); if (E.f === 'sala' || E.f === 'fin') avisar(); else turno(); },
    parar() { clearTimeout(reloj); E = null; },
  };
}
