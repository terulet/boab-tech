// Compila todos los sombreadores de los 5 estadios y dice la línea exacta que falla:  node pruebas/sombras.mjs
import { abre } from './juega.mjs'; const j = await abre('web', { ancho: 320, alto: 180 }); let mal = 0;
j.p.on('console', m => { const x = m.text(); if (/Shader Error/.test(x)) { mal++; console.log(x.match(/Material Type.*/)[0], x.match(/ERROR: .*/g).slice(0, 4), x.split('\n').slice(-9).join('\n')); } });
for (const id of [0, 6, 12, 18, 24]) { console.log('estadio', id / 6); await j.p.evaluate(id => __g.start({ id }), id); await j.avanza(30); } await j.cierra(); process.exit(mal ? 1 : 0);
