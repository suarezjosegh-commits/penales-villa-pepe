// Tabla de goleadores. Corre en Vercel y guarda en Redis (Upstash) por su API web.
// Guarda solo: apodo, equipo, goles, atajadas y copas. Nada de correos ni nombres.
// Para sacar a alguien de la tabla: borrar su fila en la clave "gol" de la base. No vuelve a entrar con ese apodo.
const crypto = require('crypto');

const env = f => { const k = Object.keys(process.env).find(k => f.test(k)); return k && process.env[k]; };
const URL_ = env(/REST(_API)?_URL$/), TOKEN = env(/REST(_API)?_TOKEN$/);
const sha = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 40);

async function redis(...cmd) {
  const r = await fetch(URL_, { method: 'POST', signal: AbortSignal.timeout(6000), headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd.map(String)) });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error('base: ' + String(j.error).slice(0, 200));
  return j.result;
}
const lua = (script, keys, ...args) => redis('EVAL', script, keys.length, ...keys, ...args);

const TABLA = `local r=redis.call('ZREVRANGE',KEYS[1],0,49,'WITHSCORES') local o={}
for i=1,#r,2 do o[#o+1]=r[i+1]..'|'..(redis.call('HGET',KEYS[2],r[i]) or '') end return o`;
// alta: el apodo es de quien llega primero
const ALTA = `if redis.call('HSETNX',KEYS[1],ARGV[1],ARGV[2])==0 then return 0 end
redis.call('HSET',KEYS[2],'h',ARGV[3],'n',ARGV[1],'ap',ARGV[4],'g',0,'a',0,'c',0,'t',ARGV[5],'b',60,'d','','dn',0)
redis.call('ZADD',KEYS[3],0,ARGV[2]) return 1`;
// suma: el celular manda sus totales y acá se acepta solo lo que se puede jugar en ese tiempo
const SUMA = `local j=redis.call('HMGET',KEYS[1],'h','ap','g','a','c','t','b','d','dn')
if not j[1] or j[1]~=ARGV[1] then return {-1} end
if not redis.call('ZSCORE',KEYS[2],ARGV[7]) then return {-2} end
local g,a,c,now=tonumber(j[3]),tonumber(j[4]),tonumber(j[5]),tonumber(ARGV[6])
local b=math.min(150,tonumber(j[7])+math.max(0,now-tonumber(j[6]))/4)
local dn=j[8]==ARGV[8] and tonumber(j[9]) or 0
local p=math.max(0,math.min(math.floor(b),600-dn))
local dg=math.min(p,math.max(0,tonumber(ARGV[2])-g)) local da=math.min(p-dg,math.max(0,tonumber(ARGV[3])-a))
g=g+dg a=a+da c=math.max(c,math.min(tonumber(ARGV[4]),math.floor((g+a)/4)))
redis.call('HSET',KEYS[1],'g',g,'a',a,'c',c,'t',now,'b',tostring(b-dg-da),'d',ARGV[8],'dn',dn+dg+da)
redis.call('ZADD',KEYS[2],g,ARGV[7]) redis.call('HSET',KEYS[3],ARGV[7],ARGV[5]..'|'..a..'|'..c..'|'..j[2])
return {g,a,c,redis.call('ZREVRANK',KEYS[2],ARGV[7])+1}`;
const BAJA = `local j=redis.call('HMGET',KEYS[1],'h','n') if not j[1] or j[1]~=ARGV[1] then return 0 end
if redis.call('ZREM',KEYS[2],ARGV[2])==1 then redis.call('HDEL',KEYS[4],j[2]) end
redis.call('HDEL',KEYS[3],ARGV[2]) redis.call('DEL',KEYS[1]) return 1`;
const TOPE = `local n=redis.call('INCR',KEYS[1]) if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end return n`;

// apodos: sin insultos, tampoco disfrazados con números, puntos o letras repetidas
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[013457@$]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' })[c]).replace(/[^a-z0-9]/g, '');
const MALAS = /(?<!com|dis|im|re)put[aoi]|pija|verga(?!r)|concha|mierda|boludo|pelotud|forr[oa]|chot[ao]|poron|garch|cojer|coger|culo|culi[ao]|tetas|pene(?!l)|vagin|trol[oa]|marico|negrode|judiode|nazi|hitler|viola(?:dor|r)|pedofil|porno|sexo|mogol|sorete|cagad|suicid|fuck|shit|bitch|nigg|cunt|dick|penis|rape(?!r)|whore|admin|oficial|villapepe/;
const malo = s => { const p = plano(s), r = p.replace(/(.)\1+/g, '$1'); return MALAS.test(p) || MALAS.test(r); };

const golpes = new Map();
const mucho = ip => { const m = Date.now() / 6e4 | 0; if (golpes.size > 5000) golpes.clear(); const x = golpes.get(ip); if (!x || x.m !== m) { golpes.set(ip, { m, n: 1 }); return false; } return ++x.n > 40; };
const ent = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
const tabla = async () => (await lua(TABLA, ['gol', 'fichas'])).map(x => { const [g, e, a, c, n] = x.split('|'); return { n, e: +e, g: +g, a: +a, c: +c }; }).filter(x => x.n && x.g > 0);

module.exports = async (req, res) => {
  const di = (n, o) => { res.statusCode = n; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)); };
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return di(503, { error: 'apagada' });
  try {
    if (req.method === 'GET') { const t = await tabla(); res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=15, stale-while-revalidate=60'); return di(200, { tabla: t }); }
    if (req.method !== 'POST') return di(405, { error: 'no' });
    let o = ''; try { o = new URL(req.headers.origin).host; } catch {}
    if (!o || o !== req.headers.host || !/^application\/json/.test(req.headers['content-type'] || '') || +(req.headers['content-length'] || 9e9) > 600) return di(400, { error: 'no' });
    const ip = sha(TOKEN + '|' + (req.headers['x-real-ip'] || '?'));
    if (mucho(ip)) return di(429, { error: 'espera' });
    let d; try { d = req.body; } catch {} if (!d || typeof d !== 'object') return di(400, { error: 'no' });
    const now = Date.now() / 1000 | 0, dia = new Date().toISOString().slice(0, 10);

    if (d.que === 'alta') {
      const ap = typeof d.apodo === 'string' ? d.apodo.trim().replace(/ +/g, ' ') : '';
      if (!/^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ ]{3,12}$/.test(ap) || !/[a-z]/i.test(ap)) return di(400, { error: 'forma' });
      if (malo(ap)) return di(400, { error: 'malo' });
      if (await lua(TOPE, ['tope:' + ip], 3600) > 10 || await lua(TOPE, ['altas:' + dia], 172800) > 3000) return di(429, { error: 'espera' });
      const id = crypto.randomBytes(6).toString('hex'), clave = crypto.randomBytes(18).toString('hex');
      if (!await lua(ALTA, ['nombres', 'j:' + id, 'gol'], plano(ap), id, sha(clave), ap, now)) return di(409, { error: 'usado' });
      return di(200, { id, clave, apodo: ap });
    }
    if (typeof d.id !== 'string' || !/^[0-9a-f]{12}$/.test(d.id) || typeof d.clave !== 'string' || !/^[0-9a-f]{36}$/.test(d.clave)) return di(400, { error: 'no' });
    if (d.que === 'suma') {
      if (!ent(d.g, 1e6) || !ent(d.a, 1e6) || !ent(d.c, 1e6) || !ent(d.e, 30)) return di(400, { error: 'no' });
      const r = await lua(SUMA, ['j:' + d.id, 'gol', 'fichas'], sha(d.clave), d.g, d.a, d.c, d.e, now, d.id, dia);
      if (r[0] < 0) return di(410, { error: 'retirado' });
      return di(200, { yo: { g: r[0], a: r[1], c: r[2], p: r[3] }, tabla: d.ver === 1 ? await tabla() : undefined });
    }
    if (d.que === 'baja') { await lua(BAJA, ['j:' + d.id, 'gol', 'fichas', 'nombres'], sha(d.clave), d.id); return di(200, { ok: 1 }); }
    return di(400, { error: 'no' });
  } catch (e) { console.error(e.message); return di(500, { error: 'falla' }); }
};
