// Juega sin internet en un iPhone simulado, vertical y apaisado:  node iphone.mjs CARPETA_DEL_JUEGO [carpeta_fotos] ['#botonJugar']
// Mira errores, archivos que faltan, peticiones a internet y botones fuera de la pantalla. No mide fluidez real: eso solo lo dice un iPhone.
import { abre } from './juega.mjs'; import fs from 'fs';
const [, , dir, fotos = 'fotos', boton] = process.argv; if (!dir) { console.error('Falta la carpeta del juego'); process.exit(2); } fs.mkdirSync(fotos, { recursive: true }); let mal = 0;
for (const [n, d] of [['vertical', 'iPhone 14'], ['apaisado', 'iPhone 14 landscape'], ['pequeno', 'iPhone SE']]) {
  let j; try { j = await abre(dir, { movil: d }); } catch (e) { console.log(n, e.message); mal++; break; } await j.p.evaluate(() => document.fonts.ready); await j.p.screenshot({ path: `${fotos}/${n}-inicio.png` });
  const salen = () => j.p.evaluate(() => [...document.querySelectorAll('button,[data-boton],a[href]')].filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false && s.pointerEvents !== 'none' && r.width && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1); }).map(e => e.id || e.textContent.trim().slice(0, 24)));
  const cortados = await salen(); if (boton) await j.p.tap(boton); else await j.p.evaluate(() => __g.start?.()); await j.p.evaluate(() => { if (__g.V?.modo === 'vs') { __g.V.tI = 99; __g.s.cuenta = 1; } }); const estado = await j.avanza(120); await j.p.screenshot({ path: `${fotos}/${n}-jugando.png` });
  const r = { estado, errores: j.errores, internet: [...new Set(j.fuera)], cortados: [...new Set([...cortados, ...await salen()])] }; if (r.errores.length || r.internet.length || r.cortados.length) mal++; console.log(n, JSON.stringify(r)); await j.cierra();
}
console.log(mal ? `REVISAR: ${mal} pantalla(s) con avisos` : 'Bien: 3 de 3 pantallas sin avisos'); process.exit(mal ? 1 : 0);
