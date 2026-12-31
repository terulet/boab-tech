// Todos los números del juego: campo, coches, estadios, armas, misiones y premios.
export const CAMPO = { W: 21, L: 34, RC: 11, GW: 7.5, GF: 4.5 };   // media anchura, media longitud, radio de esquina, media puerta, fondo de puerta

// Cada coche se conduce distinto y tiene una habilidad propia. gan = cuánto cuesta; est = estrellas que hacen falta
export const COCHES = [
  { id: 'bruto',    punta: 26,   acel: 34, giro: 6.2, agarre: 5.6, masa: 1.0,  R: 2.0,  hab: 'canon',   precio: 0 },
  { id: 'avispa',   punta: 28,   acel: 56, giro: 8.8, agarre: 9.0, masa: .72,  R: 1.75, hab: 'recarga', precio: 400 },   // ligera: gira en el sitio y frena en seco, pero la empujan
  { id: 'yunque',   punta: 22.5, acel: 24, giro: 4.7, agarre: 6.2, masa: 2.1,  R: 2.25, hab: 'roca',    precio: 1200 },   // lento de arrancar; lanzado arrolla sin turbo
  { id: 'cometa',   punta: 33,   acel: 40, giro: 5.8, agarre: 4, masa: .95,  R: 1.95, hab: 'turbo',   precio: 3000 },  // el más rápido: derrapa largo
  { id: 'topadora', punta: 22.5, acel: 32, giro: 5.4, agarre: 9.0, masa: 1.35, R: 2.35, hab: 'pala',    precio: 6000 },  // no derrapa: lleva la bomba pegada a la pala
  { id: 'tiburon',  punta: 29,   acel: 42, giro: 7.0, agarre: 5.6, masa: 1.05, R: 2.0,  hab: 'armas',   precio: 10000 },
];
export const PINTURAS = [
  { id: 'azul', c: 0x1470ff, precio: 0 }, { id: 'naranja', c: 0xff6a00, precio: 0 }, { id: 'lima', c: 0x7be000, precio: 150 }, { id: 'rosa', c: 0xff2d8a, precio: 150 }, { id: 'turquesa', c: 0x00c9b7, precio: 250 },
  { id: 'amarillo', c: 0xffc400, precio: 250 }, { id: 'morado', c: 0x7a35ff, precio: 400 }, { id: 'blanco', c: 0xe8ecf2, precio: 400 }, { id: 'negro', c: 0x15171c, precio: 700 }, { id: 'oro', c: 0xd99a1c, precio: 1500 }, { id: 'cromo', c: 0xc9d4e0, precio: 0, reto: 'racha' }, { id: 'lava', c: 0xc2200a, precio: 0, reto: 'pesadilla' }, { id: 'esmeralda', c: 0x00a060, precio: 0, reto: 'copa' }, { id: 'zafiro', c: 0x1c2fa8, precio: 0, reto: 'copa15' }, { id: 'leyenda', c: 0xffb35c, precio: 0, reto: 'copa20' },
  ...[0x3fd0ff, 0x6b3a1c, 0xff8fc8, 0xb8ff3a, 0x2a3f8f, 0xffe9a8, 0x00ffb0, 0x8c4bff, 0x9aa4ae, 0x0b6c54, 0xff7a4a, 0xd6c2ff].map((c, i) => ({ id: 't' + i, c, precio: 0, reto: 'temp', temp: i })),   // una pintura distinta cada temporada de cuatro semanas
];
export const ROJO = 0xff2a1a;
export const ESTELAS = [{ id: 'fuego', precio: 0, c: [6, 2, .4] }, { id: 'hielo', precio: 300, c: [.5, 2.6, 6] }, { id: 'veneno', precio: 500, c: [1.2, 6, .5] }, { id: 'neon', precio: 800, c: [6, .5, 4.5] }, { id: 'arcoiris', precio: 1800, c: null }, { id: 'campeon', precio: 0, reto: 'copa10', c: [6, 4.2, 1.2] }];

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
  [['duelo', 1, 'canon'], ['demolicion', 0, 'canon'], ['patata', 3, 'pases'], ['resiste', 0, 'vuelta'], ['equipo', 5, 'armas'], ['jefe', 0, 'espalda']],
  [['duelo', 2, 'canon'], ['caza', 3, 'embes'], ['resiste', 0, 'canon'], ['demolicion', 0, 'mejorCombo', 'xxl'], ['patata', 1, 'embes', 'luna'], ['jefe', 0, 'sup']],
  [['demolicion', 0, 'limite', 'turbo'], ['solo', 5, 'portal'], ['caza', 4, 'armas', 'turbo'], ['equipo', 3, 'ko', 'doble'], ['resiste', 0, 'vuelta'], ['jefe', 0, 'canon']],
  [['patata', 4, 'pases', 'turbo'], ['duelo', 3, 'limite', 'corta'], ['resiste', 0, 'vuelta', 'luna'], ['solo', 1, 'canon', 'xxl'], ['caza', 0, 'sup'], ['jefe', 0, 'espalda']],
  [['equipo', 4, 'plenos', 'xxl'], ['caza', 2, 'embes'], ['demolicion', 0, 'mejorCombo'], ['patata', 5, 'embes', 'patin'], ['solo', 3, 'limite', 'corta'], ['jefe', 0, 'sup']],
];
const TABLAP = [   // la vuelta Pesadilla: rivales mucho mejores, otro orden y una regla en cada prueba
  [['caza', 1, 'embes', 'turbo'], ['solo', 4, 'canon', 'xxl'], ['resiste', 0, 'canon', 'turbo'], ['patata', 0, 'embes', 'patin'], ['demolicion', 0, 'limite', 'corta'], ['jefe', 0, 'sup', 'corta']],
  [['equipo', 5, 'canon', 'xxl'], ['patata', 2, 'pases', 'turbo'], ['solo', 0, 'limite', 'turbo'], ['demolicion', 0, 'canon', 'luna'], ['caza', 4, 'armas', 'luna'], ['jefe', 0, 'espalda', 'xxl']],
  [['duelo', 1, 'sup', 'corta'], ['resiste', 0, 'canon', 'patin'], ['caza', 3, 'sup', 'xxl'], ['patata', 5, 'embes', 'luna'], ['equipo', 2, 'canon', 'doble+turbo'], ['jefe', 0, 'sup', 'turbo']],
  [['demolicion', 0, 'sup', 'luna'], ['caza', 5, 'embes', 'patin'], ['equipo', 4, 'armas', 'turbo'], ['resiste', 0, 'vuelta', 'luna'], ['solo', 2, 'canon', 'corta+turbo'], ['jefe', 0, 'canon', 'luna']],
  [['duelo', 3, 'canon', 'corta+xxl'], ['caza', 1, 'embes', 'turbo'], ['demolicion', 0, 'limite', 'corta'], ['patata', 4, 'pases', 'patin+turbo'], ['solo', 5, 'canon', 'xxl'], ['jefe', 0, 'espalda', 'corta']],
];
// medido con pruebas/afina.mjs: [nivel del rival o meta de daño, número de la tercera estrella]. Un piloto de nivel medio gana del 93 % al 65 %, bajando poco a poco; en Pesadilla, uno algo mejor, del 67 % al 45 %
const AJ = [[.05, 4], [68, 4], [.16, 6], [.34, 6], [.05, 3], [1.31, 2], [.05, 4], [.56, 4], [.06, 5], [114, 3], [.04, 2], [.04, 3], [103, 1], [.07, 1], [.56, 2], [.13, 1], [.5, 5], [1.96, 9], [.03, 7], [.56, 2], [.38, 5], [.29, 3], [.56, 2], [1.96, 2], [.29, 2], [.05, 5], [138, 4], [.05, 3], [.09, 1], [.06, 2], [.03, 5], [.43, 4], [.95, 8], [.09, 3], [178, 3], [2.46, 4], [.76, 3], [.29, 6], [.49, 1], [114, 5], [.71, 1], [.5, 2], [.83, 2], [.44, 6], [.7, 3], [.49, 3], [.97, 3], [2.44, 4], [184, 2], [.83, 4], [.56, 2], [.67, 5], [.83, 4], [1.96, 6], [1.07, 2], [.09, 6], [161, 2], [.29, 6], [.97, 3], [.2, 2]];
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
  return m.map((modo, i) => { const q = Math.min(1.15, .08 + .07 * (div - 1) + .035 * i), L = DOS[modo] || DOS.duelo, R = L[r() * L.length | 0].split('+'), est = (e0 + i * 2) % 5, regla = (div < 2 && i < 2 ? R.slice(1) : R).filter(k => !(k === 'patin' && est === 1) && !(k === 'doble' && est === 4)).join('+'), corta = R.includes('corta');
    return { modo, estadio: est, regla, rival: r() * 6 | 0, nivel: { resiste: q * 1.1, jefe: (est === 1 || est === 4 ? .1 : .8) + q * 1.5, patata: q * .6, solo: q * .8, caza: q * .8 }[modo] ?? q, meta: modo === 'demolicion' ? Math.round((70 + 95 * q) * (corta ? .85 : 1) * (R.includes('xxl') ? 1.2 : 1)) : modo === 'caza' ? 3 + (div > 3 ? 1 : 0) : undefined, rivales: modo === 'patata' ? 3 : modo === 'caza' ? 2 : undefined, cor: modo === 'patata' ? 4 : undefined, semilla: sem * 100 + div * 10 + i + 1 }; });
}
export const ABRE = [0, 7, 17, 28, 40];   // estrellas para abrir cada estadio
export const RACHA = [100, 150, 200, 250, 300, 400, 600];   // premio de cada día seguido; el séptimo trae además una pintura que no se vende
export const ENCARGOS = [['canon', 8], ['plenos', 6], ['ko', 3], ['sup', 3], ['limite', 2], ['embes', 4], ['armas', 6], ['gana', 3], ['toques', 40]];
