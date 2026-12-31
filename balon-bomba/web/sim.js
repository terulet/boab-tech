// Simulación pura: sin dibujo, sin Math.random y a paso fijo. Se puede jugar sola en Node para equilibrar.
import { CAMPO as C, COCHES, ESTADIOS, ARMAS, FORMAS } from './datos.js';
export const DT = 1 / 120;
const { W, L, RC, GW, GF } = C, H = Math.hypot, lim = (v, a, b) => v < a ? a : v > b ? b : v, PI = Math.PI;
export const giro = a => { a = (a + PI) % (2 * PI); return (a < 0 ? a + 2 * PI : a) - PI; };
export function azar(s) { s = s >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Rumbo a: mira hacia (sin a, cos a) en (x, z). El equipo 0 defiende z=+L (abajo en pantalla) y ataca hacia -z.
export function crea(o) {
  let E = ESTADIOS[o.estadio || 0]; const reg = new Set((o.regla || '').split('+')); if (reg.has('luna')) E = { ...E, g: Math.min(E.g, 12) }; if (reg.has('patin')) E = { ...E, agarre: .24 }; if (reg.has('doble')) E = { ...E, bombas: 2 };   // las reglas se pueden juntar: 'corta+xxl'
  const s = {
    o, E, reg, modo: o.modo || 'duelo', rnd: azar(o.semilla || 7), rB: azar((o.semilla || 7) * 31 + 5), rC: azar((o.semilla || 7) * 17 + 3), nB: 0, t: 0, cuenta: o.cuenta ?? 2.6, reloj: o.tiempo ?? 90, autos: [], bombas: [], cajas: [], tiros: [], peligros: [], rastro: [], ev: [], fin: null, final: 0, fase: 1,
    monti: E.monti.map(m => ({ ...m })), obst: E.obst.map(q => ({ ...q, x0: q.x, vx: 0 })), lava: (E.lava || []).map(q => ({ ...q })), geiser: (E.geiser || []).map((q, i) => ({ ...q, t: 3 + i * 1.6 })), pozoT: 0,
    bases: [0, 1].map(() => ({ vida: 100, max: 100, escudo: 0, cerrada: 0, roto: 0 })), espera: [], cajaT: 4, puntos: 0, combo: 0, comboT: 0,
    est: { limite: 0, portal: 0, roce: 0, ko: 0, sup: 0, toques: 0, canon: 0, embes: 0, plenos: 0, armas: 0, pases: 0, vuelta: 0, espalda: 0, danoMin: 0, mejorCombo: 0, salvadas: 0 },
  };
  MODOS[s.modo].crea(s, o); for (const k in FORMAS) if (reg.has(k)) { s.fijas = FORMAS[k].map(q => ({ ...q, fija: 1, vx: 0 })); s.obst.push(...s.fijas); const lib = q => s.fijas.every(f => H(q.x - f.x, q.z - f.z) > f.r + 1); s.lava = s.lava.filter(lib); s.monti = s.monti.filter(lib); } const y = s.autos[0]; if (o.sb) y.sb = 1; if (o.mio) y.c = { ...y.c, ...o.mio }; { const k = Math.min(1, (o.mimo || 0) + (o.escudo || 0)); if (k) for (const a of s.autos) if (a.i && !a.jefe && a.eq) a.c = { ...a.c, punta: a.c.punta * (1 - .16 * k), acel: a.c.acel * (1 - .2 * k) }; } if (o.vida && s.modo !== 'patata') s.bases[0].vida = s.bases[0].max = 100 + o.vida; if (o.arma) y.arma = o.arma; return s;
}
const auto = (s, eq, x, z, o = {}) => {
  const c = COCHES[o.coche || 0], a = { i: s.autos.length, eq, coche: o.coche || 0, c, R: c.R, masa: c.masa, x, y: 0, z, vx: 0, vy: 0, vz: 0, a: z > 0 ? PI : 0, va: 0, turbo: .6, on: 0, dash: 0, pT: 0, pA: 0, atur: 0, inm: 0, arma: null, iman: 0, hielo: 0, titan: 0, der: 0, vivo: 1, fur: 0, sup: 0, supK: '', supT: 0, salud: 100, sano: 0, heT: 0, ko: 0, humano: o.humano || 0, nivel: o.nivel ?? .3, ...o.mas };
  s.autos.push(a); return a;
};
export function bomba(s, x, z, mecha, o = {}) { if (s.reg.has('corta')) mecha *= .66; const xxl = s.reg.has('xxl') ? 1 : o.xxl || 0, b = { id: s.nb = (s.nb || 0) + 1, x, y: o.y ?? 16, z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, R: xxl ? 3.2 : 2.25, xxl, mecha, max: mecha, ult: -1, quien: -1, tl: 0, port: 0, ...o.mas }; s.bombas.push(b); s.ev.push({ t: 'bomba', b }); return b; }

export function alto(s, x, z) { let h = 0; for (const m of s.monti) { const d = H(x - m.x, z - m.z) / m.r; if (d < 1) { const k = Math.cos(d * PI / 2); h = Math.max(h, m.h * k * k); } } return h; }
const suma = (s, n) => { s.puntos += Math.round(n * (1 + Math.min(s.combo, 10) * .1)); };
const cadena = s => { s.combo++; s.comboT = 4; s.est.mejorCombo = Math.max(s.est.mejorCombo, s.combo); };
export function aturde(s, a, t, vy = 0, k = '') { if (a.inm > 0 || !a.vivo) return false; if (a.jefe) return false; if (a.titan > 0) t *= .3; if (a.c.hab === 'roca') t *= .55; if (a.humano && !s.o.dos && (s.modo === 'caza' || s.modo === 'patata')) t = Math.min(t, .55); a.atur = Math.max(a.atur, t); a.inm = t + (a.humano && s.modo === 'caza' ? 1.8 : .9); a.vy = Math.max(a.vy, vy); a.va = (s.rnd() < .5 ? -1 : 1) * 11; a.iman = 0; s.ev.push({ t: 'aturde', a, k }); return true; }

// ---- furia y súper: se carga golpeando; cada coche tiene el suyo
export const SUPER = { bruto: 'martillo', avispa: 'tornado', yunque: 'torreta', cometa: 'reactor', topadora: 'terremoto', tiburon: 'salva' };
const DURA = { martillo: 1.6, tornado: 2.5, torreta: 2.4, reactor: 2.8, terremoto: .5, salva: .9 };
export const furia = (s, a, n) => { if (!a || a.jefe || a.sup > 0 || s.cuenta > 0) return; const f = a.fur; a.fur = Math.min(1, f + n); if (f < 1 && a.fur >= 1) s.ev.push({ t: 'lleno', a }); };
const meta = (s, a) => { const j = s.autos.find(q => q.jefe && q.eq !== a.eq); return j ? [j.x, j.z] : null; };
// manda la bomba a la puerta contraria (o al jefe)
function dispara(s, b, a, v, vy) { const j = meta(s, a), tx = j ? j[0] : lim(b.x * .2, -4, 4), tz = j ? j[1] : a.eq & 1 ? L : -L, w = Math.atan2(tx - b.x, tz - b.z); b.vx = Math.sin(w) * v; b.vz = Math.cos(w) * v; b.vy = Math.max(b.vy, vy); b.ult = a.eq; b.quien = a.i; if (a.i === 0) s.tocaY = s.t; s.ev.push({ t: 'canon', b, a, v, x: b.x, y: b.y, z: b.z, sup: 1 }); }
// el chasis aguanta 100: al llegar a cero el coche revienta y vuelve cayendo del cielo
function hiere(s, o, d, de, por = '') {
  if (o.jefe || !o.vivo || o.sano > 0 || s.modo === 'patata' || s.fin !== null || s.cuenta > 0) return; if (s.o.dos && s.autos[de]) (s.hecho ||= [0, 0])[s.autos[de].eq & 1] += d; d *= 1.55; if (s.modo === 'caza') d *= s.o.dos ? 1.5 : o.eq ? 1.9 : .8; if (o.titan > 0) d *= .4; if (o.sup > 0) d *= .3; if (o.c.hab === 'roca') d *= .75; if (o.c.bl) d /= o.c.bl; o.salud -= d; o.heT = 4; furia(s, o, d * .0022); if (o.salud > 0) return;
  o.salud = 0; o.vivo = 0; o.ko = o.humano && !s.o.dos ? 1.25 : 1.9; o.iman = o.titan = o.hielo = o.atur = o.sup = o.on = o.dash = 0; s.ev.push({ t: 'ko', a: o, x: o.x, y: o.y, z: o.z, vx: o.vx, vz: o.vz, de, por });
  MODOS[s.modo].cae?.(s, o, de); const p = s.autos[de]; if (p && p.eq !== o.eq) { furia(s, p, .25); if (de === 0) { s.est.ko++; cadena(s); suma(s, 150); } }
  for (const b of s.bombas) { const q = H(b.x - o.x, b.z - o.z); if (q < 7) { b.vx += (b.x - o.x) / (q || 1) * 14; b.vz += (b.z - o.z) / (q || 1) * 14; b.vy += 5; } }
}
function vuelve(s, a) { a.vivo = 1; a.ko = 0; a.salud = 100; { const re = s.t - (a.koT ?? -99) < 14; a.koT = s.t; a.sano = re ? 4 : 2.6; a.inm = re ? 2.4 : 1.8; if (re && a.humano) furia(s, a, .5); } a.x = (s.rnd() - .5) * 10; a.z = a.eq & 1 ? -23 : 23; a.y = 14; a.vx = a.vz = 0; a.vy = -8; a.a = a.eq & 1 ? 0 : PI; a.va = 0; a.turbo = Math.max(a.turbo, .6); a.quema = 0; s.ev.push({ t: 'vuelve', a }); }
function activa(s, a) {
  const k = SUPER[a.c.id]; a.fur = 0; a.sup = a.sb && k === 'tornado' ? 3.3 : a.sb && k === 'reactor' ? 2.4 : DURA[k]; a.supK = k; a.supT = 0; a.supN = 0; a.iman = 0; a.cap = null; if (a.humano && !s.o.dos && !(s.o.mimo > .3)) { let c = 1e9; for (const q of [...s.bombas, ...s.autos.filter(o => o.eq !== a.eq && o.vivo)]) c = Math.min(c, H(q.x - a.x, q.z - a.z) - (q.jefe ? 5 : 0)); if (c > 15) a.sup *= .55; }   // tirado lejos de todo, dura la mitad
  a.inm = Math.max(a.inm, a.sup + .3); if (a.i === 0) { s.est.sup++; cadena(s); suma(s, 100); } s.ev.push({ t: 'super', a, k });
  let b = null, bd = 1e9; for (const q of s.bombas) { const d = H(q.x - a.x, q.z - a.z); if (d < bd) { bd = d; b = q; } } const o = s.autos.find(q => q.eq !== a.eq && q.vivo), j = meta(s, a);
  if (k === 'martillo') { let tx = a.x + a.vx * .5, tz = a.z + a.vz * .5; if (b && bd < (a.humano ? 12 + 8 * ayuda(s) : 26)) { const gx = (j ? j[0] : 0) - b.x, gz = (j ? j[1] : a.eq & 1 ? L : -L) - b.z, g = H(gx, gz) || 1; tx = b.x + b.vx * .6 - gx / g * 3; tz = b.z + b.vz * .6 - gz / g * 3; } else if (o) { tx = o.x + o.vx * .5; tz = o.z + o.vz * .5; } const dx = tx - a.x, dz = tz - a.z, d = H(dx, dz) || 1, v = Math.min(36, d / .8); a.vx = dx / d * v; a.vz = dz / d * v; a.a = Math.atan2(dx, dz); a.vy = 20; a.y += .2; }
  if (k === 'terremoto') { const q = b && bd < 30 ? b : o; const w = q ? Math.atan2(q.x - a.x, q.z - a.z) : a.a, n = s.nb * 100 + a.i; a.a = w; const X = a.x, Z = a.z; if (a.sb) { for (const g of [-.5, 0, .5]) for (let i = 0; i < 7; i++) pon(s, .12 + i * .06, () => grieta(s, a, X + Math.sin(w + g) * (4 + i * 3.7), Z + Math.cos(w + g) * (4 + i * 3.7), n + s.t, g ? 9 : i)); return; } for (let i = 0; i < 11; i++) pon(s, .12 + i * .055, () => { const x = X + Math.sin(w) * (4 + i * 3.7), z = Z + Math.cos(w) * (4 + i * 3.7); grieta(s, a, x, z, n + s.t, i); if (i > 0 && i < 8 && Math.abs(x) < W - 2 && Math.abs(z) < L - 5) pon(s, .45, () => { if (!s.autos.some(o => o.vivo && H(o.x - x, o.z - z) < o.R + 1.6)) s.obst.push({ x, z, r: 1.55, roca: 1, t: 4 }); }); }); }
}
function grieta(s, a, x, z, n, i) {
  if (Math.abs(x) > W || Math.abs(z) > L) return; s.ev.push({ t: 'impacto', x, z, r: 3.4, roca: 1 });
  for (const o of s.autos) if (o.vivo && o.eq !== a.eq && H(o.x - x, o.z - z) < 4.6) { if (o.jefe) { if (!(a.supN & 1)) { a.supN |= 1; MODOS.jefe.resta(s, o, 14, 'cohete'); } } else if (aturde(s, o, 1.1, 15, 'super')) hiere(s, o, 45, a.i); }
  for (const b of s.bombas) if (!(b.terT > s.t) && H(b.x - x, b.z - z) < 5) { b.terT = s.t + 1; dispara(s, b, a, 46, 8); }
}
// el tornado se queda la bomba dando vueltas y la suelta hacia donde miras
function sueltaT(s, a) { const b = a.cap; a.cap = null; if (!b || !s.bombas.includes(b)) return; b.x = a.x + Math.sin(a.a) * (a.R + b.R + .4); b.z = a.z + Math.cos(a.a) * (a.R + b.R + .4); a.toco = .5; if (!a.humano) return dispara(s, b, a, 52, 7); const v = 50; b.vx = Math.sin(a.a) * v; b.vz = Math.cos(a.a) * v; b.vy = 7; b.ult = a.eq; b.quien = a.i; apunta(b, a, s, .72 / ayuda(s)); s.ev.push({ t: 'canon', b, a, v, x: b.x, y: b.y, z: b.z, sup: 1 }); }
function pasoSuper(s, a) {
  a.sup -= DT; a.supT += DT; const k = a.supK, ene = s.autos.filter(q => q.eq !== a.eq && q.vivo);
  if (k === 'martillo') { a.vy -= (50 - s.E.g) * DT; if (a.supT > .1 && a.y <= alto(s, a.x, a.z) + .1) { const dos = a.sb && !a.supN; a.sup = 0; a.vx *= .25; a.vz *= .25; if (dos) { a.supN = 1; a.sup = 1.5; a.supT = 0; a.vy = 19; a.y += .25; const q = [...s.bombas, ...ene].sort((p, r) => H(p.x - a.x, p.z - a.z) - H(r.x - a.x, r.z - a.z))[0]; if (q) { const dx = q.x + q.vx * .7 - a.x, dz = q.z + q.vz * .7 - a.z, d = H(dx, dz) || 1, v = Math.min(28, d / .8); a.vx = dx / d * v; a.vz = dz / d * v; } } s.ev.push({ t: 'martillo', a, x: a.x, z: a.z }); for (const b of [...s.bombas]) if (H(b.x - a.x, b.z - a.z) < 12) dispara(s, b, a, 47 - H(b.x - a.x, b.z - a.z) * (a.humano ? 1.5 : .8), 7); for (const o of ene) { const d = H(o.x - a.x, o.z - a.z) || 1; if (d < 12) { if (o.jefe) MODOS.jefe.resta(s, o, 14, 'cohete'); else { o.vx += (o.x - a.x) / d * 18; o.vz += (o.z - a.z) / d * 18; if (aturde(s, o, 1.1, 13, 'super')) hiere(s, o, (a.sb ? 38 : 60) - d * 2.5, a.i, 'golpe'); } } } } }
  else if (k === 'tornado') { const b = a.cap; if (b) { if (!s.bombas.includes(b)) a.cap = null; else if (a.sup <= .05 || (!a.humano && a.supT > .6)) { sueltaT(s, a); a.sup = Math.min(a.sup, .3); } else { const w = a.supT * 9; b.x = a.x + Math.sin(w) * 3.6; b.z = a.z + Math.cos(w) * 3.6; b.y = a.y + 3.4; b.vx = a.vx; b.vz = a.vz; b.vy = 0; b.ult = a.eq; b.quien = a.i; } } for (const o of [...ene, ...s.bombas]) { if (o.jefe || o === a.cap) continue; const dx = a.x - o.x, dz = a.z - o.z, d = H(dx, dz) || 1; if (d < (a.sb ? 15 : 10) && !(o.R && o.toco > 0) && !(o.port > .9)) { const f = (a.sb ? 60 : 46) * (1 - d / (a.sb ? 18 : 12)) * DT; o.vx += (dx / d + dz / d * .5) * f; o.vz += (dz / d - dx / d * .5) * f; } } }
  else if (k === 'reactor') { if (a.supT >= a.supN * .06) { a.supN++; if (a.y < 1) s.rastro.push({ x: a.x - Math.sin(a.a) * 2.4, z: a.z - Math.cos(a.a) * 2.4, t: a.sb ? 4.2 : 1.7, eq: a.eq, de: a.i }); } }
  else if (k === 'torreta' || k === 'salva') {
    const sal = k === 'salva', n = sal ? 8 : 15, ca = sal ? .1 : .15; if (a.supN < n && a.supT >= a.supN * ca + .1) { const i = a.supN++; let o = null, bd = 1e9; const L1 = (sal ? a.sb ? 0 : i !== 3 && i !== 4 : i % 2) && ene.length ? ene : s.bombas.length ? s.bombas : ene; for (const q of L1) { const d = H(q.x - a.x, q.z - a.z); if (d < bd) { bd = d; o = q; } } const w = o ? Math.atan2(o.x + (o.vx || 0) * bd / 70 - a.x, o.z + (o.vz || 0) * bd / 70 - a.z) : a.a;
      s.tiros.push(sal ? { x: a.x, y: a.y + 2.4, z: a.z, a: a.a + (i - 3.5) * .32, eq: a.eq, de: a.i, o, t: 2.4, sup: 1 } : { x: a.x + Math.sin(w) * 2, y: a.y + 2.2, z: a.z + Math.cos(w) * 2, a: w, eq: a.eq, de: a.i, o, t: .9, bala: 1, hie: a.sb }); s.ev.push({ t: 'fogon', a, w, sal }); }
  }
}

function dana(s, lado, d, x, z, causa, pun = 1) {
  const b = s.bases[lado]; if (b.vida <= 0) return; if (s.fD && (causa === 'puerta' || causa === 'mecha')) d *= s.fD; if (lado === 1 && s.modo === 'demolicion') d = Math.min(d, s.meta * .4); { const k = Math.min(1, (s.o.mimo || 0) + (s.o.escudo || 0)); if (!lado && k) d *= 1 - .35 * (s.modo === 'resiste' ? Math.min(k, .12 * s.est.toques) : k); } const real = Math.min(d, b.vida); b.vida = Math.max(0, b.vida - d); s.ev.push({ t: 'dano', lado, d, vida: b.vida, x, z, causa, pun });
  if (lado === 1) { suma(s, real * 10); s.est.danoMin += s.modo === 'demolicion' ? d : real; }
  const f = b.vida / b.max, r = f <= 0 ? 3 : f < .34 ? 2 : f < .67 ? 1 : 0; if (r > b.roto && s.modo !== 'jefe') { for (let i = b.roto; i < r && i < 2; i++) rompe(s, lado, i); b.roto = r; s.ev.push({ t: 'rompe', lado, r }); }
}
function rompe(s, lado, i) {   // el campo cambia: escombro que hace de rampa y luego fuego
  const g = lado ? -1 : 1, x = (s.rnd() < .5 ? -1 : 1) * (11.5 + s.rnd() * 2);
  if (i === 0) s.monti.push({ x, z: g * 21, r: 4.6, h: 1.6, nuevo: 1 }); else s.lava.push({ x: -x * .95, z: g * 23, r: 2.7, fuego: 1 });
}
export function explota(s, b, causa, extra = 0) {
  s.bombas.splice(s.bombas.indexOf(b), 1); s.ev.push({ t: 'explota', x: b.x, y: b.y, z: b.z, xxl: b.xxl, causa, ult: b.ult });
  const m = b.xxl ? 1.6 : 1, v = H(b.vx, b.vz), r = 12 + b.xxl * 4;
  for (const a of s.autos) if (a.vivo && !a.jefe) { const d = H(a.x - b.x, a.z - b.z); if (d < r) { const k = 1 - d / r, q = (10 + 24 * k) / (d || 1) / Math.sqrt(a.masa); a.vx += (a.x - b.x) * q; a.vz += (a.z - b.z) * q; a.vy = Math.max(a.vy, 5 + 9 * k); a.y += .05; if (k > .35) aturde(s, a, .35 + k * .6, 6 + 8 * k, 'bomba'); if (k > .15) hiere(s, a, (b.ult === a.eq ? 12 : 38) * k, b.quien, 'bomba'); } }
  if (causa === 'puerta') for (const a of s.autos) if (a.vivo && !a.jefe && a.z * b.z > 0 && Math.abs(a.z) > L - 13 && H(a.x - b.x, a.z - b.z) < 17) { a.vz = -Math.sign(b.z) * Math.max(27, Math.abs(a.vz)); a.vx *= .35; a.vy = Math.max(a.vy, 12.5 * Math.sqrt(s.E.g / 30)); a.y += .1; a.vuela = .9; }
  for (const c of s.bombas) { const d = H(c.x - b.x, c.z - b.z); if (d < r) { const q = 22 * (1 - d / r) / (d || 1); c.vx += (c.x - b.x) * q; c.vz += (c.z - b.z) * q; c.vy += 6; } }
  if (causa === 'puerta') { const lado = b.z < 0 ? 1 : 0, rap = lim((v - 24) / 24, 0, 1); const al = b.mecha < 3 && s.modo !== 'resiste' ? 1.5 : 1; if (lado === 1 && b.quien === 0) { s.est.plenos++; cadena(s); if (b.poT > s.t - 5) s.est.portal++; if (al > 1) { s.est.limite++; suma(s, 150); } } if (al > 1) s.ev.push({ t: 'limite', lado, a: s.autos[b.quien] }); const mia = lado && s.modo === 'equipo' && b.quien !== 0 && s.t - (s.tocaY ?? -99) > 9 ? .45 : 1; if (b.quien >= 0) furia(s, s.autos[b.quien], .12); for (const a of s.autos) if ((a.eq & 1) === lado) furia(s, a, .14); dana(s, lado, (s.dGol || 25) * (lado && s.o.golpe || 1) * m * al * (1 + (s.modo === 'demolicion' ? .9 : .35) * rap) * mia * (s.modo === 'demolicion' ? (1 + .15 * (s.seg || 0)) * (b.cal || .8) : lado ? puntada(s, b) : 1), b.x, b.z, 'puerta', s.modo !== 'demolicion' && lado ? puntada(s, b) : 1); }
  else if (causa === 'mecha' && s.modo !== 'jefe') { const lado = b.z < 0 ? 1 : 0, az = Math.abs(b.z); if (az > 5 && !s.bases[lado].cerrada && !(s.bases[lado].escudo > 0)) dana(s, lado, Math.round((s.modo === 'demolicion' ? 4 : s.modo === 'resiste' ? 3 + 9 * (az / L) : 7 + 17 * (az / L)) * m), b.x, b.z, 'mecha'); }
  MODOS[s.modo].tras?.(s, b, causa, extra);
}
const pon = (s, t, f) => s.espera.push({ t, f });

// ---- paredes: rectángulo de esquinas redondas con una puerta en cada fondo
function pared(o, R, e, puerta, s) {
  const az = Math.abs(o.z), ax = Math.abs(o.x), sz = Math.sign(o.z) || 1, sx = Math.sign(o.x) || 1;
  if (puerta && ax < GW && az > L - R) { // dentro del hueco de la puerta
    if (az > L - R * .2 && ax > GW - R) { o.x = sx * (GW - R); if (o.vx * sx > 0) o.vx *= -e; }
    if (az > L + GF - R) { o.z = sz * (L + GF - R); if (o.vz * sz > 0) o.vz *= -e; } return 0;
  }
  if (puerta) { const dx = ax - GW, dz = az - L, d = H(dx, dz); if (d < R && dx < 0) { const nx = sx * dx / (d || 1), nz = sz * dz / (d || 1), v = o.vx * nx + o.vz * nz; o.x += nx * (R - d); o.z += nz * (R - d); if (v < 0) { o.vx -= nx * v * (1 + e); o.vz -= nz * v * (1 + e); } return -v; } }
  const qx = ax - (W - RC), qz = az - (L - RC); let nx, nz, d; if (qx > 0 && qz > 0) { const l = H(qx, qz); d = l - RC; nx = qx / l; nz = qz / l; } else if (qx > qz) { d = qx - RC; nx = 1; nz = 0; } else { d = qz - RC; nx = 0; nz = 1; }
  if (d <= -R) return 0; nx *= sx; nz *= sz; const p = d + R; o.x -= nx * p; o.z -= nz * p; const v = o.vx * nx + o.vz * nz; if (v > 0) { o.vx -= nx * v * (1 + e); o.vz -= nz * v * (1 + e); if (v > 6) s.ev.push({ t: 'pared', x: o.x + nx * R, y: o.y, z: o.z + nz * R, nx, nz, v, bola: e > .5 }); return v; } return 0;
}
function entorno(s, o, R, bola) {   // obstáculos, lava, portales y pozo: iguales para coche y bomba
  for (const q of s.obst) { const dx = o.x - q.x, dz = o.z - q.z, d = H(dx, dz), m = R + q.r; if (d < m && o.y < 3.4) { const nx = dx / (d || 1), nz = dz / (d || 1); o.x = q.x + nx * m; o.z = q.z + nz * m; const v = (o.vx - q.vx) * nx + o.vz * nz; if (v < 0) { const e = q.reb ? 1.5 : bola ? .8 : .35; let k = -v * (1 + e); if (q.reb) k = Math.max(k, -v + 17); o.vx += nx * k; o.vz += nz * k; if (q.fija && bola && Math.abs(o.x) > 6) o.vx -= Math.sign(o.x) * 30 * DT; if (k > 6) s.ev.push({ t: 'obst', q, x: q.x + nx * q.r, z: q.z + nz * q.r, reb: q.reb, v: k }); } } }
  const E = s.E; if (E.portales) { if (o.port > 0) o.port -= DT; else for (const p of E.portales) for (let i = 0; i < 2; i++) { const a = p[i], b = p[1 - i]; if (H(o.x - a.x, o.z - a.z) < 2.3 && o.y < 5) { const v = Math.max(H(o.vx, o.vz), 20), sx = -Math.sign(b.x); s.ev.push({ t: 'portal', a, b, bola }); o.x = b.x + sx * .5; o.z = b.z; const lz = o.vz; o.vx = sx * v * .92; o.vz = lim(lz * .5, -v * .5, v * .5); if (!bola) o.a = Math.atan2(o.vx, o.vz); else o.poT = s.t; o.port = 1.1; return; } } }
  if (E.pistas && o.y < 1.2 + (bola ? R : 0)) for (const p of E.pistas) if (Math.abs(o.x - p.x) < 2.6 && Math.abs(o.z - p.z) < 5) { if (o.vz * p.dz < 44) o.vz += p.dz * 95 * DT; if (!(o.pist > 0)) { o.pist = .6; s.ev.push({ t: 'pista', x: o.x, z: o.z }); } } if (o.pist > 0) o.pist -= DT;
  if (E.pozo && s.pozoT > 0) { const d = H(o.x, o.z); if (d < E.pozo.r && d > .5) { const f = (bola ? 34 : 20) * DT / d; o.vx -= o.x * f; o.vz -= o.z * f; if (bola) { o.vx += o.z * f * .7; o.vz -= o.x * f * .7; } } }
}

function pasoAuto(s, a, m) {
  const c = a.c, E = s.E; for (const k of ['atur', 'inm', 'dash', 'hielo', 'titan', 'toco', 'quema', 'sano', 'heT']) if (a[k] > 0) a[k] -= DT;
  a.R = (a.jefe ? a.R0 : c.R) * (a.titan > 0 ? 1.45 : 1); a.masa = (a.jefe ? 9 : c.masa) * (a.titan > 0 ? 2.6 : 1);
  if (!a.jefe) { if (!(a.heT > 0) && a.salud < 100) a.salud = Math.min(100, a.salud + 5 * DT); if (s.fin === null) furia(s, a, .009 * DT); if (m?.super && !a.pS && a.fur >= 1 && !(a.sup > 0) && s.fin === null && s.cuenta <= 0 && !(a.atur > 0) && !(a.hielo > 0)) activa(s, a); else if (m?.super && !a.pS && a.sup > 0 && a.cap) { sueltaT(s, a); a.sup = Math.min(a.sup, .3); } a.pS = m?.super; if (a.sup > 0) pasoSuper(s, a); }
  const para = s.cuenta > 0 || a.atur > 0 || a.hielo > 0; let mx = m?.x || 0, mz = -(m?.y || 0), mg = Math.min(1, H(mx, mz)); if (para) mg = 0; if (mg < .12) mg = 0;
  const suelo = a.y <= alto(s, a.x, a.z) + .06, quiere = m?.turbo && !para; if (quiere && !a.pT && a.turbo > .14) { const ah = a.humano && AHOGA(s, a); a.seg2 = a.humano && a.fal && s.t - (a.tT ?? -9) < 1.2 ? 1 : 0; a.tT = s.t; a.fal = 1; a.on = 1; a.dash = ah ? 0 : c.hab === 'turbo' ? .42 : .28; a.turbo -= ah ? .16 : .08; const v = H(a.vx, a.vz), k = ah ? 2 : c.hab === 'turbo' ? 14 : 10; if (ah) { a.pf = 1; if (a.fur < 1) a.fur = Math.max(0, a.fur - .05 * rigor(s)); s.ev.push({ t: 'ahogo', a }); } else a.pf = 0; a.vx += Math.sin(a.a) * k; a.vz += Math.cos(a.a) * k; s.ev.push({ t: 'turbo', a }); if (a.iman > 0) a.iman = .001; } a.pT = quiere;
  if (!quiere || a.turbo <= 0) a.on = 0;
  a.turbo = lim(a.turbo + (a.on ? -.5 : (s.reg.has('turbo') ? 2 : (c.hab === 'recarga' ? .3 : .13) * (c.rec || 1))) * DT, 0, 1);
  const fx = Math.sin(a.a), fz = Math.cos(a.a); let vf = a.vx * fx + a.vz * fz, vr = a.vx * fz - a.vz * fx;
  const punta = (a.jefe ? a.vJ : c.punta * (a.porta ? 1.10 + .16 * (1 - lim(s.mecha / (s.max || 9), 0, 1)) : 1) * (a.titan > 0 ? .92 : 1)) + (a.on ? 13 : 0) + (a.sup > 0 ? { tornado: 7, reactor: a.on ? 6 : 18 }[a.supK] || 0 : 0), acel = (a.jefe ? 30 : c.acel) * (a.on || (a.sup > 0 && a.supK === 'reactor') ? 2.2 : 1), ag = c.agarre * E.agarre;
  if (a.atur > 0) { a.a += a.va * DT; a.va *= 1 - 1.6 * DT; vf *= 1 - 1.4 * DT; vr *= 1 - 1.4 * DT; }
  else if (suelo) {
    if (mg) { const d = giro(Math.atan2(mx, mz) - a.a), g = c.giro * (a.jefe ? a.gJ : 1) * (a.on ? .8 : 1), w = lim(d * 11, -g, g); a.va += (w - a.va) * Math.min(1, 16 * DT); const al = Math.cos(d); vf += (al > -.3 ? Math.max(al, .25) : -.2) * mg * acel * Math.max(0, 1 - Math.max(vf, 0) / punta) * 1.9 * DT; if (al < -.3) vf *= 1 - 2.6 * DT; }
    else { a.va *= 1 - 14 * DT; vf *= 1 - (para ? 3 : 1.7) * DT; if (a.on) vf += acel * (1 - vf / punta) * 1.9 * DT; }
    a.a += a.va * DT; if (vf > punta) vf += (punta - vf) * 2.6 * DT; const g0 = Math.abs(vr); vr *= Math.exp(-ag * DT); const nx = Math.sin(a.a), nz = Math.cos(a.a);
    a.der = g0 > 7 && mg ? a.der + DT : 0; if (a.der > .12) a.turbo = Math.min(1, a.turbo + .16 * DT);
    if (E.agarre > .5) { a.vx = fx * vf + fz * vr; a.vz = fz * vf - fx * vr; vf = a.vx * nx + a.vz * nz; vr = a.vx * nz - a.vz * nx; a.vx = nx * vf + nz * vr; a.vz = nz * vf - nx * vr; } else { a.vx = fx * vf + fz * vr; a.vz = fz * vf - fx * vr; }
  } else if (mg) { const d = giro(Math.atan2(mx, mz) - a.a); a.a += lim(d * 5, -3, 3) * DT; a.vx += mx * 9 * DT; a.vz += mz * 9 * DT; }
  if (a.atur > 0) { a.vx = fx * vf + fz * vr; a.vz = fz * vf - fx * vr; }
  a.a = giro(a.a); a.x += a.vx * DT; a.z += a.vz * DT; a.y += a.vy * DT; a.vy -= E.g * DT; const h = alto(s, a.x, a.z);
  if (a.y <= h) { const pend = (alto(s, a.x + a.vx * DT, a.z + a.vz * DT) - h) / DT; if (a.vy < -9) s.ev.push({ t: 'posa', a, v: -a.vy }); a.y = h; a.vy = lim(pend, -14, 13); if (a.aire > .45) { a.turbo = Math.min(1, a.turbo + .12); } a.aire = 0; } else if (a.y > h + .4) a.aire = (a.aire || 0) + DT;
  const vp = pared(a, a.R, .3, !a.jefe && !s.bases[a.z < 0 ? 1 : 0].cerrada, s); if (vp > 12 && a.jefe && a.est === 'carga') { a.est = 'mareado'; a.jt = 4.3 - .4 * s.fase + ((s.o.estadio || 0) < 2 ? .8 : 0); s.ev.push({ t: 'jefeChoca', a }); remata(s, a); }
  if (!a.jefe) { entorno(s, a, a.R, 0); for (const q of s.lava) if (a.y < .5 && H(a.x - q.x, a.z - q.z) < q.r + .4 && !(a.quema > 0) && !(a.dash > 0)) { a.quema = .9; const d = H(a.x, a.z) || 1; a.vx = -a.x / d * 13; a.vz = -a.z / d * 6; a.vy = 11; a.y += .1; a.turbo = Math.max(0, a.turbo - .25); s.ev.push({ t: 'quema', a }); hiere(s, a, 18, -1, 'fuego'); } }
  if (!a.jefe && a.y < 1) for (const q of s.rastro) if (q.eq !== a.eq && !(a.quema > 0) && H(a.x - q.x, a.z - q.z) < a.R + .7) { a.quema = .9; if (aturde(s, a, .6, 9, 'super')) { s.ev.push({ t: 'quema', a }); hiere(s, a, 30, q.de, 'fuego'); } }
  if (a.iman > 0) { a.iman -= DT; let b = null, bd = 11; for (const q of s.bombas) { const d = H(q.x - a.x, q.z - a.z); if (d < bd) { bd = d; b = q; } } if (b) { const D = a.R + b.R + .3, tx = a.x + Math.sin(a.a) * D, tz = a.z + Math.cos(a.a) * D, k = Math.min(1, 14 * DT); b.x += (tx - b.x) * k; b.z += (tz - b.z) * k; b.y += (b.R * .9 + a.y - b.y) * k; b.vx = a.vx; b.vz = a.vz; b.vy = 0; b.ult = a.eq; b.quien = a.i; if (a.iman <= 0) { const v = 40; b.vx = Math.sin(a.a) * v + a.vx * .3; b.vz = Math.cos(a.a) * v + a.vz * .3; b.vy = 5; a.toco = .4; if (a.humano) apunta(b, a, s, .6 / ayuda(s)); if (a.i === 0) { s.est.canon++; cadena(s); suma(s, 60); } furia(s, a, .12); s.ev.push({ t: 'canon', b, a, v }); } } }
  const pa = m?.arma && !para; if (pa && !a.pA && a.arma) usa(s, a); a.pA = pa;
}
// ayuda de puntería: la bomba se tuerce un poco hacia la puerta contraria si ibas más o menos hacia allí
export const AHOGA = (s, a) => a.turbo < CARGA(s, a) || !!a.fal && s.t - a.tT < (a.c.hab === 'recarga' ? .8 : 1.6) - .8 * (s.o.mimo || 0);   // lo que pasará si pulsas ahora
export const VUEL = 7;   // bombas devueltas que cierran los cañones de Resiste
export const CARGA = (s, a) => (s.o.dos ? .22 : .32 - .16 * (s.o.mimo || 0)) * (a.c.hab === 'recarga' ? .6 : 1);   // con menos turbo que esto el arranque sale ahogado: sin tirón y sin cañonazo
const calado = (s, a) => a.humano && a.pf && s.t - a.tT < .7 ? rigor(s) : 0;   // motor ahogado por aporrear el turbo: un momento sin fuerza
const ayuda = s => s.o.dos ? .8 : Math.max(s.o.mimo || 0, s.o.pes ? .3 : 1 - .14 * (s.o.estadio || 0));   // la puntería se corrige sola: mucho al empezar, poco al final y en Pesadilla
const puntada = (s, b) => b.quien === 0 && b.cal ? 1 + rigor(s) * (b.cal > 1.2 ? .75 : b.cal > .7 ? -.08 : -.45) : 1;   // un gol perfecto hace más daño que un empujón
const rigor = s => s.o.dos ? 0 : (1 - (s.o.mimo || 0)) * (s.o.libre ? 1 : s.o.pes ? 1 : Math.min(1, .65 + (s.o.estadio || 0) * .35));   // pasadas las primeras victorias, solo el golpe perfecto lleva ayuda entera
function apunta(b, a, s, k) { k *= ayuda(s); let v = H(b.vx, b.vz); if (v < 6) return; let tx = 0, tz = a.eq ? L : -L; const j = s.autos.find(q => q.jefe && q.eq !== a.eq); if (j) { tx = j.x; tz = j.z; if (j.flaco > 0 || j.est === 'mareado') { k = Math.min(.95, k + .55); v = Math.max(v, 22); } } const q = Math.atan2(tx - b.x, tz - b.z), w = Math.atan2(b.vx, b.vz), d = giro(q - w); if (Math.abs(d) > 1.25) return; const n = w + d * k; b.vx = Math.sin(n) * v; b.vz = Math.cos(n) * v; }
function usa(s, a) {
  const k = a.arma; a.arma = null; if (a.i === 0) { s.est.armas++; suma(s, 40); } s.ev.push({ t: 'arma', k, a }); const x = a.c.hab === 'armas' ? 1.5 : 1, ene = s.autos.filter(q => q.eq !== a.eq && q.vivo);
  if (k === 'iman') a.iman = 2.6 * x; if (k === 'titan') a.titan = 6 * x; if (k === 'muro') s.bases[a.eq & 1].escudo = 5 * x;
  if (k === 'mecha') { let n = 0; for (const b of s.bombas) { b.mecha = Math.min(b.mecha, 2.2); n++; } }
  if (k === 'hielo') for (const q of ene) if (H(q.x - a.x, q.z - a.z) < 22 && q.inm <= 0 && !(q.jefe && q.est === 'carga')) { q.hielo = (q.jefe ? 1 : q.i === 0 && !s.o.dos && (s.modo === 'patata' || s.modo === 'caza') ? .6 : 1.7) * x; if (!q.jefe) q.inm = q.hielo + .8; }
  if (k === 'cohete') for (let i = 0; i < (x > 1 ? 2 : 1); i++) { let o = null, bd = 1e9; for (const q of ene) { const d = H(q.x - a.x, q.z - a.z); if (d < bd) { bd = d; o = q; } } s.tiros.push({ x: a.x, y: a.y + 1.6, z: a.z, a: a.a + (i ? .5 : 0), eq: a.eq, de: a.i, o: o || s.bombas[0], t: 3 }); }
}

function choca(s, a, b) {   // coche contra bomba
  if (a.y > b.y + b.R + 1) return; const pala = a.c.hab === 'pala' && !a.jefe, r = a.R + b.R, dx = b.x - a.x, dy = b.y - (a.y + .9), dz = b.z - a.z, d = H(dx, dy, dz); if (d >= r || a.iman > 0) return; if (a.sup > 0 && (a.supK === 'tornado' || a.supK === 'reactor')) { if (a.supK === 'tornado' && !a.sb) { if (!a.cap && !(a.toco > 0)) { a.cap = b; s.ev.push({ t: 'atrapa', a }); } return; } if (!(a.toco > 0)) { a.toco = .5; b.mecha = Math.min(b.mecha, 3.1); b.x += dx / (d || 1) * (r - d); b.z += dz / (d || 1) * (r - d); dispara(s, b, a, 47, 7); } return; }
  let nx = dx / (d || 1), ny = dy / (d || 1), nz = dz / (d || 1); const q = r - d; b.x += nx * q * .8; b.z += nz * q * .8; a.x -= nx * q * .2; a.z -= nz * q * .2; if (b.y < b.R) b.y = b.R;
  const hl = H(nx, nz) || 1; ny = lim(ny, .06, .5); const kk = Math.sqrt(1 - ny * ny) / hl; nx *= kk; nz *= kk;
  if (a.jefe && a.eq !== b.ult && b.ult >= 0 && H(b.vx, b.vz) > 9 && !(a.golpeT > 0)) return MODOS.jefe.golpe(s, a, b);
  const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny * .3 + (a.vz - b.vz) * nz; if (vn <= 0) return;
  let perf = 0; const canon = a.dash > 0 && !(a.toco > 0) && vn > 14, mb = b.xxl ? .85 : .55, f = a.masa / (a.masa + mb); let k = vn * (1 + (canon ? 1.05 : a.humano ? .34 + .28 * ayuda(s) * (1 - .6 * rigor(s)) : .62)) * f * (1 - .6 * calado(s, a)); if (canon) { a.fal = 0; k *= a.c.hab === 'canon' ? 1.16 : a.c.hab === 'recarga' ? 1.2 : 1.05; k = Math.max(k, 30); if (a.humano) { if (a.dash > (a.c.hab === 'turbo' ? .26 : .13) && !(a.seg2 && rigor(s) > .3)) { k *= 1.16; perf = 1; } else k = Math.max(23 - 6 * rigor(s), k * (.72 + .1 * ayuda(s) - .18 * rigor(s))); } }
  const pr = !a.jefe && nz * (a.eq ? -1 : 1) > .2 ? a.humano ? 1 - .8 * (s.o.mimo || 0) : .3 : 1;   // un robot frena el toque hacia su propia puerta; y a quien empieza se le ayuda igual
  if (a.humano && !a.jefe) { if (!canon && a.c.hab !== 'pala' && a.c.hab !== 'recarga' && s.t - (a.tq ?? -9) < 1.6) k *= 1 - .45 * (1 - (s.o.mimo || 0)); if (vn > 4) a.tq = s.t; }
  b.vx += nx * k; b.vz += nz * k * pr; b.vy = Math.max(b.vy, Math.min(canon ? 9 : 5, b.vy + ny * k * .6 + Math.min(3, vn * .08))); a.vx -= nx * k * mb / a.masa * .35; a.vz -= nz * k * mb / a.masa * .35;
  if (pala && !canon) { const fx = Math.sin(a.a), fz = Math.cos(a.a), v = H(b.vx, b.vz), ang = Math.atan2(b.vx, b.vz), n = ang + giro(a.a - ang) * .35; b.vx = Math.sin(n) * v; b.vz = Math.cos(n) * v; }
  const sal = a.eq === 0 && b.z > L - 11 && b.vz < 0 && b.ult !== 0; b.ult = a.eq; b.quien = a.i; if (!a.humano) b.cal = 0; if (a.humano && (canon || vn > 4 && !(a.toco > 0))) b.cal = perf ? 1.5 + .2 * rigor(s) : canon ? 1.1 - .2 * rigor(s) : .55 - .24 * rigor(s); if (a.humano) apunta(b, a, s, perf ? .62 + .2 * rigor(s) : canon ? .36 - .24 * rigor(s) : .2 - .16 * rigor(s));
  if (vn > 5 || canon) { if (!(a.toco > 0)) { if (a.i === 0) { if (canon || rigor(s) < .6) s.tocaY = s.t; s.est.toques++; suma(s, (10 + vn * .5) * (s.o.libre ? .4 : 1)); if (canon) { s.est.canon++; cadena(s); suma(s, s.o.libre ? 25 : 60); } if (perf) { s.est.perf = (s.est.perf || 0) + 1; suma(s, s.o.libre ? 170 : 80); } if (sal && b.mecha < 5) { s.est.salvadas++; cadena(s); suma(s, 80); s.ev.push({ t: 'salvada', a }); } } if (a.i === 0 || s.o.dos) { if (perf) a.turbo = Math.min(1, a.turbo + .2); furia(s, a, perf ? .24 : canon ? .12 : .02); } a.turbo = Math.min(1, a.turbo + (canon ? .16 : .07)); s.ev.push({ t: canon ? 'canon' : 'toque', a, b, perf, v: vn, x: a.x + nx * a.R, y: b.y, z: a.z + nz * a.R }); } a.toco = .3; }
}
function entre(s, a, b) {   // coche contra coche
  if (!a.vivo || !b.vivo || Math.abs(a.y - b.y) > 2.6) return; const dx = b.x - a.x, dz = b.z - a.z, d = H(dx, dz), r = a.R + b.R; if (d >= r) return; const nx = dx / (d || 1), nz = dz / (d || 1), q = r - d, mt = a.masa + b.masa;
  a.x -= nx * q * b.masa / mt; a.z -= nz * q * b.masa / mt; b.x += nx * q * a.masa / mt; b.z += nz * q * a.masa / mt; if (s.modo === 'patata') pasa(s, a, b);
  for (const [p, o, g] of [[a, b, 1], [b, a, -1]]) if (p.sup > 0 && (p.supK === 'tornado' || p.supK === 'reactor') && p.eq !== o.eq && !(p.chT > s.t)) { p.chT = s.t + .5; o.vx += nx * g * 22; o.vz += nz * g * 22; if (o.jefe) MODOS.jefe.resta(s, o, 8, 'cohete'); else if (aturde(s, o, 1.1, 13, 'super')) hiere(s, o, 45, p.i); s.ev.push({ t: 'embestida', a: p, o, x: o.x, z: o.z }); }
  const va = a.vx * nx + a.vz * nz, vb = b.vx * nx + b.vz * nz, v = va - vb; if (v <= 0) return; const j = v * 1.55 / (1 / a.masa + 1 / b.masa); a.vx -= nx * j / a.masa; a.vz -= nz * j / a.masa; b.vx += nx * j / b.masa; b.vz += nz * j / b.masa;
  if (v > 9) { if (a.eq !== b.eq || a.porta) a.fal = b.fal = 0; } if (v > 6) s.ev.push({ t: 'coches', x: a.x + nx * a.R, y: a.y + 1, z: a.z + nz * a.R, v });
  const emb = (p, o, vp, sg) => { const pesa = p.c.hab === 'roca' && !p.jefe; if (p.eq === o.eq || vp < (pesa ? 15 : 20) || !(p.dash > 0 || p.on || pesa || p.titan > 0 || p.est === 'carga')) return; if (o.c.hab === 'roca' && !p.jefe && !(p.titan > 0) && !o.jefe) return; if (aturde(s, o, p.jefe ? 1.1 : .85, p.jefe ? 12 : 9, 'embestida')) { o.vx += nx * sg * 9; o.vz += nz * sg * 9; p.turbo = Math.min(1, p.turbo + .3); if (p.i === 0) { s.est.embes++; cadena(s); suma(s, 70); } s.ev.push({ t: 'embestida', a: p, o, x: o.x, z: o.z }); furia(s, p, .16); hiere(s, o, p.jefe ? 30 : 26 + Math.min(16, (vp - 20) * .8), p.i, 'golpe'); } };
  for (const [p, o] of [[a, b], [b, a]]) if (o.jefe && o.tripa > 0 && p.i === 0 && (p.dash > 0 || p.on || p.sup > 0)) return MODOS.jefe.revientaDentro(s, o);
  for (const [p, o] of [[a, b], [b, a]]) if (o.jefe && s.E.jefe === 'magmatron' && p.i === 0 && v > 13 && (p.dash > 0 || p.on || p.sup > 0) && !(calado(s, p) > .5) && !(o.flaco > 0) && !(o.cruT > s.t)) MODOS.jefe.raja(s, o);
  if (s.o.dos && -vb > va) { emb(b, a, -vb, -1); emb(a, b, va, 1); } else { emb(a, b, va, 1); emb(b, a, -vb, -1); }   // de frente gana quien llega más rápido, no siempre el azul
  if (s.modo === 'caza' && a.eq !== b.eq && v > 9 && !(a.roz > s.t)) { a.roz = b.roz = s.t + .45; const [p, o, vp] = va >= -vb ? [a, b, va] : [b, a, -vb]; if (o.vivo && p.vivo && vp > 6 && !(o.inm > 0)) { const n = Math.round(lim((vp - 4) * .55 * Math.sqrt(p.masa), 4, 12) * (1 - .5 * calado(s, p))); s.ev.push({ t: 'abolla', a: p, o, n, x: o.x, z: o.z }); hiere(s, o, n / 1.55 / (s.o.dos ? 1.5 : o.eq ? 1.9 : .8), p.i, 'golpe'); if (p.i === 0) suma(s, 15); if (p.i === 0 || s.o.dos) furia(s, p, .04); } }
}
function pasa(s, a, b) { const cer = -((b.vx - a.vx) * (b.x - a.x) + (b.vz - a.vz) * (b.z - a.z)) / (H(b.x - a.x, b.z - a.z) || 1); if (cer < 7) return; for (const [p, o] of [[a, b], [b, a]]) if (p.porta && !(p.pasaT > 0) && !(o.pasaT > 0) && o.vivo && !(calado(s, p) > .5 && s.t - p.tT < .4)) { if (o.humano && o.dash > (o.c.hab === 'turbo' ? .22 : .1) && !o.pf) { p.pasaT = .6; o.dash = 0; o.inm = Math.max(o.inm, .5); if (!p.humano) aturde(s, p, .5); furia(s, o, .2); o.turbo = Math.min(1, o.turbo + .15); if (o.i === 0) { s.est.esq = (s.est.esq || 0) + 1; cadena(s); suma(s, 120); } s.ev.push({ t: 'esquiva', a: o, o: p }); return; }   // arrancar justo antes del choque: no te la pasan
    if (o.hielo > 0 && o.i === 0 && !s.o.dos) return;   // a un coche congelado no se le puede pasar
    const lim2 = p.humano && p.dash > 0 && !p.pf, per = lim2 && !(p.seg2 && rigor(s) > .3) && p.dash > (p.c.hab === 'turbo' ? .26 : .13); p.porta = 0; o.porta = 1; p.pasaT = lim2 ? 1.9 : .9; o.pasaT = .55; if (lim2) { o.inm = 0; aturde(s, o, per ? .8 : .3); if (per) s.mecha = Math.min(s.mecha, Math.max(1.6, s.mecha - 1.2)); }   // con el turbo recién dado el otro se queda parado; clavado, además se acorta la mecha
     s.dePase = p.i; furia(s, p, .22); if (p.i === 0) { s.est.pases++; cadena(s); suma(s, per ? 140 : 60); } s.ev.push({ t: 'pase', a: p, o, per }); return; } }

function pasoBomba(s, b) {
  b.vy = Math.min(b.vy - s.E.g * .85 * DT, Math.sqrt(Math.max(0, 1.7 * s.E.g * (8 - b.y))));   // nunca vuela por encima de 8 m: siempre se ve
  b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT; const h = alto(s, b.x, b.z), v = H(b.vx, b.vz); if (v > 62) { b.vx *= 62 / v; b.vz *= 62 / v; }
  if (b.y < h + b.R) { b.y = h + b.R; if (b.vy < -3) { s.ev.push({ t: 'bota', b, v: -b.vy }); b.vy *= -.55; } else b.vy = Math.max(b.vy, 0); const e = .4, gx = (alto(s, b.x + e, b.z) - alto(s, b.x - e, b.z)) / (2 * e), gz = (alto(s, b.x, b.z + e) - alto(s, b.x, b.z - e)) / (2 * e); b.vx -= gx * s.E.g * DT; b.vz -= gz * s.E.g * DT; const f = Math.exp(-.42 * (.6 + .4 * s.E.agarre) * DT); b.vx *= f; b.vz *= f; }
  const lado = b.z < 0 ? 1 : 0, B = s.bases[lado], abierta = !B.cerrada && !(B.escudo > 0) && b.y < 8;
  if (abierta && Math.abs(b.z) > L + b.R * .3 && Math.abs(b.x) < GW) return explota(s, b, 'puerta');
  const v0 = pared(b, b.R, .8, abierta, s); if (v0 && B.escudo > 0 && Math.abs(b.x) < GW && Math.abs(b.z) > L - b.R - 1) s.ev.push({ t: 'escudo', lado, x: b.x });
  entorno(s, b, b.R, 1); if (s.cuenta > 0) return; let q = 1; for (const l of s.lava) if (!l.fuego && b.y < b.R + .5 && H(b.x - l.x, b.z - l.z) < l.r) q = 2.2;
  if (s.modo !== 'jefe' && b.y < b.R + 1 && v < 6 && (Math.abs(b.x) > C.W - b.R - 2.5 || Math.abs(b.z) > L - b.R - 2.5 && Math.abs(b.x) > GW - 1) && s.autos.filter(a => a.vivo && H(a.x - b.x, a.z - b.z) < a.R + b.R + 1.6).length > 1) { if ((b.aplas = (b.aplas || 0) + DT) > 1.3) { b.aplas = 0; const d = H(b.x, b.z) || 1; b.vx = -b.x / d * 20; b.vz = -b.z / d * 20; b.vy = 9; b.ult = -1; s.ev.push({ t: 'bota', b, v: 12 }); } } else b.aplas = 0;   // atrapada entre dos coches y la pared: salta al centro
  b.mecha -= DT * q; if (b.mecha <= 0) explota(s, b, 'mecha');
}

const TIPOS = { duelo: ARMAS, equipo: ARMAS, solo: ARMAS, caza: ['cohete', 'hielo', 'titan', 'cohete'], local: ARMAS, demolicion: ['iman', 'titan', 'iman'], patata: ['cohete', 'hielo'], resiste: ['iman', 'muro', 'titan', 'mecha'], jefe: ['iman', 'cohete', 'hielo', 'titan'] };
export function paso(s, M) {
  s.t += DT; const jug = s.cuenta <= 0; if (!jug) { const c = Math.ceil(s.cuenta); s.cuenta -= DT; if (Math.ceil(s.cuenta) !== c || s.t <= DT * 1.5) s.ev.push({ t: 'cuenta', n: Math.max(0, Math.ceil(s.cuenta)) }); }
  if (s.fin !== null) { s.final += DT; }
  for (const q of [...s.obst]) if (q.roca && (q.t -= DT) <= 0) s.obst.splice(s.obst.indexOf(q), 1);
  for (const q of s.obst) if (q.amp) { const x = q.x0 + Math.sin(s.t * q.vel + (q.fase || 0)) * q.amp; q.vx = (x - q.x) / DT; q.x = x; }
  for (const a of s.autos) if (!a.vivo && a.ko > 0 && (a.ko -= DT) <= 0) vuelve(s, a); for (const r of [...s.rastro]) if ((r.t -= DT) <= 0) s.rastro.splice(s.rastro.indexOf(r), 1);
  for (const a of s.autos) if (a.vivo) { if (a.pasaT > 0) a.pasaT -= DT; if (a.golpeT > 0) a.golpeT -= DT; if (a.jefe) MODOS.jefe.mueve(s, a); pasoAuto(s, a, s.fin === null || s.fin === a.eq ? a.jefe ? a.m : M[a.i] : null); }
  for (let i = 0; i < s.autos.length; i++) for (let j = i + 1; j < s.autos.length; j++) entre(s, s.autos[i], s.autos[j]);
  for (const b of [...s.bombas]) { for (const a of s.autos) if (a.vivo && s.bombas.includes(b)) choca(s, a, b); if (s.bombas.includes(b)) pasoBomba(s, b); }
  for (let i = 0; i < s.bombas.length; i++) for (let j = i + 1; j < s.bombas.length; j++) { const a = s.bombas[i], b = s.bombas[j], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = H(dx, dy, dz), r = a.R + b.R; if (d < r) { const nx = dx / (d || 1), ny = dy / (d || 1), nz = dz / (d || 1), v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny + (a.vz - b.vz) * nz, q = (r - d) / 2; a.x -= nx * q; a.z -= nz * q; b.x += nx * q; b.z += nz * q; if (v > 0) { a.vx -= nx * v; a.vz -= nz * v; b.vx += nx * v; b.vz += nz * v; } } }
  for (const t of [...s.tiros]) { t.t -= DT; if (t.o && (t.o.c ? !t.o.vivo : !s.bombas.includes(t.o))) t.o = null; const vt = t.bala ? 74 : 42; if (t.o) { const d = giro(Math.atan2(t.o.x - t.x, t.o.z - t.z) - t.a); t.a += lim(d * 8, t.bala ? -7 : -4.2, t.bala ? 7 : 4.2) * DT * (t.sup ? 1.6 : 1); } t.x += Math.sin(t.a) * vt * DT; t.z += Math.cos(t.a) * vt * DT; const o = t.o; let fin = t.t <= 0 || Math.abs(t.x) > W || Math.abs(t.z) > L; if (o && H(o.x - t.x, o.z - t.z) < o.R + .9) { fin = 1; if (o.c) { if (o.jefe) MODOS.jefe.resta(s, o, t.bala ? 1.5 : t.sup ? 3.5 : 7, 'cohete'); else if (t.bala) { o.vx += Math.sin(t.a) * 4; o.vz += Math.cos(t.a) * 4; hiere(s, o, t.hie ? 6 : 10, t.de, 'misil'); if (t.hie && !(o.inm > 0) && o.vivo) { o.hielo = Math.max(o.hielo, .9); o.inm = 1.5; } } else if (!(o.dash > 0)) { hiere(s, o, t.sup ? 21 : 34, t.de, 'misil'); aturde(s, o, 1.1, 10, 'cohete'); o.vx += Math.sin(t.a) * 12; o.vz += Math.cos(t.a) * 12; } } else if (t.bala || t.sup) { const g = t.eq & 1 ? 1 : -1, j = meta(s, s.autos[t.de]), w = Math.atan2((j ? j[0] : 0) - o.x, (j ? j[1] : g * L) - o.z), k = t.bala ? 6.5 : 15; o.vx += Math.sin(w) * k; o.vz += Math.cos(w) * k; o.vy += t.bala ? 1 : 4; o.ult = t.eq; o.quien = t.de; } else { o.vx += Math.sin(t.a) * 26; o.vz += Math.cos(t.a) * 26; o.vy += 7; o.ult = t.eq; o.quien = t.de; } } if (fin) { s.tiros.splice(s.tiros.indexOf(t), 1); s.ev.push({ t: 'impacto', x: t.x, z: t.z, r: 3, bala: t.bala }); } }
  for (const p of [...s.peligros]) { if (p.k === 'anillo') { p.r += p.vr * DT; for (const a of s.autos) if (a.eq !== p.eq && a.vivo && a.y < 1.4 && Math.abs(H(a.x - p.x, a.z - p.z) - p.r) < 1 && !(a.dash > 0)) if (p.hielo ? !(a.inm > 0) && (a.hielo = 1.1, a.inm = 2.8, s.ev.push({ t: 'aturde', a, k: 'hielo' })) : aturde(s, a, .9, 9, 'anillo')); if (p.r > p.fin) s.peligros.splice(s.peligros.indexOf(p), 1); continue; }
    if ((p.av -= DT) > 0) continue; s.peligros.splice(s.peligros.indexOf(p), 1); s.ev.push({ ...p, t: p.k === 'rayo' ? 'rayo' : 'impacto' });
    const en = p.k === 'rayo' ? o => { const dx = o.x - p.x, dz = o.z - p.z, l = dx * Math.sin(p.a) + dz * Math.cos(p.a); return l > 0 && Math.abs(dx * Math.cos(p.a) - dz * Math.sin(p.a)) < p.r; } : o => H(o.x - p.x, o.z - p.z) < p.r + .6;
    for (const a of s.autos) if (a.eq !== p.eq && a.vivo && a.y < 4 && !(a.dash > 0) && en(a)) { if (aturde(s, a, .9, p.geiser ? 17 : 10, p.k)) hiere(s, a, p.geiser ? 14 : 28, -1, p.k === 'rayo' ? 'rayo' : 'circulo'); } for (const b of s.bombas) if (en(b) && b.y < 6) { b.vy = Math.max(b.vy, p.geiser ? 19 : 9); if (!p.geiser) { const d = H(b.x - p.x, b.z - p.z) || 1; b.vx += (b.x - p.x) / d * 12; b.vz += (b.z - p.z) / d * 12; } } }
  if (s.comboT > 0 && (s.comboT -= DT) <= 0) { if (s.combo > 1) s.ev.push({ t: 'cadena', n: s.combo }); s.combo = 0; }
  for (const b of s.bases) if (b.escudo > 0) b.escudo -= DT;
  if (!jug || s.fin !== null) return;
  for (const g of s.geiser) if ((g.t -= DT) <= 0) { g.t = 6.4; s.peligros.push({ k: 'circulo', x: g.x, z: g.z, r: 3, av: 1.2, max: 1.2, eq: -1, geiser: 1 }); s.ev.push({ t: 'aviso', k: 'geiser' }); }
  if (s.E.pozo) { const c = s.t % 9; if (c < 2.6) { if (!(s.pozoT > 0)) s.ev.push({ t: 'pozo' }); s.pozoT = 2.6 - c; } else s.pozoT = 0; }
  if ((s.cajaT -= DT) <= 0 && s.cajas.length < (s.modo === 'patata' ? 4 : 3)) { s.cajaT = s.modo === 'patata' ? 3 : 5.5; const T = TIPOS[s.modo]; let x = (s.rC() < .5 ? -1 : 1) * (4 + s.rC() * 11), z = (s.rC() - .5) * 34, fj = s.fijas?.find(q => H(q.x - x, q.z - z) < q.r + 2.2); if (fj) { const d = H(fj.x - x, fj.z - z) || 1, r = fj.r + 2.4, X = fj.x + (x - fj.x) / d * r; x = Math.abs(X) < W - 3 ? X : fj.x - Math.sign(fj.x) * r; z = Math.abs(X) < W - 3 ? fj.z + (z - fj.z) / d * r : z; } s.cajas.push({ x, z, k: T[s.rC() * T.length | 0], t: 0 }); s.ev.push({ t: 'caja', x, z }); }
  for (const c of [...s.cajas]) { c.t += DT; for (const a of s.autos) if (a.vivo && !a.jefe && !a.arma && c.t > .5 && H(a.x - c.x, a.z - c.z) < a.R + 1.5 && a.y < 3) { a.arma = c.k; furia(s, a, .06); s.cajas.splice(s.cajas.indexOf(c), 1); s.ev.push({ t: 'coge', a, k: c.k }); break; } }
  for (const e of [...s.espera]) if ((e.t -= DT) <= 0) { s.espera.splice(s.espera.indexOf(e), 1); e.f(); }
  if (MODOS[s.modo].reloj !== 0) { const r0 = Math.ceil(s.reloj); s.reloj -= DT; if (Math.ceil(s.reloj) !== r0 && s.reloj < 10 && s.reloj > 0) s.ev.push({ t: 'tic', n: r0 - 1 }); }
  MODOS[s.modo].paso(s);
}
const acaba = (s, g) => { if (s.fin !== null) return; if (g === 0 && !s.o.dos) { s.bono = 1000 + 40 * Math.max(0, Math.round(s.modo === 'patata' ? Math.max(0, 60 - s.t) : s.modo === 'resiste' ? s.bases[0].vida / s.bases[0].max * 30 : s.reloj || 0)); s.puntos += s.bono; } if (s.o.libre && !s.o.dos && s.modo !== 'demolicion') { const p = s.puntos, [a, b] = s.bases; s.puntos = (g === 0 ? 5000 + 50 * Math.max(0, Math.round(s.reloj || 0)) + 20 * Math.round(100 * a.vida / a.max) : 20 * Math.round(100 * (1 - b.vida / b.max))) + Math.min(99, p / 100 | 0); s.bono = (s.bono || 0) + s.puntos - p; }   // en un reto manda el resultado: ganar, lo pronto que ganas y la base que te queda
  s.fin = g; s.ev.push({ t: 'fin', g }); };

// ---- modos de juego
// cuando un jefe queda indefenso cae una bomba entre él y tú: el momento bueno se puede aprovechar
function remata(s, a, vez = 0) {
  if (vez < 2) pon(s, 1.3, () => { if (s.fin === null && (a.flaco > 1.3 || a.est === 'mareado' && a.jt > 1.3) && !s.bombas.some(b => H(b.x - a.x, b.z - a.z) < 14)) remata(s, a, vez + 1); });
  const p = s.autos[0], d = H(p.x - a.x, p.z - a.z) || 1; if (!p.vivo || s.fin !== null || s.bombas.length > (s.o.estadio === 3 ? 1 : 3) || s.bombas.some(b => b.mecha > 2.5 && b.y < 6 && H(b.x - a.x, b.z - a.z) < 14 && H(b.x - p.x, b.z - p.z) < Math.max(12, d))) return;
  const k = lim(d * .5, 7.5, 11), x = lim(a.x + (p.x - a.x) / d * k, -W + 4, W - 4), z = lim(a.z + (p.z - a.z) / d * k, -L + 5, L - 5); bomba(s, x, z, 7, { y: 6, vy: -6, mas: { extra: 1 } });
}
const saque = (s, t = .8) => { const u = s.rB(), w = s.rB(), n = s.nB++ % 3, x = s.bombas.length ? (u - .5) * 20 : n === 0 ? (u < .5 ? -1 : 1) * (7 + 4 * w) : n === 1 ? (u - .5) * 4 : (u - .5) * 22;   // cada saque cae en un sitio, siempre a la misma distancia de las dos puertas
  s.cae = { x, z: 0 }; s.ev.push({ t: 'cae', x, z: 0, d: t + .65 }); pon(s, t, () => { s.cae = null; const xxl = s.reloj < 18 && s.modo !== 'demolicion' ? 1 : 0; if (xxl && !s.xx) { s.xx = 1; s.ev.push({ t: 'xxl' }); } bomba(s, x, 0, (xxl ? 9.5 : 10) + w * 2, { xxl, y: 9.5, vy: -4 }); }); };
// si la bomba se te ha ido lejos y no vuelve, cae otra a tu lado: nada de conducir segundos hacia la nada
function cerca(s) { const a = s.autos[0]; s.lejos = a.vivo && s.bombas.length && s.bombas.length < 3 && s.bombas.every(b => H(b.x - a.x, b.z - a.z) > 17 && b.vz < 12) ? (s.lejos || 0) + DT : 0; if (s.lejos > .7 && s.reloj > 6 && !(s.lejT > s.t)) { s.lejos = 0; s.lejT = s.t + 4; bomba(s, lim(a.x + (a.x > 0 ? -7 : 7), -W + 4, W - 4), lim(a.z - 7, -14, 14), 9, { y: 8, mas: { extra: 1 } }); } }
const duelo = {
  crea(s, o) { const L2 = o.eqs || [[{ humano: 1, coche: o.coche }], [{ coche: o.rival ?? 0, nivel: o.nivel }]]; L2.forEach((e, q) => e.forEach((c, i) => auto(s, q, e.length > 1 ? (i ? 7 : -7) : 0, (q ? -1 : 1) * (20 + i * 3), c))); if (o.vidas) o.vidas.forEach((v, i) => s.bases[i].vida = s.bases[i].max = v); { const li = !(o.estadio || o.pes) || o.dos; bomba(s, 0, 0, 12, li ? { y: 2.3 } : { y: 2.3, vy: 7, vx: (s.rnd() < .5 ? -1 : 1) * (6 + s.rnd() * 5) }); } /* lejos del primer estadio el saque sale desviado: ir recto no basta */ s.fD = (s.reg.has('xxl') ? .72 : 1) * (s.reg.has('corta') ? .85 : 1) * (s.E.bombas > 1 ? .74 : 1); /* con bombas gigantes, mechas cortas o dos bombas hacen falta los mismos goles: gana quien juega mejor, no quien tiene suerte */ if (s.E.bombas > 1) bomba(s, s.rnd() < .5 ? -9 : 9, 0, 15, { y: 2.3 }); },
  tras(s, b, c) { if (b.extra && s.bombas.length) return; saque(s, c === 'puerta' ? .95 : .6); },
  paso(s) { if (!s.o.dos && !s.o.libre) cerca(s); const [a, b] = s.bases; if (a.vida <= 0) return acaba(s, 1); if (b.vida <= 0) return acaba(s, 0); if (s.reloj <= 0) { const p = a.vida / a.max, q = b.vida / b.max; if (Math.abs(p - q) > .004) return acaba(s, p > q ? 0 : 1); if (!s.oro) { s.oro = 1; s.ev.push({ t: 'oro' }); } s.reloj = 0; if (s.t > 150) acaba(s, (s.bombas[0]?.z ?? 1) < 0 ? 0 : 1); } },
};
const gol0 = duelo.crea;
// cada jefe tiene su propio orden de ataques: [al empezar, desde la fase 2]
export const GUION = {
  triturador: [['carga', 'especial'], ['carga', 'especial', 'carga', 'unica']],
  quitanieves: [['avalancha', 'especial', 'carga'], ['avalancha', 'unica', 'especial', 'carga']],
  espectro: [['especial', 'unica'], ['unica', 'especial', 'especial', 'unica', 'especial']],
  magmatron: [['salto', 'especial', 'unica'], ['salto', 'especial', 'salto', 'unica']],
  devorador: [['unica', 'especial'], ['unica', 'especial', 'especial']],
};
export const MODOS = {
  duelo, equipo: { ...duelo, crea(s, o) { gol0(s, { ...o, eqs: o.eqs || [[{ humano: 1, coche: o.coche }, { coche: (o.coche + 2) % 6, nivel: Math.max(.5, o.nivel || 0) }], [{ coche: o.rival ?? 1, nivel: o.nivel }, { coche: ((o.rival ?? 1) + 3) % 6, nivel: o.nivel }]] }); } },
  solo: { ...duelo, crea(s, o) { gol0(s, { ...o, eqs: [[{ humano: 1, coche: o.coche }], [{ coche: o.rival ?? 1, nivel: o.nivel }, { coche: ((o.rival ?? 1) + 2) % 6, nivel: (o.nivel || 0) * .8 }]] }); s.bases[0].vida = s.bases[0].max = 130; } },   // tú solo contra dos
  caza: {   // sin puertas: revienta coches a embestidas, con armas y a bombazos antes de que se acabe el tiempo
    crea(s, o) { auto(s, 0, 0, o.dos ? 17 : 16, { humano: 1, coche: o.coche }); const n = o.rivales || 2; for (let i = 0; i < n; i++) auto(s, 1, (i - (n - 1) / 2) * 13, -17, { coche: ((o.rival ?? 1) + i) % 6, nivel: o.nivel, humano: o.dos ? 1 : 0 }); s.reloj = o.tiempo ?? 90; s.metaK = o.meta || 4; s.bases.forEach(b => b.cerrada = 1); bomba(s, 0, 0, 9, { y: 2.3 }); },
    tras(s) { saque(s, 2.2); },
    cae(s, o, de) { if (s.o.dos) return dana(s, o.eq, 34, o.x, o.z, 'ko'); if (o.eq === 0) dana(s, 0, 34, o.x, o.z, 'ko'); else { s.nK = (s.nK || 0) + 1; dana(s, 1, s.nK >= s.metaK ? 999 : 100 / s.metaK, o.x, o.z, 'ko'); } },
    paso(s) { if (s.bases[1].vida <= 0) acaba(s, 0); else if (s.bases[0].vida <= 0) acaba(s, 1); else if (s.reloj <= 0) { const [a, b] = s.bases; if (!s.o.dos) acaba(s, 1); else if (a.vida !== b.vida) acaba(s, a.vida > b.vida ? 0 : 1); else { if (!s.oro) { s.oro = 1; s.ev.push({ t: 'oro' }); } s.reloj = 0; const [p, q] = s.hecho || [0, 0]; if (s.t > 150) acaba(s, p !== q ? p > q ? 0 : 1 : s.rnd() < .5 ? 0 : 1); } } },
  },
  local: { ...duelo, crea(s, o) { gol0(s, { ...o, eqs: [[{ humano: 1, coche: o.coche }], [{ humano: 1, coche: o.rival ?? 0 }]] }); } },
  demolicion: {   // sin rival: tira la fortaleza a bombazos; un muro móvil tapa parte de la puerta
    crea(s, o) { auto(s, 0, 0, 14, { humano: 1, coche: o.coche }); s.reloj = o.tiempo ?? 75; s.bases[0].cerrada = 1; s.meta = o.meta || 170; s.bases[1].vida = s.bases[1].max = Math.max(s.meta, 400); s.dGol = 19; const v = .75 + (o.nivel || 0) * .8; for (const d of [-1, 1]) s.obst.push({ x: d * 1.5, x0: d * 1.5, z: -L + 5, r: 1.7, amp: 6, vel: v, vx: 0, guarda: 1 }); bomba(s, 0, 2, 9, { y: 2.3 }); },
    tras(s, b, c) { if (c === 'puerta') s.seg = Math.min(4, (s.seg || 0) + 1); else if (!b.extra) s.seg = 0; if (s.bombas.length) return; const u = s.rB(), w = s.rB(); pon(s, .7, () => bomba(s, (u - .5) * 18, 3 + w * 9, 9)); },
    paso(s) { { const a = s.autos[0], b = s.bombas[0]; s.lejos = s.bombas.length === 1 && a.vivo && !s.logro && b.y < 5 && H(b.x - a.x, b.z - a.z) > 22 && b.vz > -14 ? (s.lejos || 0) + DT : 0; if (s.lejos > 2 && s.reloj > 4) { s.lejos = 0; bomba(s, lim(a.x + (a.x > 0 ? -7 : 7), -W + 4, W - 4), lim(a.z - 7, -6, 14), 9, { y: 8, mas: { extra: 1 } }); } }   // si la bomba se te ha ido lejos, cae otra a tu lado
      if (s.est.danoMin >= s.meta && !s.logro) { s.logro = 1; s.ev.push({ t: 'meta' }); if (!s.o.libre) { s.sobra = Math.max(0, s.reloj); suma(s, s.sobra * 12); s.bases[1].vida = 0; s.ev.push({ t: 'derrumbe' }); return acaba(s, 0); } } if (s.reloj <= 0) acaba(s, s.est.danoMin >= s.meta ? 0 : 1); },
  },
  resiste: {   // cañones: aguanta un minuto y devuelve lo que puedas
    crea(s, o) { auto(s, 0, 0, 22, { humano: 1, coche: o.coche }); s.obst = s.obst.filter(q => q.z < 0); s.reloj = o.tiempo ?? 60; s.dGol = 10.5 + lim((o.nivel || 0) * 6, -2, 4); s.tc = .8; s.nc = 0; s.ola = 1; s.bases[1].vida = s.bases[1].max = s.dGol * 1.35 * VUEL; },
    tras(s, b, c) { if (c === 'puerta' && b.z < 0) { s.est.vuelta++; suma(s, 120); s.ev.push({ t: 'vuelta' }); } },
    paso(s) { if ((s.tc -= DT) <= 0 && s.bombas.length < 4) { const p = 1 - s.reloj / 60, n = s.o.nivel || 0; const to = Math.min(4, 1 + Math.ceil(s.ola / 2)); s.nT = (s.nT || 0) + 1; if (s.nT === 1) s.ev.push({ t: 'ola', n: s.ola }); s.tc = lim(2.5 - n * .6, 1.2, 2.9); if (s.nT >= to) { s.nT = 0; s.ola++; if (s.cajas.length < 3) s.cajaT = Math.min(s.cajaT, .8); s.tc = lim(5.6 - n - .25 * s.ola, 3, 6); const y = s.autos[0]; pon(s, 1.4, () => { if (s.fin === null && s.bombas.length < 3) bomba(s, lim(y.x + (y.x > 0 ? -6 : 6), -W + 4, W - 4), lim(y.z - 13, -4, 5), 11, { y: 8, mas: { extra: 1 } }); }); } const x = [-13, 0, 13][s.rB() * 3 | 0], tx = (s.rB() - .5) * 13, tt = 3.1 - n * .5 - p * .25, vz = (2 * L - 7) / tt; bomba(s, x, -L + 5, 9.5, { y: 5, vx: (tx - x) / tt, vz, vy: s.E.g * .28, mas: { ult: 1 } }); s.ev.push({ t: 'dispara', x }); } if (s.bases[0].vida <= 0) acaba(s, 1); else if (s.bases[1].vida <= 0 || s.reloj <= 0) acaba(s, 0); },
  },
  patata: {   // la bomba va pegada a un coche: pásala chocando antes de que explote
    reloj: 0,
    crea(s, o) { const n = (o.rivales || 2) + 1; for (let i = 0; i < n; i++) { const g = i / n * 2 * PI, a = auto(s, i, Math.sin(g) * 13, Math.cos(g) * 15, i ? { coche: (o.rival + (o.dos ? 0 : i)) % 6, nivel: o.nivel, humano: o.dos ? 1 : 0 } : { humano: 1, coche: o.coche }); a.a = g + PI; a.cor = i && !o.dos ? 2 : o.cor || 3; a.cor0 = a.cor; a.pasaT = 0; } s.bases.forEach(b => b.cerrada = 1); s.ronda = 0; this.toca(s); },
    toca(s) { const v = s.autos.filter(a => a.vivo); s.autos.forEach(a => a.porta = 0); const q = v[s.rnd() * v.length | 0]; q.porta = 1; q.pasaT = .8; s.ronda++; s.max = s.mecha = Math.max(5.5, 8.4 - s.ronda * .3); s.zi = s.zona = Math.max(15, 23 - s.ronda * 1.4); s.dePase = -1; s.ev.push({ t: 'patata', a: q }); },
    paso(s) { if (s.zona) for (const a of s.autos) if (a.vivo && a.y < 6) { const d = H(a.x, a.z); if (d > s.zona - a.R * .5) { const nx = a.x / d, nz = a.z / d, vr = a.vx * nx + a.vz * nz; if (vr > -7) { const q = Math.min(vr + 7, 95 * DT); a.vx -= nx * q; a.vz -= nz * q; } if ((a.zT = (a.zT || 0) - DT) <= 0) { a.zT = .16; s.ev.push({ t: 'zona', a, x: nx * s.zona, z: nz * s.zona }); } } }
      const p = s.autos.find(a => a.porta && a.vivo); if (!p) return; s.zona = s.zi * (1 - .46 * (1 - lim(s.mecha / s.max, 0, 1))); for (const yo of s.o.dos ? s.autos : [s.autos[0]]) if (p !== yo && yo.vivo) { const d = H(p.x - yo.x, p.z - yo.z); if (d < 7.5) { furia(s, yo, .24 * DT); yo.turbo = Math.min(1, yo.turbo + .22 * DT); if (yo.i) continue; s.est.roce += DT; if ((s.roT = (s.roT || 0) - DT) <= 0) { s.roT = .9; suma(s, 25); s.ev.push({ t: 'roce', a: yo }); } } } s.mecha -= DT; if (s.mecha > 0) return; p.porta = 0; p.cor--; s.ev.push({ t: 'explota', x: p.x, y: 2, z: p.z, causa: 'patata', xxl: 0 }); for (const a of s.autos) if (a !== p && a.vivo) { const d = H(a.x - p.x, a.z - p.z); if (d < 9) { a.vx += (a.x - p.x) / d * 18; a.vz += (a.z - p.z) / d * 18; aturde(s, a, .4, 6, 'bomba'); } } if (p.cor <= 0) { p.vivo = 0; s.ev.push({ t: 'fuera', a: p }); if (s.dePase === 0) suma(s, 200); } else { p.inm = 0; aturde(s, p, 1.1, 14, 'bomba'); }
      const v = s.autos.filter(a => a.vivo); if (!s.autos[0].vivo) return acaba(s, 1); if (v.length < 2) return acaba(s, 0); pon(s, 1, () => this.toca(s)); },
  },
  jefe: {   // gigante con vida propia: hay que lanzarle la bomba, mejor por la espalda o cuando está mareado
    crea(s, o) { auto(s, 0, 0, 20, { humano: 1, coche: o.coche }); const n = o.nivel || 0, a = auto(s, 1, 0, -20, { coche: 2, mas: { jefe: 1, R0: 4.1, vJ: 11 + Math.min(n, 1.9) * 5, gJ: .3 + Math.min(n, 1.9) * .12, est: 'sigue', jt: 3, m: { x: 0, y: 0 } } }); a.R = a.R0; s.reloj = o.tiempo ?? 120; s.bases[1].cerrada = 1; s.bases[1].vida = s.bases[1].max = 235 + n * 50 + [0, -82, 125, 40, -78][o.estadio || 0]; s.bases[1].vida = s.bases[1].max *= ((o.estadio || 0) > 2 ? [1, .78, .6, .46, .36] : [1, .82, .68, .57, .48])[Math.min(4, o.alivio || 0)]; s.dGol = 22; bomba(s, 0, 4, 14, { y: 2.3 }); if (s.E.bombas > 1) bomba(s, 9, 4, 16, { y: 2.3 }); },
    tras(s, b, c) { if (!b.extra) saque(s, 1.1); if (c === 'mecha') { const a = s.autos.find(q => q.jefe), d = H(a.x - b.x, a.z - b.z); if (d < 13) this.resta(s, a, Math.round(16 * (1 - d / 17)), 'mecha'); if (s.fin === null && b.z > L - 14) dana(s, 0, 10, b.x, b.z, 'mecha'); } },
    golpe(s, a, b) { const v = H(b.vx, b.vz), esp = (b.x - a.x) * Math.sin(a.a) + (b.z - a.z) * Math.cos(a.a) < -.6; a.golpeT = .6; let d = 14 + Math.max(0, v - 14) * .35; const k = s.E.jefe, fre = (b.x - a.x) * Math.sin(a.a) + (b.z - a.z) * Math.cos(a.a) > 3.4;
      if (k === 'quitanieves' && fre && a.est !== 'mareado' && !(a.hielo > 0)) { const n = H(b.x - a.x, b.z - a.z) || 1, w = Math.max(20, v * .7); b.x = a.x + (b.x - a.x) / n * (a.R + b.R + .3); b.z = a.z + (b.z - a.z) / n * (a.R + b.R + .3); b.vx = (b.x - a.x) / n * w; b.vz = (b.z - a.z) / n * w; b.vy = 6; b.ult = 1; b.quien = a.i; a.golpeT = .4; s.ev.push({ t: 'desvia', a, x: b.x, y: b.y, z: b.z }); return this.resta(s, a, 4, 'desvia'); }
      const ab = a.flaco > 0 || a.est === 'mareado'; d *= k === 'espectro' || k === 'magmatron' ? ab ? 2.2 : .4 : k === 'devorador' ? ab ? 1.9 : .45 : k === 'quitanieves' ? ab ? 2 : .8 : ab ? 2.3 : .34; if (esp && !(b.quien === 0 && b.cal < .5)) { d *= 1.6; s.est.espalda++; cadena(s); } d *= (b.xxl ? 1.4 : 1) * puntada(s, b); explota(s, b, 'jefe'); this.resta(s, a, Math.min(70, Math.round(d)), esp ? 'espalda' : 'jefe'); },
    raja(s, a) { a.cruT = s.t + .7; a.cru = (a.cru || 0) + 1; if (a.cru < 2 && s.abierto) { s.ev.push({ t: 'raja', a }); this.resta(s, a, 3, 'raja'); return; } a.cru = 0; s.abierto = 1; a.flaco = 6; s.ev.push({ t: 'abre', a }); remata(s, a); this.resta(s, a, 6, 'raja'); },
    resta(s, a, d, k) { dana(s, 1, d, a.x, a.z, k); const f = s.bases[1].vida / s.bases[1].max, n = f < .34 ? 3 : f < .67 ? 2 : 1; if (n > s.fase) { s.fase = n; a.est = 'furia'; a.jt = 1.4; a.vJ *= 1.12; s.ev.push({ t: 'fase', n, a }); } },
    mueve(s, a) {
      const p = s.autos[0], m = a.m, va = (x, z) => { const d = H(x - a.x, z - a.z) || 1; m.x = (x - a.x) / d; m.y = -(z - a.z) / d; if (d < 1.5) m.x = m.y = 0; }; if (s.cuenta > 0 || s.fin !== null) return; this.raro(s, a); if (a.flaco > 0 && (a.flaco -= DT) <= 0) s.ev.push({ t: 'cierra', a }); if (a.hielo > 0) return; a.jt -= DT; m.turbo = 0;
      if (a.est === 'mareado') { const q = 1 - 9 * DT; a.vx *= q; a.vz *= q; } if (a.est !== 'carga' && a.est !== 'apunta') a.fuegoC = 0; if (a.est === 'sigue') { let b = null, bd = 1e9; for (const q of s.bombas) { const d = H(q.x - a.x, q.z - a.z); if (d < bd && q.y < 8) { bd = d; b = q; } } if (b) va(b.x + b.vx * .2, b.z + b.vz * .2 - 3.5); else va(0, -16); if (a.jt <= 0) { s.nAt = (s.nAt || 0) + 1; const G = GUION[s.E.jefe][s.fase > 1 || s.o.pes ? 1 : 0], k = G[(s.nAt - 1) % G.length]; if (k === 'carga') { a.est = 'apunta'; a.jt = 1.25 - s.fase * .15; a.obj = Math.atan2(p.x - a.x, p.z - a.z); s.ev.push({ t: 'aviso', k: 'carga', a }); } else if (k !== 'especial') this[k](s, a, p); else { a.est = 'especial'; a.jt = .9; this.especial(s, a, p); if (s.E.jefe === 'espectro') { a.jt = 4.6; pon(s, 1.2, () => { if (s.fin === null) { a.flaco = 4.2; s.ev.push({ t: 'abre', a }); remata(s, a); } }); } } } }
      else if (a.est === 'apunta') { m.x = m.y = 0; if (a.jt > .4) a.obj = Math.atan2(p.x - a.x, p.z - a.z); a.a += giro(a.obj - a.a) * Math.min(1, 7 * DT); if (a.jt <= 0) { a.est = 'carga'; a.jt = 1.7; a.vx = Math.sin(a.a) * 30; a.vz = Math.cos(a.a) * 30; s.ev.push({ t: 'carga', a }); } }
      else if (a.est === 'carga') { m.x = Math.sin(a.a); m.y = -Math.cos(a.a); const v = 34 + s.fase * 2; a.vx = Math.sin(a.a) * v; a.vz = Math.cos(a.a) * v; if (a.fuegoC && (a.fuT = (a.fuT || 0) - DT) <= 0) { a.fuT = .05; s.rastro.push({ x: a.x, z: a.z, t: 4.5, eq: 1, de: -1 }); } if (a.jt <= 0) { a.est = 'sigue'; a.jt = 3.2; } }
      else if (a.est === 'salta') { m.x = m.y = 0; a.vx = a.sx; a.vz = a.sz; if (a.jt < .5 && a.y <= alto(s, a.x, a.z) + .08) { a.vx = a.vz = 0; a.est = 'especial'; a.jt = 1.5; s.ev.push({ t: 'posa', a, v: 26 }); } }
      else { m.x = m.y = 0; if (a.jt <= 0 && a.jadea) { a.jadea = 0; a.est = 'mareado'; a.jt = 4 - .3 * s.fase; s.ev.push({ t: 'jefeChoca', a }); remata(s, a); } else if (a.jt <= 0) { a.est = 'sigue'; a.jt = (4.4 - s.fase * .7) * (s.E.jefe === 'devorador' ? .55 : 1); } }
    },
    salto(s, a, p) {   // Magmatron cae encima de donde estabas: apártate y embístelo mientras se levanta
      s.ev.push({ t: 'unica', a, k: 'salto' }); const T = 1.15, x = lim(p.x + p.vx * .35, -W + 6, W - 6), z = lim(p.z + p.vz * .35, -L + 7, L - 7); a.est = 'salta'; a.jt = T; a.sx = lim((x - a.x) / T, -34, 34); a.sz = lim((z - a.z) / T, -34, 34); a.vy = s.E.g * T / 2; a.y += .15; s.peligros.push({ k: 'circulo', eq: 1, x: a.x + a.sx * T, z: a.z + a.sz * T, r: 6.2, av: T, max: T, fuego: 1 });
    },
    avalancha(s, a, p) {   // Quitanieves barre el campo por carriles: hay que colarse por el hueco
      s.ev.push({ t: 'unica', a, k: 'avalancha' }); a.est = 'especial'; a.jt = 2.2; const n = 3 + s.fase, h = lim(Math.round((p.x + 16) / 32 * (n - 1)) + (s.rnd() < .5 ? -1 : 1), 0, n - 1); for (let i = 0; i < n; i++) if (i !== h) s.peligros.push({ k: 'rayo', eq: 1, x: -16 + 32 * i / (n - 1), z: -L, a: 0, r: 2.3, av: 1.35, max: 1.35, hielo: 1 });
    },
    unica(s, a, p) {   // desde la fase 2 cada jefe hace algo que no hace ningún otro
      s.nUn = (s.nUn || 0) + 1; const k = s.o.pes && s.nUn % 2 === 0 ? { triturador: 'quitanieves', quitanieves: 'triturador', espectro: 'magmatron', magmatron: 'triturador', devorador: 'quitanieves' }[s.E.jefe] : s.E.jefe; s.ev.push({ t: 'unica', a, k }); a.est = 'especial'; a.jt = 1;
      if (k === 'triturador') { a.jt = 2.9; s.atrae = { t: 2.4, x: a.x, z: a.z }; pon(s, 2, () => s.peligros.push({ k: 'circulo', eq: 1, x: a.x, z: a.z, r: 8, av: .8, max: .8 })); }
      if (k === 'quitanieves') { a.jt = 3.2; s.viento = { t: 3.2 }; if (s.E.jefe === k) a.jadea = 1; }
      if (k === 'espectro') { const P = s.E.portales[0], q = H(P[0].x - p.x, P[0].z - p.z) < H(P[1].x - p.x, P[1].z - p.z) ? P[0] : P[1]; s.ev.push({ t: 'portal', a: { x: a.x, z: a.z }, b: q }); a.x = q.x - Math.sign(q.x) * 3; a.z = q.z; a.vx = a.vz = 0; a.est = 'apunta'; a.jt = 1.05; s.ev.push({ t: 'aviso', k: 'carga', a }); }
      if (k === 'magmatron') { a.fuegoC = 1; a.est = 'apunta'; a.jt = 1.1; s.ev.push({ t: 'aviso', k: 'carga', a }); }
      if (k === 'devorador') { a.jt = 3.4; a.boca = 3.4; }
    },
    raro(s, a) {   // imán gigante, ventisca y la bomba tragada
      if (s.atrae) { const q = s.atrae; q.x = a.x; q.z = a.z; for (const o of [s.autos[0], ...s.bombas]) { const d = H(a.x - o.x, a.z - o.z); if (d > 4 && d < 34) { const f = (o.c ? 34 : 20) * DT; o.vx += (a.x - o.x) / d * f; o.vz += (a.z - o.z) / d * f; } } if ((q.t -= DT) <= 0) s.atrae = null; }
      if (s.viento) { const f = Math.min(1, s.viento.t * 2); s.autos[0].vz += 24 * f * DT; for (const b of s.bombas) b.vz += 17 * f * DT; if ((s.viento.t -= DT) <= 0) s.viento = null; }
      if (a.boca > 0) { a.boca -= DT; for (const b of s.bombas) { const d = H(a.x - b.x, a.z - b.z); if (d < 26) { b.vx += (a.x - b.x) / d * 26 * DT; b.vz += (a.z - b.z) / d * 26 * DT; } if (d < a.R + b.R + .7) { s.bombas.splice(s.bombas.indexOf(b), 1); a.boca = 0; a.tripa = 4 + .5 * Math.min(4, s.o.alivio || 0); a.est = 'especial'; a.jt = a.tripa + .2; s.ev.push({ t: 'traga', a }); break; } } }
      if (a.tripa > 0 && (a.tripa -= DT) <= 0) { a.est = 'sigue'; a.jt = 2; const w = Math.atan2(-a.x * .8, L - a.z); bomba(s, a.x + Math.sin(w) * 7, a.z + Math.cos(w) * 7, 7, { y: 4, vx: Math.sin(w) * 31, vz: Math.cos(w) * 31, vy: 7, mas: { ult: 1 } }); s.ev.push({ t: 'escupe', a }); }
    },
    revientaDentro(s, a) { a.tripa = 0; a.est = 'mareado'; a.jt = 4; s.est.espalda++; cadena(s); s.ev.push({ t: 'explota', x: a.x, y: 3, z: a.z, causa: 'jefe', xxl: 0 }); this.resta(s, a, 52, 'espalda'); saque(s, .7); },
    especial(s, a, p) {
      const f = s.fase, P = o => s.peligros.push({ eq: 1, max: o.av, ...o }), k = s.E.jefe; s.ev.push({ t: 'especial', a, k });
      if (k === 'triturador') for (let i = 0; i < 2 + f; i++) P({ k: 'circulo', x: lim(p.x + p.vx * .5 + (i ? (s.rnd() - .5) * 18 : 0), -17, 17), z: lim(p.z + p.vz * .5 + (i ? (s.rnd() - .5) * 18 : 0), -28, 28), r: 3.4, av: 1.3 + i * .22 });
      if (k === 'quitanieves') { for (let i = 0; i < f; i++) pon(s, .7 + i * .8, () => { P({ k: 'anillo', x: a.x, z: a.z, r: a.R, vr: f < 2 ? 15 : 19, fin: 34, hielo: 1 }); s.ev.push({ t: 'anillo', a }); }); }
      if (k === 'espectro') { const b0 = Math.atan2(p.x - a.x, p.z - a.z); for (let i = 0; i < 2 * f - 1; i++) P({ k: 'rayo', x: a.x, z: a.z, a: b0 + (i - (f - 1)) * .42, r: 1.7, av: 1.15 }); }
      if (k === 'magmatron') for (let i = 0; i < 3 + 2 * f; i++) P({ k: 'circulo', x: (s.rnd() - .5) * 34, z: (s.rnd() - .3) * 44, r: 3.6, av: 1.1 + i * .16, fuego: 1 });
      if (k === 'devorador') { s.t += (9 - s.t % 9) % 9; if (s.bombas.length < 3) bomba(s, a.x, a.z + 6, 6.5, { y: 4, vz: 20, vx: (p.x - a.x) * .6, vy: 6, mas: { ult: 1 } }); if (f > 1) for (let i = 0; i < f; i++) P({ k: 'circulo', x: (s.rnd() - .5) * 30, z: s.rnd() * 26, r: 3.2, av: 1.4 + i * .2 }); }
    },
    paso(s) { if (s.bases[1].vida <= 0) acaba(s, 0); else if (s.bases[0].vida <= 0 || s.reloj <= 0) acaba(s, 1); },
  },
};
// estrellas: 1 ganar · 2 ganar con la base a más de la mitad (o sin perder corazones, o en menos de 80 s) · 3 el reto propio de la prueba
export function estrellas(s, m) {
  const gana = s.fin === 0, a = s.autos[0], dos = s.modo === 'patata' ? a.cor >= a.cor0 - 1 : s.modo === 'jefe' ? s.reloj >= 20 : s.modo === 'demolicion' ? s.sobra >= 15 : s.bases[0].vida / s.bases[0].max > (s.modo === 'resiste' ? .25 : .5);
  return [gana, gana && dos, gana && (s.est[m.e[0]] || 0) >= m.e[1]];
}
