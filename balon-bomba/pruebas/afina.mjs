// Ajusta sola la dificultad: busca el nivel de rival (o la meta) y el número de la tercera estrella de cada prueba para que ganar cueste lo que toca.
// node pruebas/afina.mjs [estadio 0-4] [partidas=60] [solo este modo]   el piloto que hace de jugador mejora según avanza la liga   imprime  id:[nivel o meta, tercera estrella]
import { juega } from './liga.mjs'; import { LIGA } from '../web/datos.js';
const N = +(process.argv[3] || 60), H = m => m.pes ? .55 + .1 * (m.id - 30) / 29 : .5, DUR = { duelo: 0, demolicion: .02, patata: -.06, resiste: .03, equipo: -.04, solo: -.06, caza: -.03, jefe: -.02 };
export const meta = m => { const k = (m.id % 30) / 29; return (m.pes ? .66 - .16 * k : .93 - .2 * k) + DUR[m.modo]; };
if (process.argv[1].endsWith('afina.mjs')) for (const m of LIGA) { if (m.estadio !== +process.argv[2] || process.argv[4] && m.modo !== process.argv[4]) continue;
  const dem = m.modo === 'demolicion', q = meta(m); let a = dem ? 45 : m.modo === 'resiste' ? -.5 : ['duelo', 'equipo', 'solo'].includes(m.modo) ? -.35 : m.modo === 'jefe' ? -.6 : .02, b = dem ? 230 : m.modo === 'jefe' ? 5 : m.modo === 'resiste' ? 2 : 1.1, R;
  const mide = v => { if (dem) m.meta = Math.round(v); else m.n = +v.toFixed(2); R = []; for (let i = 0; i < N; i++) R.push(juega(m, 500 + i * 41, H(m))); return R.filter(r => r.g).length / N; };
  let mejor = null; for (let i = 0; i < 7; i++) { const v = (a + b) / 2, g = mide(v), e = Math.abs(g - q); if (!mejor || e < mejor.e) mejor = { e, g, v: dem ? m.meta : m.n, R }; if (e < .02) break; if (g > q) a = v; else b = v; }
  const P = n => mejor.R.filter(r => r.g && (r.s.est[m.e[0]] || 0) >= n).length / N, obj = m.pes ? .2 : .36; let mm = 1; for (let n = 1; n < 12; n++) if (Math.abs(P(n) - obj) < Math.abs(P(mm) - obj)) mm = n;
  console.log(`${m.id}:[${mejor.v},${mm}], // ${m.modo} ${m.regla || ''} gana ${Math.round(mejor.g * 100)} de ${Math.round(q * 100)} · ${m.e[0]} ${Math.round(P(mm) * 100)}%`); }
