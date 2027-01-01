import { abre } from './juega.mjs'; const O = process.argv[2] || '/tmp/bb-fotos';
const j = await abre('web', { movil: 'iPhone 14' }), p = j.p; const F = async n => { await p.waitForTimeout(250); await p.screenshot({ path: `${O}/${n}.png` }); };
await p.evaluate(async () => { __g.D.guia = 1; __g.auto = .7; await __g.ir('dos'); }); await j.avanza(60 * 12); await F('dos');
await p.evaluate(async () => { await __g.ir('reta'); await __g.ir('rem', 'demolicion'); await __g.ir('rej'); }); await j.avanza(60 * 20); await F('reta'); await p.evaluate(() => { for (let i = 0; i < 9000 && __g.state === 'playing'; i++) __g.tick(1 / 60); }); await j.avanza(100); await F('retafin');
await p.evaluate(() => __g.ir('manda')); await F('manda'); const cod = await p.evaluate(() => document.getElementById('cod').value); console.log(cod.length, cod.slice(0, 130));
await p.evaluate(() => __g.ir('codigo')); await p.fill('#cod', cod); await p.evaluate(async () => { await __g.ir('usa'); await __g.ir('acepta'); }); await j.avanza(60 * 9); await F('fantasma');
console.log(j.errores); await j.cierra(); process.exit(0);
