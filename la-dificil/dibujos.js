// Personajes: seis animales argentinos, uno por categoría. Cada uno entra en un cuadro de 200 x 200.
const CATS = [
  { id: 'deportes', n: 'Deportes', a: 'Yaguareté', c: '#0c8a43', o: '#086a32', l: '#3fc177' },
  { id: 'geografia', n: 'Geografía', a: 'Guanaco', c: '#0f86c4', o: '#0a6698', l: '#5cc0ee' },
  { id: 'television', n: 'Televisión', a: 'Pingüino', c: '#e0245e', o: '#b01346', l: '#ff7ba2' },
  { id: 'historia', n: 'Historia', a: 'Hornero', c: '#d9601a', o: '#ac4710', l: '#ffa05f' },
  { id: 'random', n: 'Random', a: 'Carpincho', c: '#7440e0', o: '#5526b8', l: '#ac88ff' },
  { id: 'ciencia', n: 'Ciencia', a: 'Giganotosaurio', c: '#2140c9', o: '#152b95', l: '#7690ff' },
];
const ojo = (x, y, r = 8, i = '#20130c') => `<g class="ojo" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="${i}"/><circle cx="${x - r * .32}" cy="${y - r * .36}" r="${r * .34}" fill="#fff"/></g>`;
const DIB = [
  // yaguareté con vincha y camiseta
  `<path fill="#5fb4e8" d="M22 200c2-34 30-48 78-48s76 14 78 48z"/><path fill="#fff" d="M48 200l6-41q9-4 18-5l-5 46zM91 200v-48h18v48zM133 200l-5-46q9 1 18 5l6 41z"/><path fill="#1b1b3a" opacity=".16" d="M62 153q38 34 78 0l-4 20q-36 20-70 0z"/>
  <circle cx="50" cy="52" r="21" fill="#e29a2b"/><circle cx="150" cy="52" r="21" fill="#c97e1c"/><circle cx="51" cy="54" r="11" fill="#3a2212"/><circle cx="149" cy="54" r="11" fill="#3a2212"/>
  <path fill="#f2ae3d" d="M100 32c40 0 60 24 60 62 0 42-26 70-60 70s-60-28-60-70c0-38 20-62 60-62z"/><path fill="#d98e24" d="M118 34c28 6 42 28 42 60 0 42-26 70-60 70-8 0-15-1-22-4 44-8 66-60 40-126z" opacity=".55"/>
  <g fill="none" stroke="#3a2212" stroke-width="6" stroke-linecap="round"><path d="M50 84q-5 7 0 13M58 108q-7 2-8 9M150 84q5 7 0 13M142 108q7 2 8 9M62 132q-4 2-3 8M138 132q4 2 3 8"/></g>
  <path fill="#fff6e6" d="M100 104c24 0 36 12 36 28 0 20-18 32-36 32s-36-12-36-32c0-16 12-28 36-28z"/><path fill="#fff6e6" d="M66 78q12-8 22 2-10 6-22-2zM134 78q-12-8-22 2 10 6 22-2z"/>
  ${ojo(78, 91, 8.5)}${ojo(122, 91, 8.5)}<path fill="#c2543f" d="M84 108q16-7 32 0-2 14-16 17-14-3-16-17z"/><path fill="#20130c" opacity=".3" d="M90 117q10 9 20 0-3 7-10 8-7-1-10-8z"/>
  <path d="M100 125v8q-9 12-20 4M100 133q9 12 20 4" fill="none" stroke="#3a2212" stroke-width="4.500" stroke-linecap="round"/><path fill="#fff" d="M86 139l5 9 4-7zM114 139l-5 9-4-7z"/><g fill="#3a2212"><circle cx="76" cy="126" r="2"/><circle cx="72" cy="134" r="2"/><circle cx="124" cy="126" r="2"/><circle cx="128" cy="134" r="2"/></g>
  <path fill="#5fb4e8" d="M43 68q57-34 114 0l2 12q-58-32-118 0z"/><path fill="#fff" d="M42 73q58-33 116 0l1 4q-59-32-118 0z"/><path fill="#5fb4e8" d="M157 66l26-10-8 15 12 8-29 1z"/>`,
  // guanaco con chullo
  `<path fill="#c58446" d="M62 200c4-22 8-40 8-70h60c0 30 6 46 12 70z"/><path fill="#fff3e0" d="M84 200c-3-22-3-42-2-66h36c2 26 2 44-2 66z"/><path fill="#9c6130" opacity=".5" d="M114 130h16c0 30 6 46 12 70h-20c-8-20-8-44-8-70z"/>
  <path fill="#c58446" d="M58 62C40 40 38 18 46 8c14 6 26 26 28 46z"/><path fill="#a96d37" d="M142 62c18-22 20-44 12-54-14 6-26 26-28 46z"/><path fill="#f0b9a0" d="M60 54C49 38 47 26 49 18c9 7 15 20 17 32zM140 54c11-16 13-28 11-36-9 7-15 20-17 32z"/>
  <path fill="#6f6570" d="M100 40c30 0 44 20 42 50-2 34-18 62-42 62s-40-28-42-62c-2-30 12-50 42-50z"/><path fill="#4d4552" opacity=".55" d="M112 41c22 4 32 22 30 49-2 34-18 62-42 62-3 0-6 0-9-1 32-16 42-66 21-110z"/>
  <path fill="#cfc4c6" d="M100 100c18 0 27 12 26 27-1 16-12 27-26 27s-25-11-26-27c-1-15 8-27 26-27z"/><path d="M90 112q10-5 20 0-2 9-10 11-8-2-10-11z" fill="#2b2230"/><path d="M100 123v7q-7 9-15 3M100 130q7 9 15 3" fill="none" stroke="#2b2230" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="74" cy="87" rx="12" ry="11" fill="#fff"/><ellipse cx="126" cy="87" rx="12" ry="11" fill="#fff"/>${ojo(76, 88, 8.5)}${ojo(124, 88, 8.5)}<path d="M61 80q12-11 25-2M139 80q-12-11-25-2" fill="none" stroke="#2b2230" stroke-width="5" stroke-linecap="round"/>
  <path fill="#e0245e" d="M56 66c0-34 18-52 44-52s44 18 44 52q-44-20-88 0z"/><path fill="#ffc814" d="M57 54q43-22 86 0l1 11q-44-20-88 0z"/><path d="M62 57l8-8 9 5 9-8 12 4 12-4 9 8 9-5 8 8" fill="none" stroke="#1b1b3a" stroke-width="4" stroke-linejoin="round"/><path fill="#fff" d="M66 40q34-17 68 0l-3-7q-31-14-62 0z"/><circle cx="100" cy="12" r="10" fill="#fff"/><path fill="#1b1b3a" opacity=".15" d="M120 18c16 8 24 25 24 48q-8-4-17-6 4-22-7-42z"/>
  <path fill="#0c8a43" d="M62 158q38 20 76 0l4 18q-42 20-84 0z"/><path fill="#fff" d="M61 165q39 20 79 0l1 5q-41 20-81 0z"/>`,
  // pingüino de Magallanes con moño y micrófono
  `<path fill="#25283f" d="M34 200c0-42 24-62 66-62s66 20 66 62z"/><path fill="#fff" d="M58 200c0-30 14-46 42-46s42 16 42 46z"/><path fill="none" stroke="#25283f" stroke-width="9" d="M66 200c0-24 12-36 34-36s34 12 34 36"/>
  <path fill="#25283f" d="M100 20c34 0 54 24 54 58s-20 62-54 62-54-28-54-62 20-58 54-58z"/><path fill="#14162a" opacity=".55" d="M118 22c24 8 36 29 36 56 0 34-20 62-54 62-5 0-9 0-13-2 42-8 62-62 31-116z"/>
  <path fill="#fff" d="M60 58c8-16 22-20 30-12-14 6-20 18-16 34 4 18 14 30 26 42 12-12 22-24 26-42 4-16-2-28-16-34 8-8 22-4 30 12 10 34-10 68-40 76-30-8-50-42-40-76z"/>
  <path fill="#ff9db4" d="M70 74q6-13 18-9l4 14-14 8zM130 74q-6-13-18-9l-4 14 14 8z"/>${ojo(80, 76, 9)}${ojo(120, 76, 9)}
  <path fill="#3a3d55" d="M100 78c12 0 20 9 20 18 0 12-10 24-20 24s-20-12-20-24c0-9 8-18 20-18z"/><path fill="#ffb03a" d="M82 99q18 8 36 0-4 20-18 21-14-1-18-21z"/><path fill="#c4375b" d="M90 106q10 5 20 0-3 10-10 10t-10-10z"/>
  <path fill="#ffc814" d="M100 150l-30-15v32zM100 150l30-15v32z"/><path fill="#d99b00" d="M100 150l-30 3v14zM100 150l30 3v14z"/><rect x="92" y="141" width="16" height="19" rx="5" fill="#ffdd66"/>
  <path fill="#25283f" d="M152 200c-4-20 2-34 18-42l14 12c-10 10-12 18-10 30z"/><path fill="#9aa0b8" d="M163 132l16 4-9 46-12-3z"/><circle cx="173" cy="118" r="18" fill="#dfe3ef"/><path d="M158 112q15 8 31 4M157 121q15 8 32 5M166 102q-3 16 1 33M180 102q3 17-2 33" stroke="#8b91ab" stroke-width="2.500" fill="none"/>`,
  // hornero con morrión de granadero
  `<path fill="#a9552a" d="M28 200c0-46 28-72 72-72s72 26 72 72z"/><path fill="#f1c79b" d="M58 200c0-32 16-50 42-50s42 18 42 50z"/><path fill="#7d3a18" d="M28 200c0-24 8-43 22-55 4 22 2 40-4 55zM172 200c0-24-8-43-22-55-4 22-2 40 4 55z"/>
  <path fill="#bf6634" d="M100 66c34 0 52 20 52 46s-20 44-52 44-52-18-52-44 18-46 52-46z"/><path fill="#8f441d" opacity=".5" d="M120 68c22 6 32 23 32 44 0 26-20 44-52 44-6 0-12-1-17-2 42-6 60-44 37-86z"/><path fill="#f6dcb9" d="M100 116c16 0 26 9 26 20 0 13-12 20-26 20s-26-7-26-20c0-11 10-20 26-20z"/>
  <path fill="#f6dcb9" d="M56 98q14-13 32-4-14 8-32 4zM144 98q-14-13-32-4 14 8 32 4z"/>${ojo(76, 108, 9.500)}${ojo(124, 108, 9.500)}<path fill="#4b3a33" d="M88 112q12-8 24 0l-12 30z"/><path fill="#2d211c" d="M100 108q7 1 12 4l-12 30z"/>
  <path fill="#1d2f6f" d="M54 88l-6-62q52-20 104 0l-6 62q-46-16-92 0z"/><path fill="#14214f" d="M116 18q20 2 36 8l-6 62q-14-5-28-7 6-30-2-63z"/><path fill="#ffc814" d="M48 26q52-20 104 0l-1 9q-51-19-102 0zM53 80q47-16 94 0l-1 9q-46-16-92 0z"/><path fill="#14151f" d="M50 88q50-20 100 0 4 8-2 12-48-20-96 0-6-4-2-12z"/>
  <circle cx="100" cy="53" r="15" fill="#ffc814"/><path fill="#fff" d="M100 42l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"/><path fill="#e0245e" d="M92 20c-8-14 2-22 8-28 6 6 16 14 8 28z"/><path fill="#b01346" d="M100-8c6 6 16 14 8 28h-8z"/><path d="M55 92q-4 40 30 58M145 92q4 40-30 58" fill="none" stroke="#ffc814" stroke-width="4"/>`,
  // carpincho con un mate en la cabeza
  `<path fill="#7d4e2c" d="M24 200c0-44 30-60 76-60s76 16 76 60z"/><path fill="#5f3819" opacity=".5" d="M124 142c34 6 52 24 52 58h-44c8-20 6-40-8-58z"/>
  <circle cx="52" cy="76" r="15" fill="#7d4e2c"/><circle cx="148" cy="76" r="15" fill="#6a3f20"/><circle cx="53" cy="78" r="7" fill="#4a2a13"/><circle cx="147" cy="78" r="7" fill="#4a2a13"/>
  <path fill="#a9713f" d="M100 60c34 0 50 16 52 42 2 34-10 64-52 64s-54-30-52-64c2-26 18-42 52-42z"/><path fill="#84522a" opacity=".55" d="M120 62c22 5 31 19 32 40 2 34-10 64-52 64-7 0-13-1-19-2 48-4 62-56 39-102z"/>
  <path fill="#8a5930" d="M100 108c26 0 40 12 40 30 0 20-16 28-40 28s-40-8-40-28c0-18 14-30 40-30z"/><path fill="#3a2215" d="M76 118q24-13 48 0 3 17-24 18-27-1-24-18z"/><path fill="#1c0f08" d="M84 121q6-3 9 2-4 6-9-2zM116 121q-6-3-9 2 4 6 9-2z"/><path d="M100 136v7q-9 9-19 4M100 143q9 9 19 4" fill="none" stroke="#3a2215" stroke-width="4.500" stroke-linecap="round"/>
  ${ojo(72, 98, 8.500)}${ojo(128, 98, 8.500)}<path fill="#a9713f" d="M60 88h25v8q-13-3-25 1z"/><path fill="#8f5d33" d="M115 88h25v9q-12-4-25-1z"/><path d="M61 97q12-4 23-1M116 96q12-3 23 1" stroke="#4a2a13" stroke-width="3.500" fill="none" stroke-linecap="round"/>
  <path fill="none" stroke="#cfd4e4" stroke-width="6" stroke-linecap="round" d="M108 22l20-34 14-2"/><path fill="#6e2f16" d="M74 24h52c6 14 3 40-26 42-29-2-32-28-26-42z"/><path fill="#4c1d0b" d="M110 24h16c6 14 3 40-26 42-3 0-6-1-9-2 20-4 26-22 19-40z"/><ellipse cx="100" cy="24" rx="27" ry="7.500" fill="#dfe3ef"/><ellipse cx="100" cy="23" rx="22" ry="5" fill="#5c8a2c"/><path d="M84 38q-4 10 3 18" stroke="#b3613c" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  // giganotosaurio con antiparras y guardapolvo
  `<path fill="#f4f6ff" d="M30 200c2-30 20-46 44-50h46c26 4 44 20 46 50z"/><path fill="#cfd6f2" d="M128 152c22 6 36 22 38 48h-34c4-18 4-32-4-48z"/><path fill="#2f9e6e" d="M68 120h52l2 40q-26 26-54 0z"/><path fill="#fff" stroke="#cfd6f2" stroke-width="3" d="M66 148l28 34-18 14-22-38zM122 148l-28 34 20 14 22-38z"/>
  <path fill="#238258" d="M52 40l6-18 12 12 10-18 12 14 14-16 8 18 16-8 2 20z"/>
  <path fill="#35b27d" d="M46 84c0-34 24-54 62-54 30 0 48 14 60 30 14 2 24 14 22 30-2 14-14 20-30 20l-20 4c-8 22-26 32-50 32-28 0-44-26-44-62z"/><path fill="#1f7c55" opacity=".45" d="M46 84c0 36 16 62 44 62 24 0 42-10 50-32l20-4c16 0 28-6 30-20 0-4 0-8-2-11-6 12-24 16-46 18-44 4-76 6-96-13z"/>
  <path fill="#7a1f3a" d="M104 112c30 4 60 0 82-10-4 14-22 20-44 24-16 2-30-2-38-14z"/><path fill="#fff" d="M118 114l6 12 7-11zM136 114l6 11 7-12zM154 111l6 10 6-13zM170 107l5 8 5-11z"/><path fill="#e9ecff" d="M128 126l5-8 6 8zM146 124l5-8 6 6z"/>
  <path fill="#35b27d" d="M90 120c20 14 54 14 82-4-2 20-26 30-48 30-20 0-32-10-34-26z"/><ellipse cx="174" cy="74" rx="5" ry="3.500" fill="#14523a"/><g fill="#1f7c55"><circle cx="66" cy="112" r="5"/><circle cx="78" cy="126" r="4"/><circle cx="58" cy="98" r="3.500"/></g>
  <path fill="#1b1b3a" d="M40 66q40-14 74-6l-2 14q-34-6-71 6z"/><rect x="84" y="46" width="58" height="42" rx="20" fill="#ffc814"/><rect x="91" y="53" width="44" height="28" rx="14" fill="#dff4ff"/>${ojo(117, 67, 10)}<path fill="#fff" opacity=".8" d="M97 62q4-7 12-7l-9 14q-4-2-3-7z"/>`,
];
const personaje = (i, x = '') => `<svg class="pj" viewBox="0 -14 200 214" aria-hidden="true" ${x}>${DIB[i]}</svg>`;
// figurita: dibujo, rayos de fondo, nombre y número
const figurita = (i, x = '') => { const k = CATS[i]; return `<div class="fig ${x}" style="--c:${k.c};--o:${k.o};--l:${k.l}"><svg viewBox="0 0 200 250" aria-hidden="true"><rect width="200" height="250" fill="${k.c}"/><g fill="${k.l}" opacity=".55">${[...Array(9)].map((_, n) => { const a = (-90 + (n - 4) * 24) * Math.PI / 180, b = .1, R = 300; return `<path d="M100 170L${100 + R * Math.cos(a - b)} ${170 + R * Math.sin(a - b)}L${100 + R * Math.cos(a + b)} ${170 + R * Math.sin(a + b)}z"/>`; }).join('')}</g><g transform="translate(4 20) scale(.96)">${DIB[i]}</g><path fill="#fff" d="M0 207l200-12v55H0z"/><path fill="${k.o}" d="M0 203l200-12v5L0 208z"/><text x="12" y="238" font-size="${k.a.length > 11 ? 21 : 27}" style="font-stretch:78%" fill="#1b1b3a">${k.a}</text><circle cx="177" cy="222" r="15" fill="${k.c}"/><text x="177" y="228.500" font-size="18" fill="#fff" text-anchor="middle">${i + 1}</text></svg></div>`; };
