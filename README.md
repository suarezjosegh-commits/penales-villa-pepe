# Juegos de la Villa Pepe

Portada: https://penales-villa-pepe.vercel.app/. Lleva a los dos juegos: Penales (`penales/`) y [La Difícil](la-dificil/README.md).

## Penales en la Villa Pepe

Tanda de penales en 3D para el celular. Jugala en https://penales-villa-pepe.vercel.app/penales/

- Sin cuentas y sin anuncios. En Vercel se cuentan las visitas de forma anónima. Los goles y copas se guardan en el celular de cada uno.
- La tabla de goleadores es opcional (`api/goles.js`, con una base Upstash Redis conectada en Vercel). Guarda el apodo, el equipo, los goles, las atajadas y las copas, y cada uno puede borrar lo suyo.
- En línea, los dos celulares se conectan directo (WebRTC). El servidor público de PeerJS solo los presenta. En una conexión directa, cada uno puede ver la dirección IP del otro.
- Los jugadores, apodos y camisetas son inventados. No hay relación con selecciones, federaciones ni personas reales.
- El grito del relator es una voz sintética hecha para el juego, no una grabación.

Hecho con [three.js](https://threejs.org) (MIT), [PeerJS](https://peerjs.com) (MIT), la base anatómica de [MakeHuman](https://github.com/makehumancommunity/makehuman) (CC0), la voz davefx de [Piper](https://github.com/rhasspy/piper) (CC0) y la letra Sofia Sans (OFL).
