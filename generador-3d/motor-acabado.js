/**
 * El acabado: de las piezas del plano a un modelo listo para juego.
 *   1. Conchas: cada pieza dura es una malla limpia; las blandas que se tocan se funden en una sola.
 *   2. Mallas con aristas vivas y el número de triángulos que se pida.
 *   3. Reparto de la superficie en la textura, sin estirarla.
 *   4. Horneado: relieve exacto sacado de las fórmulas, sombra de rincones, material y color de las fotos sin sus luces.
 * Recibe crearFormas(). Sin librerías.
 */
function crearAcabado(F) {
  "use strict";
  /** Raíz de la suma de cuadrados: como Math.hypot, pero diez veces más rápida. */
  const hip = (a, b, c) => c === undefined ? Math.sqrt(a * a + b * b) : Math.sqrt(a * a + b * b + c * c);
  const { lim, num } = F, INF = 1e20, TAU = 2 * Math.PI;
  const suave = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

  /* ───── Materiales ─────
     metal, rug(osidad); de la foto se conserva: bajo (cambios suaves de tono: casi siempre luz), claro y oscuro (detalle fino
     más claro o más oscuro que lo de alrededor), relieve (cuánto hunde lo oscuro). En lo que brilla, de lo oscuro solo se guardan las líneas finas; grano: [tipo, tamaño, hondura, variación de rugosidad] */
  const MATERIALES = {
    pintura:  { metal: 0, rug: .14, bajo: .1, claro: .22, oscuro: .75, relieve: 0, grano: ["liso", 60, 0, .05] },
    metal:    { metal: 1, rug: .34, bajo: .2, claro: .6, oscuro: .85, relieve: 0, grano: ["liso", 9, .01, .06] },
    cromo:    { metal: 1, rug: .09, bajo: .12, claro: .25, oscuro: .6, relieve: 0, grano: ["liso", 40, 0, .05] },
    goma:     { metal: 0, rug: .86, bajo: .2, claro: .8, oscuro: 1, relieve: 1.6, grano: ["liso", 2.2, .05, .08] },
    plastico: { metal: 0, rug: .52, bajo: .2, claro: .6, oscuro: .9, relieve: .4, grano: ["liso", 2, .035, .06] },
    cristal:  { metal: 0, rug: .05, bajo: .75, claro: .9, oscuro: .95, relieve: 0, grano: null },
    ceramica: { metal: 0, rug: .14, bajo: .1, claro: .2, oscuro: .7, relieve: 0, grano: ["liso", 70, 0, .04] },
    cuero:    { metal: 0, rug: .58, bajo: .25, claro: .9, oscuro: 1, relieve: 1.6, grano: ["cuero", 4.5, .16, .12] },
    tela:     { metal: 0, rug: .92, bajo: .35, claro: .95, oscuro: 1, relieve: 1.4, grano: ["tela", 3.2, .16, .04] },
    madera:   { metal: 0, rug: .66, bajo: .5, claro: 1, oscuro: 1, relieve: 1, grano: ["veta", 7, .1, .12] },
    piedra:   { metal: 0, rug: .9, bajo: .5, claro: 1, oscuro: 1, relieve: 1.8, grano: ["roca", 14, .3, .06] },
    piel:     { metal: 0, rug: .55, bajo: .5, claro: .95, oscuro: 1, relieve: .7, grano: ["liso", 3, .04, .08] },
    pelo:     { metal: 0, rug: .7, bajo: .5, claro: 1, oscuro: 1, relieve: 1.8, grano: ["pelo", 3.2, .35, .1] },
    hierba:   { metal: 0, rug: .95, bajo: .5, claro: 1, oscuro: 1, relieve: 1.8, grano: ["roca", 5, .42, .05] },
    hoja:     { metal: 0, rug: .56, bajo: .4, claro: .95, oscuro: 1, relieve: 1, grano: ["veta", 5, .07, .1] },
    tierra:   { metal: 0, rug: 1, bajo: .5, claro: 1, oscuro: 1, relieve: 1.8, grano: ["roca", 9, .38, .02] },
    hueso:    { metal: 0, rug: .46, bajo: .4, claro: .9, oscuro: 1, relieve: .8, grano: ["veta", 8, .045, .1] },
    papel:    { metal: 0, rug: .96, bajo: .4, claro: .95, oscuro: 1, relieve: .4, grano: ["liso", 4, .02, .03] }
  };
  const SIN = { metal: 0, rug: .62, bajo: .35, claro: .9, oscuro: .95, relieve: .5, grano: ["liso", 3, .02, .05] }, ALIAS = { acero: "metal", aluminio: "metal", oro: "metal", hierro: "metal", vidrio: "cristal", caucho: "goma", neumatico: "goma", lana: "tela", cera: "piel", carne: "piel", barro: "tierra", arena: "tierra", nieve: "tierra", cesped: "hierba", musgo: "hierba", pasto: "hierba", planta: "hierba", arbusto: "hierba", hojas: "hoja", petalo: "hoja", flor: "hoja", fruta: "hoja", cuerno: "hueso", marfil: "hueso", diente: "hueso", una: "hueso", carton: "papel", ladrillo: "piedra", ladrillos: "piedra", teja: "ceramica", corcho: "madera", mimbre: "madera", hormigon: "piedra", laca: "pintura", esmalte: "ceramica", carbono: "plastico" };
  /** Lo que hace la luz en una pieza: lo de su material, salvo el brillo (rug) o el metal que ella misma diga. */
  /* De una foto de frente, el desgaste, el barro y los pliegues ya vienen puestos: se respetan, y el material no se inventa arrugas encima */
  let FIEL = false; const fieles = new Map(), fielDe = M => { let f = fieles.get(M); if (!f) { const mate = M.rug >= .5 && !M.metal, chapa = M.metal && M.rug >= .2, g = M.grano; fieles.set(M, f = mate ? { ...M, bajo: Math.max(M.bajo, .8), claro: 1, oscuro: 1, tinte: 1, relieve: M.relieve * .6, rug: M.rug < .7 && g && g[0] === "cuero" ? .7 : M.rug, grano: g && [g[0], g[1], g[2] * (g[0] === "pelo" ? .6 : .2), g[3] * .6] } : chapa ? { ...M, bajo: .5, claro: .85, tinte: .8, sube: 1 } : M); } return f; };
  const materialDe = p => { const M = suMaterial(p); return FIEL ? fielDe(M) : M; };
  const suMaterial = p => {
    if (p.mat) return p.mat; const M = MATERIALES[p.material] || MATERIALES[ALIAS[p.material]] || SIN, d = p.def; if (!d || !(Number.isFinite(d.rug) || Number.isFinite(d.metal))) return d && d.tipo === "peinado" ? p.mat = { ...M, rug: .92 } : M;
    const rug = lim(num(d.rug, M.rug), .04, 1); return p.mat = { ...M, rug, bajo: Math.min(M.bajo, rug), metal: lim(num(d.metal, M.metal), 0, 1) };
  };
  const BLANDOS = new Set(["piel", "pelo", "tela", "cuero", "carne", "lana", "cera", ""]);

  /* ───── 1. Conchas ───── */

  const con = (p, q) => !p.con || p.con.some(n => F.seLlama(q.nombre, n));      // «con»: solo se funde con esas piezas, o solo las vacía a ellas
  const fusionDe = p => p.fusion ?? (BLANDOS.has(p.material) ? 12 : 0);
  const pisan = (a, b, m) => a[0] - m < b[3] && b[0] - m < a[3] && a[1] - m < b[4] && b[1] - m < a[4] && a[2] - m < b[5] && b[2] - m < a[5];

  /** Junta las piezas que se funden entre sí y apunta a cada concha lo que la vacía. ids en el orden del plano. */
  function conchas(partes, grupos) {
    const n = partes.length, raiz = Array.from({ length: n }, (_, i) => i), busca = i => { while (raiz[i] !== i) i = raiz[i] = raiz[raiz[i]]; return i; };
    const grupo = p => grupos.includes(p.movil) ? p.movil : "", muestras = new Map(), cache = new Map();
    const puntos = i => {
      let m = muestras.get(i); if (m) return m; const p = partes[i], g = F.mallaDe(p, 3, cache), s = [];
      if (g) { const P = g.pos; for (let t = 0; t < g.tri.length; t += 3) { const [a, b, c] = [g.tri[t] * 3, g.tri[t + 1] * 3, g.tri[t + 2] * 3]; s.push(P[a], P[a + 1], P[a + 2], (P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3); } }
      else for (let x = 0; x <= 8; x++) for (let y = 0; y <= 8; y++) for (let z = 0; z <= 4; z++) { const k = p.caja, X = k[0] + (k[3] - k[0]) * x / 8, Y = k[1] + (k[4] - k[1]) * y / 8, Z = k[2] + (k[5] - k[2]) * z / 4; if (p.d(X, Y, Z) < 4) s.push(X, Y, Z); }
      muestras.set(i, s); return s;
    };
    const tocan = (i, j, k) => { for (const [a, b] of [[i, j], [j, i]]) { const s = puntos(a), f = partes[b].d; for (let q = 0; q < s.length; q += 3) if (f(s[q], s[q + 1], s[q + 2]) < k) return true; } return false; };
    for (let j = 0; j < n; j++) {
      const p = partes[j], k = fusionDe(p); if (p.resta || k < 8) continue;
      for (let i = 0; i < j; i++) { const q = partes[i]; if (q.resta || fusionDe(q) < 8 || !con(p, q) || !con(q, p) || grupo(q) !== grupo(p) || busca(i) === busca(j) || !pisan(p.caja, q.caja, k * .4)) continue; if (tocan(i, j, k * .4)) raiz[busca(j)] = busca(i); }
    }
    // una placa que asoma casi tangente a otra pieza: las dos mallas se cruzarían en zigzag. En una sola concha, el borde sale exacto
    const lado = p => Math.max(p.caja[3] - p.caja[0], p.caja[4] - p.caja[1], p.caja[5] - p.caja[2]), mira = (f, x, y, z) => F.unit([f(x + .5, y, z) - f(x - .5, y, z), f(x, y + .5, z) - f(x, y - .5, z), f(x, y, z + .5) - f(x, y, z - .5)]); let pares = 0;
    const roza = (i, j) => { const s = puntos(i), f = partes[i].d, g = partes[j].d; let m = 0, bien = 0; for (let q = 0; q < s.length && m < 160; q += 3) { const x = s[q], y = s[q + 1], z = s[q + 2]; if (Math.abs(g(x, y, z)) > 2.5) continue; const a = mira(f, x, y, z), b = mira(g, x, y, z); m++; if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] > .8) bien++; } return m > 5 && bien > m * .45; };
    const chapa = p => !p.resta && !p.raiz && p.material !== "cristal" && lado(p) > 56 && !(p.detalle > 1), duro = p => materialDe(p).metal > .5, tono = p => p.color || [0, 0, 0], iguales = (p, q) => duro(p) && duro(q) && Math.max(...tono(p).map((v, e) => Math.abs(v - tono(q)[e]))) < 60;
    for (let j = 0; j < n && pares < 90; j++) { const p = partes[j]; if (!chapa(p)) continue; for (let i = 0; i < n; i++) { const q = partes[i]; if (i === j || !chapa(q) || lado(q) < lado(p) || (lado(q) === lado(p) && i > j) || grupo(q) !== grupo(p) || busca(i) === busca(j) || iguales(p, q) || !con(p, q) || !con(q, p) || !pisan(p.caja, q.caja, 0) || !roza(j, i)) continue; raiz[busca(j)] = busca(i); if (++pares > 90) break; } }
    const L = new Map();
    for (let i = 0; i < n; i++) if (!partes[i].resta) { const r = busca(i); if (!L.has(r)) L.set(r, []); L.get(r).push(i); }
    return [...L.values()].map(ids => {
      const g = grupo(partes[ids[0]]), quitan = [];
      for (let k = 0; k < n; k++) if (partes[k].resta && grupo(partes[k]) === g && ids.some(i => i < k && con(partes[k], partes[i]) && pisan(partes[i].caja, partes[k].caja, 0) && tocan(i, k, 0))) quitan.push(k);
      return { ids: [...ids, ...quitan].sort((a, b) => a - b), grupo: g, sola: ids.length === 1 && !quitan.length ? ids[0] : -1 };
    });
  }

  let DUENO = 0;      // índice de la pieza que manda en el último punto medido con campo()
  /** Distancia a una concha: une en orden, con mezcla suave, y vacía. */
  function campo(partes, ids) {
    if (ids.length === 1) { const i = ids[0], f = partes[i].d; return (x, y, z) => { DUENO = i; return f(x, y, z); }; }
    const f = ids.map(i => partes[i].d), k = ids.map(i => Math.max(.01, fusionDe(partes[i]))), r = ids.map(i => partes[i].resta), n = ids.length, C = new Float64Array(n * 6); ids.forEach((i, j) => C.set(partes[i].caja, j * 6));
    return (x, y, z) => {
      let u = INF, q = ids[0];
      for (let i = 0, j = 0; i < n; i++, j += 6) {
        // si ni su caja está bastante cerca, no cambia nada: se ahorra medirla
        if (u < INF) { const m = r[i] ? (u < 0 ? -u : 0) : u + k[i]; if (C[j] - x > m || x - C[j + 3] > m || C[j + 1] - y > m || y - C[j + 4] > m || C[j + 2] - z > m || z - C[j + 5] > m) continue; }
        const v = f[i](x, y, z);
        if (r[i]) { if (-v > u) { u = -v; q = ids[i]; } continue; }
        if (v < u) q = ids[i];
        const a = k[i], e = .5 + .5 * (u - v) / a; u = e >= 1 ? v : e <= 0 ? u : u * (1 - e) + v * e - a * e * (1 - e);
      }
      DUENO = q; return u;
    };
  }
  /** Solo las piezas que pueden contar cerca de una caja; el orden se respeta. */
  const cercanas = (partes, ids, c, m) => { let k = 0; for (const i of ids) if (!partes[i].resta) k = Math.max(k, fusionDe(partes[i])); return ids.filter(i => pisan(partes[i].caja, c, m + (partes[i].resta ? 0 : k))); };

  /* ───── 2. Mallas ───── */

  /** Cuánto puede exagerar la distancia una forma (telas, cuerpos aplastados): se mide una vez, en puntos repartidos por su caja. */
  function saltoDe(p) {
    const u = p.una; if (u.salto_) return u.salto_; const d = u.d, K = u.caja; let m = Math.max(1.15, u.salto || 0), r = 12345; if (!d) return u.salto_ = m; const az = () => (r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let i = 0; i < 72; i++) { const [x, y, z] = [0, 1, 2].map(e => { const l = K[e + 3] - K[e]; return K[e] - l * .1 + l * 1.2 * az(); }), g = Math.hypot(d(x + .7, y, z) - d(x - .7, y, z), d(x, y + .7, z) - d(x, y - .7, z), d(x, y, z + .7) - d(x, y, z - .7)) / 1.4; if (g > m) m = g; }
    return u.salto_ = Math.min(m, 6);
  }
  /**
   * Malla de cualquier concha con aristas vivas (contorneado dual sobre bloques: solo se mide cerca de la superficie).
   * pasos: el paso que pide cada pieza. Los bloques por donde pasa algo fino se parten en ocho, hasta dos veces,
   * así un agujerito o una chapa delgada salen limpios sin afinar toda la concha. Una pieza puede traer "cerca(caja, margen)":
   * devuelve { d, salto, paso } contando solo lo que hay por ahí.
   */
  /** ¿Pasa cerca de ahí un filo? Donde un vaciado corta casi al ras (el borde de un cuenco), la pared se afina hasta nada y pide una rejilla más fina. */
  function hayFilo(partes, L, x, y, z, R) {
    const S = L.filter(i => !partes[i].resta), f = campo(partes, S), mira = (g, P) => { const e = .4, G = [g(P[0] + e, P[1], P[2]) - g(P[0] - e, P[1], P[2]), g(P[0], P[1] + e, P[2]) - g(P[0], P[1] - e, P[2]), g(P[0], P[1], P[2] + e) - g(P[0], P[1], P[2] - e)], l = hip(G[0], G[1], G[2]) || 1; return [G.map(v => v / l), l / (2 * e)]; };
    for (const i of L) {
      if (!partes[i].resta) continue; const g = partes[i].d; if (Math.abs(g(x, y, z)) > R * 1.5 || Math.abs(f(x, y, z)) > R * 1.5) continue; let P = [x, y, z], A, B;
      for (let k = 0; k < 7; k++) { A = mira(f, P); const a = f(...P) / A[1]; P = P.map((v, e) => v - A[0][e] * a); B = mira(g, P); const b = g(...P) / B[1]; P = P.map((v, e) => v - B[0][e] * b); }
      if (hip(P[0] - x, P[1] - y, P[2] - z) < R * 1.15 && Math.abs(f(...P)) < 1 && Math.abs(g(...P)) < 1 && A[0][0] * B[0][0] + A[0][1] * B[0][1] + A[0][2] * B[0][2] > .35) return true;
    }
    return false;
  }
  function contornear(partes, ids, h, pasos = null) {
    const c = [INF, INF, INF, -INF, -INF, -INF]; for (const i of ids) if (!partes[i].resta) for (let e = 0; e < 3; e++) { c[e] = Math.min(c[e], partes[i].caja[e]); c[e + 3] = Math.max(c[e + 3], partes[i].caja[e + 3]); }
    const B = 8, W = B + 1, NIV = pasos ? 2 : 0, o = [0, 1, 2].map(e => c[e] - 2.37 * h), nb = [0, 1, 2].map(e => Math.ceil((c[e + 3] - o[e] + 2 * h) / h / B)), M = [new Map(), new Map(), new Map()], clave = (i, j, k) => (k * 1024 + j) * 1024 + i, solo = ids.some(i => partes[i].cerca), vaciada = !solo && ids.some(i => partes[i].resta);
    const pide = (n, i, j, k) => { const q = clave(i, j, k); let b = M[n].get(q); if (!b) M[n].set(q, b = { v: null, f: null, c: null, partido: false, i, j, k }); return b; };
    const mirar = (n, i, j, k, de) => {
      const h1 = h / (1 << n), R = B / 2 * h1 * Math.sqrt(3), x = o[0] + (i + .5) * B * h1, y = o[1] + (j + .5) * B * h1, z = o[2] + (k + .5) * B * h1, L = cercanas(partes, de, [x, y, z, x, y, z], R + 2); if (!L.some(i => !partes[i].resta)) return;
      const Q = solo && L.map(i => ({ ...partes[i], ...partes[i].cerca([x, y, z, x, y, z], R + 2) })), f = solo ? campo(Q, Q.map((_, i) => i)) : campo(partes, L), saltos = L.map((i, k) => solo ? Q[k].salto : saltoDe(partes[i])), H = Math.max(...saltos); if (Math.abs(f(x, y, z)) > R * H + 2) return;
      if (n < NIV && (L.some((i, k) => h1 > (solo ? Q[k].paso : pasos.get(i)) * 1.25 && Math.abs((solo ? Q[k] : partes[i]).d(x, y, z)) < R * saltos[k] + 1) || (vaciada && h1 > 1.2 && L.some(i => partes[i].resta) && hayFilo(partes, L, x, y, z, R)))) { pide(n, i, j, k).partido = true; for (let q = 0; q < 8; q++) mirar(n + 1, i * 2 + (q & 1), j * 2 + (q >> 1 & 1), k * 2 + (q >> 2), L); return; }
      const v = new Float32Array(W * W * W); let mas = false, menos = false;
      // por octavos: los que la superficie no toca solo necesitan el signo
      for (let s = 0; s < 8; s++) {
        const a0 = (s & 1) * 4, b0 = (s >> 1 & 1) * 4, c0 = (s >> 2) * 4, X = o[0] + (i * B + a0) * h1, Y = o[1] + (j * B + b0) * h1, Z = o[2] + (k * B + c0) * h1, m = f(X + 2 * h1, Y + 2 * h1, Z + 2 * h1), lejos = Math.abs(m) > R / 2 * H + 1;
        for (let c = 0; c < 5; c++) for (let b = 0; b < 5; b++) for (let a = 0, q = ((c0 + c) * W + b0 + b) * W + a0; a < 5; a++, q++) { if (v[q]) continue; let d = lejos ? m : f(X + a * h1, Y + b * h1, Z + c * h1); if (d === 0) d = 1e-6; v[q] = d; if (d < 0) menos = true; else mas = true; }
      }
      if (mas && menos) { const b = pide(n, i, j, k); b.v = v; b.f = f; }
    };
    for (let k = 0; k < nb[2]; k++) for (let j = 0; j < nb[1]; j++) for (let i = 0; i < nb[0]; i++) mirar(0, i, j, k, ids);
    let A = new Float64Array(14 * 4096), nv = 0; const tri = [], cara = (a, b, c) => { if (a !== b && b !== c && c !== a) tri.push(a, b, c); };
    /** El vértice de la celda (x, y, z) del nivel n, o de la más gruesa que la contiene. */
    const celda = (n, x, y, z) => {
      let m = 0; while (m < n) { const d = n - m + 3, q = M[m].get(clave(x >> d, y >> d, z >> d)); if (!q || !q.partido) break; m++; }
      const d = n - m; x >>= d; y >>= d; z >>= d; const b = pide(m, x >> 3, y >> 3, z >> 3), q = ((z & 7) * B + (y & 7)) * B + (x & 7); b.c ||= new Int32Array(B * B * B).fill(-1); let i = b.c[q];
      if (i < 0) { i = b.c[q] = nv++; if (nv * 14 > A.length) { const N = new Float64Array(A.length * 2); N.set(A); A = N; } const s = h / (1 << m), k = i * 14; A[k + 10] = o[0] + (x + .5) * s; A[k + 11] = o[1] + (y + .5) * s; A[k + 12] = o[2] + (z + .5) * s; A[k + 13] = s; } return i;
    };
    /** Cada arista la pone un solo bloque: de los que la tocan, el más fino; entre iguales, el primero. */
    const mia = (n, b, e1, e2, g) => {
      let amo = null; for (let k = 0; k < 4; k++) { const u = k & 1, r = k >> 1; if ((u && g[e1] % B) || (r && g[e2] % B)) continue; const d = g.slice(); d[e1] -= u; d[e2] -= r; const q = M[n].get(clave(d[0] >> 3, d[1] >> 3, d[2] >> 3)); if (!q) continue; if (q.partido) return false; if (q.v && !amo) amo = q; }
      return amo === b;
    };
    const pasosV = [1, W, W * W], ESQ = [[1, 1], [0, 1], [0, 0], [1, 0]];
    for (let n = 0; n <= NIV; n++) for (const b of [...M[n].values()]) {
      if (!b.v) continue; const { v, f } = b, h1 = h / (1 << n), D = h1 * .12;
      for (let c = 0; c < W; c++) for (let j = 0; j < W; j++) for (let a = 0; a < W; a++) {
        const p = [a, j, c], q = (c * W + j) * W + a, s = v[q] < 0;
        for (let e = 0; e < 3; e++) {
          if (p[e] >= B) continue; const w = v[q + pasosV[e]]; if (w < 0 === s) continue;
          const e1 = (e + 1) % 3, e2 = (e + 2) % 3, g = [b.i * B + a, b.j * B + j, b.k * B + c]; if ((p[e1] % B === 0 || p[e2] % B === 0) && !mia(n, b, e1, e2, g)) continue;
          const P = [0, 1, 2].map(i => o[i] + g[i] * h1); let t = v[q] / (v[q] - w); const x0 = P[e];
          P[e] = x0 + t * h1; const m = f(P[0], P[1], P[2]);
          if (Math.abs(m) > h1 * .01) { const [ta, va, tb, vb] = m < 0 === s ? [t, m, 1, w] : [0, v[q], t, m]; if (va !== vb) { t = ta + (tb - ta) * va / (va - vb); P[e] = x0 + t * h1; } }
          const [x, y, z] = P, n1 = f(x + D, y - D, z - D), n2 = f(x - D, y - D, z + D), n3 = f(x - D, y + D, z - D), n4 = f(x + D, y + D, z + D); let nx = n1 - n2 - n3 + n4, ny = -n1 - n2 + n3 + n4, nz = -n1 + n2 - n3 + n4; const l = hip(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
          const C = [];
          for (const [u, r] of ESQ) {
            const G = g.slice(); G[e1] -= u; G[e2] -= r; if (G[e1] < 0 || G[e2] < 0) { C.push(-1); continue; }
            const i = celda(n, G[0], G[1], G[2]); C.push(i); if (C.indexOf(i) < C.length - 1) continue;
            const k = i * 14, X = x - A[k + 10], Y = y - A[k + 11], Z = z - A[k + 12], d = nx * X + ny * Y + nz * Z;
            A[k] += nx * nx; A[k + 1] += nx * ny; A[k + 2] += nx * nz; A[k + 3] += ny * ny; A[k + 4] += ny * nz; A[k + 5] += nz * nz; A[k + 6] += nx * d; A[k + 7] += ny * d; A[k + 8] += nz * d; A[k + 9]++;
            if (masa.length < (i + 1) * 3) masa = crece(masa, (i + 1) * 3); masa[i * 3] += X; masa[i * 3 + 1] += Y; masa[i * 3 + 2] += Z;
          }
          if (C.includes(-1)) continue;
          if (s) { cara(C[0], C[1], C[2]); cara(C[0], C[2], C[3]); } else { cara(C[0], C[2], C[1]); cara(C[0], C[3], C[2]); }
        }
      }
    }
    const pos = new Float32Array(nv * 3);
    for (let n = 0; n < nv; n++) {
      const k = n * 14, N = A[k + 9], mx = masa[n * 3] / N, my = masa[n * 3 + 1] / N, mz = masa[n * 3 + 2] / N, g = .02 * N; masa[n * 3] = masa[n * 3 + 1] = masa[n * 3 + 2] = 0;
      const a = A[k] + g, b = A[k + 1], c = A[k + 2], d = A[k + 3] + g, e = A[k + 4], f = A[k + 5] + g, r0 = A[k + 6] + g * mx, r1 = A[k + 7] + g * my, r2 = A[k + 8] + g * mz;
      const c0 = d * f - e * e, c1 = c * e - b * f, c2 = b * e - c * d, D = a * c0 + b * c1 + c * c2; let x = (c0 * r0 + c1 * r1 + c2 * r2) / D, y = (c1 * r0 + (a * f - c * c) * r1 + (b * c - a * e) * r2) / D, z = (c2 * r0 + (b * c - a * e) * r1 + (a * d - b * b) * r2) / D;
      const L = A[k + 13] * .62; if (!(Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) < L)) {      // el canto cae en la celda de al lado: el mejor punto sin salir de esta, no uno cualquiera, o quedarían mellas
        x = mx; y = my; z = mz; const w = 1 / (N + g); for (let i = 0; i < 40; i++) { const u = (a * x + b * y + c * z - r0) * w, v = (b * x + d * y + e * z - r1) * w, q = (c * x + e * y + f * z - r2) * w; x = lim(x - u, -L, L); y = lim(y - v, -L, L); z = lim(z - q, -L, L); if (Math.abs(u) + Math.abs(v) + Math.abs(q) < L * .002) break; }
      }
      pos[n * 3] = A[k + 10] + x; pos[n * 3 + 1] = A[k + 11] + y; pos[n * 3 + 2] = A[k + 12] + z;
    }
    return { pos, tri: Uint32Array.from(tri) };
  }
  let masa = new Float64Array(30000);
  const crece = (a, n) => { const b = new a.constructor(Math.max(n, a.length * 2)); b.set(a); return b; };

  /** Suelta los trocitos sueltos que deja un vaciado. */
  function sinMigas(m, parte = .01) {
    const n = m.pos.length / 3, raiz = Int32Array.from({ length: n }, (_, i) => i), busca = i => { while (raiz[i] !== i) i = raiz[i] = raiz[raiz[i]]; return i; };
    for (let t = 0; t < m.tri.length; t += 3) { const a = busca(m.tri[t]); raiz[busca(m.tri[t + 1])] = a; raiz[busca(m.tri[t + 2])] = busca(a); }
    const cuenta = new Int32Array(n); let mayor = 0; for (let t = 0; t < m.tri.length; t += 3) mayor = Math.max(mayor, ++cuenta[busca(m.tri[t])]);
    const T = []; for (let t = 0; t < m.tri.length; t += 3) if (cuenta[busca(m.tri[t])] >= mayor * parte) T.push(m.tri[t], m.tri[t + 1], m.tri[t + 2]);
    return T.length === m.tri.length ? m : { pos: m.pos, tri: Uint32Array.from(T) };
  }

  /**
   * Donde dos partes del mismo sólido se tocan solo por una arista o un punto, las separa un pelo: cada arista queda con dos
   * triángulos justos, como piden los programas de impresión.
   */
  function separar(m, hueco = .05) {
    const P = m.pos, clave = (a, b) => a < b ? a * 67108864 + b : b * 67108864 + a; let T = m.tri;
    {      // láminas sin grosor: dos caras iguales, espalda con espalda
      const V = new Map(), fuera = new Set(); for (let t = 0; t < T.length; t += 3) { const k = [T[t], T[t + 1], T[t + 2]].sort((a, b) => a - b).join(), o = V.get(k); if (o === undefined) { V.set(k, t); continue; } const i = [T[o], T[o + 1], T[o + 2]].indexOf(T[t]); if (T[o + (i + 1) % 3] !== T[t + 1]) { fuera.add(t); fuera.add(o); V.delete(k); } }
      if (fuera.size) { const L = []; for (let t = 0; t < T.length; t += 3) if (!fuera.has(t)) L.push(T[t], T[t + 1], T[t + 2]); T = L; }
    }
    const varios = [], E = new Map(), raiz = Int32Array.from({ length: T.length }, (_, i) => i), busca = i => { while (raiz[i] !== i) i = raiz[i] = raiz[raiz[i]]; return i; }, junta = (i, j) => { raiz[busca(i)] = busca(j); }, sigue = i => i % 3 === 2 ? i - 2 : i + 1;
    for (let i = 0; i < T.length; i++) { const k = clave(T[i], T[sigue(i)]), L = E.get(k); if (L) L.push(i); else E.set(k, [i]); }
    const cose = (i, j) => { if (T[i] === T[j]) { junta(i, j); junta(sigue(i), sigue(j)); } else { junta(i, sigue(j)); junta(sigue(i), j); } };
    for (const L of E.values()) {
      if (L.length === 2) { cose(L[0], L[1]); continue; } if (L.length < 2) continue;
      // más de dos caras en una arista: se ordenan a su alrededor y se cose cada cuña de material con su otra cara
      const a = Math.min(T[L[0]], T[sigue(L[0])]) * 3, b = Math.max(T[L[0]], T[sigue(L[0])]) * 3, d = F.unit([P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]]), u = F.unit(F.cruz(d, Math.abs(d[0]) < .8 ? [1, 0, 0] : [0, 1, 0])), v = F.cruz(d, u);
      const G = L.map(i => { const c = T[sigue(sigue(i))] * 3, w = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]]; return { i, va: T[i] * 3 === a, g: Math.atan2(w[0] * v[0] + w[1] * v[1] + w[2] * v[2], w[0] * u[0] + w[1] * u[1] + w[2] * u[2]) }; }).sort((p, q) => p.g - q.g), libre = new Set(G), pares = [];
      for (const p of G) if (!p.va && libre.has(p)) { const n = G.indexOf(p); for (let k = 1; k < G.length; k++) { const q = G[(n + k) % G.length]; if (q.va && libre.has(q)) { cose(p.i, q.i); pares.push([p.i, q.i]); libre.delete(p); libre.delete(q); break; } } }
      if (pares.length > 1) varios.push(pares);
    }
    const nuevo = new Map(), usos = new Map(), pos = [], tri = [], N = [], de = [];
    for (let i = 0; i < T.length; i++) { const r = busca(i); let n = nuevo.get(r); if (n === undefined) { nuevo.set(r, n = pos.length / 3); pos.push(P[T[i] * 3], P[T[i] * 3 + 1], P[T[i] * 3 + 2]); N.push(0, 0, 0); de.push(T[i]); usos.set(T[i], (usos.get(T[i]) || 0) + 1); } tri.push(n); }
    for (let t = 0; t < tri.length; t += 3) { const [a, b, c] = [tri[t] * 3, tri[t + 1] * 3, tri[t + 2] * 3], n = F.cruz([pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]]); for (const q of [a, b, c]) for (let e = 0; e < 3; e++) N[q + e] += n[e]; }
    for (let i = 0; i < de.length; i++) if (usos.get(de[i]) > 1) { const n = F.unit([N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]); for (let e = 0; e < 3; e++) pos[i * 3 + e] -= (n[e] || 0) * hueco * (1 + (i % 7) * .1); }
    // si las dos cuñas comparten también los extremos, a una se le mete un punto en medio de la arista
    const medio = new Map(); for (const pares of varios) { const ya = new Set(); for (const [p, q] of pares) { const a = tri[p], b = tri[sigue(p)], k = clave(a, b); if (!ya.has(k)) { ya.add(k); continue; } const n = F.unit([0, 1, 2].map(e => N[a * 3 + e] + N[b * 3 + e])), m = pos.length / 3; for (let e = 0; e < 3; e++) pos.push((pos[a * 3 + e] + pos[b * 3 + e]) / 2 - (n[e] || 0) * hueco * (1 + ya.size)); medio.set(p, m); medio.set(q, m); } }
    if (medio.size) {
      const L = []; for (let t = 0; t < tri.length; t += 3) {
        const v = [tri[t], tri[t + 1], tri[t + 2]], M = [medio.get(t), medio.get(t + 1), medio.get(t + 2)], n = M.filter(m => m !== undefined).length; if (!n) { L.push(...v); continue; } if (n === 3) { L.push(v[0], M[0], M[2], M[0], v[1], M[1], M[2], M[1], v[2], M[0], M[1], M[2]); continue; }
        const g = n === 1 ? M.findIndex(m => m !== undefined) : (M.findIndex(m => m === undefined) + 1) % 3, [a, b, c] = [0, 1, 2].map(k => v[(g + k) % 3]), m = M[g], o = M[(g + 1) % 3]; if (n === 1) L.push(a, m, c, m, b, c); else L.push(m, b, o, a, m, o, a, o, c);
      }
      return { pos: Float32Array.from(pos), tri: Uint32Array.from(L) };
    }
    return { pos: Float32Array.from(pos), tri: Uint32Array.from(tri) };
  }

  /**
   * Quita triángulos mientras la superficie no se aparte más de `e`. Va juntando aristas con el error cuadrático
   * de los planos originales, así las aristas vivas y lo plano salen exactos.
   */
  function simplificar(m, e, minimo = 4) {
    let nt = m.tri.length / 3; const nv = m.pos.length / 3; if (nt <= minimo) return m;
    const P = Float64Array.from(m.pos), T = Int32Array.from(m.tri), N = new Float64Array(nt * 3), muerto = new Uint8Array(nt), sucio = new Uint8Array(nt), Q = new Float64Array(nv * 11), err = new Float64Array(nt * 4), borde = new Uint8Array(nv), area = new Float64Array(nt);
    let ini = new Int32Array(nv), cuantos = new Int32Array(nv), ref = new Int32Array(nt * 3), nr = 0; const R = [0, 0, 0], nuevo = [0, 0, 0];
    const cara = t => { const a = T[t * 3] * 3, b = T[t * 3 + 1] * 3, c = T[t * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = hip(x, y, z); N[t * 3] = x / (l || 1); N[t * 3 + 1] = y / (l || 1); N[t * 3 + 2] = z / (l || 1); return l / 2; };
    const refs = () => {
      cuantos.fill(0); for (let t = 0; t < nt; t++) if (!muerto[t]) for (let e = 0; e < 3; e++) cuantos[T[t * 3 + e]]++;
      let s = 0; for (let i = 0; i < nv; i++) { ini[i] = s; s += cuantos[i]; cuantos[i] = 0; }
      if (ref.length < s) ref = new Int32Array(s * 2); for (let t = 0; t < nt; t++) if (!muerto[t]) for (let e = 0; e < 3; e++) { const v = T[t * 3 + e]; ref[ini[v] + cuantos[v]++] = t * 3 + e; } nr = s;
    };
    for (let t = 0; t < nt; t++) { const s = area[t] = cara(t) + 1e-9, a = N[t * 3], b = N[t * 3 + 1], c = N[t * 3 + 2], p = T[t * 3] * 3, d = -(a * P[p] + b * P[p + 1] + c * P[p + 2]); for (let e = 0; e < 3; e++) { const q = T[t * 3 + e] * 11; Q[q] += a * a * s; Q[q + 1] += a * b * s; Q[q + 2] += a * c * s; Q[q + 3] += a * d * s; Q[q + 4] += b * b * s; Q[q + 5] += b * c * s; Q[q + 6] += b * d * s; Q[q + 7] += c * c * s; Q[q + 8] += c * d * s; Q[q + 9] += d * d * s; Q[q + 10] += s; } }
    { // bordes abiertos: no se tocan
      const A = new Map(), suma = (v, t) => { const a = N[t * 3], b = N[t * 3 + 1], c = N[t * 3 + 2], p = T[t * 3] * 3, d = -(a * P[p] + b * P[p + 1] + c * P[p + 2]), q = v * 11, s = area[t] * 5; Q[q] += a * a * s; Q[q + 1] += a * b * s; Q[q + 2] += a * c * s; Q[q + 3] += a * d * s; Q[q + 4] += b * b * s; Q[q + 5] += b * c * s; Q[q + 6] += b * d * s; Q[q + 7] += c * c * s; Q[q + 8] += c * d * s; Q[q + 9] += d * d * s; };
      for (let t = 0; t < nt * 3; t++) {
        const a = T[t], b = T[t % 3 === 2 ? t - 2 : t + 1], k = a < b ? a * 67108864 + b : b * 67108864 + a, o = A.get(k); if (o === undefined) { A.set(k, t / 3 | 0); continue; } A.set(k, -1); if (o < 0) continue;
        // una arista viva (el canto de un agujero, un filo) se nota más que una curva suave: ahí el error pesa el triple
        const u = t / 3 | 0; if (N[u * 3] * N[o * 3] + N[u * 3 + 1] * N[o * 3 + 1] + N[u * 3 + 2] * N[o * 3 + 2] < .72) for (const v of [a, b]) { suma(v, u); suma(v, o); }
      }
      for (const [k, n] of A) if (n >= 0) { borde[Math.floor(k / 67108864)] = 1; borde[k % 67108864] = 1; }
    }
    const q = new Float64Array(11), mide = (x, y, z) => q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9];
    const calcula = (a, b) => {
      for (let i = 0; i < 11; i++) q[i] = Q[a * 11 + i] + Q[b * 11 + i];
      const A = a * 3, B = b * 3, c0 = q[4] * q[7] - q[5] * q[5], c1 = q[2] * q[5] - q[1] * q[7], c2 = q[1] * q[5] - q[2] * q[4], D = q[0] * c0 + q[1] * c1 + q[2] * c2, S = q[0] + q[4] + q[7], mx = (P[A] + P[B]) / 2, my = (P[A + 1] + P[B + 1]) / 2, mz = (P[A + 2] + P[B + 2]) / 2, L = hip(P[A] - P[B], P[A + 1] - P[B + 1], P[A + 2] - P[B + 2]);
      if (D > 1e-5 * S * S * S) {
        const x = -(c0 * q[3] + c1 * q[6] + c2 * q[8]) / D, y = -(c1 * q[3] + (q[0] * q[7] - q[2] * q[2]) * q[6] + (q[1] * q[2] - q[0] * q[5]) * q[8]) / D, z = -(c2 * q[3] + (q[1] * q[2] - q[0] * q[5]) * q[6] + (q[0] * q[4] - q[1] * q[1]) * q[8]) / D;
        if (hip(x - mx, y - my, z - mz) < L * 2) { R[0] = x; R[1] = y; R[2] = z; return Math.max(0, mide(x, y, z)) / q[10]; }
      }
      let mejor = Math.max(0, mide(mx, my, mz)); R[0] = mx; R[1] = my; R[2] = mz;
      for (const K of [A, B]) { const v = Math.max(0, mide(P[K], P[K + 1], P[K + 2])); if (v <= mejor) { mejor = v; R[0] = P[K]; R[1] = P[K + 1]; R[2] = P[K + 2]; } }
      return mejor / q[10];
    };
    const errores = t => { const a = calcula(T[t * 3], T[t * 3 + 1]), b = calcula(T[t * 3 + 1], T[t * 3 + 2]), c = calcula(T[t * 3 + 2], T[t * 3]); err[t * 4] = a; err[t * 4 + 1] = b; err[t * 4 + 2] = c; err[t * 4 + 3] = Math.min(a, b, c); };
    for (let t = 0; t < nt; t++) errores(t);
    refs();
    const vuelta = (i, j, borra) => {      // ¿alguna cara de i se daría la vuelta al llevarlo a `nuevo`?
      borra.length = 0;
      for (let k = 0; k < cuantos[i]; k++) {
        const r = ref[ini[i] + k], t = (r / 3) | 0; if (muerto[t]) { borra.push(0); continue; }
        const s = r % 3, a = T[t * 3 + (s + 1) % 3], b = T[t * 3 + (s + 2) % 3]; if (a === j || b === j) { borra.push(1); continue; }
        let ax = P[a * 3] - nuevo[0], ay = P[a * 3 + 1] - nuevo[1], az = P[a * 3 + 2] - nuevo[2], bx = P[b * 3] - nuevo[0], by = P[b * 3 + 1] - nuevo[1], bz = P[b * 3 + 2] - nuevo[2]; const la = hip(ax, ay, az) || 1, lb = hip(bx, by, bz) || 1; ax /= la; ay /= la; az /= la; bx /= lb; by /= lb; bz /= lb;
        if (Math.abs(ax * bx + ay * by + az * bz) > .9994) return true;
        const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = hip(nx, ny, nz) || 1; if ((nx * N[t * 3] + ny * N[t * 3 + 1] + nz * N[t * 3 + 2]) / l < .35) return true;
        borra.push(0);
      }
      return false;
    };
    let quedan = nt; const b0 = [], b1 = [], tope = e * e, dest = (i, v, borra) => { for (let k = 0; k < cuantos[v]; k++) { const r = ref[ini[v] + k], t = (r / 3) | 0; if (muerto[t]) continue; if (borra[k]) { muerto[t] = 1; quedan--; continue; } T[r] = i; sucio[t] = 1; cara(t); errores(t); if (nr >= ref.length) ref = crece(ref, nr + 1); ref[nr++] = r; } };
    for (let it = 0, calma = 0; it < 60 && calma < 2; it++) {
      if (it % 4 === 3) refs(); sucio.fill(0); const antes = quedan, umbral = tope * Math.min(1, Math.pow((it + 1) / 14, 4));
      for (let t = 0; t < nt && quedan > minimo; t++) {
        if (muerto[t] || sucio[t] || err[t * 4 + 3] > umbral) continue;
        for (let k = 0; k < 3; k++) {
          if (err[t * 4 + k] > umbral) continue; const i = T[t * 3 + k], j = T[t * 3 + (k + 1) % 3]; if (borde[i] || borde[j]) continue;
          calcula(i, j); nuevo[0] = R[0]; nuevo[1] = R[1]; nuevo[2] = R[2]; if (vuelta(i, j, b0) || vuelta(j, i, b1)) continue;
          if (b0.reduce((a, x) => a + x, 0) !== 2) continue;      // la malla sigue cerrada
          P[i * 3] = nuevo[0]; P[i * 3 + 1] = nuevo[1]; P[i * 3 + 2] = nuevo[2]; for (let c = 0; c < 11; c++) Q[i * 11 + c] += Q[j * 11 + c];
          const s = nr; dest(i, i, b0); dest(i, j, b1); ini[i] = s; cuantos[i] = nr - s; cuantos[j] = 0; break;
        }
      }
      calma = umbral >= tope && antes - quedan < quedan * .002 ? calma + 1 : 0;
    }
    const nu = new Int32Array(nv).fill(-1), pos = [], tri = []; for (let t = 0; t < nt; t++) if (!muerto[t]) for (let k = 0; k < 3; k++) { const v = T[t * 3 + k]; if (nu[v] < 0) { nu[v] = pos.length / 3; pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); } tri.push(nu[v]); }
    return { pos: Float32Array.from(pos), tri: Uint32Array.from(tri) };
  }

  /**
   * Junto a un agujero o un canto, al quitar triángulos queda alguno muy fino y torcido, que se ve como una punta negra. Se le cambia la
   * diagonal con el vecino si así los dos siguen mejor la forma (f).
   */
  function enderezar(m, f) {
    const P = m.pos, T = m.tri, nt = T.length / 3, K = 67108864, punto = v => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], clave = (a, b) => a < b ? a * K + b : b * K + a;
    const mira = (a, b, c) => {      // lo torcido que está un triángulo respecto a la forma, pesado por su superficie
      const A = punto(a), B = punto(b), C = punto(c), n = F.cruz(B.map((x, e) => x - A[e]), C.map((x, e) => x - A[e])), s = Math.hypot(...n); if (s < 1e-6) return [9, 0]; const [x, y, z] = [0, 1, 2].map(e => (A[e] + B[e] + C[e]) / 3), h = .2, q = f(x + h, y - h, z - h), r = f(x - h, y - h, z + h), u = f(x - h, y + h, z - h), v = f(x + h, y + h, z + h), g = F.unit([q - r - u + v, -q - r + u + v, -q + r - u + v]), k = (n[0] * g[0] + n[1] * g[1] + n[2] * g[2]) / s; return [s * (1 - k), k];
    };
    const malos = []; for (let t = 0; t < nt; t++) { const v = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]], p = v.map(punto), l = [0, 1, 2].map(e => hip(p[e][0] - p[(e + 1) % 3][0], p[e][1] - p[(e + 1) % 3][1], p[e][2] - p[(e + 1) % 3][2])), L = Math.max(...l), s = Math.hypot(...F.cruz(p[1].map((x, e) => x - p[0][e]), p[2].map((x, e) => x - p[0][e]))); if (s / L > Math.min(4, L * .3)) continue; const q = mira(...v); if (q[1] < .8) malos.push(t); }
    if (!malos.length) return m; const A = new Map(); for (let i = 0; i < T.length; i++) { const k = clave(T[i], T[i % 3 === 2 ? i - 2 : i + 1]), o = A.get(k); if (o) o.push(i); else A.set(k, [i]); }
    for (let vez = 0; vez < 3; vez++) for (const t of malos) {
      const v = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]], q0 = mira(...v); if (q0[1] >= .8) continue; let mejor = null;
      for (let e = 0; e < 3; e++) {
        const a = v[e], b = v[(e + 1) % 3], c = v[(e + 2) % 3], o = A.get(clave(a, b)); if (!o || o.length !== 2) continue; const i = o[0] / 3 | 0, j = o[1] / 3 | 0, w = i === t ? j : i; if (w === t) continue; const d = [T[w * 3], T[w * 3 + 1], T[w * 3 + 2]].find(x => x !== a && x !== b); if (d === undefined || d === c || A.has(clave(c, d))) continue;
        const antes = q0[0] + mira(T[w * 3], T[w * 3 + 1], T[w * 3 + 2])[0], x = mira(c, a, d), y = mira(d, b, c), s = x[0] + y[0]; if (Math.min(x[1], y[1]) < .2 || s > antes * .7) continue; if (!mejor || s < mejor.s) mejor = { s, a, b, c, d, w };
      }
      if (!mejor) continue; const { a, b, c, d, w } = mejor;
      for (const k of [t, w]) for (let e = 0; e < 3; e++) { const i = k * 3 + e, o = A.get(clave(T[i], T[k * 3 + (e + 1) % 3])); if (o) { const n = o.indexOf(i); if (n >= 0) o.splice(n, 1); } } A.delete(clave(a, b));
      T.set([c, a, d], t * 3); T.set([d, b, c], w * 3); for (const k of [t, w]) for (let e = 0; e < 3; e++) { const i = k * 3 + e, q = clave(T[i], T[k * 3 + (e + 1) % 3]), o = A.get(q); if (o) o.push(i); else A.set(q, [i]); }
    }
    // el que sigue doblado (se vería un hueco) se quita juntando dos de sus esquinas
    let quita = 0; for (const t of malos) {
      const v = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]]; if (v[0] === v[1] || mira(...v)[1] >= .3) continue; let mejor = null;
      const suyos = v.map(() => []); for (let k = 0; k < nt; k++) { const q = [T[k * 3], T[k * 3 + 1], T[k * 3 + 2]]; if (q[0] === q[1]) continue; for (let e = 0; e < 3; e++) if (q.includes(v[e])) suyos[e].push(q); }
      for (let e = 0; e < 3; e++) for (let j = 0; j < 3; j++) {      // la esquina e se va a la j
        if (e === j) continue; const b = v[e], a = v[j], vec = i => new Set(suyos[i].flat()), Vb = vec(e), Va = vec(j); let comunes = 0; for (const x of Vb) if (x !== a && x !== b && Va.has(x)) comunes++; if (comunes !== 2) continue;
        let antes = 0, s = 0, peor = 1; for (const q of suyos[e]) { antes += mira(...q)[0]; if (q.includes(a)) continue; const x = mira(...q.map(k => k === b ? a : k)); s += x[0]; peor = Math.min(peor, x[1]); } if (peor < .3 || s > antes * .8) continue; if (!mejor || s < mejor.s) mejor = { s, a, b };
      }
      if (!mejor) continue; for (let i = 0; i < T.length; i++) if (T[i] === mejor.b) T[i] = mejor.a; for (let k = 0; k < nt; k++) if (T[k * 3] === T[k * 3 + 1] || T[k * 3 + 1] === T[k * 3 + 2] || T[k * 3] === T[k * 3 + 2]) { T[k * 3] = T[k * 3 + 1] = T[k * 3 + 2] = 0; } quita++;
    }
    if (!quita) return m; const tri = []; for (let k = 0; k < nt; k++) if (T[k * 3] !== T[k * 3 + 1]) tri.push(T[k * 3], T[k * 3 + 1], T[k * 3 + 2]); const nu = new Int32Array(P.length / 3).fill(-1), pos = []; for (let i = 0; i < tri.length; i++) { const v = tri[i]; if (nu[v] < 0) { nu[v] = pos.length / 3; pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); } tri[i] = nu[v]; }
    return { pos: Float32Array.from(pos), tri: Uint32Array.from(tri) };
  }

  /** Superficie de una pieza, medida en una malla gruesa. */
  function areaDe(p) {
    const u = p.una; if (u.area) return u.area; let a = 0; const s = [0, 1, 2].map(e => u.caja[e + 3] - u.caja[e]);
    if (!u.malla) return u.area = 2 * (s[0] * s[1] + s[1] * s[2] + s[0] * s[2]) * .7;
    const { pos: P, tri: T } = u.malla(5); for (let t = 0; t < T.length; t += 3) { const [i, j, k] = [T[t] * 3, T[t + 1] * 3, T[t + 2] * 3]; a += Math.hypot(...F.cruz([P[j] - P[i], P[j + 1] - P[i + 1], P[j + 2] - P[i + 2]], [P[k] - P[i], P[k + 1] - P[i + 1], P[k + 2] - P[i + 2]])) / 2; }
    return u.area = a;
  }
  /** Paso de rejilla para una concha: el general, que lo fino puede partir dos veces a la mitad. */
  function pasoDe(partes, ids, calidad) {
    let fino = INF, area = 0; const c = [INF, INF, INF, -INF, -INF, -INF];
    for (const i of ids) { const p = partes[i]; fino = Math.min(fino, (p.una.fino || 4) / Math.max(1, p.detalle || 1)); if (!p.resta) { area += areaDe(p); for (let e = 0; e < 3; e++) { c[e] = Math.min(c[e], p.caja[e]); c[e + 3] = Math.max(c[e + 3], p.caja[e + 3]); } } }
    const s = [0, 1, 2].map(e => c[e + 3] - c[e]); area = Math.min(area, 2.6 * (s[0] * s[1] + s[1] * s[2] + s[0] * s[2]));
    return lim(Math.max(Math.min(fino / 1.7 * 4, ids.length > 1 ? 4.2 : 5), Math.sqrt(area / (40000 * calidad))), .35, 9);
  }
  /** El paso que pide cada pieza de una concha, sin pasar de `tope` celdas en total. */
  function pasosDe(partes, ids, h, tope = 80000) {
    const s = ids.map(i => { const p = partes[i], d = Math.max(1, p.detalle || 1); return lim(Math.min((p.una.fino || 4) / (p.resta ? 2.6 : 1.7), 4.2) / d, .3, h); }); let celdas = 0; ids.forEach((i, k) => { celdas += Math.min(areaDe(partes[i]), 250000) / s[k] ** 2; });
    const g = Math.max(1, Math.sqrt(celdas / tope)); return new Map(ids.map((i, k) => [i, s[k] * g]));
  }

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], O3 = [0, 0, 0];
  const determinante = A => A[0] * (A[4] * A[8] - A[5] * A[7]) - A[1] * (A[3] * A[8] - A[5] * A[6]) + A[2] * (A[3] * A[7] - A[4] * A[6]);
  /** Lleva una malla a su sitio; si es una copia en espejo, da la vuelta a los triángulos. */
  function llevar(m, A, t) {
    const P = m.pos, n = P.length, pos = new Float32Array(n), tri = Uint32Array.from(m.tri);
    for (let i = 0; i < n; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; pos[i] = A[0] * x + A[1] * y + A[2] * z + t[0]; pos[i + 1] = A[3] * x + A[4] * y + A[5] * z + t[1]; pos[i + 2] = A[6] * x + A[7] * y + A[8] * z + t[2]; }
    if (determinante(A) < 0) for (let i = 0; i < tri.length; i += 3) { const x = tri[i]; tri[i] = tri[i + 1]; tri[i + 1] = x; }
    return { pos, tri };
  }

  const letras = p => !!p.def && Array.isArray(p.def.capas) && p.def.capas.some(c => c && c.tipo === "texto");
  /** Conchas con su molde: las copias de una pieza comparten malla, y así también textura (menos la copia en espejo de algo con letras). */
  function crearConchas(partes, grupos) {
    const L = conchas(partes, grupos), moldes = new Map();
    L.forEach((c, k) => {
      const p = c.sola >= 0 ? partes[c.sola] : null; c.k = k; c.A = p ? p.A : I3; c.t = p ? p.t : O3; c.gira = determinante(c.A) < 0; c.clave = p ? "p" + p.de + (c.gira && letras(p) ? "e" : "") : "c" + k;
      let m = moldes.get(c.clave); if (!m) moldes.set(c.clave, m = { clave: c.clave, copias: [], una: p && p.una, de: p ? p.de : -1, ids: c.ids, partes: p ? [{ ...p, d: p.una.d, caja: p.una.caja, resta: false }] : partes, lista: p ? [0] : c.ids });
      m.copias.push(c); c.molde = m; m.siembra = !!(p && p.raiz);
    });
    return { lista: L, moldes: [...moldes.values()] };
  }
  const REDONDAS = new Set(["elipsoide", "esfera", "toro", "cilindro", "aro", "capsula", "neumatico", "caja", "engranaje", "tornillo"]);
  /** Hace o aligera la malla de cada molde para un error `eb` (`es`, lo sembrado: hojas, mechones…) y la lleva a todas sus copias. */
  function mallar(C, eb, calidad = 1, es = eb) {
    for (const m of C.moldes) {
      const e = m.siembra ? es : eb;
      const fino = Math.max(...m.lista.map(i => m.partes[i].detalle || 1)) > 1 ? Math.max(...m.lista.map(i => m.partes[i].detalle || 1)) : Math.min(1, ...m.lista.map(i => m.partes[i].detalle || 1));      // ojos y caras, con más lados; lo que pide menos, con menos
      if (m.una && m.una.malla) {      // lo de una sola curva, con más lados, que es donde se notan las caras; lo largo se trocea fino y se quita lo que sobra
        if (m.e !== e) { const p = m.partes[m.lista[0]], bola = REDONDAS.has(p.def && p.def.tipo); m.malla = F.soldar(m.una.malla(e * (bola ? .45 : .6) / fino)); if (!bola || e > 2.4) m.malla = simplificar(m.malla, e * (bola || e > 2.4 ? .4 : .26) / Math.min(fino, 2), e > 2.4 ? 8 : m.siembra ? 30 : 60); m.e = e; } continue; /* el tope de abajo es para lo que se ve de cerca; la versión ligera y el low poly bajan más */
      }
      if (!m.densa) { const h = pasoDe(m.partes, m.lista, calidad); m.densa = sinMigas(contornear(m.partes, m.lista, h, pasosDe(m.partes, m.lista, h, 80000 * calidad))); m.malla = m.densa; m.e = 0; }
      if (m.e < e) { m.malla = enderezar(simplificar(m.malla, e * .55 / (m.partes.some(p => p.una.rostro) && e < 2.4 ? fino : Math.min(fino, 2))), campo(m.partes, m.lista)); m.e = e; }
    }
    for (const c of C.lista) if (c.hecha !== c.molde.malla) { const w = llevar(c.molde.malla, c.A, c.t); if (c.crece > 1) for (let i = 0; i < w.pos.length; i++) w.pos[i] = c.raiz[i % 3] + (w.pos[i] - c.raiz[i % 3]) * c.crece; c.pos = w.pos; c.tri = w.tri; c.hecha = c.molde.malla; c.tapa = null; }
    return C.lista.reduce((s, c) => s + c.tri.length / 3, 0);
  }
  /**
   * Versión ligera: de lo sembrado (hojas, flores, piedras) se queda uno de cada `k` sitios, algo más grande. Se nota mucho menos que
   * deformar las piezas grandes. Devuelve si había algo que aclarar.
   */
  function aclarar(partes, C, k) {
    let hay = false; for (const c of C.lista) { const p = c.sola >= 0 && partes[c.sola]; if (!p || !p.raiz || p.sitios < 40) continue; hay = true; c.raiz = p.raiz; c.fuera = p.turno % k !== 0; c.crece = Math.pow(k, .4); c.hecha = null; } return hay;
  }
  const cajaDe = P => { const c = [INF, INF, INF, -INF, -INF, -INF]; for (let i = 0; i < P.length; i++) { const e = i % 3, v = P[i]; if (v < c[e]) c[e] = v; if (v > c[e + 3]) c[e + 3] = v; } return c; };

  /** Marca los triángulos que quedan dentro de otra concha: no se ven nunca y gastarían textura. */
  function tapar(partes, C) {
    const g = C.holgura || 0;      // lo que se va a doblar guarda también lo que está tapado por poco
    const cajas = C.lista.map(c => cajaDe(c.pos)), f = C.lista.map(c => campo(partes, c.ids)), macizo = C.lista.map(c => !c.ids.some(i => partes[i].material === "cristal")); let quedan = 0;
    C.lista.forEach((c, k) => {
      if (c.fuera) { c.tapa = new Uint8Array(c.tri.length / 3).fill(1); c.vistos = 0; return; } if (c.tapa) { quedan += c.vistos; return; }
      const V = [], cerca = []; C.lista.forEach((o, j) => { if (j !== k && !o.fuera && macizo[j] && o.grupo === c.grupo && pisan(cajas[k], cajas[j], .1)) { V.push(j); const L = o.ids.length > 1 ? cercanas(partes, o.ids, cajas[k], 2) : o.ids; cerca[j] = L.length && L.length < o.ids.length ? campo(partes, L) : f[j]; } });
      const P = c.pos, T = c.tri, nt = T.length / 3, tapa = c.tapa = new Uint8Array(nt), nv = P.length / 3, est = new Int8Array(nv); let n = [0, 0, 0];
      const dentro = (x, y, z) => { for (const j of V) { const q = cajas[j]; if (x < q[0] - .1 || y < q[1] - .1 || z < q[2] - .1 || x > q[3] + .1 || y > q[4] + .1 || z > q[5] + .1) continue; const d = cerca[j](x, y, z); if (d < -.06 - g) return true; if (!g && d < .06 && (cerca[j](x + n[0] * .4, y + n[1] * .4, z + n[2] * .4) < d || j > k)) return true; } return false; };
      c.vistos = nt; if (!V.length) { quedan += nt; return; }
      for (let t = 0; t < nt; t++) {
        const a = T[t * 3] * 3, b = T[t * 3 + 1] * 3, q = T[t * 3 + 2] * 3, u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], v = [P[q] - P[a], P[q + 1] - P[a + 1], P[q + 2] - P[a + 2]]; n = F.unit(F.cruz(u, v));
        let fuera = false; for (const i of [a, b, q]) { const w = i / 3; if (!est[w]) { let d = 1; for (const j of V) { const x = cerca[j](P[i], P[i + 1], P[i + 2]); if (x < d) d = x; } est[w] = d < -.06 - g ? 1 : !g && d < .06 ? 2 : -1; } if (est[w] < 0) { fuera = true; break; } }
        if (fuera) continue;
        const m = lim(Math.ceil(Math.max(Math.hypot(...u), Math.hypot(...v), hip(u[0] - v[0], u[1] - v[1], u[2] - v[2])) / 9), 2, 14);
        for (let i = 0; i <= m && !fuera; i++) for (let j = 0; i + j <= m; j++) { const r = (i + .02) / (m + .06), s = (j + .02) / (m + .06); if (!dentro(P[a] + u[0] * r + v[0] * s, P[a + 1] + u[1] * r + v[1] * s, P[a + 2] + u[2] * r + v[2] * s)) { fuera = true; break; } }
        if (!fuera) { tapa[t] = 1; c.vistos--; }
      }
      quedan += c.vistos;
    });
    return quedan;
  }

  /* ───── 3. Reparto de la superficie en la textura ───── */

  /** Trozos de malla que se aplanan sin montarse: vecinos, sin aristas vivas de por medio y mirando a un mismo lado. */
  function islas(m, vale, casilla = .7) {
    const { pos: P, tri: T } = m, nt = T.length / 3, N = new Float32Array(nt * 3), S = new Float32Array(nt), V = new Int32Array(nt * 3).fill(-1), de = new Int32Array(nt).fill(-1), A = new Map(), K = 67108864;
    for (let t = 0; t < nt; t++) {
      const a = T[t * 3] * 3, b = T[t * 3 + 1] * 3, c = T[t * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = hip(x, y, z) || 1e-12; N[t * 3] = x / l; N[t * 3 + 1] = y / l; N[t * 3 + 2] = z / l; S[t] = l / 2; if (l < 1e-7) vale[t] = 0;      // sin superficie no aporta nada, y estorba a otros programas
      if (vale[t]) for (let e = 0; e < 3; e++) { const i = T[t * 3 + e], j = T[t * 3 + (e + 1) % 3], k = i < j ? i * K + j : j * K + i, o = A.get(k); if (o === undefined) A.set(k, t * 3 + e); else if (o >= 0) { V[t * 3 + e] = (o / 3) | 0; V[o] = t; A.set(k, -1); } }
    }
    const orden = []; for (let t = 0; t < nt; t++) if (vale[t]) orden.push(t); orden.sort((a, b) => S[b] - S[a]);
    const sal = [], LR = 1024, ocupa = new Int32Array(LR * LR), sello = new Int32Array(LR * LR); let vez = 0;
    for (const semilla of orden) {
      if (de[semilla] >= 0) continue;
      const id = sal.length, L = [semilla], M = [N[semilla * 3] * S[semilla], N[semilla * 3 + 1] * S[semilla], N[semilla * 3 + 2] * S[semilla]], cola = [], n0 = [N[semilla * 3], N[semilla * 3 + 1], N[semilla * 3 + 2]]; de[semilla] = id;
      const mete = t => { for (let e = 0; e < 3; e++) { const v = V[t * 3 + e]; if (v < 0 || de[v] >= 0) continue; const g = N[t * 3] * N[v * 3] + N[t * 3 + 1] * N[v * 3 + 1] + N[t * 3 + 2] * N[v * 3 + 2]; if (g < .62) continue; const c = 1 - (n0[0] * N[v * 3] + n0[1] * N[v * 3 + 1] + n0[2] * N[v * 3 + 2]) + (1 - g) * .5; let i = cola.length; cola.push([c, v]); while (i) { const p = (i - 1) >> 1; if (cola[p][0] <= c) break; cola[i] = cola[p]; i = p; } cola[i] = [c, v]; } };
      const saca = () => { const r = cola[0], x = cola.pop(), n = cola.length; if (n) { let i = 0; for (;;) { let k = i * 2 + 1; if (k >= n) break; if (k + 1 < n && cola[k + 1][0] < cola[k][0]) k++; if (cola[k][0] >= x[0]) break; cola[i] = cola[k]; i = k; } cola[i] = x; } return r[1]; };
      mete(semilla);
      while (cola.length) {
        const t = saca(); if (de[t] >= 0) continue; const a = N[t * 3], b = N[t * 3 + 1], c = N[t * 3 + 2], l = Math.hypot(...M);
        if (a * n0[0] + b * n0[1] + c * n0[2] < .5 || (a * M[0] + b * M[1] + c * M[2]) / l < .6) continue;
        de[t] = id; L.push(t); M[0] += a * S[t]; M[1] += b * S[t]; M[2] += c * S[t]; mete(t);
      }
      // plano de la isla y sus dos ejes
      const n = F.unit(M); let U = F.unit(F.cruz(Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0], n)), W = F.cruz(n, U);
      const loc = new Map(), v = [], uv = []; for (const t of L) for (let e = 0; e < 3; e++) { const i = T[t * 3 + e]; if (!loc.has(i)) { loc.set(i, v.length); v.push(i); uv.push(P[i * 3] * U[0] + P[i * 3 + 1] * U[1] + P[i * 3 + 2] * U[2], P[i * 3] * W[0] + P[i * 3 + 1] * W[1] + P[i * 3 + 2] * W[2]); } }
      // ¿se monta consigo misma? (muelles, espirales): lo que se monta espera a otra isla
      let x0 = INF, y0 = INF, x1 = -INF, y1 = -INF; for (let i = 0; i < uv.length; i += 2) { x0 = Math.min(x0, uv[i]); x1 = Math.max(x1, uv[i]); y0 = Math.min(y0, uv[i + 1]); y1 = Math.max(y1, uv[i + 1]); }
      let quedan = L;
      if (L.length > 12) {
        const c = Math.max((x1 - x0) / (LR - .1), (y1 - y0) / (LR - .1), casilla), X = i => (uv[loc.get(i) * 2] - x0) / c, Y = i => (uv[loc.get(i) * 2 + 1] - y0) / c; vez++; quedan = [];
        for (const t of L) {
          const i = T[t * 3], j = T[t * 3 + 1], k = T[t * 3 + 2], ax = X(i), ay = Y(i), bx = X(j), by = Y(j), cx = X(k), cy = Y(k), D = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay), celdas = []; let choca = 0;
          const pisa = o => { celdas.push(o); if (sello[o] !== vez) return; const s = ocupa[o] * 3; if (![T[s], T[s + 1], T[s + 2]].some(z => z === i || z === j || z === k)) choca++; };
          if (Math.abs(D) > 1e-9) for (let y = Math.max(0, Math.ceil(Math.min(ay, by, cy) - .5)); y + .5 <= Math.max(ay, by, cy) && y < LR; y++) for (let x = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - .5)); x + .5 <= Math.max(ax, bx, cx) && x < LR; x++) {
            const p = x + .5 - ax, q = y + .5 - ay, w1 = (p * (cy - ay) - (cx - ax) * q) / D, w2 = ((bx - ax) * q - p * (by - ay)) / D; if (w1 < .02 || w2 < .02 || w1 + w2 > .98) continue; pisa(y * LR + x);
          }
          if (!celdas.length) pisa(Math.min(LR - 1, (ay + by + cy) / 3 | 0) * LR + Math.min(LR - 1, (ax + bx + cx) / 3 | 0));      // más pequeño que una casilla
          if (choca) de[t] = -1; else { for (const o of celdas) if (sello[o] !== vez) { sello[o] = vez; ocupa[o] = t; } quedan.push(t); }
        }
        if (quedan.length !== L.length) for (const t of L) if (de[t] < 0) orden.push(t);      // se vuelven a repartir al final
      }
      sal.push({ t: quedan, n, U, W });
    }
    // de cada isla: sus vértices, su mejor giro y su tamaño
    return sal.map(s => {
      const loc = new Map(), v = [], tri = new Uint32Array(s.t.length * 3); s.t.forEach((t, k) => { for (let e = 0; e < 3; e++) { const i = T[t * 3 + e]; let j = loc.get(i); if (j === undefined) { loc.set(i, j = v.length); v.push(i); } tri[k * 3 + e] = j; } });
      const { U, W } = s; let mejor = null; const a = v.map(i => P[i * 3] * U[0] + P[i * 3 + 1] * U[1] + P[i * 3 + 2] * U[2]), b = v.map(i => P[i * 3] * W[0] + P[i * 3 + 1] * W[1] + P[i * 3 + 2] * W[2]);
      for (let g = 0; g < 90; g += 5) { const c = Math.cos(g * Math.PI / 180), q = Math.sin(g * Math.PI / 180); let x0 = INF, x1 = -INF, y0 = INF, y1 = -INF; for (let i = 0; i < a.length; i++) { const x = a[i] * c + b[i] * q, y = b[i] * c - a[i] * q; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } const S = (x1 - x0 + 1) * (y1 - y0 + 1); if (!mejor || S < mejor.S * .985) mejor = { S, c, q, x0, y0, w: x1 - x0, h: y1 - y0 }; }
      const { c, q } = mejor, X = U.map((u, e) => u * c + W[e] * q), Y = W.map((w, e) => w * c - U[e] * q);
      return { v: Uint32Array.from(v), tri, t: s.t, n: s.n, X, Y, x0: mejor.x0, y0: mejor.y0, w: mejor.w, h: mejor.h, area: s.t.reduce((z, t) => z + S[t], 0), N };
    });
  }

  /** Coloca rectángulos en un lienzo W×H llenando los huecos de abajo arriba. Devuelve [x, y, girado] o null si no caben. */
  function empaquetar(R, W, H) {
    const orden = R.map((_, i) => i).sort((a, b) => Math.max(...R[b]) - Math.max(...R[a])), sitios = new Array(R.length); let cielo = [[0, 0, W]];
    for (const i of orden) {
      let mejor = null;
      for (let g = 0; g < 2; g++) {
        const w = R[i][g], h = R[i][1 - g]; if (g && w === h) break;
        for (let s = 0; s < cielo.length; s++) {
          const x = cielo[s][0]; if (x + w > W) break; let y = 0, k = s, falta = w, hueco = 0; while (falta > 0) { if (cielo[k][1] > y) y = cielo[k][1]; falta -= cielo[k][2]; k++; } if (y + h > H) continue;
          for (let q = s, f = w; f > 0; f -= cielo[q][2], q++) hueco += (y - cielo[q][1]) * Math.min(f, cielo[q][2]);
          const nota = (y + h) * 1e3 + hueco / w * 400 + x * .01; if (!mejor || nota < mejor[0]) mejor = [nota, x, y, w, h, g, s, k];
        }
      }
      if (!mejor) return null; const [, x, y, w, h, g, s, k] = mejor, ult = cielo[k - 1], resto = ult[0] + ult[2] - x - w, nuevos = [[x, y + h, w]]; if (resto > 0) nuevos.push([x + w, ult[1], resto]);
      cielo.splice(s, k - s, ...nuevos); for (let q = Math.max(0, s - 1); q < cielo.length - 1 && q <= s + 1;) if (cielo[q][1] === cielo[q + 1][1]) { cielo[q][2] += cielo[q + 1][2]; cielo.splice(q + 1, 1); } else q++;
      sitios[i] = [x, y, g];
    }
    return sitios;
  }

  /* ───── 4. Las fotos: qué pieza hay en cada píxel y su color de verdad, sin luces ───── */

  const hondo = (w, k) => w / Math.max(.15, 1 - k * w);      // profundidad que se reparte recta por la pantalla

  /** Pinta las conchas desde la cámara de la foto: v.id (pieza + 1) y v.z (cuanto mayor, más cerca). */
  function mirarDesde(v, partes, lista) {
    const W = v.zw, H = v.zh, Z = v.z = new Float32Array(W * H).fill(-INF), I = v.id = new Uint16Array(W * H), t = [0, 0, 0, 0, 0], k = v.cam.k, mezcla = lista.filter(c => c.sola < 0), J = mezcla.length ? new Int32Array(W * H) : null, Qs = [];
    for (const c of lista) {
      const P = c.pos, T = c.tri, nv = P.length / 3, Q = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) { v.cam.f(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], t); Q[i * 3] = t[0] * v.ex; Q[i * 3 + 1] = t[1] * v.ey; Q[i * 3 + 2] = hondo(t[2], k); }
      const m = mezcla.indexOf(c), quien = m < 0 ? c.sola + 1 : 65000 - m; if (m >= 0) Qs[m] = Q;
      for (let i = 0; i < T.length; i += 3) {
        const a = T[i] * 3, b = T[i + 1] * 3, q = T[i + 2] * 3, ax = Q[a], ay = Q[a + 1], bx = Q[b] - ax, by = Q[b + 1] - ay, cx = Q[q] - ax, cy = Q[q + 1] - ay, D = bx * cy - cx * by; if (Math.abs(D) < 1e-9) continue;
        const x0 = Math.max(0, Math.ceil(Math.min(ax, Q[b], Q[q]) - .5)), x1 = Math.min(W - 1, Math.floor(Math.max(ax, Q[b], Q[q]) - .5)), y0 = Math.max(0, Math.ceil(Math.min(ay, Q[b + 1], Q[q + 1]) - .5)), y1 = Math.min(H - 1, Math.floor(Math.max(ay, Q[b + 1], Q[q + 1]) - .5)); if (x1 < x0 || y1 < y0) continue;
        const za = Q[a + 2], zb = Q[b + 2] - za, zc = Q[q + 2] - za;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + .5 - ax, Y = y + .5 - ay, w1 = (X * cy - cx * Y) / D, w2 = (bx * Y - X * by) / D; if (w1 < -1e-4 || w2 < -1e-4 || w1 + w2 > 1.0001) continue; const z = za + zb * w1 + zc * w2, o = y * W + x; if (z > Z[o]) { Z[o] = z; I[o] = quien; if (m >= 0) J[o] = i; } }
      }
    }
    // en lo fundido, la pieza se decide píxel a píxel
    const fs = mezcla.map(c => campo(partes, c.ids));
    if (J) for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o++) {
      const m = 65000 - I[o]; if (m < 0 || m >= mezcla.length) continue; const { pos: P, tri: T } = mezcla[m], Q = Qs[m], i = J[o], a = T[i] * 3, b = T[i + 1] * 3, q = T[i + 2] * 3, ax = Q[a], ay = Q[a + 1], bx = Q[b] - ax, by = Q[b + 1] - ay, cx = Q[q] - ax, cy = Q[q + 1] - ay, D = bx * cy - cx * by, X = x + .5 - ax, Y = y + .5 - ay, u = (X * cy - cx * Y) / D, w = (bx * Y - X * by) / D, r = 1 - u - w;
      fs[m](P[a] * r + P[b] * u + P[q] * w, P[a + 1] * r + P[b + 1] * u + P[q + 1] * w, P[a + 2] * r + P[b + 2] * u + P[q + 2] * w); I[o] = DUENO + 1;
    }
    return v;
  }

  /**
   * Etiqueta de color de cada pieza: las copias y lo fundido del mismo color y material comparten una. Cada pieza se compara con la primera
   * de su etiqueta, no con su vecina: una cadena de tonos parecidos acabaría pintando lo blanco de naranja. tope: cuánto pueden diferir.
   */
  function manchas(partes, C, tope) {
    const raiz = new Map(), busca = d => { while (raiz.has(d) && raiz.get(d) !== d) d = raiz.get(d); return d; }, cerca = (a, b) => a.material === b.material && a.pintar === b.pintar && !a.dibujo === !b.dibujo && (!a.color || !b.color || hip(a.color[0] - b.color[0], a.color[1] - b.color[1], a.color[2] - b.color[2]) < tope);
    const primeras = new Map(); for (const p of partes) if (!primeras.has(p.de)) primeras.set(p.de, p);
    const manda = partes.map((_, i) => i);
    for (const c of C.lista) if (c.sola < 0) {
      const primera = c.ids.find(i => !partes[i].resta); for (const i of c.ids) if (partes[i].resta && !partes[i].color) manda[i] = primera;      // la pared de un hueco sin color propio es como la pieza
      const jefes = []; for (const i of c.ids) {
        const p = partes[i], j = jefes.find(q => cerca(p, q)); if (!j) { jefes.push(p); continue; }
        const a = busca(p.de), b = busca(j.de); if (a !== b && cerca(primeras.get(a), primeras.get(b))) raiz.set(Math.max(a, b), Math.min(a, b));
      }
    }
    const num = new Map(), quien = [], de = new Uint16Array(partes.length + 1); partes.forEach((_, i) => { const p = partes[manda[i]], d = busca(p.de); if (!num.has(d)) { num.set(d, quien.length); quien.push(p); } de[i + 1] = num.get(d) + 1; });
    return { de, quien, manda };
  }

  const logC = new Float32Array(256); for (let i = 0; i < 256; i++) logC[i] = Math.log(i + 6);
  const deLog = x => lim(Math.exp(x) - 6, 0, 255), claridad = c => .3 * c[0] + .59 * c[1] + .11 * c[2];
  /** Ningún metal limpio es oscuro: si su color lo es, va pintado, y brilla como la pintura. */
  const pulido = c => suave(70, 135, claridad(c));

  /** Media borrosa dentro de una ventana w×h, con pesos. a: canales seguidos (el último, el peso). */
  function borrar(a, w, h, n, r) {
    const f = new Float32Array(Math.max(w, h)), caja = (o, paso, m) => { if (m < 2) return; const R = Math.min(r, m - 1); let s = 0; for (let i = 0; i <= R; i++) s += a[o + i * paso]; for (let i = 0; i < m; i++) { f[i] = s; if (i + R + 1 < m) s += a[o + (i + R + 1) * paso]; if (i - R >= 0) s -= a[o + (i - R) * paso]; } for (let i = 0; i < m; i++) a[o + i * paso] = f[i] / (2 * R + 1); };
    for (let v = 0; v < 3; v++) for (let c = 0; c < n; c++) { for (let y = 0; y < h; y++) caja((y * w) * n + c, n, w); for (let x = 0; x < w; x++) caja(x * n + c, w * n, h); }
  }

  /** Cierre en gris: tapa lo oscuro más estrecho que 2r + 1 píxeles. Por filas y columnas, con colas de máximos y mínimos. */
  function cerrar(a, W, H, r) {
    const pasa = (E, n, m, paso, salto, sg) => { const S = new Float32Array(E.length), c = new Int32Array(n + 1); for (let k = 0; k < m; k++) { const o = k * salto; let i0 = 0, i1 = 0; for (let i = 0, j = 0; i < n; i++) { while (j < n && j <= i + r) { const x = E[o + j * paso] * sg; while (i1 > i0 && E[o + c[i1 - 1] * paso] * sg <= x) i1--; c[i1++] = j++; } while (c[i0] < i - r) i0++; S[o + i * paso] = E[o + c[i0] * paso]; } } return S; };
    let b = pasa(a, W, H, 1, W, 1); const maximo = b = pasa(b, H, W, W, 1, 1); b = pasa(b, W, H, 1, W, -1); b = pasa(b, H, W, W, 1, -1); b.maximo = maximo; return b;
  }

  /**
   * En algo que brilla, una junta es una línea oscura, fina, larga y con la misma claridad a los dos lados; el borde de un reflejo, no.
   * Devuelve cuánto se queda de cada línea (0 a 1). S: lo que oscurece cada píxel; claro: diferencia entre un lado y el otro; lejos: lo que se
   * aparta de su color la pieza alrededor.
   */
  function juntas(S, claro, lejos, v, vale) {
    const { zw: W, zh: H, de: D } = v, N = W * H, K = new Float32Array(N), visto = new Uint8Array(N), e8 = [1, -1, W, -W, W + 1, W - 1, 1 - W, -1 - W];
    for (let o = 0; o < N; o++) if (S[o] < -.07 && D[o] && vale[D[o] - 1]) K[o] = suave(.5, .2, claro[o]) * suave(.8, .4, lejos[o]) * suave(4, 12, v.borde[o]);
    for (let s = W + 1; s < N - W - 1; s++) {
      if (visto[s] || K[s] < .35) continue; const L = [s], d = D[s]; visto[s] = 1; let x0 = W, x1 = 0, y0 = H, y1 = 0;
      for (let i = 0; i < L.length; i++) { const o = L[i], x = o % W, y = o / W | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < 2 || y < 2 || x > W - 3 || y > H - 3) continue; for (const e of e8) for (const q of [o + e, o + 2 * e]) if (!visto[q] && D[q] === d && K[q] >= .35) { visto[q] = 1; L.push(q); } }
      const largo = hip((x1 - x0) / v.ex, (y1 - y0) / v.ey), ancho = L.length / v.ex / v.ey / Math.max(1, largo), k = suave(45, 95, largo) * suave(4.5, 2.8, ancho); for (const o of L) K[o] *= k;
    }
    for (let o = 0; o < N; o++) if (K[o] && !visto[o]) K[o] = 0; return K;
  }

  /** Foto de trabajo a la mejor resolución que haya: v.rgb, v.zw × v.zh y v.ex, v.ey píxeles por unidad. */
  function fotoDeTrabajo(v, bilineal, minimo = 1.15) {
    const g = v.hd, uw = v.w / v.L, uh = v.h / v.L, e = Math.max(minimo, (g ? g.w : v.w) / uw), W = v.zw = Math.round(uw * e), H = v.zh = Math.round(uh * e); v.ex = W / uw; v.ey = H / uh;
    const rgb = v.rgb = new Uint8ClampedArray(W * H * 3), sd = v.sdw = new Float32Array(W * H), t = [0, 0, 0, 0], kx = v.w / W, ky = v.h / H;
    for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o++) {
      const X = (x + .5) * kx, Y = (y + .5) * ky, s = bilineal(v.sd, v.w, v.h, X, Y, 1); sd[o] = s / kx;
      if (g && s < -4) bilineal(g.px, g.w, g.h, X * g.w / v.w, Y * g.h / v.h, 4, t); else bilineal(v.color, v.w, v.h, X, Y, 3, t);
      rgb[o * 3] = t[0]; rgb[o * 3 + 1] = t[1]; rgb[o * 3 + 2] = t[2];
    }
    return v;
  }

  /** Cuánto mira a la cámara de una foto una cara: 1, de frente; 0, de perfil. */
  const deFrente = (v, p) => { const R = v.cam.R, n = F.lleva(p.A, 0, 0, 1); return R[6] * n[0] - R[7] * n[1] + R[8] * n[2]; };

  /**
   * Separa en cada foto el color de la pieza de la luz que le daba. Deja en cada vista `lim` (color limpio y confianza)
   * y `fino` (detalle claro u oscuro). modo: "quitar", "suavizar" o "dejar". Devuelve el tono de cada pieza del plano.
   */
  function limpiarFotos(vistas, { de: deId, quien }, modo, fiel) {
    const nd = quien.length, cara = quien.findIndex(p => p && p.una.rostro), cabezas = cara < 0 ? null : [0, ...quien.map((p, d) => p && p.def.tipo === "peinado" ? cara + 1 : d + 1)];      // entre una cara y su pelo, la foto pasa de uno a otro sin borde
    // cada píxel, a cuánto está del borde de su pieza (en tercios de píxel)
    for (const v of vistas) {
      const W = v.zw, H = v.zh, D = v.de = new Uint16Array(W * H), b = v.borde = new Uint8Array(W * H).fill(255); for (let o = 0; o < D.length; o++) D[o] = deId[v.id[o]]; const J = cabezas ? D.map(d => cabezas[d]) : D;
      for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o++) if (!D[o] || (x && J[o - 1] !== J[o]) || (x < W - 1 && J[o + 1] !== J[o]) || (y && J[o - W] !== J[o]) || (y < H - 1 && J[o + W] !== J[o]) || !x || !y || x === W - 1 || y === H - 1) b[o] = 0;
      const pasa = (o, e, c) => { const q = b[o + e] + c; if (q < b[o]) b[o] = q; };
      for (let y = 1, o; y < H - 1; y++) for (o = y * W + 1; o < y * W + W - 1; o++) if (b[o]) { pasa(o, -1, 3); pasa(o, -W, 3); pasa(o, -W - 1, 4); pasa(o, -W + 1, 4); }
      for (let y = H - 2, o; y > 0; y--) for (o = y * W + W - 2; o > y * W; o--) if (b[o]) { pasa(o, 1, 3); pasa(o, W, 3); pasa(o, W + 1, 4); pasa(o, W - 1, 4); }
    }
    // tono de cada pieza: el que dice la IA, ajustado con lo que de verdad se ve
    const mide = conf => {
      const M = Array.from({ length: nd }, () => []);
      for (const v of vistas) { const n = new Float64Array(nd + 1); for (let o = 0; o < v.de.length; o++) if (v.borde[o] > 7 && v.sdw[o] < -2.5) n[v.de[o]]++; const s = Array.from(n, x => Math.max(1, Math.round(x / 2500))), c = new Uint32Array(nd + 1); for (let o = 0; o < v.de.length; o++) { const d = v.de[o]; if (!d || v.borde[o] < 8 || v.sdw[o] > -2.5 || (conf && conf(v, o) < .5)) continue; if (c[d]++ % s[d]) continue; M[d - 1].push([v.rgb[o * 3], v.rgb[o * 3 + 1], v.rgb[o * 3 + 2]]); } }
      // piezas con el mismo color y material en el plano: la misma pintura, aunque unas estén a la sombra
      const clave = quien.map(p => p.color && !p.pintar ? p.material + p.color : null), juntas = new Map(); clave.forEach((k, d) => { if (k) juntas.set(k, (juntas.get(k) || []).concat(M[d])); });
      const comun = new Map([...juntas].map(([k, S]) => [k, tonoDe(S, quien[clave.indexOf(k)])]));
      return M.map((S, d) => { const a = tonoDe(S, quien[d]), b = comun.get(clave[d]); return !a || !b ? a || b : quien[d].dibujo ? a : a.map((x, e) => deLog(Math.log(x + 6) * .3 + Math.log(b[e] + 6) * .7)); });
    };
    const tinte = c => { const s = c[0] + c[1] + c[2] + 40; return [(c[0] - c[1]) / s * 3, (c[1] - c[2]) / s * 3]; };
    function tonoDe(S, p) {
      const ia = p && !p.pintar && p.color; if (S.length < 12) return ia || null; const M = materialDe(p); let L = S;
      if (ia) { const a = tinte(ia); L = S.filter(c => { const b = tinte(c); return hip(a[0] - b[0], a[1] - b[1]) < .42; }); if (L.length < S.length * .08 || L.length < 8) return ia; }
      L.sort((a, b) => claridad(a) - claridad(b)); const q = M.metal ? .55 : M.rug < .3 ? .52 : .6, a = Math.floor(L.length * (q - .12)), b = Math.max(a + 1, Math.ceil(L.length * (q + .12))), m = [0, 1, 2].map(e => { let s = 0; for (let i = a; i < b; i++) s += logC[L[i][e]]; return s / (b - a); });
      if (!ia) return m.map(deLog); const i = ia.map(x => logC[Math.round(x)]), dif = Math.abs((m[0] + m[1] + m[2] - i[0] - i[1] - i[2]) / 3), w = FIEL ? .95 - .4 * suave(.5, 1.2, dif) : .75 - .5 * suave(.3, 1, dif); return m.map((x, e) => deLog(x * w + i[e] * (1 - w)));
    }
    /** De lo que se ve en la foto al color del material: un metal pulido se ve más oscuro de lo que es, porque refleja lo que tiene alrededor. */
    const pulir = (t, d) => {
      const p = quien[d] || {}, M = materialDe(p); if (modo === "dejar" || p.pintar) return t; const l = (t[0] + t[1] + t[2]) / 3; if (p.material === "cromo") return t.map(x => (l + (x - l) * .5) * .25 + 205 * .75);
      const k = M.metal ? 1 + (lim(Math.pow(188 / claridad(t), .8), 1, M.sube || 1.5) - 1) * pulido(t) : 1; return t.map(x => lim(x * k, 0, 245));
    };
    const medio = [150, 150, 150], base = quien.map(p => p && p.color); let tonos = mide(null).map((t, d) => t || base[d] || medio);
    // color de la pieza de al lado: la foto y el modelo nunca casan al milímetro
    const COS = [1, .7, 0, -.7, -1, -.7, 0, .7];
    // en una cara, el pelo que asoma por el borde es del pelo; lo de dentro (cejas, barba, arrugas) es suyo siempre
    const delLado = (v, p, x, y) => { if (deFrente(v, p) < .95) return 0; const m = p.una.rostro, C = m.centro ||= new Map(); let c = C.get(v); if (!c) { const q = F.lleva(p.A, m.ox, m.oy, m.z0 + 60 * m.F); v.cam.f(q[0] + p.t[0], q[1] + p.t[1], q[2] + p.t[2], c = [0, 0, 0, 0, 0]); C.set(v, c); } const X = (x / v.ex - c[0]), Y = (y / v.ey - c[1]), u = Math.abs(X * m.c + Y * m.s) / m.lado, w = (Y * m.c - X * m.s) / (m.my / 119); const b = 42 * suave(.86, .96, u) + 22 * suave(.9, .97, u) * (m.quijada > 1.05 ? 1 : 0); return suave(.72, .85, u) * suave(42 + b, 18 + b, w); };
    for (const v of vistas) {
      const W = v.zw, H = v.zh, w = v.aw = W >> 1, h = v.ah = H >> 1, A = new Float32Array(w * h), D = new Uint16Array(w * h), R = [4, 9, 15, 24].map(r => Math.max(1, Math.round(r * v.ex))), f = v.fondo || [-999, 0, 0], dF = o => hip(v.rgb[o * 3] - f[0], v.rgb[o * 3 + 1] - f[1], v.rgb[o * 3 + 2] - f[2]);
      // un hueco enseña el fondo tal cual, y lo de su borde, mezclado; un blanco parecido, sin fondo de verdad al lado, es un dibujo
      const hueco = (o, x, y) => { if (dF(o) < 26) return true; for (let k = 0; k < 8; k++) { const X = x + Math.round(5 * COS[k]), Y = y + Math.round(5 * COS[(k + 6) & 7]), q = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && v.de[q] && dF(q) < 26) return true; } return false; };
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const o = y * 2 * W + x * 2, d = v.de[o]; if (!d) continue; D[y * w + x] = d; const r = v.rgb[o * 3], g = v.rgb[o * 3 + 1], b = v.rgb[o * 3 + 2], t = tonos[d - 1], M = quien[d - 1];
        const aF = hip(r - f[0], g - f[1], b - f[2]); if (aF < 110 && !M.dibujo && hip(t[0] - f[0], t[1] - f[1], t[2] - f[2]) > aF + 110 && hueco(o, x * 2, y * 2)) { A[y * w + x] = 1; continue; }      // fondo que se ve por un hueco
        const dm = (r - t[0]) ** 2 + (g - t[1]) ** 2 + (b - t[2]) ** 2; if (dm < 1500 || M.una.rostro) continue; let peor = INF, ant = 0;
        for (const q of R) for (let k = 0; k < 8; k++) {
          const X = x * 2 + Math.round(q * COS[k]), Y = y * 2 + Math.round(q * COS[(k + 6) & 7]); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const e = v.de[Y * W + X]; if (!e || e === d || e === ant) continue; ant = e;
          const c = tonos[e - 1], claro = Math.min(c[0] + c[1] + c[2], r + g + b) / 3 - (t[0] + t[1] + t[2]) / 3; if (hip(c[0] - c[1] - t[0] + t[1], c[1] - c[2] - t[1] + t[2]) < 40 && !(claro > 75 && dm > 9000)) continue;
          const lejos = (r - c[0]) ** 2 + (g - c[1]) ** 2 + (b - c[2]) ** 2; if (lejos >= peor) continue;
          // si por medio vuelve a verse el color de esta pieza, no es la de al lado que asoma: es una raya o un dibujo suyo
          let corta = false; for (let s = 2, n = 0; s < q; s += 2) { const Z = ((y * 2 + Math.round(s * COS[(k + 6) & 7])) * W + x * 2 + Math.round(s * COS[k])), z = Z * 3; if (v.de[Z] !== d) continue; const dt = hip(v.rgb[z] - t[0], v.rgb[z + 1] - t[1], v.rgb[z + 2] - t[2]), dc = hip(v.rgb[z] - c[0], v.rgb[z + 1] - c[1], v.rgb[z + 2] - c[2]); if (dt < dc * .6 && ++n > 1) { corta = true; break; } }
          if (!corta) peor = lejos;
        }
        A[y * w + x] = suave(1.5, 5, dm / (peor + 100)) * (1 - suave(3500, 9000, peor)) * (M.dibujo ? .5 : 1);
      }
      const junto = [0, 1, -1, w, -w, w + 1, w - 1, 1 - w, -1 - w], pasa = g => { const B = new Float32Array(A.length); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const q = y * w + x; if (D[q]) B[q] = g(q, D[q]); } A.set(B); };
      pasa((q, d) => { let m = 0; for (const e of junto) if (D[q + e] === d && A[q + e] > m) m = A[q + e]; return m; });
      for (let k = 0; k < 2; k++) pasa((q, d) => { let s = 0, n = 0; for (const e of junto) if (D[q + e] === d) { s += A[q + e]; n++; } return s / n; });
      // foto de frente: una franja mal casada es la pieza de al lado; una zona ancha es que ahí la foto tiene razón
      if (fiel) { const n = cerrar(A.map(x => -x), w, h, Math.max(2, Math.round(7 * v.ex))).map(x => suave(.15, .5, -x)); for (let k = 0; k < 4; k++) { const B = n.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const q = y * w + x; for (const e of junto) if (D[q + e] === D[q] && B[q + e] > n[q]) n[q] = B[q + e]; } } for (let q = 0; q < A.length; q++) A[q] *= 1 - n[q]; }
      if (cara >= 0) {      // el pelo y las patillas que la foto deja sobre los lados de la cara, con un margen: su borde va mezclado con la piel
        let K = new Float32Array(A.length), hay = 0, lejos = 1; for (let q = 0; q < A.length; q++) { const p = D[q] && quien[D[q] - 1]; if (!p || !p.una.rostro) continue; const x = q % w, y = (q - x) / w, o = (y * 2 * W + x * 2) * 3, t = tonos[D[q] - 1], m = p.una.rostro, en = m.centro && m.centro.get(v), k0 = delLado(v, p, x * 2, y * 2), oreja = en === undefined ? 0 : suave(.99, 1.04, Math.abs((x * 2 / v.ex - en[0]) * m.c + (y * 2 / v.ey - en[1]) * m.s) / m.lado), gris = oreja ? suave(.6, .3, (v.rgb[o] - v.rgb[o + 2]) / Math.max(1, v.rgb[o] + v.rgb[o + 1] + v.rgb[o + 2]) / Math.max(.05, (t[0] - t[2]) / (t[0] + t[1] + t[2]))) : 0, k = k0 * (1 - oreja * (1 - gris)); if (!k) continue; /* la sombra de dentro de la oreja es suya */ lejos = Math.max(1, Math.round(5 * p.una.rostro.k * v.ex / 2)); const z = k * suave(600, 1500, (v.rgb[o] - t[0]) ** 2 + (v.rgb[o + 1] - t[1]) ** 2 + (v.rgb[o + 2] - t[2]) ** 2 + 2 * (v.rgb[o] - v.rgb[o + 2] - t[0] + t[2]) ** 2), lobulo = en === undefined || !m.barba ? 0 : (1 - oreja) * suave(.84, .9, Math.abs((x * 2 / v.ex - en[0]) * m.c + (y * 2 / v.ey - en[1]) * m.s) / m.lado) * suave(1, 1.2, (v.rgb[o] - v.rgb[o + 2]) / Math.max(1, v.rgb[o] + v.rgb[o + 1] + v.rgb[o + 2]) / Math.max(.05, (t[0] - t[2]) / (t[0] + t[1] + t[2]))) * suave(30, 45, ((y * 2 / v.ey - en[1]) * m.c - (x * 2 / v.ex - en[0]) * m.s) / (m.my / 119)) /* el lóbulo de la foto no se pinta en la barba */; if (lobulo > z) { K[q] = lobulo; hay++; } else if (z > .02) { K[q] = z; hay++; } }
        const pasa = g => { const B = new Float32Array(K.length); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const q = y * w + x; if (D[q]) B[q] = g(q, D[q]); } K = B; };
        if (hay) { for (let k = 0; k < lejos; k++) pasa((q, d) => { let m = 0; for (const e of junto) if (D[q + e] === d && K[q + e] > m) m = K[q + e]; return m; }); for (let k = 0; k < Math.max(2, lejos); k++) pasa((q, d) => { let s = 0, n = 0; for (const e of junto) if (D[q + e] === d) { s += K[q + e]; n++; } return s / n; }); for (let q = 0; q < A.length; q++) if (K[q] > A[q]) A[q] = K[q]; }
      }
      v.aj = A; v.ad = D;
    }
    const confianza = (v, o) => { const x = o % v.zw >> 1, y = (o / v.zw | 0) >> 1; return 1 - v.aj[Math.min(v.ah - 1, y) * v.aw + Math.min(v.aw - 1, x)]; };
    tonos = mide(confianza).map((t, d) => t || base[d] || medio); const salen = tonos.map(pulir), Ls = salen.map(t => t.map(x => Math.log(x + 6)));
    // luz: lo que cambia despacio dentro de una pieza lisa. Detalle: lo que cambia deprisa
    const fuerza = modo === "dejar" ? 1 : modo === "suavizar" ? .5 : 0;
    for (const v of vistas) {
      const W = v.zw, H = v.zh, w = v.aw, h = v.ah, B = new Float32Array(w * h * 3), cj = Array.from({ length: nd + 1 }, () => [w, h, -1, -1]), Lt = tonos.map(t => t.map(x => Math.log(x + 6)));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = cj[v.ad[y * w + x]]; if (x < c[0]) c[0] = x; if (y < c[1]) c[1] = y; if (x > c[2]) c[2] = x; if (y > c[3]) c[3] = y; }
      for (let d = 1; d <= nd; d++) {
        const [x0, y0, x1, y1] = cj[d]; if (x1 < 0) continue; const bw = x1 - x0 + 1, bh = y1 - y0 + 1, a = new Float32Array(bw * bh * 4), t = Lt[d - 1];
        for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const q = (y + y0) * w + x + x0; if (v.ad[q] !== d) continue; const o = ((y + y0) * 2 * W + (x + x0) * 2) * 3, p = 1.001 - v.aj[q], i = (y * bw + x) * 4; for (let e = 0; e < 3; e++) a[i + e] = lim(logC[v.rgb[o + e]], t[e] - 1.6, t[e] + .7) * p; a[i + 3] = p; }
        borrar(a, bw, bh, 4, Math.max(2, Math.round(8 * v.ex / 2)));
        for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const q = (y + y0) * w + x + x0, i = (y * bw + x) * 4; if (v.ad[q] === d) for (let e = 0; e < 3; e++) B[q * 3 + e] = a[i + 3] > 1e-5 ? a[i + e] / a[i + 3] : t[e]; }
      }
      // luminosidad sin sus líneas oscuras finas (se cierra y se vuelve a abrir): lo ancho y oscuro en algo que brilla es un reflejo
      const LU = new Float32Array(W * H); for (let o = 0; o < LU.length; o++) LU[o] = .3 * logC[v.rgb[o * 3]] + .59 * logC[v.rgb[o * 3 + 1]] + .11 * logC[v.rgb[o * 3 + 2]]; const CE = cerrar(LU, W, H, Math.max(1, Math.round(1.25 * v.ex))), SU = new Float32Array(W * H), LA = new Float32Array(W * H), LE = new Float32Array(W * H), tl = Lt.map(t => .3 * t[0] + .59 * t[1] + .11 * t[2]); for (let o = 0; o < SU.length; o++) if (v.de[o]) { SU[o] = Math.min(0, LU[o] - CE[o]); LA[o] = CE.maximo[o] - CE[o]; LE[o] = Math.abs(CE[o] - tl[v.de[o] - 1]); }
      const S = v.lim = new Uint8ClampedArray(W * H * 4), fino = v.fino = new Int8Array(W * H), G = quien.map((p, d) => { const M = materialDe(p || {}), g = x => x + (1 - x) * fuerza, dib = p && p.dibujo, t = tonos[d], ca = t[0] - (t[1] + t[2]) / 2, cb = .866 * (t[1] - t[2]); return { bajo: g(dib ? Math.max(M.bajo, .55) : M.bajo), claro: g(dib ? Math.max(M.claro, .6) : M.claro), oscuro: g(dib ? 1 : M.oscuro), tinte: g(dib ? 1 : M.tinte || (M.rug < .3 ? M.bajo : M.claro * .6)), alto: fuerza ? 9 : M.rug < .3 && !dib ? .22 : .8, brilla: M.rug < .3 && !dib && !fuerza, espejo: M.metal && M.rug < .2 && !dib, dib: !!dib, cs: Math.max(30, t[0] + t[1] + t[2]), ca, cb, cl: hip(ca, cb) }; }), JU = juntas(SU, LA, LE, v, G.map(g => g.brilla));
      for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o++) {
        const d = v.de[o]; if (!d) continue; let hx = Math.min(w - 1, x >> 1), hy = Math.min(h - 1, y >> 1), q = hy * w + hx; if (v.ad[q] !== d) { for (const e of [1, w, w + 1]) if (v.ad[q + e] === d) { q += e; break; } }
        const bien = v.ad[q] === d, t = Lt[d - 1], ts = Ls[d - 1], g = G[d - 1], R0 = v.rgb[o * 3], G0 = v.rgb[o * 3 + 1], B0 = v.rgb[o * 3 + 2], r0 = logC[R0], g0 = logC[G0], b0 = logC[B0], b1 = bien ? B[q * 3] : r0, b2 = bien ? B[q * 3 + 1] : g0, b3 = bien ? B[q * 3 + 2] : b0;
        const lb = .3 * b1 + .59 * b2 + .11 * b3, l = LU[o] - lb, m = lb - .3 * t[0] - .59 * t[1] - .11 * t[2];
        // un color de otro tono (no más claro ni más oscuro ni más blanco: otro) es pintura de verdad, no luz
        const pa = R0 - (G0 + B0) / 2, pb = .866 * (G0 - B0), pc = hip(pa, pb), pt = g.espejo ? 0 : g.cl > 22 ? suave(28, 65, pc) * suave(.92, .65, (pa * g.ca + pb * g.cb) / (pc * g.cl + 1e-3)) : suave(38, 80, pc), ks = Math.min(1, (R0 + G0 + B0) / g.cs), pr = g.dib ? Math.max(pt, suave(35, 75, hip(pa - g.ca * ks, pb - g.cb * ks))) : pt, kb = Math.max(g.bajo, pr * .85), kt = Math.max(g.tinte, pr);
        let fina = l * Math.max(l > 0 ? g.claro : g.oscuro, pr); if (g.brilla && pr < .5) { const surco = SU[o]; fina = lim(l * .1, -.07, .07) + surco * suave(.07, .3, -surco) * g.oscuro * JU[o]; }
        const luz = Math.min(g.alto, kb * m + fina), c0 = r0 - t[0] - l - m, c1 = g0 - t[1] - l - m, c2 = b0 - t[2] - l - m; S[o * 4] = deLog(ts[0] + luz + kt * c0); S[o * 4 + 1] = deLog(ts[1] + luz + kt * c1); S[o * 4 + 2] = deLog(ts[2] + luz + kt * c2);
        const trozo = Math.min(1, v.borde[o] / 9), co = (bien ? 1 - v.aj[q] : .5) * suave(0, 1, trozo) * suave(.2, -2.2, v.sdw[o]); S[o * 4 + 3] = 255 * co; fino[o] = lim(fina * 90 * co, -127, 127);
      }
      v.rgb = null; v.aj = v.ad = null;
    }
    return salen;
  }

  /* ───── 5. Horneado ───── */

  /** Distancia aproximada a todo el conjunto, en una rejilla: para la sombra de los rincones. */
  function rejillaUnion(partes) {
    const c = [INF, INF, INF, -INF, -INF, -INF], M = 52; for (const p of partes) if (!p.resta) for (let e = 0; e < 3; e++) { c[e] = Math.min(c[e], p.caja[e]); c[e + 3] = Math.max(c[e + 3], p.caja[e + 3]); }
    const l = [0, 1, 2].map(e => c[e + 3] - c[e] + 2 * M), h = Math.max(6, Math.cbrt(l[0] * l[1] * l[2] / 7e5)), n = l.map(x => Math.ceil(x / h) + 2), o = [0, 1, 2].map(e => c[e] - M), D = new Float32Array(n[0] * n[1] * n[2]).fill(M);
    for (const p of partes) {
      if (p.material === "cristal") continue; const a = [0, 1, 2].map(e => lim(Math.floor((p.caja[e] - M - o[e]) / h), 0, n[e])), b = [0, 1, 2].map(e => lim(Math.ceil((p.caja[e + 3] + M - o[e]) / h) + 1, 0, n[e]));
      for (let z = a[2]; z < b[2]; z++) for (let y = a[1]; y < b[1]; y++) for (let x = a[0]; x < b[0]; x++) { const q = (z * n[1] + y) * n[0] + x, d = p.d(o[0] + x * h, o[1] + y * h, o[2] + z * h); if (p.resta) { if (-d > D[q]) D[q] = -d; } else if (d < D[q]) D[q] = d; }
    }
    const [nx, ny, nz] = n, cx = nx - 1.001, cy = ny - 1.001, cz = nz - 1.001, A = nx, C = nx * ny;
    return (X, Y, Z) => { X = (X - o[0]) / h; Y = (Y - o[1]) / h; Z = (Z - o[2]) / h; X = X < 0 ? 0 : X > cx ? cx : X; Y = Y < 0 ? 0 : Y > cy ? cy : Y; Z = Z < 0 ? 0 : Z > cz ? cz : Z; const i = X | 0, j = Y | 0, k = Z | 0, u = X - i, v = Y - j, w = Z - k, q = k * C + j * A + i, r = q + C, a = D[q] + (D[q + 1] - D[q]) * u, b = D[q + A] + (D[q + A + 1] - D[q + A]) * u, c = D[r] + (D[r + 1] - D[r]) * u, d = D[r + A] + (D[r + A + 1] - D[r + A]) * u, e = a + (b - a) * v; return e + (c + (d - c) * v - e) * w; };
  }

  /* Ruido que se repite cada 64 puntos: grano liso y celdillas */
  let TABLA = null;
  function tablas() {
    if (TABLA) return TABLA; let s = 7; const azar = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const n = 64, N = n * n * n; let a = Float32Array.from({ length: N }, () => azar() - .5);
    for (let v = 0; v < 2; v++) for (const p of [1, n, n * n]) { const b = new Float32Array(N), M = p * n; for (let i = 0; i < N; i++) { const c = (i / p | 0) % n, x = c === n - 1 ? i - p * (n - 1) : i + p, y = c === 0 ? i + p * (n - 1) : i - p; b[i] = (a[i] * 2 + a[x] + a[y]) / 4; } a = b; }
    let m = 0; for (const x of a) m += x * x; m = Math.sqrt(m / N); for (let i = 0; i < N; i++) a[i] = lim(a[i] / m, -2.5, 2.5);
    const k = 10, L = Array.from({ length: k * k * k }, (_, i) => [i % k, (i / k | 0) % k, i / k / k | 0].map(x => (x + azar() * .9 + .05) * n / k)), c = new Float32Array(N);
    for (let z = 0, q = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, q++) {
      const X = x * k / n | 0, Y = y * k / n | 0, Z = z * k / n | 0; let d1 = INF, d2 = INF;
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) { const P = L[((Z + l + k) % k * k + (Y + j + k) % k) * k + (X + i + k) % k], t = (a, b) => { const d = Math.abs(a - b); return Math.min(d, n - d); }, dx = t(P[0], x), dy = t(P[1], y), dz = t(P[2], z), d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
      c[q] = lim((d2 - d1) / 2.4, 0, 1);
    }
    return TABLA = { liso: a, celdas: c };
  }
  const toma = (T, x, y, z) => { const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z), u = x - fx, v = y - fy, w = z - fz, i = fx & 63, j = (fy & 63) << 6, k = (fz & 63) << 12, i2 = (fx + 1) & 63, j2 = ((fy + 1) & 63) << 6, k2 = ((fz + 1) & 63) << 12, a = T[k | j | i], b = T[k | j | i2], c = T[k | j2 | i], d = T[k | j2 | i2], e = T[k2 | j | i], f = T[k2 | j | i2], g = T[k2 | j2 | i], h = T[k2 | j2 | i2], p = a + (b - a) * u, q = c + (d - c) * u, r = e + (f - e) * u, s = g + (h - g) * u, m = p + (q - p) * v; return m + (r + (s - r) * v - m) * w; };
  /** Altura del grano de un material en un punto de la pieza (media 0). fibra: eje largo de la pieza; cara: eje que más mira. */
  function altura(tipo, tam, x, y, z, fibra, cara) {
    const T = tablas(), e = 4 / tam;
    if (tipo === "cuero") return 1.6 * Math.min(1, toma(T.celdas, x * e * 1.6, y * e * 1.6, z * e * 1.6) * 1.7) - 1 + .2 * toma(T.liso, x * e * 2, y * e * 2, z * e * 2);
    if (tipo === "tela") { const u = (cara === 0 ? y : x) / tam * Math.PI, v = (cara === 2 ? y : z) / tam * Math.PI, a = Math.sin(u) * Math.sin(v); return a > 0 ? Math.abs(Math.sin(v * 2)) * .8 : -Math.abs(Math.sin(u * 2)) * .8 + .8; }
    if (tipo === "veta" || tipo === "pelo") { const k = tipo === "pelo" ? .1 : .055, a = [x, y, z]; a[fibra] *= k; const o = toma(T.liso, a[0] * e * .35, a[1] * e * .35, a[2] * e * .35); return toma(T.liso, a[0] * e + o, a[1] * e + o, a[2] * e) + o * .8; }
    if (tipo === "roca") return toma(T.liso, x * e, y * e, z * e) + .5 * toma(T.liso, x * e * 2.1, y * e * 2.1, z * e * 2.1) + .28 * toma(T.liso, x * e * 4.3, y * e * 4.3, z * e * 4.3);
    return toma(T.liso, x * e, y * e, z * e);
  }
  const peluda = p => { const g = materialDe(p).grano; return !!g && g[0] === "pelo"; };
  /** Por dónde va el pelo en cada vértice de una isla: a lo largo de la pieza que lo lleva, mezclado con las que se funden con ella. */
  /** Las hebras de un mechón, que van de la raíz a la punta y allí se juntan. Deja en HM la altura (media 0), por dónde va el punto (0, raíz; 1, punta) y lo lejos que está del hueco entre dos puntas (0, dentro; 1, fuera). */
  const HM = [0, 0, 1];
  function hebraDe(p, x, y, z) {
    const [t, a, hueco = 1] = p.una.recorre(x, y, z), T = tablas().liso, c = Math.cos(a), s = Math.sin(a), k = (p.de || 0) * 7.31 % 50; HM[1] = t; HM[2] = hueco;
    return HM[0] = (toma(T, c * 8 + 15.3 + k, s * 8 + 19.1, t * 5 + k) * .6 + toma(T, c * 17 + 21.7, s * 17 + 40.3 + k, t * 8) * .5 * suave(1, .55, t)) * suave(-.1, .2, t) * suave(1.15, .7, t);
  }
  const esMechon = p => !!(p.def && p.def.mechon && p.una && p.una.recorre && peluda(p));
  function peinar(m, s) {
    const P = m.malla.pos, N = s.nor, n = s.v.length, U = new Float32Array(n * 3), L = (m.lista.length > 1 ? cercanas(m.partes, m.lista, s.caja, 14) : m.lista).filter(i => !m.partes[i].resta).map(i => {
      const p = m.partes[i], c = p.una.caja, l = [0, 1, 2].map(e => c[e + 3] - c[e]), pedida = { x: 0, y: 1, z: 2 }[p.def && p.def.veta], k = pedida ?? (l[1] > Math.max(l[0], l[2]) * .87 ? 1 : l[0] >= l[2] ? 0 : 2), fija = [0, 1, 2].map(e => e === k ? 1 : 0); return { p, k: p.caja, guia: pedida === undefined && p.una.guia || (() => fija) };
    });
    for (let j = 0; j < n; j++) {
      const i = s.v[j] * 3, x = P[i], y = P[i + 1], z = P[i + 2]; let cerca = INF, g0 = null, a = 0, b = 0, c = 0; const T = [];
      for (const q of L) { const k = q.k; if (L.length > 1 && (x < k[0] - 14 || y < k[1] - 14 || z < k[2] - 14 || x > k[3] + 14 || y > k[4] + 14 || z > k[5] + 14)) continue; const d = Math.abs(q.p.d(x, y, z)); T.push([d, q]); if (d < cerca) cerca = d; }
      T.sort((u, v) => u[0] - v[0]);
      for (const [d, q] of T) { if (g0 && d > cerca + 12) break; const { A, t } = q.p; let g; if (m.una) g = q.guia(x, y, z); else { const X = x - t[0], Y = y - t[1], Z = z - t[2]; g = F.lleva(A, ...q.guia(A[0] * X + A[3] * Y + A[6] * Z, A[1] * X + A[4] * Y + A[7] * Z, A[2] * X + A[5] * Y + A[8] * Z)); } g0 ||= g; const w = (g[0] * g0[0] + g[1] * g0[1] + g[2] * g0[2] < 0 ? -1 : 1) / (d + 1.5) ** 2; a += g[0] * w; b += g[1] * w; c += g[2] * w; }
      const nx = N[j * 3], ny = N[j * 3 + 1], nz = N[j * 3 + 2]; let h = a * nx + b * ny + c * nz; a -= nx * h; b -= ny * h; c -= nz * h; h = hip(a, b, c); if (h < 1e-5) { const e = F.unit(F.cruz(Math.abs(ny) < .9 ? [0, 1, 0] : [1, 0, 0], [nx, ny, nz])); a = e[0]; b = e[1]; c = e[2]; h = 1; } U[j * 3] = a / h; U[j * 3 + 1] = b / h; U[j * 3 + 2] = c / h;
    }
    return U;
  }
  /** Altura del pelo en un punto (media 0): hebras finas estiradas por donde va (u), un poco onduladas (c, de través), y mechones más anchos debajo. */
  function hebras(tam, x, y, z, ux, uy, uz, cx, cy, cz) {
    const T = tablas().liso, e = 4 / tam, g = e * .2, k = toma(T, x * e * .07, y * e * .07, z * e * .07) * .22; ux += cx * k; uy += cy * k; uz += cz * k; let a = 0, b = 0;
    for (let i = -5.5; i < 6; i++) { const s = i * 2.05; a += toma(T, x * e + ux * s, y * e + uy * s, z * e + uz * s) * (1 - i * i / 44); }
    for (let i = -2; i < 3; i++) { const s = i * 2.1; b += toma(T, x * g + ux * s + 17, y * g + uy * s, z * g + uz * s); }
    return a * .25 + b * .24;
  }
  /**
   * Capas de color de una pieza (campo "capas"), en las coordenadas del plano: cuánto tapa cada una en un punto (0 a 1).
   * cur: lo que sobresale la arista; rin: lo metido que está el punto.
   */
  function leerCapas(p) {
    if (p.capas !== undefined) return p.capas; const D = p.def && p.def.capas; if (!Array.isArray(D) || !D.length) return p.capas = null; const E = { x: 0, y: 1, z: 2 }, C = p.una ? p.una.caja : p.caja, par = v => Array.isArray(v) && Number.isFinite(v[0]) && Number.isFinite(v[1]);
    p.capas = D.slice(0, 12).filter(c => c && typeof c === "object").map(c => {
      const plana = c.tipo === "dibujo" || c.tipo === "linea" || c.tipo === "texto", largo = c.eje === "largo" && !plana && !!(p.una && p.una.recorre), e = largo ? 3 : E[c.eje] ?? (plana ? 2 : 1), a = largo ? [0, 1] : [C[e], C[e + 3]], tam = Math.max(1, num(c.tam, 24)), color = F.leerColor(c.color), m = c.material ? materialDe({ material: F.limpiaMaterial(c.material) }) : null, pone = num(c.cantidad, .5), r = { tipo: c.tipo, e, tam, color, fuerza: lim(num(c.fuerza, 1), 0, 1), cantidad: lim(pone, 0, 1), ancho: lim(num(c.ancho, .5), .01, .99), de: num(c.de, a[0]), a: num(c.a, a[1]), rug: c.rug === undefined ? m && m.rug : lim(num(c.rug, .5), .04, 1), metal: c.metal === undefined ? m && m.metal : lim(num(c.metal, 0), 0, 1), blando: lim(num(c.borde, .06), 0, 1), lado: largo || Array.isArray(c.lado) ? 0 : Math.sign(num(c.lado, 0)), mira: Array.isArray(c.lado) ? F.unit([0, 1, 2].map(i => num(c.lado[i], 0))) : null };
      if (largo) { const u = p.una, T = u.mide; r.de *= T; r.a *= T; if (u.ronda && r.tipo === "rayas") r.tam = T / Math.max(1, Math.round(T / tam)); const vuelta = num(c.espiral, 0) * r.tam / TAU; r.por = (x, y, z) => { const q = u.recorre(x, y, z); return q[0] * T + q[1] * vuelta; }; }
      if (c.tipo === "costura") {      // puntadas junto a los dos bordes de una cinta
        const u = p.una; if (!u || p.def.tipo !== "cinta") return null; const g = Math.max(.6, num(c.grueso, 2)) / 2, m = num(c.margen, 4), t = Math.max(1, num(c.puntada, 9)), h = Math.max(.5, num(c.hueco, t * .6)), n = Math.max(1, Math.round(u.mide / (t + h))), paso = u.mide / n;
        r.f = (x, y, z) => { const q = u.recorre(x, y, z); if (q[4] < 0) return INF; const s = Math.abs((q[0] * u.mide / paso % 1) - .5) * paso - t / 2 + g; return hip(Math.max(0, s), Math.abs(q[2]) - q[3] + m) - g; }; r.blando = 0; return r;
      }
      // dibujos planos: se proyectan sobre la pieza a lo largo de su eje
      if (plana) {
        const u = e === 0 ? 2 : 0, w = e === 1 ? 2 : 1, o = [u, w].map((k, i) => (C[k] + C[k + 3]) / 2 + num(Array.isArray(c.c) && c.c[i], 0)), cerrado = c.cerrado === true, P = (Array.isArray(c.puntos) ? c.puntos : []).filter(par).map(k => [k[0] + o[0], k[1] + o[1]]); r.blando = num(c.borde, 0);
        if (c.tipo === "texto") {      // al derecho en las dos caras, y también en la copia del otro lado
          const alto = Math.max(2, num(c.alto, 40)), g = num(c.grueso, alto * .17), T = F.trazosDe(c.texto, alto - g, g).L, al = p.A && determinante(p.A) < 0 ? -1 : 1; if (!T.length) return null;
          const cara = s => F.aLineas(T.map(L => L.map(k => [k[0] * al * (e === 0 ? -s : e === 1 ? 1 : s) + o[0], k[1] * (e === 1 ? s : -1) + o[1]]))), mas = r.lado < 0 ? null : cara(1), menos = r.lado > 0 ? null : cara(-1); r.f = (x, y, n) => Math.abs(n[e]) < .15 ? INF : ((n[e] > 0 ? mas : menos) || mas || menos)(x, y) - g / 2;
        }
        else if (c.tipo === "linea") { if (P.length < 2) return null; const Q = c.curvo === false ? P : F.refinar(P, cerrado, 60, 5, 2), L = cerrado ? [...Q, Q[0]] : Q, g = Math.max(.5, num(c.grueso, 4)) / 2, t = num(c.puntada, 0), f = F.aLineas(t > 0 ? cortar(L, t, num(c.hueco, t * .6)) : [L]); r.f = (x, y) => f(x, y) - g; }
        else { if (P.length < 3) return null; r.f = F.contorno([c.curvo === false ? P : F.refinar(P, true, 42, 5, 2), ...(Array.isArray(c.agujeros) ? c.agujeros : []).map(h => (Array.isArray(h) ? h : []).filter(par).map(k => [k[0] + o[0], k[1] + o[1]])).filter(h => h.length > 2)]); }
        const f = r.f; r.f = (x, y, z, n) => { const q = [x, y, z]; return f(q[u], q[w], n); };
      }
      return r;
    }).filter(c => c && (c.color || c.rug !== null)); if (!p.capas.length) p.capas = null; return p.capas;
  }
  /** Una línea en puntadas: trozos de largo t separados por h. */
  function cortar(L, t, h) { const sal = []; let P = [L[0]], falta = t, pinta = true; for (let i = 1; i < L.length; i++) { let a = L[i - 1]; const b = L[i]; let d = hip(b[0] - a[0], b[1] - a[1]); while (d > falta) { const k = falta / d, m = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; if (pinta) { P.push(m); sal.push(P); } P = [m]; pinta = !pinta; d -= falta; a = m; falta = pinta ? t : h; } falta -= d; if (pinta) P.push(b); } if (pinta && P.length > 1) sal.push(P); return sal; }
  /** n: hacia dónde mira la superficie en ese punto; px: lo que mide un píxel de la textura, para que los bordes salgan suaves. */
  function tapaCapa(c, x, y, z, cur, rin, n, px) {
    const v = c.por ? c.por(x, y, z) : c.e === 0 ? x : c.e === 1 ? y : z, T = tablas(), b = Math.max(c.blando, px * .7 / c.tam); if ((c.lado && n[c.e] * c.lado < .15) || (c.mira && n[0] * c.mira[0] + n[1] * c.mira[1] + n[2] * c.mira[2] < .15)) return 0;
    if (c.f) { const m = Math.max(c.blando, px * .6); return c.fuerza * suave(m, -m, c.f(x, y, z, n)); }
    if (c.tipo === "degradado") return c.fuerza * suave(c.de, c.a, v);
    if (c.tipo === "banda") { const m = px * .6, a = Math.min(c.de, c.a), d = Math.max(c.de, c.a); return c.fuerza * suave(a - m, a + m, v) * suave(d + m, d - m, v); }
    if (c.tipo === "rayas") { const f = v / c.tam - Math.floor(v / c.tam), d = Math.abs(f - .5) * 2; return c.fuerza * suave(1 - c.ancho - b * 1.4, 1 - c.ancho + b * 1.4, d); }
    if (c.tipo === "cuadros") { const s = Math.sin(Math.PI * x / c.tam) * Math.sin(Math.PI * y / c.tam) * Math.sin(Math.PI * (z + c.tam / 2) / c.tam); return c.fuerza * suave(-b * 2, b * 2, s); }
    if (c.tipo === "lunares") { const u = [x, y, z].map(k => k / c.tam), g = u.map(k => k - Math.round(k)); return c.fuerza * suave(c.ancho / 2 + b, c.ancho / 2 - b, hip(g[0], g[1], g[2])); }
    const e = 4 / c.tam, r = toma(T.liso, x * e, y * e, z * e) * .7 + toma(T.liso, x * e * 2.7, y * e * 2.7, z * e * 2.7) * .35;
    if (c.tipo === "manchas") { const u = 1.6 - 3.2 * c.cantidad, k = Math.max(b * 2, px / c.tam * 3); return c.fuerza * suave(u - k, u + k, r); }
    if (c.tipo === "desgaste") return c.fuerza * suave(.25, .75, cur * (.6 + c.cantidad * 1.6) + r * .28 * Math.min(1, cur * 4) - .1);
    if (c.tipo === "suciedad") return c.fuerza * Math.min(.92, .3 + c.cantidad * .65) * suave(.14, .98, rin * (.5 + c.cantidad * .9) + r * .2 * Math.min(1, rin * 3));
    return 0;
  }
  /** El color de una pieza en un punto de su superficie, con sus capas; null si lo saca de la foto. N: hacia dónde mira ahí. */
  function colorEn(p, x, y, z, N) {
    if (!p.color) return null; const { A, t } = p, s = (a, b, c) => [A[0] * a + A[3] * b + A[6] * c, A[1] * a + A[4] * b + A[7] * c, A[2] * a + A[5] * b + A[8] * c], q = s(x - t[0], y - t[1], z - t[2]), n = s(...N), c = p.color.slice();
    for (const k of leerCapas(p) || []) if (k.color) { const w = tapaCapa(k, ...q, 0, 0, n, 1); if (w > 0) for (let e = 0; e < 3; e++) c[e] += (k.color[e] - c[e]) * w; } return c;
  }
  const TINTE = { madera: .2, hierba: .24, tierra: .2, hoja: .07, hueso: .06, papel: .02, piedra: .16, goma: .035, metal: .012, cuero: .06, tela: .05, pelo: .16, piel: .04, plastico: .015 };

  /** Rellena hacia fuera el borde de las islas para que al filtrar no aparezcan costuras. */
  function sangrar(T, W, H, vueltas) {
    let b = []; const N = W * H; for (let o = 0; o < N; o++) { if (T[o * 4 + 3]) continue; const x = o % W; if ((x && T[o * 4 - 1]) || (x < W - 1 && T[o * 4 + 7]) || (o >= W && T[(o - W) * 4 + 3]) || (o < N - W && T[(o + W) * 4 + 3])) b.push(o); }
    for (let k = 0; k < vueltas && b.length; k++) {
      const c = new Uint8Array(b.length * 4); b.forEach((o, i) => { const x = o % W; let r = 0, g = 0, l = 0, a = 0, n = 0; for (const [q, ok] of [[o - 1, x > 0], [o + 1, x < W - 1], [o - W, o >= W], [o + W, o < N - W]]) if (ok && T[q * 4 + 3]) { r += T[q * 4]; g += T[q * 4 + 1]; l += T[q * 4 + 2]; a = 255; n++; } if (n) { c[i * 4] = r / n; c[i * 4 + 1] = g / n; c[i * 4 + 2] = l / n; c[i * 4 + 3] = a; } });
      const s = []; b.forEach((o, i) => { T.set(c.subarray(i * 4, i * 4 + 4), o * 4); }); for (const o of b) { const x = o % W; for (const [q, ok] of [[o - 1, x > 0], [o + 1, x < W - 1], [o - W, o >= W], [o + W, o < N - W]]) if (ok && !T[q * 4 + 3]) { T[q * 4 + 3] = 1; s.push(q); } } for (const q of s) T[q * 4 + 3] = 0; b = s;
    }
  }

  /** Color de la foto en un punto, sin coger nada de la pieza de al lado. Devuelve cuánto se fía (0 a 1). */
  function muestra(v, X, Y, de, sal) {
    const W = v.zw, x = lim(X - .5, 0, W - 1.001), y = lim(Y - .5, 0, v.zh - 1.001), i = x | 0, j = y | 0, u = x - i, w = y - j, D = v.de, S = v.lim; let r = 0, g = 0, b = 0, n = 0, m = 0;
    for (let q = 0; q < 4; q++) { const o = (j + (q >> 1)) * W + i + (q & 1); if (D[o] !== de) continue; const p = (q & 1 ? u : 1 - u) * (q & 2 ? w : 1 - w), a = S[o * 4 + 3], c = p * (a + .5); m += p * a; n += c; r += S[o * 4] * c; g += S[o * 4 + 1] * c; b += S[o * 4 + 2] * c; }
    if (n < 1e-4) return 0; sal[0] = r / n; sal[1] = g / n; sal[2] = b / n; return m / 255;
  }

  /** Distancia a lo fundido contando solo lo que hay cerca de un triángulo. */
  function cercaDe(m, P, a, b, c, g) {
    const k = [0, 1, 2].map(e => Math.min(P[a + e], P[b + e], P[c + e])).concat([0, 1, 2].map(e => Math.max(P[a + e], P[b + e], P[c + e]))), ids = cercanas(m.partes, m.lista, k, g); if (!ids.length || ids.length === m.lista.length) return m.f; const q = ids.join(); m.cerca ||= new Map(); let f = m.cerca.get(q); if (!f) m.cerca.set(q, f = campo(m.partes, ids)); return f;
  }

  /** Todo junto: mallas, reparto y texturas. o: { partes, grupos, vistas, bilineal, eje, plano0, triangulos, textura, luces, calidad, niveles } */
  function acabar(o) { FIEL = !!o.fiel && !o.estilo; try { return acaba(o); } finally { FIEL = false; } }
  function acaba(o) {
    const { partes, vistas } = o, C = o.C || crearConchas(partes, o.grupos), T0 = Date.now(), tiempos = {}, marca = n => { tiempos[n] = Date.now() - T0; };
    C.holgura = o.holgura; mallar(C, o.medida || .5, o.calidad); marca("mallas");
    for (const v of vistas) { if (!v.sdw || !v.rgb) fotoDeTrabajo(v, o.bilineal, o.calidad < 1 ? .9 : 1.15); mirarDesde(v, partes, C.lista); } marca("mirar");
    const M = manchas(partes, C, vistas.length ? 45 : 2), tonos = limpiarFotos(vistas, M, o.luces || "quitar", o.fiel), Lt = tonos.map(t => t.map(x => Math.log(x + 6))), union = rejillaUnion(partes); marca("limpiar");
    // cuánto se ve cada copia y de qué color
    const ver = new Float64Array(partes.length + 1), suma = new Float64Array((partes.length + 1) * 3), esc = vistas.length ? Math.max(...vistas.map(v => v.ex)) : 2;
    for (const v of vistas) for (let q = 0; q < v.id.length; q++) { const id = v.id[q]; if (!id || v.lim[q * 4 + 3] < 110) continue; ver[id] += 1 / v.ex / v.ey; for (let e = 0; e < 3; e++) suma[id * 3 + e] += v.lim[q * 4 + e] / v.ex / v.ey; }
    const medio = id => [0, 1, 2].map(e => suma[id * 3 + e] / Math.max(1e-6, ver[id]));
    /** El color de la cara a cada altura (frente, mejilla, barba), tomado de la foto donde aún se ve bien: con él se pinta el lado que no se ve. */
    const cuellos = vistas.length ? partes.find(p => p.una.rostro && !p.resta) : null, perfiles = new Map(), perfil = d => {
      if (perfiles.has(d)) return perfiles.get(d); const p = partes.find((q, i) => M.de[i + 1] === d && q.una.rostro), m = p && p.una.rostro, v = vistas[0]; if (!m || !v) { perfiles.set(d, null); return null; }
      const N = 48, L = [[], []], t = [0, 0, 0, 0, 0]; for (const k of [0, 1]) { const F2 = []; for (let j = 0; j < N; j++) {
        const s = [0, 0, 0, 0], y = m.T + (m.my - m.T) * j / (N - 1); for (let i = 0; i < 9; i++) for (const z of [30, 55]) { const x = (k ? 1 : -1) * m.lado * (.66 + .03 * i), X = m.ox + x * m.c - y * m.s, Y = m.oy + x * m.s + y * m.c, q = F.lleva(p.A, X, Y, m.z0 + z * m.F); v.cam.f(q[0] + p.t[0], q[1] + p.t[1], q[2] + p.t[2], t); const a = t[0] * v.ex | 0, b = t[1] * v.ey | 0; if (a < 0 || b < 0 || a >= v.zw || b >= v.zh) continue; const o = b * v.zw + a; if (v.de[o] !== d || v.lim[o * 4 + 3] < 150) continue; if (y < m.my * .6 && hip(v.lim[o * 4] - tonos[d - 1][0], v.lim[o * 4 + 1] - tonos[d - 1][1], v.lim[o * 4 + 2] - tonos[d - 1][2]) > 55) continue; for (let e = 0; e < 3; e++) s[e] += Math.log(v.lim[o * 4 + e] + 6); s[3]++; }
        F2.push(s[3] > 2 ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : null); }
        const hay = F2.map((c, i) => c ? i : -1).filter(i => i >= 0); if (!hay.length) { perfiles.set(d, null); return null; } const lleno = F2.map((c, i) => c || F2[hay.reduce((a, b) => Math.abs(b - i) < Math.abs(a - i) ? b : a)]);
        L[k] = lleno.map((_, i) => [0, 1, 2].map(e => { let s = 0, n = 0; for (let j = -3; j <= 3; j++) { const c = lleno[i + j]; if (c) { const w = 4 - Math.abs(j); s += c[e] * w; n += w; } } return s / n; })); }
      // hasta dónde enseña la foto la cara a cada altura, por cada lado: de ahí hacia atrás, la barba se repite en espejo
      const enFoto = (x, y, z) => { const q = F.lleva(p.A, m.ox + x * m.c - y * m.s, m.oy + x * m.s + y * m.c, m.z0 + z * m.F); v.cam.f(q[0] + p.t[0], q[1] + p.t[1], q[2] + p.t[2], t); return [t[0] * v.ex, t[1] * v.ey]; }, borde = [0, 1].map(k => { const L = Array.from({ length: N }, (_, j) => { const y = m.T + (m.my - m.T) * j / (N - 1); let ult = 0; for (let i = 100; i > 30; i--) { const [a, b] = enFoto((k ? 1 : -1) * m.lado * i / 100, y, 30), o = (b | 0) * v.zw + (a | 0); if (a < 0 || b < 0 || a >= v.zw || b >= v.zh || v.de[o] !== d || v.lim[o * 4 + 3] < 150) continue; ult = m.lado * i / 100; break; } return ult; }); return L.map((_, j) => { const S = L.slice(Math.max(0, j - 2), j + 3).filter(Boolean).sort((a, b) => a - b); return S.length ? S[S.length >> 1] : 0; }); });
      const P = { m, pelusa: (x, y, z, q, sal) => {
        const X = (x - m.ox) * m.c + (y - m.oy) * m.s, Y = -(x - m.ox) * m.s + (y - m.oy) * m.c, j = lim((Y - m.T) / (m.my - m.T) * (N - 1), 0, N - 1.001), i = j | 0, B = borde[X > 0 ? 1 : 0], b = B[i] * (1 - j + i) + B[i + 1] * (j - i); if (b < m.lado * .5) return 0; const ancho = 15 * m.k, s = Math.abs(((q[2] / 13 + 7.3) % 2 + 2) % 2 - 1); return muestra(v, ...enFoto((X > 0 ? 1 : -1) * (b - 4 * m.k - ancho * s), Y, 30), d, sal);
      }, color: (x, y, z, sal) => { const q = m.a(x, y, z), a = lim((((-(x - m.ox) * m.s + (y - m.oy) * m.c) - m.T) / (m.my - m.T)) * (N - 1), 0, N - 1.001), i = a | 0, f = a - i, k = suave(-20, 20, q[0]), de = (k, e) => L[k][i][e] * (1 - f) + L[k][Math.min(N - 1, i + 1)][e] * f; for (let e = 0; e < 3; e++) sal[e] = Math.exp(de(0, e) * (1 - k) + de(1, e) * k) - 6; return suave(-14, 12, q[2]) * suave(-60, -30, q[1]); } }; perfiles.set(d, P); return P;
    }, deCara = [0, 0, 0];
    /** Copias que comparten trozo de textura: solo se separan las que la foto enseña bien o con otro color. */
    const lienzos = [];
    for (const m of C.moldes) {
      const id = c => c.sola + 1, orden = [...m.copias].sort((a, b) => ver[id(b)] - ver[id(a)]), jefe = orden[0]; if (jefe.sola < 0) { lienzos.push({ m, jefe, copias: [jefe], mira: [jefe] }); continue; }
      const L = [{ m, jefe, copias: [jefe], mira: orden.slice(0, 6) }], a = medio(id(jefe));
      for (const c of orden.slice(1)) { const v = ver[id(c)], b = medio(id(c)), otro = v > 220 && Math.max(...a.map((x, e) => Math.abs(x - b[e]))) > 45; if ((v > 900 && v > ver[id(jefe)] * .3 && m.copias.length <= 6 && L.length < 4) || (otro && L.length < 40)) L.push({ m, jefe: c, copias: [c], mira: [c, ...orden.filter(x => x !== c).slice(0, 4)] }); else L[0].copias.push(c); }
      lienzos.push(...L);
    }
    const sal = [0, 0, 0], t = [0, 0, 0, 0, 0], eje = o.eje ?? -1, plano0 = o.plano0 || 0;
    /** Lo que una foto ve en un punto: peso (0 a 1) y color en sal. cruza: vale también lo de detrás, a través de la misma pieza. */
    const ve = (v, x, y, z, a, b, c, de, cruza) => {
      const { R, k } = v.cam; v.cam.f(x, y, z, t); const X = t[0] * v.ex, Y = t[1] * v.ey; if (!(X >= 0 && Y >= 0 && X < v.zw && Y < v.zh)) return 0;
      const D = k > 1e-6 ? 1 / k - t[2] : 1e6, l = Math.sqrt(t[3] * t[3] + t[4] * t[4] + D * D), g = ((R[0] * a - R[1] * b + R[2] * c) * -t[3] + (R[3] * a - R[4] * b + R[5] * c) * -t[4] + (R[6] * a - R[7] * b + R[8] * c) * D) / l;
      if (cruza) { const q = Math.abs(g); return q < .1 ? 0 : muestra(v, X, Y, de, sal) * suave(.1, .45, q); }
      if (g < .06) return 0; const q = (Y | 0) * v.zw + (X | 0), z0 = hondo(t[2], k), tol = 1.5 + 1.6 * Math.sqrt(1 - g * g) / Math.max(.12, g) / v.ex; if (v.z[q] > z0 + (v.de[q] === de ? tol * 3 + 3 : tol)) return 0;
      G2 = g; return muestra(v, X, Y, de, sal) * suave(.06, .32, g);
    };
    /**
     * Lo que la foto no enseña (la espalda) lleva la misma tela que lo que sí: de cada material se busca en la foto el trozo más limpio, y se repite en espejo sin
     * sus manchas; y a cada altura, el mismo desgaste que por delante (el barro del bajo, lo gastado de arriba).
     */
    const telas = new Map(), telaDe = (d, p) => {
      if (telas.has(d)) return telas.get(d); telas.set(d, null); if (!FIEL || !vistas.length || p.dibujo || p.una.rostro || !/^(cuero|tela|goma|lana|madera|piedra|tierra|)$/.test(p.material || "")) return null;
      const v = vistas[0], W = v.zw, H = v.zh, S = v.lim, tl = Lt[d - 1], lu = q => .3 * logC[S[q * 4]] + .59 * logC[S[q * 4 + 1]] + .11 * logC[S[q * 4 + 2]]; let mejor = null;
      const c = [W, H, 0, 0], filas = new Float64Array(Math.ceil(H / v.ey / 10) * 4); for (let y = 0, q = 0; y < H; y++) for (let x = 0; x < W; x++, q++) { if (v.de[q] !== d) continue; if (x < c[0]) c[0] = x; if (y < c[1]) c[1] = y; if (x > c[2]) c[2] = x; if (y > c[3]) c[3] = y; if (S[q * 4 + 3] < 120) continue; const f = (y / v.ey / 10 | 0) * 4; for (let e = 0; e < 3; e++) filas[f + e] += logC[S[q * 4 + e]] - tl[e]; filas[f + 3]++; }
      for (const s of [90, 64, 46, 32, 22]) {
        const w = Math.round(s * v.ex), paso = Math.max(3, w >> 2), n = 8; for (let y = c[1]; y + w <= c[3]; y += paso) for (let x = c[0]; x + w <= c[2]; x += paso) {
          const T = []; let bien = true; for (let j = 0; j < n && bien; j++) for (let i = 0; i < n; i++) { let m = 0, k = 0; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) { const q = (y + Math.floor((j + (b + .5) / 3) * w / n)) * W + x + Math.floor((i + (a + .5) / 3) * w / n); if (v.de[q] === d && S[q * 4 + 3] > 60) { m += lu(q); k++; } } if (k < 8) { bien = false; break; } T.push(m / k); }
          if (!bien) continue; const me = T.reduce((a, b) => a + b) / T.length, va = Math.sqrt(T.reduce((a, b) => a + (b - me) ** 2, 0) / T.length); if (!mejor || va < mejor.va) mejor = { x, y, w, va };
        }
        if (mejor && mejor.va < .22) break; if (mejor && s > 32) mejor = mejor.va < .3 ? mejor : null; if (mejor) break;
      }
      if (!mejor) return null; const { x: x0, y: y0, w } = mejor, D = new Float32Array(w * w * 4); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const q = ((y0 + y) * W + x0 + x) * 4, o = (y * w + x) * 4; for (let e = 0; e < 3; e++) D[o + e] = logC[S[q + e]]; D[o + 3] = 1; }
      const B = D.slice(); borrar(B, w, w, 4, Math.max(2, Math.round(w / 9))); for (let o = 0; o < D.length; o += 4) for (let e = 0; e < 3; e++) D[o + e] = lim(D[o + e] - B[o + e] / B[o + 3], -.5, .5);
      const F0 = []; for (let i = 0; i < filas.length; i += 4) F0.push(filas[i + 3] > 30 * v.ex ? [0, 1, 2].map(e => filas[i + e] / filas[i + 3]) : null); const hay = F0.map((f, i) => f ? i : -1).filter(i => i >= 0); let L = null;
      if (hay.length) { const lleno = F0.map((f, i) => f || F0[hay.reduce((a, b) => Math.abs(b - i) < Math.abs(a - i) ? b : a)]); L = lleno.map((_, i) => [0, 1, 2].map(e => { let s = 0, n = 0; for (let j = -3; j <= 3; j++) if (lleno[i + j]) { s += lleno[i + j][e] * (4 - Math.abs(j)); n += 4 - Math.abs(j); } return lim(s / n, -.45, .45); })); }
      const ex = v.ex, punto = (u, r, k, s) => { u = Math.abs(u) * ex; r = Math.abs(r) * ex; const P = 2 * (w - 1); u %= P; r %= P; if (u > w - 1) u = P - u; if (r > w - 1) r = P - r; const i = Math.min(w - 2, u | 0), j = Math.min(w - 2, r | 0), a = u - i, b = r - j, o = (j * w + i) * 4; for (let e = 0; e < 3; e++) s[e] += k * ((D[o + e] * (1 - a) + D[o + 4 + e] * a) * (1 - b) + (D[o + w * 4 + e] * (1 - a) + D[o + w * 4 + 4 + e] * a) * b); };
      const tela = { en: (x, y, z, a, b, c, s) => {
        s[0] = s[1] = s[2] = 0; a = a * a * a * a; b = b * b * b * b; c = c * c * c * c; const t = a + b + c || 1, k = suave(-.25, .25, toma(tablas().liso, x * .045, y * .045, z * .045)); for (const [u, r, p] of [[z, y, a / t], [x, z, b / t], [x, y, c / t]]) if (p > .03) { if (k < 1) punto(u + 1000, r + 1000, p * (1 - k), s); if (k > 0) punto(r * .6 + u * .8 + 1400, u * -.6 + r * .8 + 1700, p * k, s); }
        if (L) { v.cam.f(x, y, z, t_); const f = lim(t_[1] / 10 - .5, 0, L.length - 1.001), i = f | 0, h = f - i; for (let e = 0; e < 3; e++) s[e] += .85 * (L[i][e] * (1 - h) + L[i + 1][e] * h); }
      } }; telas.set(d, tela); return tela;
    }, t_ = [0, 0, 0, 0, 0], deTela = [0, 0, 0];
    let G2 = 0; const acum = [0, 0, 0, 0];
    // con fotos de frente, de lado y de espaldas: en la cara manda la de frente hasta la sien, para que los ojos no salgan dos veces; en lo demás, la que mejor lo ve
    const varias = FIEL && vistas.length > 1, caras = new Set(varias ? partes.flatMap((p, i) => p.una.rostro ? [M.de[i + 1]] : []) : []);
    const mirar = (x, y, z, a, b, c, de) => { let r = 0, g = 0, l = 0, s = 0, m = 0, deja = 1; for (const v of vistas) { const w = ve(v, x, y, z, a, b, c, de, false) * (v === vistas[0] ? 1 : deja); if (w < .004) continue; if (v === vistas[0] && caras.has(de)) deja = 1 - w * suave(.24, .42, G2); const p = varias ? w * Math.pow(G2, 7) * (v === vistas[0] && deja < 1 ? 1 / Math.max(.02, deja) : 1) : w * G2 * G2 * G2; r += sal[0] * p; g += sal[1] * p; l += sal[2] * p; s += p; if (w > m) m = w; } if (s) { acum[0] = r / s; acum[1] = g / s; acum[2] = l / s; } acum[3] = m; return m; };

    /** quiero: triángulos (0, todos; negativo, los que pida). ligera: la versión de móvil, que con cientos de piezas no puede bajar tanto. */
    const nivel = (quiero, T, ligera) => {
      let e = o.fino || .16, es = e, hay, claro = o.avance ? 4 : 1; if (ligera) quiero = lim(quiero + 28 * (C.moldes.length - 40), quiero, quiero * 3);
      const deSiembra = q => C.lista.reduce((s, c) => s + (c.molde.siembra ? q(c) : 0), 0), sube = (n, cabe, mas = 2.6) => lim(Math.pow(n / Math.max(1, cabe), 1.1), 1.1, mas);
      let peorB = INF, peorS = INF;      // cuando ya no baja más, no se insiste
      for (;;) {
        const todos = mallar(C, e, o.calidad, es), todosS = deSiembra(c => c.tri.length / 3); if (quiero < 0 && ((e < .48 && todos - todosS > 170000) || (es < .48 && todosS > 170000))) { if (todos - todosS > 170000) e = .5; if (todosS > 170000) es = .5; continue; }
        const cupoS = (quiero < 0 ? 70000 : quiero * .5) * 1.5; if (quiero && es < 2.2 && todosS > cupoS && !(o.tope && es > o.tope)) { es = Math.min(2.2, Math.max(.5, es * sube(todosS, cupoS))); continue; } hay = tapar(partes, C); if (!quiero) break;      // mirar lo que se tapa es lo lento: antes, que lo sembrado ande cerca de su cupo
        // lo sembrado (mil mechones, mil hojas) tiene su propio cupo: si no, se lleva los triángulos y lo redondo se queda con caras planas
        const hs = deSiembra(c => c.vistos), hb = hay - hs;
        if (quiero < 0) { const cb = e < .48 ? 40000 : 110000, cs = 70000; const masB = hb > cb && e < 60 && !(e > 2.4 && hb > peorB * .98), masS = hs > cs && es < 60 && !(es > 2.4 && hs > peorS * .98); peorB = hb; peorS = hs; if (!masB && !masS) break; if (masB) e *= sube(hb, cb, Math.max(1.1, e < .48 ? .5 / e : 2.6)); if (masS) es = Math.max(.5, es * sube(hs, cs)); continue; }
        if (hay <= quiero * 1.02 || (o.tope && Math.max(e, es) > o.tope)) break; const cs = Math.min(hs, Math.max(quiero * .45, quiero - hb)), cb = quiero - cs, masS = hs > cs * 1.02, masB = hb > cb * 1.02 || !masS;
        if (o.tope) { if (o.estilo && masS && es > 6 && claro < 3 && aclarar(partes, C, claro + 1)) { claro++; continue; } if (masB) e *= sube(hb, cb); if (masS) es *= sube(hs, cs); continue; }
        if (masS && es > 2.4 && claro < 4) { claro = aclarar(partes, C, claro + 1) ? claro + 1 : 4; continue; }      // antes que deformar lo grande, menos hojas
        if (Math.max(masB ? e : 0, masS ? es : 0) >= 16 || (ligera && Math.min(masB ? e : 99, masS ? es : 99) >= 6 && hay <= 19500)) break; const pon = (e, n, cabe) => e < 6 ? Math.min(6, e * sube(n, cabe)) : e * 1.25; if (masB) e = pon(e, hb, cb); if (masS) es = pon(es, hs, cs);
      }
      marca("nivel");
      const M0 = T > 3000 ? 3 : 2, R = [], donde = [], errorDe = m => m.siembra ? es : e;
      for (const m of C.moldes) {
        const nt = m.malla.tri.length / 3, vale = new Uint8Array(nt); for (const c of m.copias) for (let i = 0; i < nt; i++) if (!c.tapa[i]) vale[i] = 1;
        const P = m.malla.pos; m.islas = islas(m.malla, vale, m.lista.some(i => m.partes[i].una.rostro) ? .15 : .7); m.f = campo(m.partes, m.lista);
        for (const s of m.islas) {
          s.caja = [INF, INF, INF, -INF, -INF, -INF]; for (const i of s.v) for (let k = 0; k < 3; k++) { const x = P[i * 3 + k]; if (x < s.caja[k]) s.caja[k] = x; if (x > s.caja[k + 3]) s.caja[k + 3] = x; }
          const cerca = m.lista.length > 1 ? cercanas(m.partes, m.lista, s.caja, 6 + errorDe(m)) : m.lista, f = s.f = cerca.length === m.lista.length ? m.f : campo(m.partes, cerca), nn = s.nor = new Float32Array(s.v.length * 3), N = s.N, llano = new Float32Array(s.v.length * 4);
          s.t.forEach((q, k) => { const ids = [s.tri[k * 3], s.tri[k * 3 + 1], s.tri[k * 3 + 2]]; for (let j = 0; j < 3; j++) { const A = s.v[ids[j]] * 3, B = s.v[ids[(j + 1) % 3]] * 3, D = s.v[ids[(j + 2) % 3]] * 3, u = [P[B] - P[A], P[B + 1] - P[A + 1], P[B + 2] - P[A + 2]], v = [P[D] - P[A], P[D + 1] - P[A + 1], P[D + 2] - P[A + 2]], g = Math.acos(lim((u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (Math.hypot(...u) * Math.hypot(...v) || 1), -1, 1)); for (let i = 0; i < 3; i++) nn[ids[j] * 3 + i] += N[q * 3 + i] * g; const l = Math.hypot(...F.cruz(u, v)); for (let i = 0; i < 3; i++) llano[ids[j] * 4 + i] += N[q * 3 + i] * l; llano[ids[j] * 4 + 3] += l; } });
          for (let j = 0; j < s.v.length; j++) {
            const n = F.unit([nn[j * 3], nn[j * 3 + 1], nn[j * 3 + 2]]), i = s.v[j] * 3, x = P[i], y = P[i + 1], z = P[i + 2], h = .3, a = f(x + h, y - h, z - h), b = f(x - h, y - h, z + h), c = f(x - h, y + h, z - h), d = f(x + h, y + h, z + h), g = F.unit([a - b - c + d, -a - b + c + d, -a + b - c + d]);
            // en un canto redondeado manda la cara grande que llega a él: así lo liso se ve liso, sin vetas, y del canto se encarga el relieve
            const o = g[0] * n[0] + g[1] * n[1] + g[2] * n[2] > .8 ? g : n, l = llano[j * 4 + 3], q = [0, 1, 2].map(k => llano[j * 4 + k]), u = Math.hypot(...q), va = suave(.95, .985, u / (l || 1)) * suave(.9945, .975, (o[0] * q[0] + o[1] * q[1] + o[2] * q[2]) / (u || 1));
            nn.set(va > 0 ? F.unit(o.map((x, k) => x * (1 - va) + q[k] / u * va)) : o, j * 3);
          }
          // un triángulo muy fino junto a un canto puede quedar torcido, y un metal ahí reflejaría negro: la inclinación buena es la de la forma
          if (s.t.length < 5) s.t.forEach((q, k) => {
            const ids = [s.tri[k * 3], s.tri[k * 3 + 1], s.tri[k * 3 + 2]], V = ids.map(j => [0, 1, 2].map(i => P[s.v[j] * 3 + i])), L = Math.max(...[0, 1, 2].map(j => Math.hypot(...V[j].map((x, i) => x - V[(j + 1) % 3][i])))), S2 = Math.hypot(...F.cruz(V[1].map((x, i) => x - V[0][i]), V[2].map((x, i) => x - V[0][i]))); if (S2 / L > 2.5) return;
            const [x, y, z] = [0, 1, 2].map(i => (V[0][i] + V[1][i] + V[2][i]) / 3), h = .2, a = f(x + h, y - h, z - h), b = f(x - h, y - h, z + h), c = f(x - h, y + h, z - h), d = f(x + h, y + h, z + h), g = F.unit([a - b - c + d, -a - b + c + d, -a + b - c + d]); if (g[0] * N[q * 3] + g[1] * N[q * 3 + 1] + g[2] * N[q * 3 + 2] > .8) return;
            for (const j of ids) nn.set(g, j * 3);
          });
          s.flu = cerca.some(i => peluda(m.partes[i])) ? peinar(m, s) : null;
        }
      }
      marca("islas");
      // cuánta textura merece cada trozo: lo que la foto enseña, toda; lo que nadie ha visto, menos
      for (const l of lienzos) { const P = l.m.malla.pos, TT = l.m.malla.tri; l.sitios = l.m.islas.map((s, i) => {
        let a = 0, b = 0; if (vistas.length) for (let k = 0, paso = Math.max(1, s.t.length / 40 | 0); k < s.t.length; k += paso) { const q = s.t[k], A = TT[q * 3] * 3, B = TT[q * 3 + 1] * 3, D = TT[q * 3 + 2] * 3, x = (P[A] + P[B] + P[D]) / 3, y = (P[A + 1] + P[B + 1] + P[D + 1]) / 3, z = (P[A + 2] + P[B + 2] + P[D + 2]) / 3; b++; s.f(x, y, z); const dueno = l.jefe.sola < 0 ? DUENO : l.jefe.sola; for (const c of l.mira.slice(0, 3)) if (mirar(...F.lleva(c.A, x, y, z).map((v, k) => v + c.t[k]), ...F.lleva(c.A, s.N[q * 3], s.N[q * 3 + 1], s.N[q * 3 + 2]), M.de[dueno + 1]) > .15) { a++; break; } }
        const peso = (vistas.length ? .55 + .45 * Math.min(1, a / b * 2.2) : 1) * (l.m.siembra && !o.avance ? lim(Math.sqrt(l.m.copias.length) * .7, 1, 1.9) : l.m.partes.some((p, i) => p.una.rostro && l.m.lista.includes(i)) ? 2.2 : 1); /* un mechón que se ve veinte veces merece más textura */ R.push([s.w * peso, s.h * peso]); donde.push([l, i]); return { peso, visto: a / b }; }); }
      const caben = (k, W, H) => empaquetar(R.map(r => [Math.ceil(r[0] * k) + 2 * M0 + 1, Math.ceil(r[1] * k) + 2 * M0 + 1]), W, H), area = R.reduce((s, r) => s + r[0] * r[1], 0), tope = esc * (o.nitidez || 1.3);
      let W = T, H = T, k = 0, P2 = null; const busca = (W, H) => { let a = 0, b = Math.min(tope, Math.sqrt(W * H / area) * 1.02), p = null; const q = caben(b, W, H); if (q) return [b, q]; for (let i = 0; i < 9; i++) { const c = (a + b) / 2, r = caben(c, W, H); if (r) { a = c; p = r; } else b = c; } return [a, p]; };
      for (;;) { [k, P2] = busca(W, H); if (!P2) { if (W >= 4096) throw new Error("El modelo tiene demasiadas piezas para esta textura."); W *= 2; H *= 2; continue; } if (k < tope || W <= 512) break; const [w, h] = W === H ? [W, H / 2] : [W / 2, H], r = busca(w, h); if (r[0] < tope) break; W = w; H = h; }
      P2.forEach(([x, y, g], n) => { const [l, i] = donde[n], s = l.m.islas[i], q = l.sitios[i], z = k * q.peso; q.k = z; if (g) { q.E1 = s.Y; q.E2 = s.X.map(v => -v); q.x = x + M0 - s.y0 * z; q.y = y + M0 + (s.x0 + s.w) * z; } else { q.E1 = s.X; q.E2 = s.Y; q.x = x + M0 - s.x0 * z; q.y = y + M0 - s.y0 * z; } });
      marca("reparto");

      const nw = Math.min(W, o.relieve || 2048), nh = nw * H / W, tex = new Uint8ClampedArray(W * H * 4), nrm = new Uint8ClampedArray(nw * nh * 4), mr = new Uint8ClampedArray(nw * nh * 4), gordo = new Int8Array(nw * nh * 2), propio = new Uint8Array(W * H), altos = C.moldes.some(m => m.islas.some(s => s.flu)) ? new Float32Array(nw * nh) : null, fino = [], CUATRO = [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]];
      const h3 = s => { const h = hip(s[0], s[1], s[2]) || 1; s[0] /= h; s[1] /= h; s[2] /= h; };
      /** Recorre los píxeles de una isla en un lienzo W×H; esc: su tamaño respecto a la textura de color. lleno: el lienzo, para rellenar también los triángulos tan finos que no pillan el centro de ningún píxel (si no, su punta copiaría el color de lo de al lado). */
      const trama = (l, i, W, H, esc, f, lleno) => {
        const s = l.m.islas[i], muchas = l.m.lista.length > 3 ? l.m : null, q = l.sitios[i], P = l.m.malla.pos, n = s.v.length, X = new Float32Array(n), Y = new Float32Array(n); for (let j = 0; j < n; j++) { const a = s.v[j] * 3; X[j] = (q.x + q.k * (P[a] * q.E1[0] + P[a + 1] * q.E1[1] + P[a + 2] * q.E1[2])) * esc; Y[j] = (q.y + q.k * (P[a] * q.E2[0] + P[a + 1] * q.E2[1] + P[a + 2] * q.E2[2])) * esc; }
        for (let k = 0; k < s.tri.length; k += 3) {
          const a = s.tri[k], b = s.tri[k + 1], c = s.tri[k + 2], ax = X[a], ay = Y[a], bx = X[b] - ax, by = Y[b] - ay, cx = X[c] - ax, cy = Y[c] - ay, D = bx * cy - cx * by; if (Math.abs(D) < 1e-7) continue; if (muchas) s.f = cercaDe(muchas, P, s.v[a] * 3, s.v[b] * 3, s.v[c] * 3, 4 + e * 5);
          const x0 = Math.max(0, Math.ceil(Math.min(ax, X[b], X[c]) - .55)), x1 = Math.min(W - 1, Math.floor(Math.max(ax, X[b], X[c]) - .45)), y0 = Math.max(0, Math.ceil(Math.min(ay, Y[b], Y[c]) - .55)), y1 = Math.min(H - 1, Math.floor(Math.max(ay, Y[b], Y[c]) - .45));
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + .5 - ax, py = y + .5 - ay, w1 = (px * cy - cx * py) / D, w2 = (bx * py - px * by) / D, w0 = 1 - w1 - w2; if (w0 < -.002 || w1 < -.002 || w2 < -.002) continue; f((y * W + x) * 4, a, b, c, w0, w1, w2, cy / D, -by / D, -cx / D, bx / D); }
        }
        if (lleno) for (let k = 0; k < s.tri.length; k += 3) {
          const v = [s.tri[k], s.tri[k + 1], s.tri[k + 2]], L = [0, 1, 2].map(e => hip(X[v[(e + 1) % 3]] - X[v[e]], Y[v[(e + 1) % 3]] - Y[v[e]])), e0 = L[0] >= L[1] && L[0] >= L[2] ? 0 : L[1] >= L[2] ? 1 : 2, i0 = v[e0], i1 = v[(e0 + 1) % 3], i2 = v[(e0 + 2) % 3], dx = X[i1] - X[i0], dy = Y[i1] - Y[i0], px = X[i2] - X[i0], py = Y[i2] - Y[i0], l2 = L[e0] * L[e0] || 1e-9; if (Math.abs(dx * py - dy * px) / Math.sqrt(l2) > 1.8) continue;
          if (muchas) s.f = cercaDe(muchas, P, s.v[v[0]] * 3, s.v[v[1]] * 3, s.v[v[2]] * 3, 4 + e * 5); const u = lim((px * dx + py * dy) / l2, 0, 1), n = Math.min(400, Math.ceil(L[e0] * 1.6) + 1);
          for (let j = 0; j <= n; j++) { const t = (j + .5) / (n + 1), alto = t < u ? t / u : (1 - t) / Math.max(1e-6, 1 - u); for (const parte of [.5, .1, .9]) { const w = lim(alto, 0, 1) * parte, q = lim((t - w * u) / Math.max(1e-6, 1 - w), 0, 1), x = X[i0] + dx * q * (1 - w) + px * w, y = Y[i0] + dy * q * (1 - w) + py * w, o = ((y | 0) * W + (x | 0)) * 4; if (x < 0 || y < 0 || x >= W || y >= H || lleno[o + 3]) continue; f(o, i0, i1, i2, (1 - w) * (1 - q), (1 - w) * q, w, 0, 0, 0, 0); } }
        }
      };
      for (const l of lienzos) l.m.islas.forEach((s, i) => {
        const q = l.sitios[i], P = l.m.malla.pos, V = s.v, S = s.nor, f = l.m.lista.length > 3 ? (x, y, z) => s.f(x, y, z) : s.f, { A, t: t0 } = l.jefe, sola = l.jefe.sola, p0 = sola >= 0 ? partes[sola] : null, [E1x, E1y, E1z] = q.E1, [E2x, E2y, E2z] = q.E2;
        const lados = [0, 1, 2].map(e => l.m.partes[l.m.lista[0]].caja[e + 3] - l.m.partes[l.m.lista[0]].caja[e]), larga = { x: 0, y: 1, z: 2 }[l.m.partes[l.m.lista[0]].def && l.m.partes[l.m.lista[0]].def.veta] ?? lados.indexOf(Math.max(...lados)), corta = [0, 1, 2].filter(e => e !== larga).sort((a, b) => lados[b] - lados[a])[0], testa = l.m.lista.length === 1 && /^(caja|cilindro|silueta|torno|aro|engranaje)$/.test((l.m.partes[l.m.lista[0]].def || {}).tipo), veta = (a, b, c) => testa && Math.abs(larga === 0 ? a : larga === 1 ? b : c) > .8 ? corta : larga, pasoTex = nw / W * q.k, eps = Math.max(.12, .3 / pasoTex), mira = l.mira, unSimetrico = eje >= 0 && mira.length < 2;
        // lo fundido se mide en los ejes del plano; sus capas de color, en los de cada pieza
        const suyo = p0 ? (p, x, y, z) => [x, y, z] : (p, x, y, z) => { const { A, t } = p; x -= t[0]; y -= t[1]; z -= t[2]; return [A[0] * x + A[3] * y + A[6] * z, A[1] * x + A[4] * y + A[7] * z, A[2] * x + A[5] * y + A[8] * z]; }, giraA = ({ A }, a, b, c) => [A[0] * a + A[3] * b + A[6] * c, A[1] * a + A[4] * b + A[7] * c, A[2] * a + A[5] * b + A[8] * c];
        // el pelo en un punto de un triángulo: por dónde va (u) y su través (c)
        const flu = s.flu, U = [0, 0, 0, 0, 0, 0], peina = (a, b, c, w0, w1, w2, nx, ny, nz) => {
          a *= 3; b *= 3; c *= 3; if (flu[a] * flu[b] + flu[a + 1] * flu[b + 1] + flu[a + 2] * flu[b + 2] < 0) w1 = -w1; if (flu[a] * flu[c] + flu[a + 1] * flu[c + 1] + flu[a + 2] * flu[c + 2] < 0) w2 = -w2;
          let x = flu[a] * w0 + flu[b] * w1 + flu[c] * w2, y = flu[a + 1] * w0 + flu[b + 1] * w1 + flu[c + 1] * w2, z = flu[a + 2] * w0 + flu[b + 2] * w1 + flu[c + 2] * w2, h = x * nx + y * ny + z * nz; x -= nx * h; y -= ny * h; z -= nz * h; h = hip(x, y, z) || 1; U[0] = x /= h; U[1] = y /= h; U[2] = z /= h; U[3] = ny * z - nz * y; U[4] = nz * x - nx * z; U[5] = nx * y - ny * x;
        };
        // relieve, rugosidad, metal y sombra de un punto, en Q
        const Q = [0, 0, 0, 0, 0, 0, 0, 0], hundido = (o, a, b, c, w0, w1, w2) => {
          const ia = V[a] * 3, ib = V[b] * 3, ic = V[c] * 3; let x = P[ia] * w0 + P[ib] * w1 + P[ic] * w2, y = P[ia + 1] * w0 + P[ib + 1] * w1 + P[ic + 1] * w2, z = P[ia + 2] * w0 + P[ib + 2] * w1 + P[ic + 2] * w2;
          let nx = S[a * 3] * w0 + S[b * 3] * w1 + S[c * 3] * w2, ny = S[a * 3 + 1] * w0 + S[b * 3 + 1] * w1 + S[c * 3 + 1] * w2, nz = S[a * 3 + 2] * w0 + S[b * 3 + 2] * w1 + S[c * 3 + 2] * w2, h = hip(nx, ny, nz) || 1; nx /= h; ny /= h; nz /= h;
          let f1, f2, f3, f4, gx, gy, gz, casa, d = 0, dueno = sola; const tope = e * 4 + 1;
          for (let vez = 0; vez < 2; vez++) {      // la malla pasa un poco por dentro o por fuera de la forma: la inclinación se mide en la forma, no en la malla
            f1 = f(x + eps, y - eps, z - eps); f2 = f(x - eps, y - eps, z + eps); f3 = f(x - eps, y + eps, z - eps); f4 = f(x + eps, y + eps, z + eps); if (!p0) dueno = M.manda[DUENO]; gx = f1 - f2 - f3 + f4; gy = -f1 - f2 + f3 + f4; gz = -f1 + f2 - f3 + f4; h = hip(gx, gy, gz) || 1; gx /= h; gy /= h; gz /= h;
            casa = gx * nx + gy * ny + gz * nz; if (casa < .3) break; d = lim((f1 + f2 + f3 + f4) / 4, -tope, tope); x -= gx * d; y -= gy * d; z -= gz * d; if (Math.abs(d) < .15) break;
          }
          if (casa < .3) { gx = nx; gy = ny; gz = nz; } else { if (casa > .994) { const w = suave(.9985, .994, casa); gx = nx + (gx - nx) * w; gy = ny + (gy - ny) * w; gz = nz + (gz - nz) * w; h = hip(gx, gy, gz) || 1; gx /= h; gy /= h; gz /= h; } }      // una curva hecha de tramitos se ve lisa
          // ejes de la textura sobre la superficie
          let h1 = E1x * nx + E1y * ny + E1z * nz, tx = E1x - nx * h1, ty = E1y - ny * h1, tz = E1z - nz * h1; h = hip(tx, ty, tz) || 1; tx /= h; ty /= h; tz /= h; let bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx; if (bx * E2x + by * E2y + bz * E2z > 0) { bx = -bx; by = -by; bz = -bz; }
          const mat = materialDe(partes[dueno]), g = mat.grano, fibra = veta(nx, ny, nz); let rug = mat.rug, ox = gx, oy = gy, oz = gz; Q[6] = gx * tx + gy * ty + gz * tz; Q[7] = gx * bx + gy * by + gz * bz;
          const wx = A[0] * x + A[1] * y + A[2] * z + t0[0], wy = A[3] * x + A[4] * y + A[5] * z + t0[1], wz = A[6] * x + A[7] * y + A[8] * z + t0[2], vx = A[0] * gx + A[1] * gy + A[2] * gz, vy = A[3] * gx + A[4] * gy + A[5] * gz, vz = A[6] * gx + A[7] * gy + A[8] * gz;
          if (g && g[0] === "pelo" && flu) {
            peina(a, b, c, w0, w1, w2, nx, ny, nz); const tam = Math.max(g[1], 2.6 / pasoTex), d = tam / 7, h0 = hebras(tam, x, y, z, ...U); let hu = (hebras(tam, x + U[3] * d, y + U[4] * d, z + U[5] * d, ...U) - h0) * g[2] * Math.min(1, g[1] / tam) * 1.6; rug += h0 * g[3] * .5; altos[o >> 2] = h0;
            if (esMechon(partes[dueno])) { const p = partes[dueno], r = p.def.ancho_ ||= Math.max(...p.def.secciones.map(k => +k[3] || 0)), d = Math.max(.5, r * .07), a0 = hebraDe(p, ...suyo(p, x, y, z)); hu += (hebraDe(p, ...suyo(p, x + U[3] * d, y + U[4] * d, z + U[5] * d)) - a0) * .75 * suave(.98, .5, HM[1]); rug += .1; }
            ox -= U[3] * hu; oy -= U[4] * hu; oz -= U[5] * hu;
          } else if (g) {
            const tam = Math.max(g[1], 2.6 / pasoTex), cara = Math.abs(gx) > Math.abs(gy) ? Math.abs(gx) > Math.abs(gz) ? 0 : 2 : Math.abs(gy) > Math.abs(gz) ? 1 : 2, d = tam / 7, h0 = altura(g[0], tam, x, y, z, fibra, cara), fina = mat.metal > .5 ? lim((mat.rug - .1) / .24, 0, 1) : 1, m = g[2] * Math.min(1, g[1] / tam) * fina; /* un metal pulido es liso de verdad */
            if (m) { const hu = (altura(g[0], tam, x + tx * d, y + ty * d, z + tz * d, fibra, cara) - h0) * m * 1.6, hv = (altura(g[0], tam, x + bx * d, y + by * d, z + bz * d, fibra, cara) - h0) * m * 1.6; ox -= tx * hu + bx * hv; oy -= ty * hu + by * hv; oz -= tz * hu + bz * hv; }
            rug += h0 * g[3] * .5 * fina;
          }
          // lo oscuro y fino de la foto suele ser una junta o un surco: se hunde
          if (mat.relieve && vistas.length) for (const v of vistas) {
            const R = v.cam.R; v.cam.f(wx, wy, wz, t); const X = t[0] * v.ex, Y = t[1] * v.ey; if (!(X > 2 && Y > 2 && X < v.zw - 3 && Y < v.zh - 3)) continue; const frente = R[6] * vx - R[7] * vy + R[8] * vz, q = (Y | 0) * v.zw + (X | 0), de = M.de[dueno + 1]; if (frente < .3 || v.de[q] !== de || v.z[q] > hondo(t[2], v.cam.k) + 6) continue;
            const F0 = v.fino, D0 = v.de, W0 = v.zw, u = X - .5 - Math.floor(X - .5), w = Y - .5 - Math.floor(Y - .5), q0 = Math.floor(Y - .5) * W0 + Math.floor(X - .5), L = o => D0[o] === de ? F0[o] : 0, dx = ((L(q0 + 1) - L(q0 - 1)) * (1 - u) + (L(q0 + 2) - L(q0)) * u) * (1 - w) + ((L(q0 + W0 + 1) - L(q0 + W0 - 1)) * (1 - u) + (L(q0 + W0 + 2) - L(q0 + W0)) * u) * w, dy = ((L(q0 + W0) - L(q0 - W0)) * (1 - w) + (L(q0 + 2 * W0) - L(q0)) * w) * (1 - u) + ((L(q0 + W0 + 1) - L(q0 - W0 + 1)) * (1 - w) + (L(q0 + 2 * W0 + 1) - L(q0 + 1)) * w) * u;
            // de la foto al espacio: derecha es la primera fila de la cámara y abajo la segunda en negativo
            const m = mat.relieve * v.ex / 180 * suave(.3, .7, frente), sx = lim(dx * m, -.8, .8), sy = lim(dy * m, -.8, .8), rx = R[0] * sx - R[3] * sy, ry = -(R[1] * sx - R[4] * sy), rz = R[2] * sx - R[5] * sy, lx = A[0] * rx + A[3] * ry + A[6] * rz, ly = A[1] * rx + A[4] * ry + A[7] * rz, lz = A[2] * rx + A[5] * ry + A[8] * rz; ox -= lx; oy -= ly; oz -= lz; break;
          }
          h = hip(ox, oy, oz) || 1; ox /= h; oy /= h; oz /= h;
          const s1 = lim(1 - union(wx + vx * 9, wy + vy * 9, wz + vz * 9) / 8, 0, 1), s2 = lim(1 - union(wx + vx * 22, wy + vy * 22, wz + vz * 22) / 20, 0, 1), s3 = lim(1 - union(wx + vx * 46, wy + vy * 46, wz + vz * 46) / 42, 0, 1), ao = 1 - lim(s1 * .3 + s2 * .4 + s3 * .4, 0, .92);
          const pd = partes[dueno]; let met = mat.metal && mat.metal * pulido(pd.pintar && pd.color || tonos[M.de[dueno + 1] - 1]); const cp = leerCapas(pd);
          if (cp) { let cur = 0; if (cp.some(c => c.tipo === "desgaste")) { const h = 2.2; cur = lim((f(x + tx * h, y + ty * h, z + tz * h) + f(x - tx * h, y - ty * h, z - tz * h) + f(x + bx * h, y + by * h, z + bz * h) + f(x - bx * h, y - by * h, z - bz * h)) / h, 0, 2); } for (const c of cp) { const cm = c.metal ?? (mat.metal && c.color ? mat.metal * pulido(c.color) : null); if (c.rug == null && cm === null) continue; const w = tapaCapa(c, ...suyo(pd, x, y, z), cur, 1 - ao, p0 ? [gx, gy, gz] : giraA(pd, gx, gy, gz), 1 / pasoTex); if (c.rug != null) rug += (c.rug - rug) * w; if (cm !== null) met += (cm - met) * w; } }
          Q[0] = ox * tx + oy * ty + oz * tz; Q[1] = ox * bx + oy * by + oz * bz; Q[2] = Math.max(.08, ox * nx + oy * ny + oz * nz); Q[3] = ao; Q[4] = lim(rug, .04, 1); Q[5] = met;
        }, apunta = (o, q) => {
          const tr = (Math.imul(o, 0x9E3779B1) >>> 24) / 256 - .5; nrm[o] = 127.5 + 127.5 * q[0] + tr; nrm[o + 1] = 127.5 + 127.5 * q[1] - tr; nrm[o + 2] = 127.5 + 127.5 * q[2]; nrm[o + 3] = 255; mr[o] = 255 * q[3]; mr[o + 1] = 255 * q[4]; mr[o + 2] = 255 * q[5]; mr[o + 3] = 255;
        };
        trama(l, i, nw, nh, nw / W, (o, a, b, c, w0, w1, w2) => { hundido(o, a, b, c, w0, w1, w2); apunta(o, Q); gordo[o >> 1] = 127 * Q[6]; gordo[(o >> 1) + 1] = 127 * Q[7]; }, nrm);
        // en los cantos finos se miran cuatro puntos por píxel: sin escalones en los brillos
        const canto = []; if (!o.avance) trama(l, i, nw, nh, nw / W, (o, a, b, c, w0, w1, w2, ux, vx, uy, vy) => {
          const j = o >> 1; let salto = 0; for (const d of [-2, 2, -nw * 2, nw * 2]) { const m = j + d; if (nrm[m * 2 + 3]) salto = Math.max(salto, Math.abs(gordo[m] - gordo[j]), Math.abs(gordo[m + 1] - gordo[j + 1])); } if (salto < 18) return;
          const s = [0, 0, 0, 0, 0, 0]; for (const [dx, dy] of CUATRO) { const p = w1 + ux * dx + uy * dy, q = w2 + vx * dx + vy * dy; hundido(o, a, b, c, 1 - p - q, p, q); for (let k = 0; k < 6; k++) s[k] += Q[k] / 4; } h3(s); canto.push([o, s]);
        });
        for (const [o, s] of canto) apunta(o, s);
        // color
        const suError = errorDe(l.m), lejos = suError > .8, RGB = [0, 0, 0], tinte = (a, b, c, w0, w1, w2, o) => {
          const ia = V[a] * 3, ib = V[b] * 3, ic = V[c] * 3; let x = P[ia] * w0 + P[ib] * w1 + P[ic] * w2, y = P[ia + 1] * w0 + P[ib + 1] * w1 + P[ic + 1] * w2, z = P[ia + 2] * w0 + P[ib + 2] * w1 + P[ic + 2] * w2;
          let nx = S[a * 3] * w0 + S[b * 3] * w1 + S[c * 3] * w2, ny = S[a * 3 + 1] * w0 + S[b * 3 + 1] * w1 + S[c * 3 + 1] * w2, nz = S[a * 3 + 2] * w0 + S[b * 3 + 2] * w1 + S[c * 3 + 2] * w2; const h = hip(nx, ny, nz) || 1; nx /= h; ny /= h; nz /= h;
          let dueno = sola; if (!p0 || lejos) { const d = f(x, y, z); if (!p0) dueno = M.manda[DUENO]; if (lejos) { const m = lim(d, -suError * 4, suError * 4); x -= nx * m; y -= ny * m; z -= nz * m; } }
          const p = partes[dueno], de = M.de[dueno + 1], tinta = p.pintar && p.color, to = tinta || tonos[de - 1], tl = Lt[de - 1], pinta = e => (tinta[e] + 6) * Math.exp(lim(logC[acum[e] | 0] - tl[e], -.7, .3)) - 6; let r = 0, g = 0, l2 = 0, queda = 1; const pon = w => { w *= queda; if (tinta) { r += pinta(0) * w; g += pinta(1) * w; l2 += pinta(2) * w; } else { r += acum[0] * w; g += acum[1] * w; l2 += acum[2] * w; } queda -= w; };      // repintada: el color nuevo con los detalles de la foto
          let wx = 0, wy = 0, wz = 0, vx = 0, vy = 0, vz = 0;
          // una cara girada: el lado que no se ve, como el que se ve. Y la sien y la mejilla del fondo, que la foto pilla de refilón, también
          const girada = p.una.rostro && !tinta && vistas.length && deFrente(vistas[0], p) < .95, alOtroLado = k => {
            const m = p.una.rostro, M0 = mira[0], [a0, b0, c0] = F.lleva(M0.A, x, y, z), [a1, b1, c1] = F.lleva(M0.A, nx, ny, nz), [lx, ly, lz] = suyo(p, a0 + M0.t[0], b0 + M0.t[1], c0 + M0.t[2]), N = [0, 1, 2].map(e => p.A[e] * a1 + p.A[e + 3] * b1 + p.A[e + 6] * c1), s = (lx - m.ox) * m.c + (ly - m.oy) * m.s, n = N[0] * m.c + N[1] * m.s;
            const q = F.lleva(p.A, lx - 2 * s * m.c, ly - 2 * s * m.s, lz), u = F.lleva(p.A, N[0] - 2 * n * m.c, N[1] - 2 * n * m.s, N[2]), R = vistas[0].cam.R, ejeX = F.lleva(p.A, m.c, m.s, 0), lado = R[6] * ejeX[0] - R[7] * ejeX[1] + R[8] * ejeX[2]; if (k < 1) { const h = suave(18, 34, ((lx - m.ox) * m.s - (ly - m.oy) * m.c) / (m.my / 119)); k = s * lado < 0 ? suave(.52 - .32 * h, .74 - .36 * h, Math.abs(s) / m.lado) : 0; if (k < .01) return; }
            const w = mirar(q[0] + p.t[0], q[1] + p.t[1], q[2] + p.t[2], u[0], u[1], u[2], de) * k; if (w > .01) pon(w);
          }; if (girada) alOtroLado(0);
          for (let j = 0; j < mira.length && queda > .03; j++) {
            if (j && p.unico) break; const { A, t: t0 } = mira[j]; wx = A[0] * x + A[1] * y + A[2] * z + t0[0]; wy = A[3] * x + A[4] * y + A[5] * z + t0[1]; wz = A[6] * x + A[7] * y + A[8] * z + t0[2]; vx = A[0] * nx + A[1] * ny + A[2] * nz; vy = A[3] * nx + A[4] * ny + A[5] * nz; vz = A[6] * nx + A[7] * ny + A[8] * nz;
            const w = mirar(wx, wy, wz, vx, vy, vz, de); if (w > .01) pon(w);
          }
          if (queda > .03 && girada) alOtroLado(1);
          if (queda > .03 && unSimetrico && !p.unico && !p.una.rostro) { const w = eje === 2 ? mirar(wx, wy, 2 * plano0 - wz, vx, vy, -vz, de) : mirar(2 * plano0 - wx, wy, wz, -vx, vy, vz, de); if (w > .01) pon(w); }
          // con una sola foto de lado, el otro costado es como el que se ve
          if (queda > .03 && varias && o.espejoLado !== undefined && !p.unico) { const { A, t: t0 } = mira[0], w = mirar(2 * o.espejoLado - (A[0] * x + A[1] * y + A[2] * z + t0[0]), A[3] * x + A[4] * y + A[5] * z + t0[1], A[6] * x + A[7] * y + A[8] * z + t0[2], -(A[0] * nx + A[1] * ny + A[2] * nz), A[3] * nx + A[4] * ny + A[5] * nz, A[6] * nx + A[7] * ny + A[8] * nz, de); if (w > .01) pon(w); }
          if (queda > .03 && p.detras === "igual" && vistas.length) {      // una espada, una bandera: por detrás, lo mismo que por delante
            const { A, t: t0 } = mira[0], w = ve(vistas[0], A[0] * x + A[1] * y + A[2] * z + t0[0], A[3] * x + A[4] * y + A[5] * z + t0[1], A[6] * x + A[7] * y + A[8] * z + t0[2], A[0] * nx + A[1] * ny + A[2] * nz, A[3] * nx + A[4] * ny + A[5] * nz, A[6] * nx + A[7] * ny + A[8] * nz, de, true); if (w > .02) { acum[0] = sal[0]; acum[1] = sal[1]; acum[2] = sal[2]; pon(w); }
          }
          if (queda > .03) {
            // lo que nadie ve: el detalle de la misma pieza por el otro lado, muy suave, sobre su color
            const mt = TINTE[p.material] || .02, fibra = veta(nx, ny, nz), m = mt ? toma(tablas().liso, x * .11, y * .11, z * .11) * mt * (mt > .1 ? .16 : .6) + (mt > .1 ? (flu && peluda(p) ? altos[W === nw ? o : ((o / W | 0) * nw / W | 0) * nw + (o % W * nw / W | 0)] : altura(materialDe(p).grano[0], materialDe(p).grano[1] * 1.6, x, y, z, fibra, 0)) * mt * .75 : 0) : 0; let k0 = 0, k1 = 0, k2 = 0, w = 0;
            const tela = telaDe(de, p); if (tela) { const { A, t: t0 } = mira[0]; tela.en(A[0] * x + A[1] * y + A[2] * z + t0[0], A[3] * x + A[4] * y + A[5] * z + t0[1], A[6] * x + A[7] * y + A[8] * z + t0[2], A[0] * nx + A[1] * ny + A[2] * nz, A[3] * nx + A[4] * ny + A[5] * nz, A[6] * nx + A[7] * ny + A[8] * nz, deTela); k0 = deTela[0]; k1 = deTela[1]; k2 = deTela[2]; }
            else if (!p.dibujo && !p.detras && p.material !== "piel" && vistas.length) { const { A, t: t0 } = mira[0]; w = ve(vistas[0], A[0] * x + A[1] * y + A[2] * z + t0[0], A[3] * x + A[4] * y + A[5] * z + t0[1], A[6] * x + A[7] * y + A[8] * z + t0[2], A[0] * nx + A[1] * ny + A[2] * nz, A[3] * nx + A[4] * ny + A[5] * nz, A[6] * nx + A[7] * ny + A[8] * nz, de, true); if (w > .02) { k0 = lim(logC[sal[0] | 0] - tl[0], -.22, .16) * w; k1 = lim(logC[sal[1] | 0] - tl[1], -.22, .16) * w; k2 = lim(logC[sal[2] | 0] - tl[2], -.22, .16) * w; if (p.material === "pelo") { const q = (k0 + k1 + k2) / 3 * .75; k0 = k0 * .25 + q; k1 = k1 * .25 + q; k2 = k2 * .25 + q; } } }
            let c0 = to[0], c1 = to[1], c2 = to[2]; const cp = leerCapas(p);
            if (Array.isArray(p.detras) && vistas.length) { const { A } = mira[0], R = vistas[0].cam.R, q = suave(.3, -.1, R[6] * (A[0] * nx + A[1] * ny + A[2] * nz) - R[7] * (A[3] * nx + A[4] * ny + A[5] * nz) + R[8] * (A[6] * nx + A[7] * ny + A[8] * nz)); c0 += (p.detras[0] - c0) * q; c1 += (p.detras[1] - c1) * q; c2 += (p.detras[2] - c2) * q; }
            if (p.una.tono) { const k = Math.exp(.5 * p.una.tono(...suyo(p, x, y, z)) - .14); c0 *= k; c1 *= k; c2 *= k; }      // un pelo sin foto: hebras claras y huecos oscuros
            if (cuellos && p.material === "piel" && !p.una.rostro && !tinta) { const { A, t: t0 } = mira[0], w = suave(50 * cuellos.una.rostro.k, 15 * cuellos.una.rostro.k, cuellos.d(A[0] * x + A[1] * y + A[2] * z + t0[0], A[3] * x + A[4] * y + A[5] * z + t0[1], A[6] * x + A[7] * y + A[8] * z + t0[2])), h = Array.isArray(cuellos.detras) ? cuellos.detras : cuellos.color; if (w > 0 && h && hip(h[0] - c0, h[1] - c1, h[2] - c2) < 90) { c0 += (h[0] - c0) * w; c1 += (h[1] - c1) * w; c2 += (h[2] - c2) * w; } }      // el cuello, por donde la foto no lo ve, del tono de la cabeza
            if (p.una.rostro && !tinta) { const C = perfil(de), [lx, ly, lz] = suyo(p, x, y, z), w = C ? C.color(lx, ly, lz, deCara) : 0; if (w > 0) { c0 += (deCara[0] - c0) * w; c1 += (deCara[1] - c1) * w; c2 += (deCara[2] - c2) * w; }
              if (C && C.m.vello) { const q = C.m.a(lx, ly, lz), b = suave(.25, .7, C.m.vello(...q)) * (Math.abs(q[0]) > 66 && q[2] < 8 ? suave(-2, 8, q[2]) : 1), w = b > .01 ? b * C.pelusa(lx, ly, lz, q, sal) : 0; if (w > 0) { c0 += (sal[0] - c0) * w; c1 += (sal[1] - c1) * w; c2 += (sal[2] - c2) * w; } }
              // por delante, lo que no mira a la cámara (bordes de los párpados, costados de la nariz) lleva lo que la foto enseña en ese mismo sitio
              const de0 = C && suave(40, 62, C.m.a(lx, ly, lz)[2]); if (de0 > 0) { const v = vistas[0], { A, t: t0 } = mira[0]; v.cam.f(A[0] * x + A[1] * y + A[2] * z + t0[0], A[3] * x + A[4] * y + A[5] * z + t0[1], A[6] * x + A[7] * y + A[8] * z + t0[2], t); const X = t[0] * v.ex, Y = t[1] * v.ey, k = X >= 0 && Y >= 0 && X < v.zw && Y < v.zh ? de0 * suave(.1, .5, muestra(v, X, Y, de, sal)) : 0; if (k > 0) { c0 += (sal[0] - c0) * k; c1 += (sal[1] - c1) * k; c2 += (sal[2] - c2) * k; } } }
            if (cp) {
              let cur = 0, rin = 0; if (cp.some(c => c.tipo === "desgaste")) { const h = 2.2, u = F.unit(F.cruz(Math.abs(ny) < .9 ? [0, 1, 0] : [1, 0, 0], [nx, ny, nz])), k = F.cruz([nx, ny, nz], u), d = f(x, y, z); cur = lim((f(x + u[0] * h, y + u[1] * h, z + u[2] * h) + f(x - u[0] * h, y - u[1] * h, z - u[2] * h) + f(x + k[0] * h, y + k[1] * h, z + k[2] * h) + f(x - k[0] * h, y - k[1] * h, z - k[2] * h) - 4 * d) / h, 0, 2); }
              if (cp.some(c => c.tipo === "suciedad")) { const { A, t: t0 } = mira[0], X = A[0] * x + A[1] * y + A[2] * z + t0[0], Y = A[3] * x + A[4] * y + A[5] * z + t0[1], Z = A[6] * x + A[7] * y + A[8] * z + t0[2], a = A[0] * nx + A[1] * ny + A[2] * nz, b = A[3] * nx + A[4] * ny + A[5] * nz, c = A[6] * nx + A[7] * ny + A[8] * nz; rin = lim(lim(1 - union(X + a * 9, Y + b * 9, Z + c * 9) / 8, 0, 1) * .5 + lim(1 - union(X + a * 22, Y + b * 22, Z + c * 22) / 20, 0, 1) * .5, 0, 1); }
              const [lx, ly, lz] = suyo(p, x, y, z), ln = p0 ? [nx, ny, nz] : giraA(p, nx, ny, nz); for (const c of cp) if (c.color) { const w = tapaCapa(c, lx, ly, lz, cur, rin, ln, 1 / q.k); if (w > 0) { c0 += (c.color[0] - c0) * w; c1 += (c.color[1] - c1) * w; c2 += (c.color[2] - c2) * w; } }
            }
            // lo más oscuro de un color no tira a gris: gana su propio tono, y en lo casi blanco, uno cálido
            const mm = (esMechon(p) ? m * .5 + hebraDe(p, ...suyo(p, x, y, z)) * .24 + (HM[1] - .7) * .26 - (1 - HM[2]) * .34 * suave(.08, .3, HM[1]) : m) * (1 - w), mx = Math.max(c0, c1, c2, 1), cal = lim(.4 + (c0 - c2) / 20, 0, 1) * Math.min(c0, c1, c2) / mx;
            r += Math.max(0, (c0 + 6) * Math.exp(mm * (.8 + 1.1 * (mx - c0) / mx) + k0) - 6) * queda; g += Math.max(0, (c1 + 6) * Math.exp(mm * (.8 + 1.1 * (mx - c1) / mx + .25 * cal) + k1) - 6) * queda; l2 += Math.max(0, (c2 + 6) * Math.exp(mm * (.8 + 1.1 * (mx - c2) / mx + .55 * cal) + k2) - 6) * queda;
          }
          RGB[0] = r; RGB[1] = g; RGB[2] = l2; return queda;
        };
        trama(l, i, W, H, 1, (o, a, b, c, w0, w1, w2) => { const queda = tinte(a, b, c, w0, w1, w2, o >> 2); tex[o] = RGB[0]; tex[o + 1] = RGB[1]; tex[o + 2] = RGB[2]; tex[o + 3] = 255; propio[o >> 2] = queda > .5 ? 2 : 1; }, tex);
        // donde cambia el color de golpe (rayas, dibujos, dos piezas fundidas) se miran cuatro puntos por píxel: bordes limpios
        trama(l, i, W, H, 1, (o, a, b, c, w0, w1, w2, ux, vx, uy, vy) => {
          const k = o >> 2; if (propio[k] !== 2) return; let salto = 0; for (const d of [-1, 1, -W, W]) { const n = k + d; if (propio[n] !== 2 && propio[n] !== 3) continue; const m = n * 4; salto = Math.max(salto, Math.abs(tex[m] - tex[o]), Math.abs(tex[m + 1] - tex[o + 1]), Math.abs(tex[m + 2] - tex[o + 2])); } if (salto < 26) return;
          let r = 0, g = 0, l2 = 0; for (const [dx, dy] of CUATRO) { const p = w1 + ux * dx + uy * dy, s = w2 + vx * dx + vy * dy; tinte(a, b, c, 1 - p - s, p, s, k); r += RGB[0]; g += RGB[1]; l2 += RGB[2]; } propio[k] = 3; fino.push(o, r / 4, g / 4, l2 / 4);
        });
        for (let k = 0; k < fino.length; k += 4) { tex[fino[k]] = fino[k + 1]; tex[fino[k] + 1] = fino[k + 2]; tex[fino[k] + 2] = fino[k + 3]; } fino.length = 0;
      });
      marca("hornear");
      const media = [0, 1, 2].map(e => tonos.reduce((s, t) => s + t[e], 0) / (tonos.length || 1)), fondo = (T, c) => { for (let i = 0; i < T.length; i += 4) if (!T[i + 3]) { T[i] = c[0]; T[i + 1] = c[1]; T[i + 2] = c[2]; T[i + 3] = 255; } };
      sangrar(tex, W, H, M0 + 3); fondo(tex, media); sangrar(nrm, nw, nh, 4); fondo(nrm, [128, 128, 255]); sangrar(mr, nw, nh, 4); fondo(mr, [255, 160, 0]);

      // vértices de todas las copias, en los ejes finales (y hacia arriba)
      const pos = [], nor = [], uv = [], tan = [], idx = [], pz = [], salen = [];
      for (const nombre of o.grupos) for (const clase of ["", "luz", "cristal"]) {
        const desde = idx.length;
        for (const l of lienzos) for (const c of l.copias) {
          if (c.grupo !== nombre || (claseDe(partes, c) !== clase)) continue; const { A, t: d, gira } = c, P = l.m.malla.pos;
          l.m.islas.forEach((s, i) => {
            const q = l.sitios[i], nuevo = new Int32Array(s.v.length).fill(-1), pon = j => {
              if (nuevo[j] >= 0) return nuevo[j]; const k = s.v[j] * 3, x = P[k], y = P[k + 1], z = P[k + 2], n = [s.nor[j * 3], s.nor[j * 3 + 1], s.nor[j * 3 + 2]], h = n[0] * q.E1[0] + n[1] * q.E1[1] + n[2] * q.E1[2]; let T = F.unit([q.E1[0] - n[0] * h, q.E1[1] - n[1] * h, q.E1[2] - n[2] * h]);
              const Pw = F.lleva(A, x, y, z), g = c.crece > 1 ? c.crece : 1, Nw = F.lleva(A, ...n), Tw = F.lleva(A, ...T), Bw = F.lleva(A, -q.E2[0], -q.E2[1], -q.E2[2]); Nw[1] *= -1; Tw[1] *= -1; Bw[1] *= -1; const X = F.cruz(Nw, Tw);
              if (g > 1) for (let e = 0; e < 3; e++) Pw[e] = c.raiz[e] + (Pw[e] + d[e] - c.raiz[e]) * g - d[e]; pos.push(Pw[0] + d[0], -(Pw[1] + d[1]), Pw[2] + d[2]); nor.push(...Nw); tan.push(...Tw, X[0] * Bw[0] + X[1] * Bw[1] + X[2] * Bw[2] < 0 ? -1 : 1); uv.push((q.x + q.k * (x * q.E1[0] + y * q.E1[1] + z * q.E1[2])) / W, (q.y + q.k * (x * q.E2[0] + y * q.E2[1] + z * q.E2[2])) / H); if (c.sola < 0) l.m.f(x, y, z); pz.push(partes[c.sola < 0 ? DUENO : c.sola].orden); return nuevo[j] = pos.length / 3 - 1;
            };
            for (let k = 0; k < s.t.length; k++) { if (c.tapa[s.t[k]]) continue; const a = pon(s.tri[k * 3]), b = pon(s.tri[k * 3 + 1]), e = pon(s.tri[k * 3 + 2]); if (gira) idx.push(a, b, e); else idx.push(a, e, b); }
          });
        }
        if (idx.length > desde) salen.push({ nombre, desde, n: idx.length - desde, clase });
      }
      marca("vertices");
      return { pos: Float32Array.from(pos), nor: Float32Array.from(nor), uv: Float32Array.from(uv), tan: Float32Array.from(tan), idx: Uint32Array.from(idx), pz: Uint16Array.from(pz), tex, nrm, mr, tw: W, th: H, nw, nh, grupos: salen, error: e, densidad: k };
    };
    const s = nivel(o.triangulos, o.textura), niveles = (o.niveles || []).map(([q, T]) => nivel(q, T, true));
    return { ...s, niveles, C, manchas: M, tonos, tiempos };
  }
  /** Lo transparente y lo que da luz van aparte: necesitan su propio material. */
  function claseDe(partes, c) { const S = c.ids.filter(i => !partes[i].resta), todas = f => S.every(i => partes[i].def && f(partes[i])); return todas(p => p.material === "cristal" && p.def.transparente === true) ? "cristal" : todas(p => p.def.luz === true) ? "luz" : ""; }

  return { MATERIALES, materialDe, fusionDe, conchas, campo, cercanas, saltoDe, contornear, simplificar, sinMigas, separar, pasoDe, pasosDe, pisan, suave, dueno: () => DUENO, crearConchas, mallar, colorEn, aclarar, tapar, islas, empaquetar, llevar, determinante, cajaDe, mirarDesde, fotoDeTrabajo, limpiarFotos, rejillaUnion, altura, sangrar, acabar, manchas };
}
if (typeof module !== "undefined") module.exports = crearAcabado;
