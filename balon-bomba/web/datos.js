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
export const ESTELAS = [{ id: 'fuego', precio: 0, c: [6, 2, .4] }, { id: 'hielo', precio: 300, c: [.5, 2.6, 6] }, { id: 'veneno', precio: 500, c: [1.2, 6, .5] }, { id: 'neon', precio: 800, c: [6, .5, 4.5] }, { id: 'arcoiris', precio: 1800, c: null }, { id: 'campeon', precio: 0, reto: 'copa10', c: [6, 4.2, 1.2] }];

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
  [['duelo', 1, 'canon'], ['demolicion', 0, 'canon'], ['patata', 3, 'pases'], ['resiste', 0, 'vuelta'], ['equipo', 5, 'armas', 'pilares'], ['jefe', 0, 'espalda']],
  [['duelo', 2, 'canon'], ['caza', 3, 'embes', 'cuello'], ['resiste', 0, 'canon'], ['demolicion', 0, 'mejorCombo', 'xxl'], ['patata', 1, 'embes', 'luna'], ['jefe', 0, 'sup']],
  [['demolicion', 0, 'limite', 'turbo'], ['solo', 5, 'portal'], ['caza', 4, 'armas', 'turbo+pilares'], ['equipo', 3, 'ko', 'embudo'], ['resiste', 0, 'vuelta'], ['jefe', 0, 'canon']],
  [['patata', 4, 'pases', 'turbo'], ['duelo', 3, 'limite', 'corta+embudo'], ['resiste', 0, 'vuelta', 'luna'], ['solo', 1, 'canon', 'xxl+cuello'], ['caza', 0, 'sup'], ['jefe', 0, 'espalda']],
  [['equipo', 4, 'plenos', 'xxl+pilares'], ['caza', 2, 'embes', 'cuello'], ['demolicion', 0, 'mejorCombo'], ['patata', 5, 'embes', 'patin'], ['solo', 3, 'limite', 'corta+embudo'], ['jefe', 0, 'sup']],
];
const TABLAP = [   // la vuelta Pesadilla: rivales mucho mejores, otro orden y una regla en cada prueba
  [['caza', 1, 'embes', 'turbo+cuello'], ['solo', 4, 'canon', 'xxl+embudo'], ['resiste', 0, 'canon', 'turbo'], ['patata', 0, 'embes', 'patin'], ['demolicion', 0, 'limite', 'corta'], ['jefe', 0, 'sup', 'corta']],
  [['equipo', 5, 'canon', 'xxl+cuello'], ['patata', 2, 'pases', 'turbo'], ['solo', 0, 'limite', 'turbo+embudo'], ['demolicion', 0, 'canon', 'luna'], ['caza', 4, 'armas', 'luna'], ['jefe', 0, 'espalda', 'xxl']],
  [['duelo', 1, 'sup', 'corta+cuello'], ['resiste', 0, 'canon', 'patin'], ['caza', 3, 'sup', 'xxl+embudo'], ['patata', 5, 'embes', 'luna'], ['equipo', 2, 'canon', 'doble+turbo+pilares'], ['jefe', 0, 'sup', 'turbo']],
  [['demolicion', 0, 'sup', 'luna'], ['caza', 5, 'embes', 'patin+embudo'], ['equipo', 4, 'armas', 'turbo+cuello'], ['resiste', 0, 'vuelta', 'luna'], ['solo', 2, 'canon', 'corta+turbo'], ['jefe', 0, 'canon', 'luna']],
  [['duelo', 3, 'canon', 'corta+xxl+pilares'], ['caza', 1, 'embes', 'turbo+embudo'], ['demolicion', 0, 'limite', 'corta'], ['patata', 4, 'pases', 'patin+turbo'], ['solo', 5, 'canon', 'xxl+cuello'], ['jefe', 0, 'espalda', 'corta']],
];
// medido con pruebas/afina.mjs: [nivel del rival o meta de daño, número de la tercera estrella]. Un piloto de nivel medio gana del 93 % al 65 %, bajando poco a poco; en Pesadilla, uno algo mejor, del 67 % al 45 %
const AJ = [[.04, 3], [46, 7], [.71, 6], [-.46, 6], [.03, 2], [.33, 4], [.09, 3], [.97, 4], [-.46, 4], [46, 4], [.83, 1], [.06, 3], [51, 1], [.03, 1], [.98, 1], [-.02, 1], [-.34, 6], [.6, 9], [.56, 7], [.09, 2], [-.42, 5], [.05, 4], [1, 2], [1.2, 3], [.04, 1], [.43, 4], [51, 4], [.83, 1], [.04, 1], [1.6, 2], [.29, 4], [.22, 4], [-.15, 7], [1.07, 1], [68, 3], [1.42, 4], [.22, 3], [.83, 7], [.04, 1], [51, 6], [.83, 1], [.64, 3], [.22, 2], [-.23, 6], [.83, 3], [.83, 2], [.07, 3], [2.67, 4], [161, 3], [1.03, 4], [.28, 2], [-.21, 6], [.31, 4], [2.2, 6], [.27, 3], [.83, 3], [114, 3], [1.08, 6], [.46, 3], [.3, 4]];
const fila = (k, i, pes) => { const [modo, rival, e, regla] = (pes ? TABLAP : TABLA)[k][i], id = k * 6 + i + (pes ? 30 : 0), [aj, m3] = AJ[id]; return { id, estadio: k, i, modo, rival, e: [e, m3], regla, n: modo === 'demolicion' ? .1 + .12 * k + (pes ? .3 : 0) : aj, meta: modo === 'demolicion' ? aj : modo === 'caza' ? 3 + (k > 1 ? 1 : 0) + (pes ? 1 : 0) : undefined, cor: modo === 'patata' ? 4 : undefined, rivales: modo === 'patata' ? 2 + (k > 1 || pes ? 1 : 0) : modo === 'caza' ? 2 + (k > 2 || pes ? 1 : 0) : undefined, pes: pes ? 1 : 0 }; };
export const LIGA = [0, 1].flatMap(p => ESTADIOS.flatMap((_, k) => TABLA[k].map((_, i) => fila(k, i, p))));
export const partida = m => ({ modo: m.modo, estadio: m.estadio, nivel: m.n, meta: m.meta, rivales: m.rivales, rival: m.rival, regla: m.regla, pes: m.pes, cor: m.cor });
// Taller: cada coche se mejora con monedas en tres partes de cinco niveles; y sube de nivel jugando
export const TALLER = ['motor', 'golpe', 'blinda'], PRECIO_T = [150, 350, 700, 1200, 2000], NIVELES = 20;
export const xpNivel = x => { let n = 1; while (n < NIVELES && x >= 120 * n) { x -= 120 * n; n++; } return [n, n < NIVELES ? x / (120 * n) : 1]; };
export const mejora = (c, [a, b, d]) => ({ mio: { punta: c.punta * (1 + .014 * a), acel: c.acel * (1 + .03 * a), rec: 1 + .07 * a, masa: c.masa * (1 + .04 * b), bl: 1 + .09 * d }, golpe: 1 + .04 * b, vida: 5 * d });
// Copa: siete pruebas seguidas con dos reglas a la vez y tres vidas. Cambian cada semana; ganar la copa sube de división y la siguiente es más dura
export const COPA = 7, DIVS = 20;
const DOS = { duelo: ['corta+xxl', 'luna+xxl', 'patin+turbo', 'corta+turbo', 'doble+xxl', 'luna+turbo'], caza: ['turbo+xxl', 'luna+turbo', 'patin+turbo', 'doble+corta'], patata: ['luna+turbo', 'patin+turbo', 'luna+patin'], resiste: ['luna+turbo', 'patin+turbo'], demolicion: ['corta+xxl', 'luna+xxl', 'patin+turbo', 'corta+turbo'], jefe: ['turbo+xxl', 'luna+turbo', 'corta+turbo', 'patin+xxl'] };
export function copa(sem, div, azar) {
  const r = azar(sem * 53 + div * 7 + 1), M = ['demolicion', 'resiste', 'patata', 'duelo', 'equipo']; for (let i = 4; i > 0; i--) { const j = r() * (i + 1) | 0; [M[i], M[j]] = [M[j], M[i]]; } const m = [...M.slice(0, 3), r() < .5 ? 'solo' : 'caza', ...M.slice(3), 'jefe'], e0 = r() * 5 | 0;
  return m.map((modo, i) => { const q = Math.min(1.1, -.04 + .046 * (div - 1) + .03 * i), L = DOS[modo] || DOS.duelo, R = L[r() * L.length | 0].split('+'), est = (e0 + i * 2) % 5, regla = (div < 2 && i < 2 ? R.slice(1) : R).filter(k => !(k === 'patin' && est === 1) && !(k === 'doble' && est === 4)).concat(['duelo', 'equipo', 'solo', 'caza'].includes(modo) ? CABE[est][(sem + i) % CABE[est].length] : []).join('+'), corta = R.includes('corta');
    return { modo, estadio: est, regla, rival: r() * 6 | 0, nivel: { resiste: q * .7 - .22, jefe: (est === 1 || est === 4 ? .15 : est === 3 ? 1.9 : 1.3) + q * 1.5, patata: q * .6, solo: q * .8, caza: q * .8 }[modo] ?? q, meta: modo === 'demolicion' ? Math.round((74 + 96 * q) * (corta ? .85 : 1) * (R.includes('xxl') ? 1.2 : 1)) : modo === 'caza' ? 3 + (div > 3 ? 1 : 0) : undefined, rivales: modo === 'patata' ? 3 : modo === 'caza' ? 2 : undefined, cor: modo === 'patata' ? 4 : undefined, semilla: sem * 100 + div * 10 + i + 1 }; });
}
// Tres pruebas propias de cada coche, para sacarle partido a lo que tiene de especial. Se juegan con ese coche aunque no sea tuyo: [modo, estadio, rival, nivel, regla, extras]
export const PRUEBAS = [
  [['duelo', 0, 1, .05], ['demolicion', 2, 0, .3, 'turbo', { meta: 100 }], ['jefe', 0, 0, 2.5]],
  [['caza', 1, 3, 1.25, null, { meta: 3, rivales: 2 }], ['patata', 4, 4, .22, 'turbo', { cor: 3, rivales: 3 }], ['solo', 2, 0, .25, 'turbo']],
  [['caza', 0, 1, 1.25, null, { meta: 3, rivales: 2 }], ['resiste', 3, 0, .22], ['caza', 4, 5, 1.2, 'turbo', { meta: 4, rivales: 3 }]],
  [['duelo', 3, 0, .12, 'turbo'], ['demolicion', 4, 0, .3, 'corta', { meta: 105 }], ['patata', 1, 2, .35, 'patin', { cor: 3, rivales: 3 }]],
  [['resiste', 1, 0, -.05], ['equipo', 2, 3, .2, 'xxl'], ['jefe', 1, 0, .8]],
  [['solo', 4, 1, .02, 'xxl'], ['duelo', 2, 4, .35, 'corta'], ['jefe', 4, 0, 2]],
], PREM_P = [150, 250, 400];
// Sin fin: cada cinco rondas hay un jefe y el orden de modos va cambiando, para que no se repita la misma vuelta
const RSF = [['duelo', 'caza', 'solo', 'patata'], ['resiste', 'duelo', 'caza', 'demolicion'], ['patata', 'solo', 'equipo', 'caza'], ['duelo', 'demolicion', 'resiste', 'solo']], NSF = { duelo: r => -.04 + r * .023, equipo: r => -.04 + r * .023, solo: r => -.04 + r * .014, caza: r => -.12 + r * .055, jefe: r => r * .05, patata: r => -.16 + r * .03, resiste: r => -.36 + r * .03, demolicion: () => .3 };
export function rondaSF(r) {
  const b = Math.floor((r - 1) / 5), k = (r - 1) % 5, modo = k === 4 ? 'jefe' : RSF[b % 4][k];
  return { modo, estadio: k === 4 ? b % 5 : (k + Math.floor(r / 5)) % 5, meta: modo === 'caza' ? 3 + Math.min(3, r / 10 | 0) : modo === 'demolicion' ? Math.round(40 + r * 3) : undefined, rivales: 2, nivel: Math.min(1.1, NSF[modo](r)), tiempo: { jefe: 100, caza: 80, demolicion: 75, patata: undefined }[modo] ?? (modo === 'patata' ? undefined : 60), rival: r % 6, regla: r > 5 && r % 2 && modo !== 'resiste' ? ['corta', 'xxl', 'luna', 'turbo', 'patin'][r * 3 % 5] : null, vidas: r > 10 && (modo === 'duelo' || modo === 'equipo') ? [100, 100 + (r - 10) * 9] : null };
}
export const ABRE = [0, 9, 21, 34, 48];   // estrellas para abrir cada estadio
export const RACHA = [100, 150, 200, 250, 300, 400, 600];   // premio de cada día seguido; el séptimo trae además una pintura que no se vende
export const ENCARGOS = [['canon', 8], ['plenos', 6], ['ko', 3], ['sup', 3], ['limite', 2], ['embes', 4], ['armas', 6], ['gana', 3], ['toques', 40]];
export const METAS = [['ko', 40], ['canon', 80], ['plenos', 60], ['gana', 20], ['sup', 30], ['embes', 35], ['armas', 60], ['limite', 15]];   // metas de la semana: tres, largas
export const PRIVA = '';   // página web de privacidad, cuando exista: sale en Ajustes
export const ENLACE = '';   // dirección pública del juego, si la hay: los retos llevan el enlace delante del código
