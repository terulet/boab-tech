// Rivales automáticos con errores humanos: tardan en reaccionar, fallan la puntería y no siempre usan bien el turbo.
import { CAMPO as C } from './datos.js'; import { giro } from './sim.js';
const H = Math.hypot, lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const cerebro = () => ({ t: 0, m: { x: 0, y: 0, turbo: 0, arma: 0, super: 0 }, ex: 0, ez: 0, tu: 0, ar: 0 });
export function piensa(s, a, q, dt, rnd, n = a.nivel) {
  const m = q.m; q.t -= dt; if (q.tu > 0) q.tu -= dt; m.turbo = q.tu > 0 ? 1 : 0; m.arma = 0; m.super = 0; if (q.t > 0 || a.atur > 0) return m; q.t = (.34 - .27 * n) * (.7 + rnd() * .6);
  const err = 5.2 * Math.max(0, 1 - n) ** 1.3; q.ex += ((rnd() - .5) * 2 * err - q.ex) * .5; q.ez += ((rnd() - .5) * 2 * err - q.ez) * .5;
  const g = a.eq ? 1 : -1; let tx, tz, prisa = 0;                                   // g: sentido de ataque en z
  const ve = (x, z, k = 1) => { const d = H(x - a.x, z - a.z) || 1; m.x = (x - a.x) / d * k; m.y = -(z - a.z) / d * k; return d; };
  if (s.modo === 'patata') {
    const v = s.autos.filter(o => o.vivo && o !== a), p = v.find(o => o.porta);
    if (a.porta) { let o = null, bd = 1e9; for (const w of v) { const d = H(w.x - a.x, w.z - a.z) + (w.pasaT > 0 ? 12 : 0); if (d < bd) { bd = d; o = w; } } if (o) { const k = bd / 32; ve(o.x + o.vx * k + q.ex * .6, o.z + o.vz * k + q.ez * .6); if (bd < 14 && a.turbo > .35 && rnd() < .3 + n * .5) q.tu = .4; } }
    else if (p) { const d = H(p.x - a.x, p.z - a.z); let x = a.x + (a.x - p.x) / d * 12, z = a.z + (a.z - p.z) / d * 12; if (Math.abs(x) > 17 || Math.abs(z) > 29) { const s1 = Math.sign((a.x - p.x) * -a.z + (a.z - p.z) * a.x) || 1; x = a.x * .55 - a.z / 30 * 14 * s1; z = a.z * .75 + a.x / 18 * 16 * s1; } ve(x + q.ex, z + q.ez, d > 24 - n * 4 ? .5 : 1); if (d < 9 && a.turbo > .4 && rnd() < n * .7) q.tu = .35; }
    if (a.fur >= 1 && rnd() < .1 + n * .3 && v.some(w => H(w.x - a.x, w.z - a.z) < 13)) m.super = 1;
    if (a.arma && rnd() < .25 + n * .3 && (a.porta || (p && H(p.x - a.x, p.z - a.z) < 14))) m.arma = 1; return m;
  }
  if (s.modo === 'caza') {   // a por el coche contrario: apuntar, coger carrera y embestir; si otro ya ataca, coger arma o rodear
    const v = s.autos.filter(o => o.vivo && o.eq !== a.eq); let o = null, bd = 1e9; for (const w of v) { const d = H(w.x - a.x, w.z - a.z) + (w.sano > 0 || w.inm > .4 ? 14 : 0); if (d < bd) { bd = d; o = w; } } const c = s.cajas[0], p = s.bombas.find(b => b.mecha < 1.6 && H(b.x - a.x, b.z - a.z) < 11);
    if (p) { ve(a.x * 2 - p.x, a.z * 2 - p.z); if (a.turbo > .3) q.tu = .3; return m; } if (!o) { ve(q.ex, q.ez, .5); return m; }
    if (a.eq && bd < a.R + o.R + 1.2 && H(a.vx, a.vz) < 6) q.pega = (q.pega || 0) + 1; else if (bd > 9) q.pega = 0; if (q.pega > 2 && bd < 9) { ve(a.x * 2 - o.x - o.x * .3, a.z * 2 - o.z - o.z * .3); return m; }   // no te tiene clavado contra la pared: se separa y vuelve a la carga
    const otro = a.eq && s.autos.some(w => w !== a && w.vivo && w.eq === a.eq && H(w.x - o.x, w.z - o.z) < bd - 3); if (c && !a.arma && (otro || bd > 16)) ve(c.x, c.z); else if (otro && n < .8) { const w = s.t * .7 + a.i * 2.4; ve(o.x + Math.sin(w) * 14, o.z + Math.cos(w) * 14, .8); }
    else { const k = Math.min(.8, bd / 32) * (.4 + .6 * n); ve(o.x + o.vx * k + q.ex * .8, o.z + o.vz * k + q.ez * .8); if (bd < 17 && bd > 5 && a.turbo > .3 && rnd() < .12 + n * .55 && Math.abs(giro(Math.atan2(o.x - a.x, o.z - a.z) - a.a)) < .4) q.tu = .32 + n * .25; }
    if (a.fur >= 1 && bd < 15 && rnd() < .1 + n * .3) m.super = 1; if (a.arma && bd < 24 && rnd() < .15 + n * .4) m.arma = 1; return m;
  }
  // bomba más urgente para mí
  let b = null, bv = -1e9; for (const w of s.bombas) { const pel = -w.z * g, d = H(w.x - a.x, w.z - a.z), v = pel * .9 - d * .8 + (w.mecha < 4 ? 8 : 0); if (v > bv) { bv = v; b = w; } }
  if (s.modo === 'jefe' && a.i === 0 && s.bombas.length) { const j = s.autos.find(o => o.jefe), w = j.flaco > 0 || j.est === 'mareado'; if (w && !q.ven) q.ven = rnd() < .15 + .85 * n ? 2 : 1; if (!w) q.ven = 0; if (q.ven === 2) { let bd = 1e9; for (const w of s.bombas) { const d = H(w.x - a.x, w.z - a.z) + H(w.x - j.x, w.z - j.z) * .8 + (w.mecha < 1 ? 30 : 0); if (d < bd) { bd = d; b = w; } } } }   // jefe indefenso: a por él con la bomba más a mano
  if (!b) { const c = s.cajas[0]; if (c && !a.arma) ve(c.x, c.z); else ve(q.ex, -g * 15, .7); return m; }
  if (s.modo === 'equipo' && a.eq === 0 && a.i && b.z < -2) { const c = s.cajas.find(c => c.z > -6); if (c && !a.arma) ve(c.x, c.z); else { const d = ve(b.x * .45 + q.ex * .5, 9 + q.ez * .5, .8); if (d < 3) { m.x *= .2; m.y *= .2; } } if (a.arma && rnd() < .2) m.arma = 1; return m; }   // el compañero guarda la casa: rematar es cosa tuya
  const comp = s.autos.find(o => o !== a && o.eq === a.eq && o.vivo); if (comp && H(comp.x - b.x, comp.z - b.z) < H(a.x - b.x, a.z - b.z) - 4 && s.bombas.length < 2) { const c = s.cajas[0]; if (c && !a.arma && rnd() < .8) ve(c.x, c.z); else ve(b.x * .5 + q.ex, b.z - g * 13, .9); if (a.arma && rnd() < .2) m.arma = 1; return m; }
  if (s.modo === 'resiste' && b.vz > 6 && b.z < 24) { const t = (25 - b.z) / b.vz, x = lim(b.x + b.vx * t, -9, 9), d = ve(x + q.ex * .5, 26.5 + q.ez * .2); if (d < 2) { m.x *= .3; m.y = .3; } if (H(b.x - a.x, b.z - a.z) < 12) { ve(b.x + b.vx * .15 + q.ex * .3, b.z + b.vz * .15); if (a.turbo > .3 && rnd() < .2 + n * .5) q.tu = .3; } if (a.arma === 'muro' || a.arma === 'titan') m.arma = 1; return m; }
  if (s.modo === 'jefe' && s.E.jefe === 'magmatron' && a.i === 0) { const j = s.autos.find(o => o.jefe), d = H(j.x - a.x, j.z - a.z); if (!(j.flaco > 0) && j.est !== 'carga' && d < 24 && a.turbo > .35 && n > .3) { ve(j.x + j.vx * .3, j.z + j.vz * .3); if (d < 17 && Math.abs(giro(Math.atan2(j.x - a.x, j.z - a.z) - a.a)) < .4) q.tu = .4; return m; } }
  const D = H(b.x - a.x, b.z - a.z), k = lim(D / 34, 0, .9) * (.5 + .5 * n), px = lim(b.x + b.vx * k, -C.W + 3, C.W - 3), pz = lim(b.z + b.vz * k, -C.L + 2, C.L - 2);
  if (s.modo === 'jefe' && a.i === 0 && n > .3) { const j = s.autos.find(o => o.jefe); if (j.tripa > 0) { ve(j.x + j.vx * .3, j.z + j.vz * .3); const d = H(j.x - a.x, j.z - a.z); if (d < 18 && a.turbo > .2 && Math.abs(giro(Math.atan2(j.x - a.x, j.z - a.z) - a.a)) < .5) q.tu = .4; return m; } }
  let hu = 0; if (s.modo === 'demolicion' && n > .3) { const G = s.obst.filter(o => o.guarda), T = 1 + H(b.z + 34, 0) / 34; let me = -1; for (const x of [-5.5, -3, 0, 3, 5.5]) { let d = 9; for (const o of G) { const fx = o.x0 + Math.sin((s.t + T) * o.vel + (o.fase || 0)) * o.amp; d = Math.min(d, Math.abs(fx - x)); } if (d - Math.abs(x) * .1 > me) { me = d - Math.abs(x) * .1; hu = x; } } hu *= Math.min(1, n * 1.2); }   // buscar el hueco entre los muros móviles
  const ox = s.modo === 'jefe' ? s.autos.find(o => o.jefe)?.x ?? 0 : hu, oz = g * C.L, ax = ox - px, az = oz - pz, al = H(ax, az) || 1, dx = ax / al, dz = az / al;     // dirección bomba → puerta
  const det = (px - a.x) * dx + (pz - a.z) * dz, lat = (px - a.x) * -dz + (pz - a.z) * dx;                                                                              // >0: estoy detrás
  if (det > 1.5 && Math.abs(lat) < det * (.75 + .2 * n) + 1.5) { const c = lim(lat / (det + 1), -1, 1); ve(px - dx * .5 + -dz * c * 2.2 + q.ex * .45, pz - dz * .5 + dx * c * 2.2 + q.ez * .45); if (D < (a.humano ? 13 - 5.5 * Math.min(1, n) : 13) && D > 4 && a.turbo > .3 && rnd() < .12 + n * .55 && Math.abs(giro(Math.atan2(px - a.x, pz - a.z) - a.a)) < (a.humano ? .55 - .3 * Math.min(1, n) : .5)) q.tu = .3 + n * .25; }
  else { const sd = Math.sign(lat) || 1, r = 6.4; tx = px - dx * r * 1.1 + dz * sd * (det < 1 ? r : 1.5); tz = pz - dz * r * 1.1 - dx * sd * (det < 1 ? r : 1.5); ve(lim(tx, -C.W + 2.2, C.W - 2.2) + q.ex * .5, lim(tz, -C.L + 2.4, C.L - 2.4) + q.ez * .5); prisa = b.z * g < -8 && D > 17 && Math.abs(lat) > 4; if (prisa && a.turbo > .45 && rnd() < n * .7) q.tu = .4;
    if (det < 1 && D < 8.5 && rnd() < .35 + n * .65) { const l = Math.abs(px) > C.W - 7 ? -Math.sign(px) || 1 : Math.sign(a.x - px) || 1; ve(px + l * 7.5, a.z - g * 5); if (Math.abs(a.x - px) < 3.4 && D < 5) { m.x *= .8; } q.tu = 0; } }   // del lado malo: abrirse y rodear, no empujarla a la puerta propia
  if (a.fur >= 1 && !(a.sup > 0) && D < (a.c.hab === 'canon' ? 22 : a.c.hab === 'pala' ? 24 : a.c.hab === 'recarga' ? 8 : 17) && (det > -2 || a.c.hab === 'canon') && rnd() < .05 + n * .3) m.super = 1;
  if (a.arma) { const w = a.arma, mio = b.z * g; let u = 0; if (w === 'iman') u = D < 9 && det > 0; if (w === 'muro') u = mio < -14; if (w === 'mecha') u = mio > 13; if (w === 'cohete' || w === 'hielo' || w === 'titan') u = 1; if (u && rnd() < .15 + n * .45) m.arma = 1; }
  return m;
}
