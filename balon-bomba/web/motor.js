// Base común de los juegos: bucle, calidad automática, mandos táctiles y teclado, golpes, guardado e idiomas.
// Sin dependencias. El juego pone lo suyo encima y cuelga window.__g para que las pruebas puedan jugarlo.

export const tactil = matchMedia('(pointer:coarse)').matches;
export const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const suave = (a, b, vel, dt) => a + (b - a) * (1 - Math.exp(-vel * dt));   // mismo resultado a 30, 60 o 120 fps

// ---- escalera de calidad: mira el ritmo por ventanas de 45 fotogramas y devuelve el nivel (0 = todo). Baja tras 3 s seguidos malos (un tirón suelto no cuenta); sube tras 10 s
// holgados, y si al subir vuelve a ahogarse espera el doble la próxima vez (hasta 160 s), y al nivel que falló no se vuelve en 2,5 minutos (5, 10...), para no ir y venir. Un ritmo clavado en 30 suele ser el
// bajo consumo del iPhone: se comprueba una sola vez aligerando todo 2 s (y otra vez cada 5 minutos); si sigue clavado en 30 no era falta de fuerza, y se deja todo como estaba. Si se suelta, sí lo era: se baja un nivel desde donde estaba, y otro si hace falta.
export function escalera(max, cambia) {
  let n = 0, k = 0, bien60 = 0, en30 = 0, seg = 0, malas = 0, bien = 0, espera = 10, desde = 1e9, ahorro = 0, pr = null, mal = -1, veto = 0, dura = 75, tA = 0, firme = 0; const falla = q => { dura = Math.min(600, dura * 2); mal = q; veto = dura; }, va = q => { q = Math.max(0, Math.min(max, q)); if (q !== n) cambia(n = q); }, cero = () => { k = bien60 = en30 = seg = 0; };
  return { get nivel() { return n; }, pon(q) { va(q); }, get ahorro() { return !!ahorro; }, olvida() { cero(); malas = 0; }, mira(dt) {
    k++; seg += dt; if (dt < 1 / 45) bien60++; else if (dt > .0295 && dt < .0372) en30++; if (k < 45) return; const a = bien60 / k, b = en30 / k, t = seg; cero(); desde += t; veto -= t; firme -= t;
    if (pr) { pr.v++; if (a > .3) { const q = pr.n; falla(q); pr = null; bien = 0; desde = 0; firme = 120; va(q + 1); } else if (b < .85) { pr = null; } else if (pr.v >= 2) { va(pr.n); pr = null; ahorro = 1; tA = 0; } return; }   // en prueba: ¿se suelta del 30?
    if (ahorro && (tA += t) > 300) { ahorro = 0; tA = 0; } if (a >= .9) ahorro = 0; else if (b >= .9 && !ahorro && firme <= 0) { malas = 0; if (n === max) ahorro = 1; else { pr = { n, v: 0 }; va(max); } return; }
    if (a >= .9 || (ahorro && b >= .9)) { malas = 0; bien += t; if (desde > 60 && espera > 10 && desde < 1e8) { espera /= 2; desde = 0; } if (n && bien >= espera && (veto <= 0 || n - 1 > mal)) { bien = 0; desde = 0; va(n - 1); } return; }
    bien = 0; if (a > .75) { malas = 0; return; } if ((malas += t) < 3.3) return; malas = 0; if (desde < 20) espera = Math.min(160, espera * 2); desde = 1e9; falla(n); va(n + 1);
  } };
}
// ---- bucle con calidad automática. tick(dt) mueve el juego; pinta() dibuja; talla(ancho, alto, densidad) ajusta el lienzo
// est.alCalidad(n) avisa de cada cambio de nivel (sombras, partículas...); ESCALA es la resolución de cada nivel: es lo último que se toca
const ESCALA = tactil ? [1, .85, .8, .76, .71, .65, .55, .47] : [1, 1, .94, .9, .84, .76, .65, .55];
export function bucle({ tick, pinta, talla, maxDensidad = tactil ? 2 : 1.5 }) {
  let calidad = 1, ultimo = 0, congela = 0, camara = 1, camaraT = 0; const est = { get calidad() { return calidad; }, get nivel() { return esc.nivel; }, get ahorro() { return esc.ahorro; }, pon(n) { esc.pon(n); } }, esc = escalera(ESCALA.length - 1, n => { est.alCalidad?.(n); if (ESCALA[n] !== calidad) { calidad = ESCALA[n]; ajusta(); } });
  const ajusta = () => talla(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, maxDensidad) * calidad);
  addEventListener('resize', ajusta); ajusta();
  est.paso = dt => {                                       // las pruebas llaman a esto directamente
    dt = Math.min(dt, 1 / 20);                             // nunca un salto enorme de física
    if (congela > 0) { congela -= dt; return; }
    if (camaraT > 0) { camaraT -= dt; dt *= camara; }
    tick(dt);
  };
  est.congela = ms => { congela = Math.max(congela, Math.min(ms, 80) / 1000); };        // golpe seco: 25-75 ms
  est.camaraLenta = (factor, seg) => { camara = factor; camaraT = seg; };
  document.addEventListener('visibilitychange', () => { ultimo = 0; esc.olvida(); if (document.hidden) try { localStorage.setItem('bb_nivel', esc.nivel); } catch {} est.alCambiar?.(document.hidden); });
  requestAnimationFrame(function vuelta(t) {
    requestAnimationFrame(vuelta); if (window.__stop || document.hidden) return;
    const dt = ultimo ? (t - ultimo) / 1000 : 1 / 60; ultimo = t; if (dt > .25) return esc.olvida();
    est.paso(dt); pinta(); esc.mira(dt);
  });
  return est;
}

// ---- mandos: palanca donde se apoye el dedo (mitad izquierda) + botones [data-boton]; teclado WASD/flechas
export function mandos(zona, teclas = { Space: 'fuego', ShiftLeft: 'turbo', KeyE: 'extra' }) {
  const m = { x: 0, y: 0, boton: {}, radio: 56 }, pul = {}; let id = null, cx = 0, cy = 0;
  const fin = () => { id = null; m.x = m.y = 0; m.alMover?.(null); };
  zona.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || id !== null || e.clientX > innerWidth * .5 || e.target.closest('[data-boton]')) return; id = e.pointerId; cx = e.clientX; cy = e.clientY; m.alMover?.({ cx, cy, x: 0, y: 0 }); });
  addEventListener('pointermove', e => { if (e.pointerId !== id) return; let x = e.clientX - cx, y = e.clientY - cy; const l = Math.hypot(x, y); if (l > m.radio) { cx += x * (1 - m.radio / l); cy += y * (1 - m.radio / l); x *= m.radio / l; y *= m.radio / l; } m.x = x / m.radio; m.y = -y / m.radio; m.alMover?.({ cx, cy, x, y }); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === id) fin(); });
  document.querySelectorAll('[data-boton]').forEach(b => { const k = b.dataset.boton; b.addEventListener('pointerdown', e => { e.preventDefault(); m.boton[k] = 1; b.classList.add('on'); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => { m.boton[k] = 0; b.classList.remove('on'); }); });
  const eje = () => { m.x = (pul.KeyD || pul.ArrowRight || 0) - (pul.KeyA || pul.ArrowLeft || 0); m.y = (pul.KeyW || pul.ArrowUp || 0) - (pul.KeyS || pul.ArrowDown || 0); };
  const T = v => e => { if (e.repeat) return; if (teclas[e.code]) { m.boton[teclas[e.code]] = v; e.preventDefault(); } if (/^(Key[WASD]|Arrow)/.test(e.code)) { pul[e.code] = v; if (id === null) eje(); } };
  addEventListener('keydown', T(1)); addEventListener('keyup', T(0)); addEventListener('blur', () => { for (const k in pul) pul[k] = 0; m.boton = {}; fin(); });
  return m;
}

// ---- temblor de cámara por trauma: sumar(0..1) y aplicar cada fotograma; se nota fuerte y se va rápido
export function temblor(max = .5, baja = 1.6) { let t = 0, r = 0; return { sumar(v) { t = Math.min(1, t + v); }, en(dt) { r += dt * 34; t = Math.max(0, t - baja * dt); const k = t * t * max; return [Math.sin(r * 1.1) * k, Math.sin(r * 1.7 + 2) * k, Math.sin(r * .9 + 4) * k * .6]; } }; }

// ---- combo: cada acierto alarga el tiempo; el multiplicador sube por escalones
export function combo({ dura = 2.6, escalones = [0, 5, 12, 25, 45] } = {}) { const c = { n: 0, t: 0, x: 1, mejor: 0, suma(k = 1) { c.n += k; c.t = dura; c.mejor = Math.max(c.mejor, c.n); const x = escalones.filter(e => c.n >= e).length, sube = x > c.x; c.x = x; return sube; }, paso(dt) { if (c.t > 0 && (c.t -= dt) <= 0) { const n = c.n; c.n = 0; c.x = 1; c.alCortar?.(n); } }, get queda() { return Math.max(0, c.t / dura); } }; return c; }

// ---- guardado con versión: nunca borra lo de una versión anterior, lo completa
export function guardado(clave, nuevo) { let d = JSON.parse(JSON.stringify(nuevo)); try { const v = JSON.parse(localStorage.getItem(clave)); if (v && typeof v === 'object') d = une(d, v); } catch { try { const x = localStorage.getItem(clave); if (x) localStorage.setItem(clave + '_copia', x); const v = JSON.parse(localStorage.getItem(clave + '_ant')); if (v && typeof v === 'object') { d = une(d, v); d.recu = 1; } else if (x) d.roto = 1; } catch {} }   // si está cortado, se aparta una copia antes de escribir encima
  let pre = null; try { const x = localStorage.getItem(clave); JSON.parse(x); pre = x; } catch {} return { d, guarda() { try { d.nv = (d.nv | 0) + 1; const x = JSON.stringify(d); localStorage.setItem(clave, x); try { localStorage.setItem(clave + '_ant', pre || x); } catch {} pre = x; return true; } catch { return false; } } }; }
function une(a, b) { if (Array.isArray(a) || typeof a !== 'object' || a === null) return typeof b === typeof a && b !== null ? b : a; const o = { ...a }; for (const k in b) if (k !== '__proto__') o[k] = k in a ? une(a[k], b[k]) : b[k]; return o; }

// ---- idiomas: textos = { es: {...}, en: {...} }; <b data-t="jugar"></b> se rellena solo. t('oleada', { n: 3 })
export function idiomas(textos, base = 'es', clave = 'idioma') {
  let g; try { g = localStorage.getItem(clave); } catch {} const pide = [g, ...(navigator.languages || [navigator.language])].filter(Boolean).map(l => l.toLowerCase().split('-')[0]); let act = pide.find(l => textos[l]) || (textos.en ? 'en' : base);   // quien no hable ninguno de los siete, en inglés
  const t = (k, v = {}) => ((+v.n === 1 ? textos[act][k + '_1'] : undefined) ?? textos[act][k] ?? textos[base][k] ?? k).replace(/\{(\w+)\}/g, (_, q) => v[q] ?? '');
  const pinta = (r = document) => { document.documentElement.lang = act; r.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); };
  const faltan = () => Object.fromEntries(Object.keys(textos).map(l => [l, Object.keys(textos[base]).filter(k => !(k in textos[l]))]).filter(([, f]) => f.length));   // para las pruebas: debe salir {}
  document.documentElement.lang = act; return { t, pinta, faltan, get actual() { return act; }, cambia(l) { if (!textos[l]) return; act = l; try { localStorage.setItem(clave, l); } catch {} pinta(); } };
}

// ---- azar con semilla: mismo reto diario para todos (usar la fecha local AAAAMMDD)
export function azar(s) { s = s >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const hoy = (d = new Date()) => d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate();
