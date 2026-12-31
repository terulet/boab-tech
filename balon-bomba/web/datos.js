// Todos los números del juego: campo, coches, estadios, armas, misiones y premios.
export const CAMPO = { W: 21, L: 34, RC: 11, GW: 7.5, GF: 4.5 };   // media anchura, media longitud, radio de esquina, media puerta, fondo de puerta

// Cada coche se conduce distinto y tiene una habilidad propia. gan = cuánto cuesta; est = estrellas que hacen falta
export const COCHES = [
  { id: 'bruto',    punta: 26,   acel: 34, giro: 6.2, agarre: 5.6, masa: 1.0,  R: 2.0,  hab: 'canon',   precio: 0 },
  { id: 'avispa',   punta: 28.5, acel: 42, giro: 7.4, agarre: 7.0, masa: .74,  R: 1.85, hab: 'recarga', precio: 400 },
  { id: 'yunque',   punta: 24,   acel: 28, giro: 5.4, agarre: 6.4, masa: 1.55, R: 2.15, hab: 'roca',    precio: 900 },
  { id: 'cometa',   punta: 30,   acel: 38, giro: 6.0, agarre: 5.2, masa: .9,   R: 1.95, hab: 'turbo',   precio: 1600 },
  { id: 'topadora', punta: 25,   acel: 32, giro: 6.0, agarre: 7.4, masa: 1.25, R: 2.35, hab: 'pala',    precio: 2600 },
  { id: 'tiburon',  punta: 28,   acel: 38, giro: 6.8, agarre: 6.0, masa: 1.05, R: 2.0,  hab: 'armas',   precio: 4200 },
];
export const PINTURAS = [
  { id: 'azul', c: 0x1470ff, precio: 0 }, { id: 'naranja', c: 0xff6a00, precio: 0 }, { id: 'lima', c: 0x7be000, precio: 150 }, { id: 'rosa', c: 0xff2d8a, precio: 150 }, { id: 'turquesa', c: 0x00c9b7, precio: 250 },
  { id: 'amarillo', c: 0xffc400, precio: 250 }, { id: 'morado', c: 0x7a35ff, precio: 400 }, { id: 'blanco', c: 0xe8ecf2, precio: 400 }, { id: 'negro', c: 0x15171c, precio: 700 }, { id: 'oro', c: 0xd99a1c, precio: 1500 },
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

// Liga: 5 estadios x 6 pruebas. n = nivel del rival (0 a 1). e = reto de la tercera estrella: [dato, mínimo]
const F = (n, k) => [
  { modo: 'duelo', n, e: ['canon', 2] },
  { modo: 'demolicion', n, meta: [90, 70, 105, 110, 110][k], e: ['danoMin', [140, 105, 150, 165, 160][k]] },
  { modo: 'patata', n: n * .7, rivales: 2 + (k > 1), e: ['pases', 3] },
  { modo: 'resiste', n, e: ['vuelta', 2] },
  { modo: 'equipo', n: Math.min(1, n + .12), e: ['armas', 3] },
  { modo: 'jefe', n: n + .1, e: ['espalda', 2] },
];
export const LIGA = ESTADIOS.flatMap((_, k) => F([.08, .26, .42, .58, .72][k], k).map((m, i) => ({ ...m, n: m.n * (m.modo === 'equipo' ? .8 : m.modo === 'patata' ? .55 : 1), estadio: k, i, id: k * 6 + i })));
export const ABRE = [0, 7, 17, 28, 40];   // estrellas para abrir cada estadio
