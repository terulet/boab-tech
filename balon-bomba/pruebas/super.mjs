// Fotos del súper de un coche en acción:  node pruebas/super.mjs SALIDA coche(0-5) [estadio]
import { abre } from './juega.mjs'; import fs from 'fs'; const [, , out, c = 0, est = 0] = process.argv, j = await abre('web', { movil: 'iPhone 14' }), p = j.p; fs.mkdirSync(out, { recursive: true }); p.setDefaultTimeout(100000);
await p.evaluate(async ([c, est]) => { __g.D.guia = 1; __g.auto = .8; await __g.start({ modo: 'duelo', coche: c, rival: (c + 1) % 6, estadio: est, semilla: 9 }); }, [+c, +est]);
await j.avanza(40); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/c${c}_vs.png` });
console.log(c, await p.evaluate(() => { let n = 0; while (n++ < 3000 && !(__g.s.autos[0].sup > 0)) { __g.tick(1 / 60); if (__g.s.cuenta <= 0) __g.s.autos[0].fur = 1; } return [n, __g.s.autos[0].supK]; }));
for (const [i, k] of [14, 22, 24, 30].entries()) { await j.avanza(k); await p.screenshot({ path: `${out}/c${c}_${i}.png` }); }
console.log(j.errores.slice(0, 3)); await j.cierra(); process.exit(j.errores.length ? 1 : 0);
