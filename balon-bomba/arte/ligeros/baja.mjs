// Añade a mod/NOMBRE.json la versión "baja" (b) de cada parte: la que se dibuja en los niveles de calidad más bajos (iPhones viejos).
//   ATR=1 node baja.mjs CARPETA_MOD nombre:error[,mínimo] ...
import fs from 'fs'; import { lee, aligera } from './aligera.mjs';
const [, , dir, ...L] = process.argv;
for (const q of L) { const [n, o] = q.split(':'), [err, min = 60] = o.split(',').map(Number), f = `${dir}/${n}.json`, j = JSON.parse(fs.readFileSync(f)), r = []; for (const p of j.partes) { const M = lee(p.malla), a = aligera(M, { err, atr: +process.env.ATR || 1, min, quita: err * 1.5 }); delete p.b; if (a.length < M.ix.length * .85) p.b = Buffer.from(a.buffer).toString('base64'); r.push(`${p.nombre} ${M.ix.length / 3}→${a.length / 3}`); } fs.writeFileSync(f, JSON.stringify(j)); console.log(n, r.join(' · '), Math.round(fs.statSync(f).size / 1024) + 'KB'); }
