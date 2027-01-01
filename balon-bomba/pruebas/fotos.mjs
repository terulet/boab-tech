// Fotos de cada estadio y pantalla:  node pruebas/fotos.mjs SALIDA [lista de tomas] [movil]
import { abre } from './juega.mjs'; import fs from 'fs';
const [, , out, lista = 'inicio,m0', movil = 'iPhone 14'] = process.argv; fs.mkdirSync(out, { recursive: true });
const j = await abre('web', movil === 'pc' ? { ancho: 960, alto: 540 } : { movil }); const p = j.p; p.setDefaultTimeout(120000);
for (const q of lista.split(',')) { const T0 = Date.now(); try {
  if (/^m\d/.test(q)) { const [id, seg = 9] = q.slice(1).split('@').map(Number); await p.evaluate(async id => { __g.D.guia = 1; __g.auto = .6; await __g.start({ id }); }, id); await j.avanza(Math.round(seg * 60)); }
  else if (q === 'fin') { await p.evaluate(() => { for (let i = 0; i < 9000 && __g.state === 'playing'; i++) __g.tick(1 / 60); for (let i = 0; i < 100; i++) __g.tick(1 / 60); __g.render(); }); await p.waitForTimeout(500); }
  else { const [a, x] = q.split(':'); await p.evaluate(async ([a, x]) => { await __g.ir(a, x); }, [a, x]); await p.waitForTimeout(400); await j.avanza(40); }
  await p.screenshot({ path: `${out}/${q.replace(/\W/g, '_')}.png` }); const i = await p.evaluate(() => { const i = __g.V.ren.info; return [i.render.calls, i.render.triangles, i.memory.textures, __g.state]; }); console.log(q, 'dibujos', i[0], 'triángulos', i[1], 'texturas', i[2], i[3], ((Date.now() - T0) / 1000).toFixed(1) + 's'); } catch (e) { console.log(q, 'FALLO', e.message.slice(0, 300)); } }
console.log('errores', j.errores.slice(0, 6), 'internet', j.fuera); await j.cierra(); process.exit(0);
