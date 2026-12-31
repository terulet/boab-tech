"use strict";
/**
 * Estilos: rehace un modelo ya terminado con formas sencillas, sin preguntar nada a la IA.
 *   lowpoly    pocas caras planas, cada una de un color liso, con una paleta pequeña
 *   voxel      cubos iguales
 *   ladrillos  ladrillos de juguete con sus tetones, trabados entre capas
 * Conserva las piezas móviles, los cristales, las luces y qué pieza del plano es cada cara. El modelo entra y sale en los
 * ejes finales: y hacia arriba, apoyado en el suelo.
 */
function crearEstilos(F, A) {
  const { lim } = F, INF = Infinity, azar = (a, b, c) => { let h = Math.imul(a + 11, 0x9E3779B1) ^ Math.imul(b + 7, 0x85EBCA6B) ^ Math.imul(c + 3, 0xC2B2AE35); h = Math.imul(h ^ h >>> 15, 0x2C1B3C6D); return ((h ^ h >>> 13) >>> 0) / 4294967296; };

  /* ───── Colores ───── */

  const LIN = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
  /** Color en OKLab, donde la distancia se parece a la que nota el ojo. */
  function ojo(r, g, b) {
    r = LIN[lim(r, 0, 255) | 0]; g = LIN[lim(g, 0, 255) | 0]; b = LIN[lim(b, 0, 255) | 0];
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
  }
  const lejos = (a, b) => (a[0] - b[0]) ** 2 * .8 + (a[1] - b[1]) ** 2 * 1.6 + (a[2] - b[2]) ** 2 * 1.6 + (a[3] - b[3]) ** 2 * .05;

  /** Cuenta los colores del modelo, con lo que ocupa cada uno, y los reduce a unos pocos sin perder los pequeños que destacan. */
  function crearPaleta(cuantos) {
    const B = new Map();
    const llave = (r, g, b, met) => (r >> 3) << 12 | (g >> 3) << 7 | (b >> 3) << 2 | (met > .75 ? 3 : met > .5 ? 2 : met > .25 ? 1 : 0);
    const P = {
      colores: [], cual: null,
      suma(r, g, b, met, rug, w) { const k = llave(r, g, b, met); let c = B.get(k); if (!c) B.set(k, c = [0, 0, 0, 0, 0, 0]); c[0] += r * w; c[1] += g * w; c[2] += b * w; c[3] += met * w; c[4] += rug * w; c[5] += w; },
      cierra() {
        const L = [...B].map(([k, c]) => { const w = c[5], v = c.slice(0, 5).map(x => x / w); return { k, v, o: [...ojo(v[0], v[1], v[2]), v[3]], w, p: Math.pow(w, .4), d: INF, n: 0 }; }); if (!L.length) L.push({ k: 0, v: [150, 150, 150, 0, .7], o: [...ojo(150, 150, 150), 0], w: 1, p: 1, d: INF, n: 0 });
        const C = [L.reduce((a, b) => b.w > a.w ? b : a).o.slice()];
        for (;;) { let m = null, v = 0; const c = C[C.length - 1]; for (const l of L) { l.d = Math.min(l.d, lejos(l.o, c)); const q = l.d * Math.pow(l.w, .35); if (q > v) { v = q; m = l; } } if (C.length >= cuantos || !m || m.d < .0011) break; C.push(m.o.slice()); }
        for (let i = 0; i < 5; i++) { const S = C.map(() => [0, 0, 0, 0, 0]); for (const l of L) { let d = INF; C.forEach((c, n) => { const q = lejos(l.o, c); if (q < d) { d = q; l.n = n; } }); const s = S[l.n]; for (let e = 0; e < 4; e++) s[e] += l.o[e] * l.p; s[4] += l.p; } S.forEach((s, n) => { if (s[4]) C[n] = s.slice(0, 4).map(x => x / s[4]); }); }
        // el color de cada grupo es la media de los suyos, tirando hacia los más vivos
        P.colores = C.map((_, n) => { const m = [0, 0, 0, 0, 0]; let t = 0; for (const l of L) if (l.n === n) { const w = l.w * (.25 + Math.hypot(l.o[1], l.o[2]) * 4); t += w; for (let e = 0; e < 5; e++) m[e] += l.v[e] * w; } return t ? m.map(x => x / t) : [150, 150, 150, 0, .7]; });
        const T = new Map(L.map(l => [l.k, l.n])); P.cual = (r, g, b, met) => { const k = llave(r, g, b, met); let n = T.get(k); if (n === undefined) { const o = [...ojo(r, g, b), met]; let d = INF; C.forEach((c, i) => { const q = lejos(o, c); if (q < d) { d = q; n = i; } }); T.set(k, n); } return n; };
        return P;
      }
    };
    return P;
  }

  /** Recorre la superficie a pasos, con el color del metal aclarado: brilla porque refleja, y a secas sale muy oscuro. f(x, y, z, nx, ny, nz, r, g, b, sombra, rugosidad, metal, área, pieza, grupo) */
  function recorrer(m, paso, f) {
    const P = m.pos, U = m.uv, I = m.idx, T = m.tex, R = m.mr;
    m.grupos.forEach((k, gi) => { for (let i = k.desde; i < k.desde + k.n; i += 3) {
      const a = I[i], b = I[i + 1], c = I[i + 2], ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], ux = P[b * 3] - ax, uy = P[b * 3 + 1] - ay, uz = P[b * 3 + 2] - az, vx = P[c * 3] - ax, vy = P[c * 3 + 1] - ay, vz = P[c * 3 + 2] - az;
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.sqrt(nx * nx + ny * ny + nz * nz); if (l < 1e-9) continue; nx /= l; ny /= l; nz /= l;
      const s = lim(Math.ceil(Math.sqrt(Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, (ux - vx) ** 2 + (uy - vy) ** 2 + (uz - vz) ** 2)) / paso), 1, 90), area = l / 2 / s / s, q = 1 / (3 * s);
      for (let y = 0; y < s; y++) for (let x = 0; x < 2 * (s - y) - 1; x++) {
        const alto = x & 1, p = ((x >> 1) * 3 + (alto ? 2 : 1)) * q, r = (y * 3 + (alto ? 2 : 1)) * q, w = 1 - p - r, tu = U[a * 2] * w + U[b * 2] * p + U[c * 2] * r, tv = U[a * 2 + 1] * w + U[b * 2 + 1] * p + U[c * 2 + 1] * r;
        const o = (lim(tv * m.th | 0, 0, m.th - 1) * m.tw + lim(tu * m.tw | 0, 0, m.tw - 1)) * 4, h = (lim(tv * m.nh | 0, 0, m.nh - 1) * m.nw + lim(tu * m.nw | 0, 0, m.nw - 1)) * 4;
        const met = R[h + 2] / 255, luz = met < .1 ? 1 : Math.min(1 + .42 * met, Math.max(1, 238 / (Math.max(T[o], T[o + 1], T[o + 2]) || 1))); f(ax + ux * p + vx * r, ay + uy * p + vy * r, az + uz * p + vz * r, nx, ny, nz, T[o] * luz | 0, T[o + 1] * luz | 0, T[o + 2] * luz | 0, R[h] / 255, R[h + 1] / 255, met, area, m.pz[a], gi);
      }
    } });
  }
  const listo = m => ({ pos: Float32Array.from(m.pos), nor: Float32Array.from(m.nor), uv: Float32Array.from(m.uv), tan: Float32Array.from(m.tan), idx: Uint32Array.from(m.idx), pz: Uint16Array.from(m.pz), tex: m.tex, nrm: m.nrm, mr: m.mr, tw: m.w, th: m.h, nw: m.w, nh: m.h, grupos: m.grupos, error: 0, densidad: 1 });

  /* ───── Low poly ───── */

  /** Una copia de la pieza, k veces mayor alrededor de su centro. */
  function agrandar(p, k) {
    const K = p.caja, c = [0, 1, 2].map(e => (K[e] + K[e + 3]) / 2), d = p.d; return { ...p, A: p.A.map(v => v * k), t: p.t.map((v, e) => c[e] + (v - c[e]) * k), caja: K.map((v, i) => c[i % 3] + (v - c[i % 3]) * k), d: (x, y, z) => k * d(c[0] + (x - c[0]) / k, c[1] + (y - c[1]) / k, c[2] + (z - c[2]) / k) };
  }
  /**
   * Deja las piezas que caben en tan pocas caras: de lo repartido a puñados (musgo, tacos, remaches), unas cuantas y más gordas;
   * después se quitan las más pequeñas. Se quedan siempre las luces y lo que pide detalle, como los ojos.
   */
  function aligerar(partes, quiero) {
    const lado = p => Math.max(p.caja[3] - p.caja[0], p.caja[4] - p.caja[1], p.caja[5] - p.caja[2]), S = partes.filter(p => !p.resta), tam = Math.max(...[0, 1, 2].map(e => Math.max(...S.map(p => p.caja[e + 3])) - Math.min(...S.map(p => p.caja[e])))), caras = new Map();
    const coste = p => { let n = caras.get(p.de); if (n === undefined) { n = 150; try { if (p.una.malla) n = F.soldar(p.una.malla(tam * .012)).tri.length / 3; } catch {} caras.set(p.de, n); } return n; }, total = L => L.reduce((s, p) => s + (p.resta ? 0 : coste(p)), 0);
    let L = partes, T = total(L); if (T <= quiero) return L; const copias = new Map(); for (const p of L) copias.set(p.de, (copias.get(p.de) || 0) + 1);
    const f = lim(quiero / T, .28, 1), k = Math.min(1.75, Math.pow(f, -.5)), puesto = new Map(); L = L.flatMap(p => { if (p.resta || copias.get(p.de) < 9 || lado(p) > tam * (p.def.esparce ? .16 : .035) || p.def.luz === true) return [p]; const i = puesto.get(p.de) || 0; puesto.set(p.de, i + 1); return Math.floor(i * f) === Math.floor((i - 1) * f) ? [] : [agrandar(p, k)]; });
    T = total(L); const fijo = p => p.resta || p.def.luz === true || p.detalle > 2, orden = L.filter(p => !fijo(p)).sort((a, b) => lado(a) ** 2 / coste(a) - lado(b) ** 2 / coste(b)), fuera = new Set(); for (const p of orden) { if (T <= quiero * 1.1) break; if (lado(p) > tam * .055) continue; fuera.add(p); T -= coste(p); }
    return L.filter(p => !fuera.has(p));
  }
  /**
   * Prepara las piezas para verse con pocas caras: los cables y varillas engordan hasta notarse, y lo duro o fino no se funde con
   * nada, porque al simplificar una malla fundida lo delgado desaparece.
   */
  function robustecer(partes) {
    const S = partes.filter(p => !p.resta), tam = Math.max(...[0, 1, 2].map(e => Math.max(...S.map(p => p.caja[e + 3])) - Math.min(...S.map(p => p.caja[e])))), min = tam * .0072, gordas = new Map(), lados = p => [0, 1, 2].map(e => p.caja[e + 3] - p.caja[e]).sort((a, b) => a - b);
    return partes.map(p => {
      if (p.resta) return p; const D = p.def; let q = p;
      if (D.tipo === "tubo" && Array.isArray(D.puntos) && !D.rx && !D.ry && !D.rz) { const r = D.puntos.map(k => F.num(k && k[3], F.num(D.r, 8))), R = Math.max(...r); if (R < min) { let u = gordas.get(p.de); if (u === undefined) { try { u = F.forma({ ...D, puntos: D.puntos.map((k, i) => [k[0], k[1], k[2], r[i] * min / R]) }); } catch { u = null; } gordas.set(p.de, u); } if (u) q = { ...p, ...F.copiar(u, p.A, p.t) }; } }
      const cortada = partes.some(o => o.resta && o.orden > p.orden && [0, 1, 2].every(e => o.caja[e] < p.caja[e + 3] && p.caja[e] < o.caja[e + 3])); return { ...q, detalle: Math.max(p.detalle, cortada ? 2 : 1.01), fusion: lados(p)[1] < tam * .045 ? 0 : p.fusion };
    });
  }
  function pocasCaras(m) {
    const n = m.idx.length / 3, suma = new Float64Array(n * 6), P = m.pos, I = m.idx, pal = crearPaleta(56); let t = 0;
    // color medio de cada cara, con algo de su sombra
    const caja = [INF, INF, INF, -INF, -INF, -INF]; for (let i = 0; i < P.length; i++) { const e = i % 3; caja[e] = Math.min(caja[e], P[i]); caja[e + 3] = Math.max(caja[e + 3], P[i]); } const tam = Math.max(caja[3] - caja[0], caja[4] - caja[1], caja[5] - caja[2]);
    const uno = { ...m, grupos: [{ desde: 0, n: 3 }] }; for (t = 0; t < n; t++) { uno.grupos[0].desde = t * 3; recorrer(uno, tam / 130, (x, y, z, a, b, c, r, g, l, ao, rug, met, area) => { const w = .62 + .38 * ao, o = t * 6; suma[o] += r * w * area; suma[o + 1] += g * w * area; suma[o + 2] += l * w * area; suma[o + 3] += met * area; suma[o + 4] += rug * area; suma[o + 5] += area; }); }
    for (t = 0; t < n; t++) { const o = t * 6, w = suma[o + 5]; if (w) pal.suma(suma[o] / w | 0, suma[o + 1] / w | 0, suma[o + 2] / w | 0, suma[o + 3] / w, suma[o + 4] / w, w); } pal.cierra();
    const L = 8, lado = 16, W = L * lado, tex = new Uint8ClampedArray(W * W * 4), nrm = new Uint8ClampedArray(W * W * 4), mr = new Uint8ClampedArray(W * W * 4);
    for (let q = 0; q < W * W; q++) { const c = pal.colores[Math.min(pal.colores.length - 1, (q / W / lado | 0) * L + (q % W / lado | 0))], o = q * 4; tex.set([c[0], c[1], c[2], 255], o); nrm.set([128, 128, 255, 255], o); mr.set([255, 255 * lim(c[4] * .5 + .4, .3, 1), 255 * c[3] * .55, 255], o); }
    const s = { pos: [], nor: [], uv: [], tan: [], idx: [], pz: [], tex, nrm, mr, w: W, h: W, grupos: [] };
    for (const k of m.grupos) {
      const desde = s.idx.length;
      for (let i = k.desde; i < k.desde + k.n; i += 3) {
        t = i / 3; const w = suma[t * 6 + 5]; if (!w) continue; const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], v = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]], N = F.unit(F.cruz(u, v)), T = F.unit(u), o = t * 6, q = pal.cual(suma[o] / w | 0, suma[o + 1] / w | 0, suma[o + 2] / w | 0, suma[o + 3] / w);
        for (const p of [a, b, c]) { s.idx.push(s.pos.length / 3); s.pos.push(P[p], P[p + 1], P[p + 2]); s.nor.push(...N); s.tan.push(...T, 1); s.uv.push((q % L + .5) / L, ((q / L | 0) + .5) / L); s.pz.push(m.pz[p / 3]); }
      }
      if (s.idx.length > desde) s.grupos.push({ ...k, desde, n: s.idx.length - desde });
    }
    return { ...listo(s), cuenta: { caras: s.idx.length / 3, colores: pal.colores.length } };
  }

  /* ───── La rejilla ───── */

  // las seis caras de una celda: hacia dónde mira y sus dos ejes (u × v = mira)
  const CARAS = [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
  /**
   * Convierte el modelo en celdas. talla: celdas en el lado mayor; alto: lo que mide una celda de alto respecto a su ancho.
   * alPlano: de los ejes finales a los del plano, donde se miden las piezas. centro: [x, z] del plano de simetría.
   */
  function cuadricular(m, { partes, alPlano, centro, talla, alto, colores }) {
    const c = [INF, INF, INF, -INF, -INF, -INF]; for (let i = 0; i < m.pos.length; i++) { const e = i % 3; c[e] = Math.min(c[e], m.pos[i]); c[e + 3] = Math.max(c[e + 3], m.pos[i]); }
    const h = Math.max(c[3] - c[0], c[4] - c[1], c[5] - c[2]) / talla, hy = h * alto, pal = crearPaleta(colores), S = [], union = A.rejillaUnion(partes);
    // de los triángulos a medio tapar solo cuenta lo que se ve
    recorrer(m, h * .3, (x, y, z, nx, ny, nz, r, g, b, ao, rug, met, area, pz, gi) => { if (union(...alPlano(x + nx * 2.5, y + ny * 2.5, z + nz * 2.5)) < -.6) return; S.push(x, y, z, nx, ny, nz, r, g, b, ao, met, area, pz, gi); pal.suma(r, g, b, met, rug, area); }); pal.cierra(); const K = 14, ns = S.length / K;
    // la rejilla puede tener una celda o una junta en el centro: lo que mejor caiga con las caras del modelo
    const medio = [0, 2].map(e => { let a = 0, b = 0; for (let i = 0; i < S.length; i += K) { if (Math.abs(S[i + 3 + e]) < .85) continue; const q = (S[i + e] - centro[e / 2]) / h, d = q - Math.round(q), g = q - .5 - Math.round(q - .5), w = S[i + 11]; a += d * d * w; b += g * g * w; } return b < a * .92 ? .5 : 0; });
    const mitad = [0, 2].map(e => Math.ceil(Math.max(c[e + 3] - centro[e / 2], centro[e / 2] - c[e]) / h) + 2), nx = mitad[0] * 2, nz = mitad[1] * 2, ny = Math.ceil(c[4] / hy) + 2, n = nx * ny * nz, x0 = centro[0] - (mitad[0] + medio[0]) * h, z0 = centro[1] - (mitad[1] + medio[1]) * h;
    const lleno = new Int32Array(n).fill(-1), G = { h, hy, nx, ny, nz, x0, z0, lleno, pal, en: (i, j, k) => (k * ny + j) * nx + i, hay: (i, j, k) => i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz ? lleno[(k * ny + j) * nx + i] : -1 }, celda = (x, y, z) => { const i = Math.floor((x - x0) / h), j = Math.floor(y / hy), k = Math.floor((z - z0) / h); return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? -1 : (k * ny + j) * nx + i; };
    // a qué grupo del modelo va cada pieza (lo que se mueve junto y es del mismo tipo)
    const claseDe = p => p.material === "cristal" && p.def.transparente === true ? "cristal" : p.def.luz === true ? "luz" : "", grupoDe = p => { const c = claseDe(p), q = m.grupos.findIndex(g => g.nombre === (p.movil || "") && g.clase === c); return q >= 0 ? q : Math.max(0, m.grupos.findIndex(g => g.nombre === (p.movil || ""))); };
    const suyo = partes.map(grupoDe), deOrden = new Map(partes.map((p, i) => [p.orden, i])), cc = [0, 0, 0];
    // 1. las celdas cuyo centro cae dentro de una pieza, en el orden del plano; lo que vacía, vacía lo de antes
    const caja = p => { const k = p.caja, q = [INF, INF, INF, -INF, -INF, -INF]; for (let i = 0; i < 8; i++) { const v = G.alFinal(k[i & 1 ? 3 : 0], k[i & 2 ? 4 : 1], k[i & 4 ? 5 : 2]); for (let e = 0; e < 3; e++) { q[e] = Math.min(q[e], v[e]); q[e + 3] = Math.max(q[e + 3], v[e]); } } return q; };
    G.alFinal = inversa(alPlano);
    partes.forEach((p, w) => {
      const q = caja(p), i0 = Math.max(0, Math.floor((q[0] - x0) / h)), i1 = Math.min(nx - 1, Math.floor((q[3] - x0) / h)), j0 = Math.max(0, Math.floor(q[1] / hy)), j1 = Math.min(ny - 1, Math.floor(q[4] / hy)), k0 = Math.max(0, Math.floor((q[2] - z0) / h)), k1 = Math.min(nz - 1, Math.floor((q[5] - z0) / h));
      for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const o = (k * ny + j) * nx + i, ya = lleno[o]; if (p.resta ? ya < 0 || (p.con && !p.con.some(n => F.seLlama(partes[ya].nombre, n))) || (partes[ya].movil || "") !== (p.movil || "") : ya >= 0 && claseDe(p) === "cristal") continue;
        const v = alPlano(x0 + (i + .5) * h, (j + .5) * hy, z0 + (k + .5) * h); if (p.d(v[0], v[1], v[2]) < 0) lleno[o] = p.resta ? -1 : ya >= 0 && claseDe(partes[ya]) !== "cristal" && partes[ya].movil && !p.movil ? ya : w;
      }
    });
    // 2. lo fino (radios, cables, paredes): si la superficie no tiene ninguna celda detrás, se pone una
    const dentro = (i, t) => celda(S[i] - S[i + 3] * h * t, S[i + 1] - S[i + 4] * hy * t, S[i + 2] - S[i + 5] * h * t), TOCA = [.02, .25, .5, .75, 1], cubierta = i => { for (const t of TOCA) { const o = dentro(i, t); if (o >= 0 && lleno[o] >= 0) return o; } return -1; }, faltan = new Map();
    for (let q = 0; q < ns; q++) {
      const i = q * K; if (cubierta(i) >= 0) continue; const p = partes[deOrden.get(S[i + 12])]; let o = -1;
      for (const t of [.32, .2, .1, .02]) { const v = alPlano(S[i] - S[i + 3] * h * t, S[i + 1] - S[i + 4] * h * t, S[i + 2] - S[i + 5] * h * t); if (t === .02 || (p && p.d(v[0], v[1], v[2]) < 0)) { o = dentro(i, t); break; } }
      if (o < 0) continue; let f = faltan.get(o); if (!f) faltan.set(o, f = { a: 0, L: [] }); f.a += S[i + 11]; f.L.push(i);
    }
    for (const [o, f] of [...faltan].sort((a, b) => b[1].a - a[1].a)) { let a = 0, i0 = -1; for (const i of f.L) if (cubierta(i) < 0) { a += S[i + 11]; if (i0 < 0) i0 = i; } if (a > h * h * .22) lleno[o] = deOrden.get(S[i0 + 12]) ?? 0; }
    quitarSueltas(G); unirDiagonales(G, o => suyo[lleno[o]]);
    // 3. cada trocito de superficie vota el color de la cara que tiene debajo
    const votos = new Map(), vota = (cara, col, w, pz) => { let v = votos.get(cara); if (!v) votos.set(cara, v = new Map()); const q = v.get(col); if (q) { q[0] += w; if (w > q[2]) { q[1] = pz; q[2] = w; } } else v.set(col, [w, pz, w]); }, sombra = new Map();
    const hacia = CARAS.map(([d]) => (d[2] * ny + d[1]) * nx + d[0]), ORDEN = [.5, .25, .75, 1, .02], visible = (o, d) => { const v = lleno[o + hacia[d]]; return v < 0 || (claseDe(partes[v]) === "cristal" && claseDe(partes[lleno[o]]) !== "cristal") || suyo[v] !== suyo[lleno[o]] && !!(m.grupos[suyo[v]].nombre || m.grupos[suyo[lleno[o]]].nombre); };
    G.visible = visible;
    for (let q = 0; q < ns; q++) {
      const i = q * K; let o = -1; for (const t of ORDEN) { const e = dentro(i, t); if (e >= 0 && lleno[e] >= 0) { o = e; break; } } if (o < 0) continue; const col = pal.cual(S[i + 6], S[i + 7], S[i + 8], S[i + 10]);
      for (let d = 0; d < 6; d++) { const D = CARAS[d][0], g = S[i + 3] * D[0] + S[i + 4] * D[1] + S[i + 5] * D[2]; if (g < .3) continue; let e = o; if (!visible(e, d)) { e += hacia[d]; if (lleno[e] < 0 || !visible(e, d)) continue; } const w = S[i + 11] * g, cara = e * 6 + d; vota(cara, col, w, S[i + 12]); const s = sombra.get(cara) || [0, 0]; s[0] += S[i + 9] * w; s[1] += w; sombra.set(cara, s); }
    }
    // el color de cada cara: el más votado, contando un poco a las vecinas; si nadie la ha visto, el de su celda o el de al lado
    const deCelda = new Map(); for (const [cara, v] of votos) { const o = cara / 6 | 0; let s = deCelda.get(o); if (!s) deCelda.set(o, s = new Map()); for (const [col, q] of v) { const r = s.get(col); if (r) { r[0] += q[0]; } else s.set(col, q.slice()); } }
    G.gana = v => { let m = null, a = -1; for (const [col, q] of v) if (q[0] > a) { a = q[0]; m = [col, q[1], q[0]]; } return m; };
    const base = partes.map(p => { const c = p.color || [150, 150, 150]; return pal.cual(c[0] | 0, c[1] | 0, c[2] | 0, 0); });
    /**
     * Quita el ruido: una cara suelta de otro color dentro de la misma pieza (óxido, roña) sigue a sus vecinas; lo que es de otra
     * pieza (un ojo, un botón) o hace mancha se queda. V: reparto de votos de cada una; vecinas: [[quién, cuánto], ...]. Cambia `lab`.
     */
    G.calmar = (lab, V, due, vecinas, fuerza) => {
      for (let it = 0; it < 4; it++) { let cambios = 0; for (let i = 0; i < lab.length; i++) {
        const t = new Map(V[i]); let W = 0; const L = vecinas[i]; for (const [j, w] of L) if (due[j] === due[i]) W += w; if (!W) continue; for (const [j, w] of L) if (due[j] === due[i]) t.set(lab[j], (t.get(lab[j]) || 0) + fuerza * w / W);
        let m = lab[i], a = -1; for (const [c, w] of t) if (w > a + (c === lab[i] ? -.001 : .001)) { a = w; m = c; } if (m !== lab[i]) { lab[i] = m; cambios++; }
      } if (!cambios) break; }
    };
    /** Color y pieza de cada cara que se ve. caras: números celda * 6 + lado. */
    G.pintarCaras = caras => {
      const num = new Map(caras.map((c, i) => [c, i])), lab = new Int16Array(caras.length), due = new Uint16Array(caras.length), V = [], N = [];
      caras.forEach((cara, i) => {
        const o = cara / 6 | 0, d = cara % 6, v = votos.get(cara), piezas = new Map(); let s = 0; const r = new Map(); if (v) for (const [c, q] of v) { s += q[0]; piezas.set(q[1], (piezas.get(q[1]) || 0) + q[0]); } if (v) for (const [c, q] of v) r.set(c, q[0] / s); V.push(r);
        const [c, p] = G.colorCara(o, d); lab[i] = c; let a = -1; due[i] = p; for (const [n, w] of piezas) if (w > a) { a = w; due[i] = n; }
        const [, u, w] = CARAS[d], a1 = (u[2] * ny + u[1]) * nx + u[0], b1 = (w[2] * ny + w[1]) * nx + w[0], L = []; for (const [e, k] of [[a1, 1], [-a1, 1], [b1, 1], [-b1, 1], [a1 + b1, .6], [a1 - b1, .6], [b1 - a1, .6], [-a1 - b1, .6]]) { const j = num.get((o + e) * 6 + d); if (j !== undefined) L.push([j, k]); } N.push(L);
      });
      G.calmar(lab, V, due, N, .95); return { num, lab, due };
    };
    G.colorCara = (o, d) => {
      const t = new Map(), suma = (v, k) => { if (v) for (const [col, q] of v) { const r = t.get(col); if (r) r[0] += q[0] * k; else t.set(col, [q[0] * k, q[1], q[2]]); } }, propio = votos.get(o * 6 + d); suma(propio, 1); const [, u, v] = CARAS[d], a = (u[2] * ny + u[1]) * nx + u[0], b = (v[2] * ny + v[1]) * nx + v[0]; for (const e of [a, -a, b, -b]) suma(votos.get((o + e) * 6 + d), propio ? .22 : .5);
      if (!t.size) suma(deCelda.get(o), 1); if (!t.size) for (const e of hacia) suma(deCelda.get(o + e), 1); const w = t.size && G.gana(t); return w ? [w[0], w[1]] : [base[lleno[o]], partes[lleno[o]].orden];
    };
    /** Lo mismo por celdas, con los colores ya pasados a otra lista (elige). Cada pieza va de un color, salvo lo que es de verdad distinto: la luz y la sombra no cuentan. */
    G.pintarCeldas = (celdas, elige) => {
      const T = new Map(), O = pal.colores.map(c => ojo(c[0], c[1], c[2])), manda = new Map(); for (const v of votos.values()) for (const [c, q] of v) { let t = T.get(q[1]); if (!t) T.set(q[1], t = new Map()); let s = t.get(elige[c]); if (!s) t.set(elige[c], s = [0, 0, 0, 0]); s[0] += q[0]; O[c].forEach((x, e) => { s[e + 1] += x * q[0]; }); }
      for (const [p, t] of T) { const [e, s] = [...t].reduce((a, b) => b[1][0] > a[1][0] ? b : a); manda.set(p, [e, s[1] / s[0], s[2] / s[0], s[3] / s[0]]); }
      const cual = (c, p) => { const m = manda.get(p), k = O[c]; return m && (k[0] - m[1]) ** 2 * .2 + (k[1] - m[2]) ** 2 + (k[2] - m[3]) ** 2 < .0115 ? m[0] : elige[c]; };
      const num = new Map(celdas.map((c, i) => [c, i])), lab = new Int16Array(celdas.length), due = new Uint16Array(celdas.length), V = [], N = [];
      celdas.forEach((o, i) => {
        const v = deCelda.get(o), piezas = new Map(), r = new Map(); let s = 0; if (v) for (const [c, q] of v) { s += q[0]; piezas.set(q[1], (piezas.get(q[1]) || 0) + q[0]); } if (v) for (const [c, q] of v) { const e = cual(c, q[1]); r.set(e, (r.get(e) || 0) + q[0] / s); } V.push(r);
        const [c, p] = G.colorCelda(o); lab[i] = cual(c, p); let a = -1; for (const [n, w] of r) if (w > a) { a = w; lab[i] = n; } a = -1; due[i] = p; for (const [n, w] of piezas) if (w > a) { a = w; due[i] = n; }
        const L = []; for (const e of hacia) { const j = num.get(o + e); if (j !== undefined) L.push([j, 1]); } N.push(L);
      });
      G.calmar(lab, V, due, N, 1.05); return { num, lab, due };
    };
    G.colorCelda = o => { const t = new Map(), suma = (v, k) => { if (v) for (const [col, q] of v) { const r = t.get(col); if (r) r[0] += q[0] * k; else t.set(col, [q[0] * k, q[1], q[2]]); } }; suma(deCelda.get(o), 1); for (const e of hacia) suma(deCelda.get(o + e), .16); const w = t.size && G.gana(t); return w ? [w[0], w[1]] : [base[lleno[o]], partes[lleno[o]].orden]; };
    G.sombra = (o, d) => { const s = sombra.get(o * 6 + d); return s && s[1] ? s[0] / s[1] : 1; }; G.grupo = o => suyo[lleno[o]]; G.hacia = hacia; return G;
  }
  /** La función contraria de una que solo gira, mueve y estira: se saca de cuatro puntos. */
  function inversa(f) {
    const o = f(0, 0, 0).slice(), a = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(e => f(...e).slice().map((v, i) => v - o[i])), [A0, B0, C0] = a, n = F.cruz(B0, C0), m = F.cruz(C0, A0), k = F.cruz(A0, B0), D = A0[0] * n[0] + A0[1] * n[1] + A0[2] * n[2];
    return (x, y, z) => { x -= o[0]; y -= o[1]; z -= o[2]; return [n, m, k].map(q => (q[0] * x + q[1] * y + q[2] * z) / D); };
  }
  /** Quita los grupitos de una o dos celdas que se han quedado en el aire. */
  function quitarSueltas(G) {
    const { lleno, nx, ny, nz } = G, visto = new Uint8Array(lleno.length), grupos = [];
    for (let s = 0; s < lleno.length; s++) { if (lleno[s] < 0 || visto[s]) continue; const pila = [s], L = []; visto[s] = 1; while (pila.length) { const o = pila.pop(); L.push(o); const i = o % nx, j = (o / nx | 0) % ny, k = o / nx / ny | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { if (G.hay(i + a, j + b, k + c) < 0) continue; const q = o + (c * ny + b) * nx + a; if (!visto[q]) { visto[q] = 1; pila.push(q); } } } grupos.push(L); }
    const mayor = Math.max(0, ...grupos.map(g => g.length)); for (const g of grupos) if (g.length < 3 && mayor > 40) for (const o of g) lleno[o] = -1;
  }
  /** Lo que solo se toca por una arista o una esquina no aguanta ni impreso ni montado: se le añade la celda que falta. */
  function unirDiagonales(G, grupo) {
    const { lleno, nx, ny, nz } = G, R = new Int32Array(lleno.length).map((_, i) => i), busca = i => { while (R[i] !== i) i = R[i] = R[R[i]]; return i; }, pega = (a, b) => { R[busca(a)] = busca(b); }, num = (i, j, k) => (k * ny + j) * nx + i;
    const pon = (i, j, k, de) => { const q = num(i, j, k); lleno[q] = lleno[de]; for (const [[a, b, c]] of CARAS) if (G.hay(i + a, j + b, k + c) >= 0 && grupo(num(i + a, j + b, k + c)) === grupo(q)) pega(q, num(i + a, j + b, k + c)); };
    const cada = f => { for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = num(i, j, k); if (lleno[q] >= 0) f(q, i, j, k); } }, deLado = (a, b, c) => Math.abs(a) + Math.abs(b) + Math.abs(c);
    cada((q, i, j, k) => { for (const [a, b, c] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) if (G.hay(i + a, j + b, k + c) >= 0 && grupo(num(i + a, j + b, k + c)) === grupo(q)) pega(q, num(i + a, j + b, k + c)); });
    for (const lados of [2, 3]) cada((q, i, j, k) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = 0; c < 2; c++) {
      if (deLado(a, b, c) !== lados || G.hay(i + a, j + b, k + c) < 0) continue; const r = num(i + a, j + b, k + c); if (grupo(r) !== grupo(q) || busca(r) === busca(q)) continue;
      // el camino de una celda a la otra, primero por abajo para que apoye
      let x = i, y = j, z = k; for (const [e, d] of [[1, b], [0, a], [2, c]]) { if (!d) continue; if (e === 0) x += d; else if (e === 1) y += d; else z += d; if (lleno[num(x, y, z)] < 0) pon(x, y, z, q); }
    } });
  }

  /* ───── Vóxeles y ladrillos ───── */

  // colores de los ladrillos de juguete: cuál es, su número en los programas de montaje (LDraw) y su nombre. Los últimos son metalizados
  const JUGUETE = `f4f4f2 15 Blanco|dfe6e9 151 Gris muy claro|a3a8ab 71 Gris claro|8b8d8f 7 Gris|6b6f72 72 Gris oscuro|25282b 0 Negro|c4231c 4 Rojo|7a1713 320 Rojo oscuro|f07d1a 25 Naranja|a5571b 484 Naranja oscuro|f6c51f 14 Amarillo|fbe36a 226 Amarillo claro
    a9cf2f 27 Lima|3f9b45 10 Verde claro|1f6b3a 2 Verde|174a33 288 Verde oscuro|8d8f5a 330 Verde oliva|9dbba6 378 Verde arena|2aa7a8 3 Turquesa|36a5d8 322 Azul cielo|a4c8e6 212 Azul claro|1259a8 1 Azul|12335f 272 Azul oscuro|5f77a0 379 Azul arena
    4b3690 85 Morado|b79bd0 31 Lavanda|8f2f6f 26 Magenta|e79bbd 29 Rosa claro|d05a95 5 Rosa|e3cc9b 19 Beige|958a6d 28 Beige oscuro|cf9068 84 Tostado|f3cfa8 78 Carne|5c2f1a 70 Marrón|362313 308 Marrón oscuro|b08a3a 297 Oro viejo
    b26842 134 Cobre metalizado|c99c3e 82 Oro metalizado|a0a3a8 80 Plata metalizado|5c5f64 148 Gris metalizado`.split(/[|\n]/).map(t => { const [h, n, ...r] = t.trim().split(" "), nombre = r.join(" "); return { rgb: [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), codigo: +n, nombre, met: / metalizado$/.test(nombre) }; });
  const TETON = { r: .3, alto: .21 };

  function cubos(m, o, ladrillo) {
    const G = cuadricular(m, { ...o, alto: ladrillo ? 1.2 : 1, colores: 40 }), { h, hy, nx, ny, nz, x0, z0, lleno, pal, hacia } = G;
    let cols = pal.colores.map(c => ({ rgb: c.slice(0, 3), rug: ladrillo ? .3 : lim(c[4] * .35 + .5, .4, .95), met: ladrillo ? 0 : c[3] * .5 })); const elige = cols.map((_, i) => i);
    // al color de ladrillo más parecido, sin que un gris se vuelva verde; en los metales manda el tono, porque lo claro depende del brillo
    if (ladrillo) { const J = JUGUETE.map(c => [...ojo(...c.rgb), c.met ? .8 : 0]); pal.colores.forEach((c, i) => { const q = [...ojo(c[0], c[1], c[2]), c[3]], vivo = Math.hypot(q[1], q[2]) + .02; let d = INF; J.forEach((j, n) => { const e = lejos(q, j) - (c[3] > .4 ? .55 * (q[0] - j[0]) ** 2 : 0) + 6 * Math.max(0, Math.hypot(j[1], j[2]) - vivo) ** 2; if (e < d) { d = e; elige[i] = n; } }); }); cols = JUGUETE.map(c => ({ rgb: c.rgb, rug: c.met ? .34 : .3, met: c.met ? .35 : 0 })); }
    // de quién es cada celda y de qué color
    const celdas = []; for (let q = 0; q < lleno.length; q++) if (lleno[q] >= 0) celdas.push(q); if (!celdas.length) throw new Error("El modelo es demasiado fino para este estilo. Prueba con más detalle.");
    const color = new Int16Array(lleno.length).fill(-1), dePieza = new Uint16Array(lleno.length), bloque = new Int32Array(lleno.length).fill(-1), muro = []; let bloques = 0;
    if (ladrillo) {
      const { lab, due } = G.pintarCeldas(celdas, elige); celdas.forEach((q, i) => { color[q] = lab[i]; dePieza[q] = due[i]; });
      // ladrillos de hasta 2 × 4, tumbados en una dirección en cada capa y con las juntas corridas
      const igual = (a, b) => b >= 0 && lleno[b] >= 0 && bloque[b] < 0 && color[b] === color[a] && G.grupo(b) === G.grupo(a);
      for (let j = 0; j < ny; j++) for (let b = 0; b < (j & 1 ? nx : nz); b++) for (let a = 0; a < (j & 1 ? nz : nx); a++) {
        const da = j & 1 ? nx * ny : 1, db = j & 1 ? 1 : nx * ny, q = j * nx + a * da + b * db; if (lleno[q] < 0 || bloque[q] >= 0) continue; const antes = a > 0 && lleno[q - da] >= 0 && color[q - da] === color[q], tope = antes ? 4 : 1 + (azar(j, b >> 1, 5) * 4 | 0), A2 = j & 1 ? nz : nx, B2 = j & 1 ? nx : nz;
        let la = 1; while (la < tope && a + la < A2 && igual(q, q + la * da)) la++; let lb = 1; if (b + 1 < B2) { let ok = true; for (let s = 0; s < la && ok; s++) ok = igual(q, q + s * da + db); if (ok) lb = 2; }
        for (let s = 0; s < la; s++) for (let t = 0; t < lb; t++) bloque[q + s * da + t * db] = bloques; bloques++; const [i, k] = j & 1 ? [b, a] : [a, b]; muro.push(j & 1 ? [i, j, k, lb, la, color[q]] : [i, j, k, la, lb, color[q]]);
      }
    }
    // las caras que se ven, por grupos y en orden, para que en la textura caigan juntas las que se tocan
    const caras = m.grupos.map(() => []), tetones = m.grupos.map(() => []); let nc = 0;
    for (let d = 0; d < 6; d++) for (const q of celdas) { if (!G.visible(q, d)) continue; const g = G.grupo(q); caras[g].push(q * 6 + d); nc++; if (ladrillo && d === 2 && lleno[q + hacia[2]] < 0) tetones[g].push(q); }
    const tinta = ladrillo ? null : G.pintarCaras(caras.flat());
    const nt = tetones.reduce((s, t) => s + t.length, 0), lisos = ladrillo ? cols.length : 0; let t = 14, W = 1024, H = 1024; const cabe = () => Math.floor(W / (t + 2)) * Math.floor(H / (t + 2)) >= nc + lisos; for (const [a, b, c] of [[20, 512, 512], [20, 1024, 512], [20, 1024, 1024], [16, 1024, 1024], [18, 2048, 1024], [18, 2048, 2048], [12, 2048, 2048], [8, 2048, 2048], [8, 4096, 2048], [6, 4096, 4096]]) { t = a; W = b; H = c; if (cabe()) break; } if (!cabe()) throw new Error("Son demasiados cubos. Baja el detalle.");
    const paso = t + 2, por = Math.floor(W / paso), tex = new Uint8ClampedArray(W * H * 4), nrm = new Uint8ClampedArray(W * H * 4), mr = new Uint8ClampedArray(W * H * 4), s = { pos: [], nor: [], uv: [], tan: [], idx: [], pz: [], tex, nrm, mr, w: W, h: H, grupos: [] }; let sitio = 0;
    for (let i = 0; i < W * H; i++) { nrm[i * 4] = nrm[i * 4 + 1] = 128; nrm[i * 4 + 2] = nrm[i * 4 + 3] = tex[i * 4 + 3] = mr[i * 4 + 3] = 255; mr[i * 4] = 255; mr[i * 4 + 1] = 160; }
    const NIVEL = [.42, .62, .82, 1], bisel = ladrillo ? .06 : .085, esq = [0, 0, 0, 0], canto = [0, 0, 0, 0];
    /** Dibuja el azulejo de una cara: color liso, bisel en los bordes y sombra en los rincones. */
    const azulejo = (c, vario, ao, fondo, aro) => {
      const X = sitio % por * paso, Y = Math.floor(sitio / por) * paso; sitio++; const { rgb, rug, met } = cols[c];
      for (let y = 0; y < paso; y++) for (let x = 0; x < paso; x++) {
        const u = lim((x - .5) / t, 0, 1), v = 1 - lim((y - .5) / t, 0, 1), q = ((Y + y) * W + X + x) * 4; let a = (ao[0] * (1 - u) + ao[1] * u) * (1 - v) + (ao[3] * (1 - u) + ao[2] * u) * v, nxx = 0, nyy = 0, junta = 0;
        if (canto[0] && u < bisel) { nxx -= 1 - u / bisel; junta = 1; } if (canto[1] && u > 1 - bisel) { nxx += 1 - (1 - u) / bisel; junta = 1; } if (canto[2] && v < bisel) { nyy -= 1 - v / bisel; junta = 1; } if (canto[3] && v > 1 - bisel) { nyy += 1 - (1 - v) / bisel; junta = 1; }
        if (aro) { const r = Math.hypot(u - .5, v - .5); a *= 1 - .4 * lim(1 - (r - TETON.r) / .13, 0, 1); }
        const l = (1 + vario) * (.72 + .28 * a * fondo) * (junta ? 1 - .1 * Math.min(1, Math.abs(nxx) + Math.abs(nyy)) : 1), n = Math.hypot(nxx * .75, nyy * .75, 1);
        tex[q] = rgb[0] * l; tex[q + 1] = rgb[1] * l; tex[q + 2] = rgb[2] * l; nrm[q] = 127.5 + 127.5 * nxx * .75 / n; nrm[q + 1] = 127.5 + 127.5 * nyy * .75 / n; nrm[q + 2] = 127.5 + 127.5 / n; mr[q] = 255 * a * fondo; mr[q + 1] = 255 * rug; mr[q + 2] = 255 * met;
      }
      return [(X + 1) / W, (Y + 1) / H, (X + 1 + t) / W, (Y + 1 + t) / H];
    };
    const liso = new Map(), lisa = c => { let r = liso.get(c); if (!r) { canto.fill(0); esq.fill(1); const q = azulejo(c, 0, esq, 1); liso.set(c, r = [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]); } return r; };
    m.grupos.forEach((k, g) => {
      const desde = s.idx.length;
      for (const cara of caras[g]) {
        const q = cara / 6 | 0, d = cara % 6, i = q % nx, j = (q / nx | 0) % ny, z = q / nx / ny | 0, [N, U, V] = CARAS[d], a = (U[2] * ny + U[1]) * nx + U[0], b = (V[2] * ny + V[1]) * nx + V[0], f = q + hacia[d]; let c, pz; if (ladrillo) { c = color[q]; pz = dePieza[q]; } else { const e = tinta.num.get(cara); c = tinta.lab[e]; pz = tinta.due[e]; }
        const hay = e => lleno[e] >= 0 && G.grupo(e) === g ? 1 : 0, L = [hay(f - a), hay(f + a), hay(f - b), hay(f + b)];      // lo que se levanta al lado: hace rincón
        const rincon = (x, y, e) => NIVEL[x && y ? 0 : 3 - x - y - hay(e)]; esq[0] = rincon(L[0], L[2], f - a - b); esq[1] = rincon(L[1], L[2], f + a - b); esq[2] = rincon(L[1], L[3], f + a + b); esq[3] = rincon(L[0], L[3], f - a + b);
        [q - a, q + a, q - b, q + b].forEach((e, n) => { canto[n] = L[n] ? 0 : ladrillo ? (lleno[e] >= 0 && bloque[e] === bloque[q] ? 0 : 1) : 1; });
        const [u0, v0, u1, v1] = azulejo(c, (azar(i, j, z) - .5) * (ladrillo ? .02 : .06), esq, .55 + .45 * G.sombra(q, d), ladrillo && d === 2 && lleno[f] < 0), n = s.pos.length / 3, C = [x0 + (i + .5 + N[0] / 2) * h, (j + .5 + N[1] / 2) * hy, z0 + (z + .5 + N[2] / 2) * h];
        for (const [x, y, tu, tv] of [[-.5, -.5, u0, v1], [.5, -.5, u1, v1], [.5, .5, u1, v0], [-.5, .5, u0, v0]]) { s.pos.push(C[0] + (U[0] * x + V[0] * y) * h, C[1] + (U[1] * x + V[1] * y) * hy, C[2] + (U[2] * x + V[2] * y) * h); s.nor.push(...N); s.tan.push(...U, 1); s.uv.push(tu, tv); s.pz.push(pz); }
        if (esq[0] + esq[2] >= esq[1] + esq[3]) s.idx.push(n, n + 1, n + 2, n, n + 2, n + 3); else s.idx.push(n + 1, n + 2, n + 3, n + 1, n + 3, n);
      }
      const L = nt > 1400 ? 6 : nt > 500 ? 8 : 12;
      for (const q of tetones[g]) {
        const i = q % nx, j = (q / nx | 0) % ny, z = q / nx / ny | 0, X = x0 + (i + .5) * h, Y = (j + 1) * hy, Z = z0 + (z + .5) * h, r = TETON.r * h, a = TETON.alto * h, [tu, tv] = lisa(color[q]), n = s.pos.length / 3, pon = (x, y, z, N, T) => { s.pos.push(x, y, z); s.nor.push(...N); s.tan.push(...T, 1); s.uv.push(tu, tv); s.pz.push(dePieza[q]); };
        for (let v = 0; v < L; v++) { const w = v / L * Math.PI * 2, cx = Math.cos(w), sz = Math.sin(w); pon(X + cx * r, Y, Z + sz * r, [cx, 0, sz], [-sz, 0, cx]); pon(X + cx * r, Y + a, Z + sz * r, [cx, 0, sz], [-sz, 0, cx]); pon(X + cx * r, Y + a, Z + sz * r, [0, 1, 0], [1, 0, 0]); }
        for (let v = 0; v < L; v++) { const e = n + v * 3, f = n + (v + 1) % L * 3; s.idx.push(e, e + 1, f + 1, e, f + 1, f); if (v > 0 && v < L - 1) s.idx.push(n + 2, f + 2, e + 2); }
      }
      if (s.idx.length > desde) s.grupos.push({ ...k, desde, n: s.idx.length - desde });
    });
    // para abrirlo en otros programas: cada ladrillo [x, y, z, ancho, fondo, color], o cada cubo [x, y, z, color] con el color que más se le ve
    const usados = cols.map(c => c.rgb.map(v => lim(Math.round(v), 0, 255))); let bloquesDe;
    if (ladrillo) bloquesDe = { tipo: "ladrillos", colores: usados, codigos: JUGUETE.map(c => c.codigo), nombres: JUGUETE.map(c => c.nombre), lista: muro };
    else { const V = new Map(); for (const [cara, n] of tinta.num) { const q = cara / 6 | 0, c = tinta.lab[n]; let v = V.get(q); if (!v) V.set(q, v = new Map()); v.set(c, (v.get(c) || 0) + 1); } bloquesDe = { tipo: "cubos", colores: usados, lista: celdas.map(q => { const v = V.get(q); let c = -1, a = 0; if (v) for (const [k, n] of v) if (n > a) { a = n; c = k; } return [q % nx, (q / nx | 0) % ny, q / nx / ny | 0, c < 0 ? G.colorCelda(q)[0] : c]; }) }; }
    return { ...listo(s), entera: maciza(G, ladrillo && tetones.flat()), bloques: bloquesDe, cuenta: ladrillo ? { ladrillos: bloques, talla: o.talla } : { cubos: celdas.length, colores: new Set(tinta.lab).size, talla: o.talla } };
  }
  /** Una malla cerrada con todas las celdas, para imprimir. Los tetones van como cilindros metidos en su ladrillo. */
  function maciza(G, tetones) {
    const { h, hy, nx, ny, nz, x0, z0, lleno, hacia } = G, pos = [], tri = [], V = new Map(), punto = (i, j, k) => { const q = (k * (ny + 1) + j) * (nx + 1) + i; let n = V.get(q); if (n === undefined) { V.set(q, n = pos.length / 3); pos.push(x0 + i * h, j * hy, z0 + k * h); } return n; };
    for (let q = 0; q < lleno.length; q++) { if (lleno[q] < 0) continue; const i = q % nx, j = (q / nx | 0) % ny, k = q / nx / ny | 0; for (let d = 0; d < 6; d++) { if (lleno[q + hacia[d]] >= 0) continue; const [N, U, W] = CARAS[d], e = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => punto(i + (1 + N[0] + U[0] * a + W[0] * b) / 2, j + (1 + N[1] + U[1] * a + W[1] * b) / 2, k + (1 + N[2] + U[2] * a + W[2] * b) / 2)); tri.push(e[0], e[1], e[2], e[0], e[2], e[3]); } }
    const s = A.separar({ pos: Float32Array.from(pos), tri: Uint32Array.from(tri) }, h * .004); if (!tetones) return { ...s, cerrado: true }; const P = Array.from(s.pos), T = Array.from(s.tri), L = 16;
    for (const q of tetones) { const X = x0 + (q % nx + .5) * h, Y = ((q / nx | 0) % ny + 1) * hy, Z = z0 + ((q / nx / ny | 0) + .5) * h, n = P.length / 3; for (const y of [Y - h * .1, Y + TETON.alto * h]) for (let v = 0; v < L; v++) P.push(X + Math.cos(v / L * Math.PI * 2) * TETON.r * h, y, Z + Math.sin(v / L * Math.PI * 2) * TETON.r * h); for (let v = 0; v < L; v++) { const a = n + v, b = n + (v + 1) % L; T.push(a, a + L, b + L, a, b + L, b); if (v > 0 && v < L - 1) T.push(n, a, b, n + L, b + L, a + L); } }
    return { pos: Float32Array.from(P), tri: Uint32Array.from(T), cerrado: true };
  }

  const ESTILOS = {
    lowpoly: { triangulos: t => t, talla: 5000 },
    voxel: { triangulos: () => 30000, talla: 44, max: 64 },
    ladrillos: { triangulos: () => 30000, talla: 30, max: 46 }
  };
  /** Cuánto detalle pide un modelo: en cubos, más cuanto más delgado es, para que salgan más o menos los mismos. */
  function tallaDe(estilo, partes) {
    const E = ESTILOS[estilo]; if (!E.max) return Math.round(Math.min(12000, Math.max(E.talla, partes.filter(p => !p.resta && !p.raiz).length * 35)) / 500) * 500;      /* un cofre queda bien con 5000 caras; un personaje con cien cosas encima, no */ const S = partes.filter(p => !p.resta), l = [0, 1, 2].map(e => Math.max(...S.map(p => p.caja[e + 3])) - Math.min(...S.map(p => p.caja[e]))), g = Math.max(...l);
    return Math.round(Math.min(E.max, E.talla * Math.pow(l.reduce((s, x) => s * Math.max(x / g, .12), 1), -1 / 6)));
  }
  /** Rehace el modelo en un estilo. o: { estilo, talla, partes, alPlano, centro }. Devuelve los mismos campos que el modelo normal. */
  function aplicar(m, o) { if (o.estilo === "lowpoly") { const r = pocasCaras(m); r.cuenta.talla = o.talla; return r; } return cubos(m, { ...o, talla: lim(o.talla, 10, 110) }, o.estilo === "ladrillos"); }

  return { ESTILOS, tallaDe, aplicar, preparar: (partes, talla) => aligerar(robustecer(partes), talla) };
}
if (typeof module !== "undefined") module.exports = crearEstilos;
