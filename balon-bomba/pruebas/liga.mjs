// Juega la liga entera sin dibujar:  node pruebas/liga.mjs [partidas=40] [humano=0.5] [modo|-] [estadio 0-4]   humano: habilidad del piloto que hace de jugador (-1 = no toca nada)
import { crea, paso, DT, azar, estrellas } from '../web/sim.js'; import { piensa, cerebro } from '../web/ia.js'; import { LIGA, ESTADIOS, partida } from '../web/datos.js';
export function juega(m, sem, h, coche = 0) {
  const s = crea({ ...partida(m), coche, semilla: sem }), r = azar(sem + 99), q = s.autos.map(cerebro), M = []; let n = 0; const ev = {}; let seco = 0, ult = 0, atasco = 0, px = 0, pz = 0, qt = 0;
  while (s.final < .5 && s.t < 240) { if (n++ % 2 === 0) for (const a of s.autos) if (!a.jefe) M[a.i] = a.i === 0 ? (h < 0 ? null : piensa(s, a, q[0], DT * 2, r, h)) : piensa(s, a, q[a.i], DT * 2, r); paso(s, M);
    for (const e of s.ev) { ev[e.t] = (ev[e.t] || 0) + 1; if (['canon', 'explota', 'embestida', 'toque', 'pase', 'jefeChoca'].includes(e.t)) { seco = Math.max(seco, s.t - ult); ult = s.t; } } s.ev.length = 0;
    const a = s.autos[0]; if (Math.hypot(a.x - px, a.z - pz) > 1.5) { px = a.x; pz = a.z; qt = s.t; } atasco = Math.max(atasco, s.t - qt); for (const o of [...s.autos, ...s.bombas]) if (!Number.isFinite(o.x + o.y + o.z) || Math.abs(o.x) > 24 || Math.abs(o.z) > 40 || o.y < -1) throw new Error('fuera del campo ' + JSON.stringify([m, sem, o.x, o.y, o.z])); }
  return { g: s.fin === 0, t: s.t, s, ev, seco, atasco, e: estrellas(s, m).filter(Boolean).length };
}
if (process.argv[1].endsWith('liga.mjs')) {
  const N = +(process.argv[2] || 40), h = +(process.argv[3] || .5), solo = process.argv[4] || '-', est = process.argv[5], des = +(process.env.DESDE || 0), has = +(process.env.HASTA || 99); let mal = 0; const med = a => a.sort((x, y) => x - y)[a.length >> 1];
  for (const m of LIGA) { if ((solo !== '-' && m.modo !== solo) || (est && m.estadio !== +est) || m.id < des || m.id > has) continue; const R = []; for (let i = 0; i < N; i++) R.push(juega(m, 100 + i * 37, h)); const nf = R.filter(r => r.s.fin === null).length; mal += nf;
    if (process.env.RETOS) { console.log(String(m.id).padStart(2), ESTADIOS[m.estadio].id.padEnd(9), m.modo.padEnd(11), (m.regla || '').padEnd(6), 'gana', String(Math.round(R.filter(r => r.g).length / N * 100)).padStart(3), ' 2ª', String(Math.round(R.filter(r => estrellas(r.s, m)[1]).length / N * 100)).padStart(3), ' 3ª', String(Math.round(R.filter(r => estrellas(r.s, m)[2]).length / N * 100)).padStart(3), m.e.join(' '), ' dura', med(R.map(r => r.t)).toFixed(0), nf ? 'SIN ACABAR ' + nf : ''); continue; }
    console.log(`${ESTADIOS[m.estadio].id.padEnd(9)} ${m.modo.padEnd(11)} gana ${String(Math.round(R.filter(r => r.g).length / N * 100)).padStart(3)}%  dura ${med(R.map(r => r.t)).toFixed(0).padStart(3)}s  estrellas ${(R.reduce((a, r) => a + r.e, 0) / N).toFixed(1)}  hueco ${med(R.map(r => r.seco)).toFixed(1)}s  quieto ${Math.max(...R.map(r => r.atasco)).toFixed(1)}s  puntos ${med(R.map(r => r.s.puntos))} ${m.modo === 'demolicion' ? 'daño ' + med(R.map(r => r.s.est.danoMin)).toFixed(0) + '/' + m.meta : ''} ${nf ? 'SIN ACABAR ' + nf : ''}`); }
  process.exit(mal ? 1 : 0);
}
