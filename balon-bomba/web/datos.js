// Todos los números del juego: campo, coches, estadios, armas, misiones y premios.
export const CAMPO = { W: 21, L: 34, RC: 11, GW: 7.5, GF: 4.5 };   // media anchura, media longitud, radio de esquina, media puerta, fondo de puerta

// Cada coche se conduce distinto y tiene una habilidad propia. gan = cuánto cuesta; est = estrellas que hacen falta
export const COCHES = [
  { id: 'bruto',    punta: 26,   acel: 34, giro: 6.2, agarre: 5.6, masa: 1.0,  R: 2.0,  hab: 'canon',   precio: 0 },
  { id: 'avispa',   punta: 29, acel: 44, giro: 7.4, agarre: 7.4, masa: .86,  R: 1.85, hab: 'recarga', precio: 400 },
  { id: 'yunque',   punta: 24,   acel: 28, giro: 5.4, agarre: 6.4, masa: 1.55, R: 2.15, hab: 'roca',    precio: 900 },
  { id: 'cometa',   punta: 30,   acel: 38, giro: 6.0, agarre: 5.2, masa: .9,   R: 1.95, hab: 'turbo',   precio: 1600 },
  { id: 'topadora', punta: 25,   acel: 32, giro: 6.0, agarre: 7.4, masa: 1.25, R: 2.35, hab: 'pala',    precio: 2600 },
  { id: 'tiburon',  punta: 28,   acel: 38, giro: 6.8, agarre: 6.0, masa: 1.05, R: 2.0,  hab: 'armas',   precio: 4200 },
];
export const PINTURAS = [
  { id: 'azul', c: 0x1470ff, precio: 0 }, { id: 'naranja', c: 0xff6a00, precio: 0 }, { id: 'lima', c: 0x7be000, precio: 150 }, { id: 'rosa', c: 0xff2d8a, precio: 150 }, { id: 'turquesa', c: 0x00c9b7, precio: 250 },
  { id: 'amarillo', c: 0xffc400, precio: 250 }, { id: 'morado', c: 0x7a35ff, precio: 400 }, { id: 'blanco', c: 0xe8ecf2, precio: 400 }, { id: 'negro', c: 0x15171c, precio: 700 }, { id: 'oro', c: 0xd99a1c, precio: 1500 }, { id: 'cromo', c: 0xc9d4e0, precio: 0, reto: 'racha' }, { id: 'lava', c: 0xc2200a, precio: 0, reto: 'pesadilla' },
];
export const ROJO = 0xff2a1a;
export const ESTELAS = [{ id: 'fuego', precio: 0, c: [6, 2, .4] }, { id: 'hielo', precio: 300, c: [.5, 2.6, 6] }, { id: 'veneno', precio: 500, c: [1.2, 6, .5] }, { id: 'neon', precio: 800, c: [6, .5, 4.5] }, { id: 'arcoiris', precio: 1800, c: null }];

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
const NIV = [.08, .26, .42, .58, .72], META = [90, 78, 108, 112, 120];
const TABLA = [
  [['duelo', 1, 'canon', 2], ['demolicion', 0, 'canon', 3], ['patata', 3, 'pases', 3], ['resiste', 0, 'vuelta', 2], ['equipo', 5, 'armas', 3], ['jefe', 0, 'espalda', 2]],
  [['duelo', 2, 'ko', 1], ['demolicion', 0, 'mejorCombo', 3, 'xxl'], ['patata', 1, 'embes', 2], ['resiste', 0, 'salvadas', 1], ['equipo', 0, 'limite', 1], ['jefe', 0, 'sup', 2]],
  [['duelo', 5, 'portal', 1], ['demolicion', 0, 'limite', 1, 'turbo'], ['patata', 0, 'pases', 4], ['resiste', 0, 'vuelta', 3, 'turbo'], ['equipo', 3, 'ko', 1], ['jefe', 0, 'canon', 3]],
  [['duelo', 3, 'limite', 1, 'corta'], ['demolicion', 0, 'canon', 4], ['patata', 4, 'pases', 4, 'luna'], ['resiste', 0, 'vuelta', 3], ['equipo', 4, 'plenos', 2, 'xxl'], ['jefe', 0, 'espalda', 2]],
  [['duelo', 4, 'limite', 2], ['demolicion', 0, 'mejorCombo', 4], ['patata', 2, 'embes', 3, 'turbo'], ['resiste', 0, 'vuelta', 3], ['equipo', 1, 'limite', 2, 'corta'], ['jefe', 0, 'sup', 2]],
];
const NM = { duelo: 0, demolicion: 0, patata: 0, resiste: 0, equipo: .12, jefe: .1 }, KM = { patata: .385, equipo: .8 };
const fila = (k, i, pes) => { const [modo, rival, e, m, regla] = TABLA[k][i], n = NIV[k] + (pes ? .3 : 0); return { id: k * 6 + i + (pes ? 30 : 0), estadio: k, i, modo, rival, e: [e, m], regla: pes ? PES[modo][k] : regla, n: Math.min(1.05, (n + NM[modo]) * (KM[modo] || 1)), meta: modo === 'demolicion' ? META[k] + (pes ? 25 : 0) : undefined, rivales: modo === 'patata' ? 2 + (k > 1 || pes ? 1 : 0) : undefined, pes: pes ? 1 : 0 }; };
const PES = { duelo: ['corta', 'xxl', 'turbo', 'patin', 'luna'], demolicion: ['xxl', 'turbo', 'luna', 'corta', 'turbo'], patata: ['turbo', 'luna', 'patin', 'turbo', 'patin'], resiste: ['turbo', 'luna', 'patin', 'turbo', 'luna'], equipo: ['doble', 'corta', 'xxl', 'turbo', 'patin'], jefe: ['corta', 'xxl', 'turbo', 'luna', 'corta'] };   // la vuelta Pesadilla: rivales mucho mejores y otra regla en cada prueba
export const LIGA = [0, 1].flatMap(p => ESTADIOS.flatMap((_, k) => TABLA[k].map((_, i) => fila(k, i, p))));
export const partida = m => ({ modo: m.modo, estadio: m.estadio, nivel: m.n, meta: m.meta, rivales: m.rivales, rival: m.rival, regla: m.regla });
export const ABRE = [0, 7, 17, 28, 40];   // estrellas para abrir cada estadio
export const RACHA = [100, 150, 200, 250, 300, 400, 600];   // premio de cada día seguido; el séptimo trae además una pintura que no se vende
export const ENCARGOS = [['canon', 8], ['plenos', 6], ['ko', 3], ['sup', 3], ['limite', 2], ['embes', 4], ['armas', 6], ['gana', 3], ['toques', 40]];
