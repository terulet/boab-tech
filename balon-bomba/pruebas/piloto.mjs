// Partidas enteras con piloto automático:  node piloto.mjs CARPETA_DEL_JUEGO piloto.js [segundos=45] ['{"nivel":2}']
// piloto.js exporta una función que recibe (g, dt, m) y rellena los mandos; m es una memoria vacía por partida. El juego acaba con state 'won' o 'lost'.
// Compara siempre con la versión anterior y con varias semillas: menos de 20 partidas no demuestra nada.
import fs from 'fs'; import path from 'path'; import { abre } from './juega.mjs';
const [, , dir, bot, seg = '45', opc = '{}'] = process.argv; const src = fs.readFileSync(path.resolve(bot), 'utf8').replace(/export\s+default\s+/, 'window.__piloto='); const j = await abre(dir, { ancho: 320, alto: 180 }), R = [], T = Date.now(); await j.p.addScriptTag({ content: src });
while (Date.now() - T < +seg * 1000) {
  const r = await j.p.evaluate(({ o, sem }) => { let s = sem; Math.random = () => { s = s * 16807 % 2147483647; return s / 2147483647; }; const g = __g, m = {}; g.start(o); let t = 0; const t0 = performance.now(); while (g.state !== 'won' && g.state !== 'lost' && t < 600 && performance.now() - t0 < 20000) { __piloto(g, 1 / 60, m); g.tick(1 / 60); t += 1 / 60; } return [g.state, Math.round(t)]; }, { o: JSON.parse(opc), sem: 1000 + R.length * 77 }); R.push(r);
}
const f = R.filter(r => r[0] === 'won' || r[0] === 'lost'), g = f.filter(r => r[0] === 'won'), med = a => a.length ? a.map(r => r[1]).sort((x, y) => x - y)[a.length >> 1] : '-';
console.log(`ganadas ${g.length}/${f.length} · sin acabar ${R.length - f.length} · duración mediana ${med(f)} s · errores ${j.errores.length}`, j.errores.slice(0, 3)); await j.cierra(); process.exit(j.errores.length ? 1 : 0);
