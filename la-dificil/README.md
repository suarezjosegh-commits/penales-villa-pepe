# La Difícil

Trivia de Argentina con ruleta y álbum de figuritas, para jugar solo o de a 2 a 4 en línea. Jugala en https://penales-villa-pepe.vercel.app/la-dificil/

- 1.043 preguntas en seis categorías. Están en `datos/`; `datos/armar.py` genera `preguntas.js`.
- El celular de quien crea la sala maneja la partida. Los demás se conectan directo con él (WebRTC); el servidor público de PeerJS solo los presenta.
- No guarda datos personales. En Vercel se cuentan las visitas de forma anónima.

Usa [PeerJS](https://peerjs.com) (MIT) y la letra [Archivo](https://github.com/Omnibus-Type/Archivo) (OFL).
