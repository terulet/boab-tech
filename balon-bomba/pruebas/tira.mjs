// Tira de fotogramas seguidos de una jugada, para juzgar cámara y efectos:  node pruebas/tira.mjs SALIDA misión semilla movil
import { abre } from './juega.mjs'; const [, , out, id = 0, sem = 5, movil = 'iPhone 14'] = process.argv, j = await abre('web', { movil }), p = j.p;
await p.evaluate(async ([id, sem]) => { __g.D.guia = 1; __g.auto = .9; await __g.start({ id }); let n = 0; while (n++ < 5000) { __g.tick(1 / 60); if (__g.s.est.plenos || __g.s.bombas.some(b => b.z < -31 && b.vz < -12)) break; } }, [+id, +sem]);
for (let k = 0; k < 8; k++) { await j.avanza(k ? 5 : 1); await p.screenshot({ path: `${out}/t${k}.png` }); } await j.cierra(); process.exit(0);
