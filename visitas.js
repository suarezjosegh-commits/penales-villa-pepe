// Contador de visitas anónimo de Vercel. Solo se activa si el juego está publicado en Vercel.
// Antes de contar se borra el código de la sala, para que no quede registrado en ningún lado.
if (/\.vercel\.app$/.test(location.hostname)) {
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', e => ({ ...e, url: e.url.split('#')[0] }));
  const s = document.createElement('script');
  s.defer = true; s.src = '/_vercel/insights/script.js';
  document.head.append(s);
}
