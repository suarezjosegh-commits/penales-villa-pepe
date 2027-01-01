// Las invitaciones viejas apuntaban acá: se mandan a su juego con el código de la sala.
{ const c = location.hash; if (/^#[a-z0-9]{10}$/.test(c)) location.replace('penales/' + c); else if (/^#[a-z0-9]{5}$/i.test(c)) location.replace('la-dificil/' + c); }
