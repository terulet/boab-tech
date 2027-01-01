// Todos los números del juego: campo, coches, estadios, armas, misiones y premios.
export const CAMPO = { W: 21, L: 34, RC: 11, GW: 7.5, GF: 4.5 };   // media anchura, media longitud, radio de esquina, media puerta, fondo de puerta

// Cada coche se conduce distinto y tiene una habilidad propia. gan = cuánto cuesta; est = estrellas que hacen falta
export const COCHES = [
  { id: 'bruto',    punta: 26.5, acel: 36, giro: 6.2, agarre: 5.6, masa: 1.0,  R: 2.0,  hab: 'canon',   precio: 0 },
  { id: 'avispa',   punta: 29.6, acel: 58, giro: 8.8, agarre: 9.0, masa: 1.1,  R: 1.75, hab: 'recarga', precio: 400 },   // ligera: gira en el sitio y frena en seco, pero la empujan
  { id: 'yunque',   punta: 22.5, acel: 24, giro: 4.7, agarre: 6.2, masa: 2.1,  R: 2.25, hab: 'roca',    precio: 1200 },   // lento de arrancar; lanzado arrolla sin turbo
  { id: 'cometa',   punta: 33,   acel: 44, giro: 6.4, agarre: 4.6, masa: 1.18,  R: 1.95, hab: 'turbo',   precio: 3000 },  // el más rápido: derrapa largo
  { id: 'topadora', punta: 22,   acel: 29, giro: 5.1, agarre: 9.0, masa: 1.35, R: 2.35, hab: 'pala',    precio: 6000, jefe: 2 },  // no derrapa: lleva la bomba pegada a la pala
  { id: 'tiburon',  punta: 28.5, acel: 40, giro: 7.0, agarre: 5.6, masa: 1.05, R: 2.0,  hab: 'armas',   precio: 12000, jefe: 4 },   // los dos mejores piden además haber ganado a un jefe

];
export const PINTURAS = [
  { id: 'azul', c: 0x1470ff, precio: 0 }, { id: 'naranja', c: 0xff6a00, precio: 0 }, { id: 'lima', c: 0x7be000, precio: 150 }, { id: 'rosa', c: 0xff2d8a, precio: 150 }, { id: 'turquesa', c: 0x00c9b7, precio: 250 },
  { id: 'amarillo', c: 0xffc400, precio: 250 }, { id: 'morado', c: 0x7a35ff, precio: 400 }, { id: 'blanco', c: 0xe8ecf2, precio: 400 }, { id: 'negro', c: 0x15171c, precio: 700 }, { id: 'oro', c: 0xd99a1c, precio: 1500 }, { id: 'cromo', c: 0xc9d4e0, precio: 0, reto: 'racha' }, { id: 'lava', c: 0xc2200a, precio: 0, reto: 'pesadilla' }, { id: 'esmeralda', c: 0x00a060, precio: 0, reto: 'copa' }, { id: 'zafiro', c: 0x1c2fa8, precio: 0, reto: 'copa15' }, { id: 'leyenda', c: 0xffb35c, precio: 0, reto: 'copa20' },
  ...[0x3fd0ff, 0x6b3a1c, 0xff8fc8, 0xb8ff3a, 0x2a3f8f, 0xffe9a8, 0x00ffb0, 0x8c4bff, 0x9aa4ae, 0x0b6c54, 0xff7a4a, 0xd6c2ff].map((c, i) => ({ id: 't' + i, c, precio: 0, reto: 'temp', temp: i })),   // una pintura distinta cada temporada de cuatro semanas
  ...[0x2a4a86, 0xe8d21a, 0x7d8a5c, 0xff4a1c, 0xc98a2e, 0x35607a].map((c, i) => ({ id: 'e' + i, c, precio: 0, reto: 'edi', edi: i })),   // la de cada coche, por superar sus tres pruebas
  ...[[2, 0x5b8cff], [3, 0xffd23f], [4, 0x34c06a], [6, 0xff5f8f], [7, 0x7ad9ff], [8, 0xb06a2c], [9, 0x9b5cff], [11, 0x2fd6a5], [12, 0xff8a1f], [13, 0x4a5a7a], [14, 0xe6ff5a], [16, 0xd94bff], [17, 0x1fa8c9], [18, 0xff3f5e], [19, 0xf2f0d8]].map(([n, c]) => ({ id: 'd' + n, c, precio: 0, reto: 'div', div: n })),   // cada división de la copa trae la suya
];
export const ROJO = 0xff2a1a;
export const ESTELAS = [{ id: 'fuego', precio: 0, c: [6, 2, .4] }, { id: 'hielo', precio: 300, c: [.5, 2.6, 6] }, { id: 'veneno', precio: 500, c: [1.2, 6, .5] }, { id: 'neon', precio: 800, c: [6, .5, 4.5] }, { id: 'arcoiris', precio: 1800, c: null }, { id: 'campeon', precio: 0, reto: 'copa10', c: [6, 4.2, 1.2] }, { id: 'maestro', precio: 0, reto: 'maestro', c: [5.5, 1.2, 6.5] }, { id: 'cromo', precio: 0, reto: 'asc3', asc: 3, c: [3.4, 4.2, 5] }, { id: 'titanio', precio: 0, reto: 'asc4', asc: 4, c: [2.4, 1.4, 7] }, { id: 'leyenda', precio: 0, reto: 'asc5', asc: 5, c: [7, 3.2, .3] }];

// Formas de campo: rocas fijas que cambian por dónde se pasa. Van como una regla más: 'corta+cuello'. No todas caben en todos los estadios
export const FORMAS = {
  cuello:  [{ x: -21, z: 0, r: 7 }, { x: 21, z: 0, r: 7 }],
  embudo:  [{ x: -14.5, z: 29.5, r: 5 }, { x: 14.5, z: 29.5, r: 5 }, { x: -14.5, z: -29.5, r: 5 }, { x: 14.5, z: -29.5, r: 5 }],
  pilares: [{ x: -9, z: 14, r: 2.4, reb: 1 }, { x: 9, z: 14, r: 2.4, reb: 1 }, { x: -9, z: -14, r: 2.4, reb: 1 }, { x: 9, z: -14, r: 2.4, reb: 1 }],
}, CABE = [['cuello', 'embudo', 'pilares'], ['cuello', 'embudo'], ['cuello', 'embudo', 'pilares'], ['cuello', 'embudo'], ['cuello', 'embudo', 'pilares']];

export const ARMAS = ['iman', 'cohete', 'muro', 'hielo', 'mecha', 'titan'];

// Estadios: cada uno cambia lugar, luz, mecánica y jefe
export const ESTADIOS = [
  { id: 'desguace', g: 32, agarre: 1,   jefe: 'triturador',
    monti: [{ x: -12, z: 0, r: 6, h: 1.9 }, { x: 12, z: 0, r: 6, h: 1.9 }], obst: [{ x: -14.5, z: 18, r: 1.7, reb: 1 }, { x: 14.5, z: -18, r: 1.7, reb: 1 }] },
  { id: 'hielo',    g: 32, agarre: .24, jefe: 'quitanieves',
    monti: [], obst: [{ x: 0, z: 13, r: 2.1, amp: 13, vel: .62 }, { x: 0, z: -13, r: 2.1, amp: 13, vel: .62, fase: Math.PI }] },
  { id: 'neon',     g: 32, agarre: .85, jefe: 'espectro',
    monti: [], obst: [], portales: [[{ x: -18.6, z: -12 }, { x: 18.6, z: 12 }]], pistas: [{ x: -11, z: 3, dz: -1 }, { x: 11, z: -3, dz: 1 }] },
  { id: 'volcan',   g: 32, agarre: .95, jefe: 'magmatron',
    monti: [{ x: 0, z: 0, r: 7.5, h: 1.5 }], obst: [], lava: [{ x: -18.5, z: 0, r: 4.6 }, { x: 18.5, z: 0, r: 4.6 }], geiser: [{ x: -9, z: 11 }, { x: 9, z: -11 }, { x: 9, z: 11 }, { x: -9, z: -11 }] },
  { id: 'orbita',   g: 19, agarre: .7,  jefe: 'devorador',
    monti: [], obst: [], pozo: { x: 0, z: 0, r: 17 }, bombas: 2 },
];

// Liga: 5 estadios x 6 pruebas. n = nivel del rival (0 a 1). e = reto de la tercera estrella: [dato, mínimo]. regla = lo que cambia ese día
const TABLA = [   // cada estadio tiene su propio orden y sus pruebas; el jefe siempre cierra. [modo, rival, reto, regla]
  [['duelo', 1, 'canon'], ['equipo', 5, 'armas'], ['patata', 3, 'pases'], ['resiste', 0, 'vuelta'], ['demolicion', 0, 'canon'], ['jefe', 0, 'espalda']],
  [['duelo', 2, 'canon'], ['caza', 3, 'embes', 'cuello'], ['resiste', 0, 'canon'], ['demolicion', 0, 'mejorCombo', 'xxl'], ['patata', 1, 'embes', 'luna'], ['jefe', 0, 'sup']],
  [['demolicion', 0, 'limite', 'turbo'], ['solo', 5, 'portal'], ['caza', 4, 'armas', 'lluvia+pilares'], ['equipo', 3, 'ko', 'embudo'], ['resiste', 0, 'vuelta'], ['jefe', 0, 'canon']],
  [['patata', 4, 'pases', 'turbo'], ['duelo', 3, 'limite', 'corta+embudo'], ['resiste', 0, 'vuelta', 'luna'], ['solo', 1, 'canon', 'xxl+cuello'], ['caza', 0, 'sup'], ['jefe', 0, 'espalda']],
  [['equipo', 4, 'plenos', 'xxl+pilares'], ['caza', 2, 'embes', 'cuello'], ['demolicion', 0, 'mejorCombo'], ['patata', 5, 'embes', 'patin'], ['solo', 3, 'limite', 'corta+embudo'], ['jefe', 0, 'sup']],
];
const TABLAP = [   // la vuelta Pesadilla: rivales mucho mejores, otro orden y una regla en cada prueba
  [['caza', 1, 'embes', 'lluvia+cuello'], ['solo', 4, 'canon', 'xxl+embudo'], ['resiste', 0, 'canon', 'turbo'], ['patata', 0, 'embes', 'patin'], ['demolicion', 0, 'limite', 'corta'], ['jefe', 0, 'sup', 'corta']],
  [['equipo', 5, 'canon', 'xxl+cuello'], ['patata', 2, 'pases', 'turbo'], ['solo', 0, 'limite', 'turbo+embudo'], ['demolicion', 0, 'canon', 'luna'], ['caza', 4, 'armas', 'luna'], ['jefe', 0, 'espalda', 'xxl']],
  [['duelo', 1, 'sup', 'corta+cuello'], ['resiste', 0, 'canon', 'patin'], ['caza', 3, 'sup', 'xxl+embudo'], ['patata', 5, 'embes', 'luna'], ['equipo', 2, 'canon', 'doble+pilares'], ['jefe', 0, 'sup', 'turbo']],
  [['demolicion', 0, 'sup', 'luna'], ['caza', 5, 'embes', 'patin+embudo'], ['equipo', 4, 'armas', 'racimo+cuello'], ['resiste', 0, 'vuelta', 'luna'], ['solo', 2, 'canon', 'corta+turbo'], ['jefe', 0, 'canon', 'luna']],
  [['duelo', 3, 'canon', 'corta+xxl+pilares'], ['caza', 1, 'embes', 'turbo+embudo'], ['demolicion', 0, 'limite', 'corta'], ['patata', 4, 'pases', 'patin+turbo'], ['solo', 5, 'canon', 'xxl+cuello'], ['jefe', 0, 'espalda', 'corta']],
];
// medido con pruebas/afina.mjs: [nivel del rival o meta de daño, número de la tercera estrella]. Un piloto de nivel medio gana del 93 % al 65 %, bajando poco a poco; en Pesadilla, uno algo mejor, del 67 % al 45 %
const AJ = [[-.17, 5], [-.17, 4], [.83, 6], [-.42, 7], [62, 9], [.1, 2], [-.17, 5], [.83, 4], [-.46, 6], [55, 5], [.66, 1], [-.51, 3], [51, 2], [-.17, 1], [.79, 1], [-.08, 1], [-.27, 6], [-.25, 11], [.29, 6], [.01, 2], [-.48, 5], [.19, 5], [.83, 2], [1.5, 1], [-.17, 1], [.7, 4], [91, 5], [.97, 1], [.1, 1], [1.5, 2], [.83, 3], [.38, 6], [-.27, 9], [1.07, 1], [120, 3], [.8, 5], [.38, 5], [1.07, 6], [.38, 1], [57, 7], [.83, 1], [.8, 2], [.38, 2], [-.27, 7], [1.08, 3], [1.08, 1], [.38, 6], [2.2, 5], [155, 3], [1.07, 5], [.65, 5], [-.27, 6], [.45, 6], [1.32, 8], [.38, 5], [1.09, 3], [149, 2], [1.03, 5], [.83, 4], [-.07, 3]];
const fila = (k, i, pes) => { const [modo, rival, e, regla] = (pes ? TABLAP : TABLA)[k][i], id = k * 6 + i + (pes ? 30 : 0), [aj, m3] = AJ[id]; return { id, estadio: k, i, modo, rival, e: [e, m3], regla, n: modo === 'demolicion' ? .1 + .12 * k + (pes ? .3 : 0) : aj, meta: modo === 'demolicion' ? aj : modo === 'caza' ? 3 + (k > 1 ? 1 : 0) + (pes ? 1 : 0) : undefined, cor: modo === 'patata' ? 4 : undefined, rivales: modo === 'patata' ? 2 + (k > 1 || pes ? 1 : 0) : modo === 'caza' ? 2 + (k > 2 || pes ? 1 : 0) : undefined, pes: pes ? 1 : 0 }; };
export const LIGA = [0, 1].flatMap(p => ESTADIOS.flatMap((_, k) => TABLA[k].map((_, i) => fila(k, i, p))));
export const partida = m => ({ modo: m.modo, estadio: m.estadio, nivel: m.n, meta: m.meta, rivales: m.rivales, rival: m.rival, regla: m.regla, pes: m.pes, cor: m.cor });
// Taller: cada coche se mejora con monedas en tres partes de cinco niveles; y sube de nivel jugando
export const TALLER = ['motor', 'golpe', 'blinda'], PRECIO_T = [150, 350, 700, 1200, 2000], NIVELES = 50;
export const xpNivel = x => { let n = 1; while (n < NIVELES && x >= 120 * n) { x -= 120 * n; n++; } return [n, n < NIVELES ? x / (120 * n) : 1]; };
export const mejora = (c, [a, b, d]) => ({ mio: { punta: c.punta * (1 + .014 * a), acel: c.acel * (1 + .03 * a), rec: 1 + .07 * a, masa: c.masa * (1 + .04 * b), bl: 1 + .09 * d }, golpe: 1 + .04 * b, vida: 5 * d });
// Copa: siete pruebas seguidas con dos reglas a la vez y tres vidas. Cambian cada semana; ganar la copa sube de división y la siguiente es más dura
export const COPA = 7, DIVS = 20;
const DOS = { duelo: ['corta+xxl', 'luna+xxl', 'patin+turbo', 'corta+turbo', 'doble+xxl', 'luna+turbo'], caza: ['turbo+xxl', 'luna+turbo', 'patin+turbo', 'doble+corta'], patata: ['luna+turbo', 'patin+turbo', 'luna+patin'], resiste: ['luna+turbo', 'patin+turbo'], demolicion: ['corta+xxl', 'luna+xxl', 'patin+turbo', 'corta+turbo'], jefe: ['turbo+xxl', 'luna+turbo', 'corta+turbo', 'patin+xxl'] };
const nJ = (e, q) => [-.05, -.45, -.1, .85, -.6][e] + q * [.6, .25, 1.5, .8, .3][e];   // cada jefe parte de su nivel
export function copa(sem, div, azar) {
  const r = azar(sem * 53 + div * 7 + 1), M = ['demolicion', 'resiste', 'patata', 'duelo', 'equipo']; for (let i = 4; i > 0; i--) { const j = r() * (i + 1) | 0; [M[i], M[j]] = [M[j], M[i]]; } const m = [...M.slice(0, 3), r() < .5 ? 'solo' : 'caza', ...M.slice(3), 'jefe'], e0 = r() * 5 | 0;
  return m.map((modo, i) => { const q = Math.min(1.1, -.04 + .046 * (div - 1) + .03 * i), L = DOS[modo] || DOS.duelo, R = L[r() * L.length | 0].split('+'), est = (e0 + i * 2) % 5, regla = (div < 2 && i < 2 ? R.slice(1) : R).filter(k => !(k === 'patin' && est === 1) && !(k === 'doble' && est === 4)).concat(['duelo', 'equipo', 'solo', 'caza'].includes(modo) ? CABE[est][(sem + i) % CABE[est].length] : []).join('+'), corta = R.includes('corta');
    return { modo, estadio: est, regla, rival: r() * 6 | 0, nivel: { resiste: q * .26 - .38, jefe: nJ(est, q * 1.15 - .2), patata: .62 + q * .5, solo: q * .5 - .17, equipo: q * .55 - .24, duelo: q * .7 - .13, caza: .45 + q * .75 }[modo] ?? q, meta: modo === 'demolicion' ? Math.round((90 + 46 * q) * (corta ? .85 : 1) * (R.includes('xxl') ? 1.2 : 1)) : modo === 'caza' ? 3 + (div > 3 ? 1 : 0) : undefined, rivales: modo === 'patata' ? 3 : modo === 'caza' ? 2 : undefined, cor: modo === 'patata' ? 4 : undefined, semilla: sem * 100 + div * 10 + i + 1 }; });
}
// Tres pruebas propias de cada coche, para sacarle partido a lo que tiene de especial. Se juegan con ese coche aunque no sea tuyo: [modo, estadio, rival, nivel, regla, extras]
export const PRUEBAS = [
  [['duelo', 0, 1, .05], ['demolicion', 2, 0, .3, 'turbo', { meta: 90 }], ['jefe', 0, 0, .5], ['solo', 0, 3, .2, 'fino']],
  [['caza', 1, 3, 1.25, null, { meta: 4, rivales: 2 }], ['patata', 4, 4, .8, 'turbo', { cor: 3, rivales: 3 }], ['solo', 2, 0, 0, 'turbo'], ['caza', 0, 4, .45, 'seco', { meta: 4, rivales: 2 }]],
  [['caza', 0, 1, 1.25, null, { meta: 4, rivales: 2 }], ['resiste', 3, 0, -.22], ['caza', 4, 5, 1.2, 'turbo', { meta: 5, rivales: 3 }], ['duelo', 4, 2, .5, 'gigante']],
  [['duelo', 3, 0, .12, 'turbo'], ['demolicion', 4, 0, .3, 'corta', { meta: 118 }], ['patata', 1, 2, 1, 'patin', { cor: 3, rivales: 3 }], ['duelo', 2, 5, .3, 'seco']],
  [['resiste', 1, 0, -.27], ['equipo', 2, 3, 0, 'xxl'], ['jefe', 1, 0, -.3], ['resiste', 3, 0, -.05, 'racimo']],
  [['solo', 4, 1, -.1, 'xxl'], ['duelo', 2, 4, .35, 'corta'], ['jefe', 4, 0, -.5], ['caza', 3, 0, 1.9, 'lluvia', { meta: 6, rivales: 3, tiempo: 50 }]],
], PREM_P = [150, 250, 400, 800];   // la cuarta es la prueba maestra
// evento de la semana: una regla que no sale en ningún otro sitio, tres escalones y tu marca de puntos
export const EVENTOS = [['duelo', 'gigante', 0], ['caza', 'lluvia', 3, { meta: 4 }], ['solo', 'racimo', 1], ['equipo', 'fino', 2], ['patata', 'lluvia', 4, { cor: 3, rivales: 3 }], ['caza', 'gigante', 1, { meta: 4 }], ['duelo', 'racimo+doble', 0], ['duelo', 'seco', 2], ['equipo', 'gigante', 4], ['solo', 'lluvia', 3]], PREM_E = [200, 400, 900], NEV = { duelo: [.05, .45, .85], equipo: [0, .35, .7], solo: [-.1, .2, .5], caza: [.4, 1, 1.6], patata: [.4, .8, 1.1] };
export function evento(sem) { const [modo, regla, estadio, x] = EVENTOS[(sem % EVENTOS.length + EVENTOS.length) % EVENTOS.length]; return { modo, regla, estadio, ...x }; }
// partida rápida: todos los modos con tres niveles de rival
// Ascenso: seis ligas de tres pasos de 100 puntos. Ganar suma, perder resta y cada paso trae rivales más duros; cada cuatro semanas empieza temporada
export const RANGOS = [0xa8653a, 0x8f98a3, 0x5fa8d8, 0xdfe7ee, 0xa98bff, 0xffc21a], PASO = 100, PREM_R = [100, 200, 350, 550, 800, 1200];
export const rango = p => { const k = Math.min(17, Math.floor(p / PASO)); return { k, l: k / 3 | 0, n: 3 - k % 3, f: k > 16 ? 1 : p / PASO - k }; };
export const sumaR = (p, g, m = 0) => g ? 18 + Math.round(9 * Math.max(0, Math.min(1, m))) : -Math.min(30, 6 + Math.round(p / 62));   // al principio perder cuesta poco
export function ascenso(p, n, sem) {
  const h = i => { let c = (i * 2654435761 + sem * 40503 + 977) >>> 0; c = Math.imul(c ^ c >>> 15, 2246822519) >>> 0; c = Math.imul(c ^ c >>> 13, 3266489917) >>> 0; return ((c ^ c >>> 16) >>> 0) / 4294967296; }, M = ['duelo', 'caza', 'equipo', 'patata', 'solo'], x = Math.min(1.45, p / 1800), modo = M[(n + (sem % 5)) % 5], R = { duelo: ['gigante', 'racimo', 'corta', 'pilares', 'fino'], caza: ['lluvia', 'pilares', 'patin'], equipo: ['gigante', 'pilares', 'fino', 'corta'], patata: ['lluvia', 'pilares'], solo: ['racimo', 'pilares', 'corta'] }[modo];
  return { modo, estadio: Math.min(4, h(n * 3 + 1) * Math.min(5, 2 + p / 200) | 0), regla: p >= 300 && h(n * 3 + 2) < .35 + .3 * x ? R[h(n * 3 + 3) * R.length | 0] : '', nivel: { duelo: -.05 + x, equipo: -.1 + .9 * x, solo: -.2 + .8 * x, caza: .3 + 1.35 * x, patata: .3 + .9 * x }[modo], ...(modo === 'caza' ? { meta: 4 } : modo === 'patata' ? { cor: 3, rivales: 3 } : {}) };
}
export const RAPS = ['duelo', 'equipo', 'solo', 'caza', 'patata', 'resiste', 'demolicion', 'jefe'];
export function rapida(modo, e, n) { return { duelo: { nivel: [.08, .4, .8][n] }, equipo: { nivel: [.08, .4, .8][n] }, solo: { nivel: [.08, .4, .8][n] }, caza: { nivel: [.08, .5, 1][n] }, patata: { nivel: [.3, .7, 1.1][n], cor: 3, rivales: 3 }, resiste: { nivel: [-.5, -.32, -.15][n] }, demolicion: { nivel: .3, meta: [70, 90, 110][n], tiempo: 75 }, jefe: { nivel: nJ(e, [0, .5, 1][n]), tiempo: 100 } }[modo]; }
// Sin fin: cada cinco rondas hay un jefe y el orden de modos va cambiando, para que no se repita la misma vuelta
const RSF = [['duelo', 'caza', 'solo', 'patata'], ['resiste', 'duelo', 'caza', 'demolicion'], ['patata', 'solo', 'equipo', 'caza'], ['duelo', 'demolicion', 'resiste', 'solo']], NSF = { duelo: r => -.2 + r * .016, equipo: r => -.26 + r * .014, solo: r => -.2 + r * .01, caza: r => .4 + r * .03, jefe: (r, e) => nJ(e, r * .028), patata: r => .5 + r * .022, resiste: r => -.45 + r * .009, demolicion: () => .3 };
export function rondaSF(r) {
  const b = Math.floor((r - 1) / 5), k = (r - 1) % 5, modo = k === 4 ? 'jefe' : RSF[b % 4][k];
  return { modo, estadio: k === 4 ? b % 5 : (k + Math.floor(r / 5)) % 5, meta: modo === 'caza' ? 3 + Math.min(3, r / 10 | 0) : modo === 'demolicion' ? Math.round(56 + r * 3) : undefined, rivales: 2, nivel: Math.min(modo === 'jefe' ? 4 : 1.4, NSF[modo](r, b % 5)), tiempo: { jefe: 100, caza: 80, demolicion: 75, patata: undefined }[modo] ?? (modo === 'patata' ? undefined : 60), rival: r % 6, regla: r > 5 && r % 2 && modo !== 'resiste' ? ['corta', 'xxl', 'luna', 'turbo', 'patin'][r * 3 % 5] : null, vidas: r > 10 && (modo === 'duelo' || modo === 'equipo') ? [100, 100 + (r - 10) * 4] : null };
}
export const ABRE = [0, 8, 18, 30, 42];
// lo que da cada coche al subir de nivel, además de monedas: [nivel, texto]
export const MAES = [[10, 'ma_super'], [15, 'ma_furia'], [25, 'ma_arma'], [35, 'ma_furia2'], [50, 'ma_final']];   // estrellas para abrir cada estadio
export const RACHA = [100, 150, 200, 250, 300, 400, 600];   // premio de cada día seguido; el séptimo trae además una pintura que no se vende
export const ENCARGOS = [['canon', 8], ['plenos', 6], ['ko', 3], ['sup', 3], ['limite', 2], ['embes', 4], ['armas', 6], ['gana', 3], ['toques', 40]];
export const METAS = [['ko', 40], ['canon', 80], ['plenos', 60], ['gana', 20], ['sup', 30], ['embes', 35], ['armas', 60], ['limite', 15]];   // metas de la semana: tres, largas
export const PRIVA = '';   // página web de privacidad, cuando exista: sale en Ajustes
export const ENLACE = '';   // dirección pública del juego, si la hay: los retos llevan el enlace delante del código
