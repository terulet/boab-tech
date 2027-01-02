/**
 * La cabeza de una persona de verdad: parte de una malla humana media y la deforma hasta que sus ojos, nariz, boca, barbilla, orejas y contorno
 * caen donde los enseña la foto. Lo que una sola foto no dice (la profundidad) se queda en lo normal de una persona.
 * Recibe CABEZA_DATOS. Devuelve { esculpir }, que usa motor-formas.js. Sin librerías.
 */
function crearCabeza(datos) {
  "use strict";
  if (!datos) return null;
  const lim = (v, a, b) => v < a ? a : v > b ? b : v, hip = Math.hypot, ATRAS = 14;      // ATRAS: lo que se retrasa la malla para que la cara quede donde la esperan las demás piezas
  let Q = null;
  const bytes = t => { const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
  /** Abre los datos y prepara la malla fina: cada cara, en cuatro, con los vértices suavizados (Catmull-Clark). */
  function abrir() {
    if (Q) return Q; const n = datos.n, P0 = Float32Array.from(new Int16Array(bytes(datos.pos).buffer), v => v / 100), C = new Uint16Array(bytes(datos.quads).buffer), nq = datos.nq;
    const F = datos.formas.map(f => { const b = bytes(f.b), i = []; for (let k = 0; k < n; k++) if (b[k >> 3] >> (k & 7) & 1) i.push(k); return { n: f.n, t: f.t, i: Uint16Array.from(i), d: Float32Array.from(new (f.p === 2 ? Int16Array : Int8Array)(bytes(f.d).buffer), v => v * f.e) }; });
    const A = new Map(), ar = [], deCara = new Int32Array(nq * 4); for (let q = 0; q < nq; q++) for (let k = 0; k < 4; k++) { const a = C[q * 4 + k], b = C[q * 4 + (k + 1) % 4], c = Math.min(a, b) * 65536 + Math.max(a, b); let e = A.get(c); if (e === undefined) { A.set(c, e = ar.length); ar.push([a, b, q, -1]); } else ar[e][3] = q; deCara[q * 4 + k] = e; }
    const ne = ar.length, N = n + ne + nq, tri = new Uint16Array(nq * 24); let t = 0; for (let q = 0; q < nq; q++) for (let k = 0; k < 4; k++) { const v = C[q * 4 + k], a = n + deCara[q * 4 + k], c = n + ne + q, b = n + deCara[q * 4 + (k + 3) % 4]; tri.set([v, a, c, v, c, b], t); t += 6; }
    const val = new Uint8Array(n); for (const e of ar) { val[e[0]]++; val[e[1]]++; } const vec = Array.from({ length: n }, () => []); for (const e of ar) { vec[e[0]].push(e[1]); vec[e[1]].push(e[0]); }
    const oreja = new Uint8Array(n); for (const i of datos.orejas) oreja[i] = 1;
    return Q = { n, nq, ne, N, P0, C, F, ar, tri, val, vec, oreja, deCara };
  }
  function afinar(P) {
    const { n, nq, ne, N, C, ar, val } = Q, S = new Float32Array(N * 3), f0 = (n + ne) * 3, sumF = new Float32Array(n * 3), sumE = new Float32Array(n * 3);
    for (let q = 0; q < nq; q++) for (let e = 0; e < 3; e++) { const v = (P[C[q * 4] * 3 + e] + P[C[q * 4 + 1] * 3 + e] + P[C[q * 4 + 2] * 3 + e] + P[C[q * 4 + 3] * 3 + e]) / 4; S[f0 + q * 3 + e] = v; for (let k = 0; k < 4; k++) sumF[C[q * 4 + k] * 3 + e] += v; }
    for (let i = 0; i < ne; i++) { const [a, b, f, g] = ar[i]; for (let e = 0; e < 3; e++) { const m = (P[a * 3 + e] + P[b * 3 + e]) / 2; S[(n + i) * 3 + e] = m / 2 + (S[f0 + f * 3 + e] + S[f0 + g * 3 + e]) / 4; sumE[a * 3 + e] += m; sumE[b * 3 + e] += m; } }
    for (let i = 0; i < n; i++) { const v = val[i]; for (let e = 0; e < 3; e++) S[i * 3 + e] = v < 3 ? P[i * 3 + e] : (sumF[i * 3 + e] / v + 2 * sumE[i * 3 + e] / v + (v - 3) * P[i * 3 + e]) / v; }
    return S;
  }
  /** Gauss con pivote para varias columnas a la vez: A·X = B. */
  function resolver(A, B) {
    const n = A.length, m = B[0].length; for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; [B[i], B[p]] = [B[p], B[i]]; const d = A[i][i] || 1e-9; for (let j = i + 1; j < n; j++) { const k = A[j][i] / d; if (k) { for (let c = i; c < n; c++) A[j][c] -= k * A[i][c]; for (let c = 0; c < m; c++) B[j][c] -= k * B[i][c]; } } }
    for (let i = n - 1; i >= 0; i--) for (let c = 0; c < m; c++) { let s = B[i][c]; for (let k = i + 1; k < n; k++) s -= A[i][k] * B[k][c]; B[i][c] = s / (A[i][i] || 1e-9); } return B;
  }
  const media = (P, L, e) => { let s = 0; for (const i of L) s += P[i * 3 + e]; return s / L.length; };
  /**
   * Lo que dice la foto, en las unidades del plano y desde el medio de los ojos: b = { sep, cejas, nariz, boca, menton, coronilla, lado, aleta, comisura, quijada, orejas: [arriba, abajo, medio ancho] }; lo que falte, no cuenta.
   * Busca cuánto hay que poner de cada forma, lo que mide un milímetro y cuánto echa la cabeza hacia atrás.
   */
  function ajustar(b, g) {
    const { n, P0, F } = Q, M = new Float32Array(P0), peso = { suave: g.suave, mayor: g.mayor, nino: g.nino, delgado: Math.max(0, .5 - g.carne) * 1.2, lleno: Math.max(0, g.carne - .5) * 1.2 }, suma = (f, w) => { if (w) for (let k = 0; k < f.i.length; k++) for (let e = 0; e < 3; e++) M[f.i[k] * 3 + e] += f.d[k * 3 + e] * w; };
    for (const f of F) if (f.t === "m") suma(f, peso[f.n]);
    const ojos = datos.ojos.flat(), y0 = media(M, ojos, 1); for (let i = 1; i < M.length; i += 3) M[i] -= y0;      // la edad y el sexo mueven la altura: los ojos, siempre en cero
    const V = datos.puntos, formas = F.filter(f => f.t !== "m"), R = []; const pon = (L, eje, d, w, resta) => { if (Number.isFinite(d)) R.push({ L, eje, d, w, resta }); };
    pon(datos.ojos[1], 0, b.sep, 2, datos.ojos[0]); pon(V.cejas, 1, b.cejas, .6); pon(V.nariz, 1, b.nariz, 1.6); pon([...V.labioA, ...V.labioB], 1, b.boca, 1.6); pon(V.menton, 1, b.menton, 1.4); pon(V.coronilla, 1, b.coronilla, .5);
    for (const [k, w] of [["lado", .9], ["aleta", 1.3], ["comisura", 1.2], ["quijada", .8]]) pon([V[k][1]], 0, b[k], w, [V[k][0]]);
    const O = datos.orejas.filter(i => P0[i * 3] > 0), ext = (f) => O.reduce((a, i) => f(i) > f(a) ? i : a, O[0]), espejo = i => datos.orejas.reduce((a, j) => hip(P0[j * 3] + P0[i * 3], P0[j * 3 + 1] - P0[i * 3 + 1], P0[j * 3 + 2] - P0[i * 3 + 2]) < hip(P0[a * 3] + P0[i * 3], P0[a * 3 + 1] - P0[i * 3 + 1], P0[a * 3 + 2] - P0[i * 3 + 2]) ? j : a, datos.orejas[0]), par = i => [i, espejo(i)], oA = par(ext(i => -P0[i * 3 + 1])), oB = par(ext(i => P0[i * 3 + 1])), oL = par(ext(i => P0[i * 3]));
    if (b.orejas) { pon(oA, 1, b.orejas[0], .5); pon(oB, 1, b.orejas[1], .5); pon([oL[0]], 0, b.orejas[2], .7, [oL[1]]); }
    // cada medida es lineal en las formas: se saca una tabla pequeña y se resuelve ahí
    const nr = R.length, N = formas.length, tabla = e => { const B = new Float64Array(nr), A = new Float64Array(nr * N), de = (P, r) => r.resta ? (media(P, r.L, e) - media(P, r.resta, e)) / 2 : media(P, r.L, e) - media(P, ojos, e); R.forEach((r, j) => B[j] = de(M, r)); formas.forEach((f, t) => { const X = new Map(); f.i.forEach((i, k) => X.set(i, f.d[k * 3 + e])); const md = L => { let s = 0; for (const i of L) s += X.get(i) || 0; return s / L.length; }, o = md(ojos); R.forEach((r, j) => A[j * N + t] = r.resta ? (md(r.L) - md(r.resta)) / 2 : md(r.L) - o); }); return { B, A }; }, T = [0, 1, 2].map(tabla), ridge = formas.map(f => f.t === "d" ? 40 : 4);
    let mejor = null; for (let grados = -6; grados <= 12; grados += 2) {
      const c = Math.cos(grados * Math.PI / 180), s = Math.sin(grados * Math.PI / 180), A = new Float64Array(nr * N), r = new Float64Array(nr), D = new Float64Array(nr), w = new Float64Array(N);
      R.forEach((q, j) => { const mez = (Y, Z) => q.eje ? c * Y - s * Z : Y, x = q.eje ? T[1] : T[0]; for (let t = 0; t < N; t++) A[j * N + t] = q.w * mez(x.A[j * N + t], T[2].A[j * N + t]); r[j] = q.w * mez(x.B[j], T[2].B[j]); D[j] = q.w * q.d; });
      const dd = D.reduce((a, v) => a + v * v, 0), aa = formas.map((_, t) => { let a = 0; for (let j = 0; j < nr; j++) a += A[j * N + t] ** 2; return a; }); let e = 0;
      for (let v = 0; v < 80; v++) { let k = 0; for (let j = 0; j < nr; j++) k += D[j] * r[j]; k /= dd; for (let j = 0; j < nr; j++) r[j] -= k * D[j]; e += k; for (let t = 0; t < N; t++) { let a = 0; for (let j = 0; j < nr; j++) a += A[j * N + t] * r[j]; const u = lim((aa[t] * w[t] - a) / (aa[t] + ridge[t]), 0, 1), d = u - w[t]; if (d) { w[t] = u; for (let j = 0; j < nr; j++) r[j] += d * A[j * N + t]; } } }
      let coste = (grados / 6) ** 2 * 2; for (let j = 0; j < nr; j++) coste += r[j] ** 2; for (let t = 0; t < N; t++) coste += ridge[t] * w[t] ** 2; if (!mejor || coste < mejor.coste) mejor = { coste, grados, c, s, w, e };
    }
    formas.forEach((f, t) => suma(f, mejor.w[t])); const P = new Float32Array(M.length), y1 = media(M, ojos, 1), z1 = media(M, ojos, 2); for (let i = 0; i < n; i++) { const y = M[i * 3 + 1] - y1, z = M[i * 3 + 2] - z1; P[i * 3] = M[i * 3]; P[i * 3 + 1] = mejor.c * y - mejor.s * z; P[i * 3 + 2] = mejor.s * y + mejor.c * z + z1; }
    // primero la cabeza entera, a sus proporciones: a lo ancho, de los ojos abajo y de los ojos arriba. Así queda poco que corregir punto a punto
    const e = mejor.e, cabe = (L, a, b) => { let n = 1e3, d = 1e3; for (const [v, q, w] of L) if (Number.isFinite(q)) { n += w * v * q * e; d += w * v * v; } return lim(n / d, a, b); }, medioX = k => (P[V[k][1] * 3] - P[V[k][0] * 3]) / 2;
    const kx = cabe([[(media(P, datos.ojos[1], 0) - media(P, datos.ojos[0], 0)) / 2, b.sep, 3], ...["lado", "quijada", "comisura"].map(k => [medioX(k), b[k], 1])], .72, 1.35), kb = cabe([[media(P, V.nariz, 1), b.nariz, 1], [media(P, [...V.labioA, ...V.labioB], 1), b.boca, 1], [media(P, V.menton, 1), b.menton, 1]], .65, 1.4), ka = cabe([[media(P, V.cejas, 1), b.cejas, 1], [media(P, V.coronilla, 1), b.coronilla, 1]], .75, 1.35), kz = 1 + (kx - 1) * .5;
    for (let i = 0; i < n; i++) { const y = P[i * 3 + 1], t = lim(y / 24 + .5, 0, 1), F = y <= -12 ? 0 : y >= 12 ? y : 24 * t * t / 2; P[i * 3] *= kx; P[i * 3 + 1] = ka * (y - F) + kb * F; P[i * 3 + 2] *= kz; }
    { const y = media(P, ojos, 1); for (let i = 0; i < n; i++) P[i * 3 + 1] -= y; }
    // lo que aún falta para caer justo en su sitio se reparte alrededor de cada punto
    const K = new Map(), mueve = (i, d) => { const k = K.get(i) || [0, 0, 0]; K.set(i, k.map((v, j) => d[j] ?? v)); }, falta = (L, eje, d) => lim(d * e - media(P, L, eje), -14, 14);
    const dx = b.sep * e - (media(P, datos.ojos[1], 0) - media(P, datos.ojos[0], 0)) / 2, abre = lim(g.abre, .05, 1.5), globo = datos.ojos.map(L => { let a = Infinity, z = -Infinity; for (const i of L) { a = Math.min(a, P[i * 3 + 1]); z = Math.max(z, P[i * 3 + 1]); } return { c: [0, 1, 2].map(k => media(P, L, k)), r: (z - a) / 2 }; });
    datos.parpados.forEach((L, o) => { const G = globo[o], s = o ? dx : -dx; let a = 0, z = 0; for (const i of L) { const y = P[i * 3 + 1] - G.c[1]; a = Math.min(a, y); z = Math.max(z, y); } const medio = 1.2; for (const i of L) { const y = P[i * 3 + 1] - G.c[1], x = P[i * 3] - G.c[0], k = y < medio ? (medio + 4.9 * abre) / (medio - a) : (4.1 * abre - medio) / Math.max(1, z - medio), y2 = medio + (y - medio) * Math.max(.06, k), hondo = y => Math.sqrt(Math.max(9, G.r ** 2 - y * y - x * x)); mueve(i, [s, y2 - y, hondo(y2) - hondo(y)]); } });
    for (const i of V.cejas) if (b.cejas !== undefined) mueve(i, [0, falta([i], 1, b.cejas)]); for (const k of ["nariz", "menton"]) for (const i of V[k]) mueve(i, [0, falta(V[k], 1, b[k])]); { const d = falta([...V.labioA, ...V.labioB], 1, b.boca); for (const i of [...V.labioA, ...V.labioB]) mueve(i, [0, d]); for (const i of V.comisura) mueve(i, [0, d]); } for (const i of V.coronilla) mueve(i, [0, falta([i], 1, b.coronilla)]);
    for (const k of ["lado", "aleta", "comisura", "quijada"]) if (Number.isFinite(b[k])) V[k].forEach((i, o) => mueve(i, [falta([i], 0, o ? b[k] : -b[k])])); if (b.orejas) { oA.forEach(i => mueve(i, [undefined, falta([i], 1, b.orejas[0])])); oB.forEach(i => mueve(i, [undefined, falta([i], 1, b.orejas[1])])); oL.forEach(i => mueve(i, [falta([i], 0, P[i * 3] < 0 ? -b.orejas[2] : b.orejas[2])])); }
    for (const p of V.punta) K.has(p) || mueve(p, [0, falta(V.nariz, 1, b.nariz) * .7]); const L = [...K.keys()], fi = (i, j) => { const a = hip(P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]) / 20; return (1 + a) * Math.exp(-a); }, W = resolver(L.map((i, a) => Float64Array.from(L, (j, b) => fi(i, j) + (a === b ? 1e-3 : 0))), L.map(i => K.get(i).slice())), S = new Float32Array(P), U = new Float32Array(P.length);
    for (let i = 0; i < n; i++) for (let k = 0; k < L.length; k++) { const f = fi(i, L[k]); U[i * 3] += W[k][0] * f; U[i * 3 + 1] += W[k][1] * f; U[i * 3 + 2] += W[k][2] * f; }
    // si alguna medida es tan rara que la piel se doblaría, se corrige solo hasta donde aguanta
    const C = Q.C, parp = new Uint8Array(n); for (const o of datos.parpados) for (const i of o) parp[i] = 1; const cruz = (X, q) => { const [a, b, c, d] = [0, 1, 2, 3].map(k => C[q * 4 + k] * 3), u = [0, 1, 2].map(k => X[c + k] - X[a + k]), v = [0, 1, 2].map(k => X[d + k] - X[b + k]); return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; };
    let pone = 1; for (let v = 0; v < 8; v++) { for (let i = 0; i < S.length; i++) S[i] = P[i] + U[i] * pone; let malas = 0; for (let q = 0; q < Q.nq; q++) { if (parp[C[q * 4]] || parp[C[q * 4 + 1]] || parp[C[q * 4 + 2]] || parp[C[q * 4 + 3]]) continue; const a = cruz(P, q), b = cruz(S, q); if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < .2 * hip(...a) * hip(...b)) malas++; } if (malas < 12) break; pone *= .8; }
    globo.forEach((G, o) => { G.c[0] += o ? dx : -dx; }); return { P: S, e, grados: mejor.grados, globo, pone, estira: [kx, kb, ka], error: Math.sqrt(R.reduce((a, r) => { const v = r.resta ? (media(P, r.L, r.eje) - media(P, r.resta, r.eje)) / 2 : media(P, r.L, r.eje); return a + (v - r.d * e) ** 2; }, 0) / nr), formas: formas.map((f, t) => [f.n, Math.round(mejor.w[t] * 100) / 100]).filter(f => f[1] > .05) };
  }
  /** La malla hecha distancia: una rejilla fina solo cerca de la superficie, y lejos otra gruesa. h: lo que mide cada paso fino; B: pasos por bloque. */
  function rejilla(S, tri, h, B) {
    const nv = S.length / 3, NN = new Float32Array(S.length); for (let t = 0; t < tri.length; t += 3) { const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3, x1 = S[b] - S[a], y1 = S[b + 1] - S[a + 1], z1 = S[b + 2] - S[a + 2], x2 = S[c] - S[a], y2 = S[c + 1] - S[a + 1], z2 = S[c + 2] - S[a + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2; for (const i of [a, b, c]) { NN[i] += x; NN[i + 1] += y; NN[i + 2] += z; } }
    for (let i = 0; i < nv; i++) { const l = hip(NN[i * 3], NN[i * 3 + 1], NN[i * 3 + 2]) || 1; NN[i * 3] /= l; NN[i * 3 + 1] /= l; NN[i * 3 + 2] /= l; }
    const ini = new Uint32Array(nv + 1); for (const v of tri) ini[v + 1]++; for (let i = 0; i < nv; i++) ini[i + 1] += ini[i]; const de = new Uint32Array(tri.length), va = ini.slice(); for (let t = 0; t < tri.length; t++) de[va[tri[t]]++] = (t / 3 | 0) * 3;
    const H = h * B, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < S.length; i++) { const e = i % 3; if (S[i] < lo[e]) lo[e] = S[i]; if (S[i] > hi[e]) hi[e] = S[i]; } const O = lo.map(v => v - H * 1.5), D = lo.map((v, e) => Math.ceil((hi[e] - v) / H) + 3), nb = D[0] * D[1] * D[2];
    // dentro o fuera, sin dudas: por cada columna de la rejilla, dónde entra y dónde sale de la piel. Vale aunque dos pliegues se pisen
    const cx = D[0] * B + 1, cy = D[1] * B + 1, col = new Array(cx * cy), jx = 1.37e-4, jy = 0.73e-4; for (let t = 0; t < tri.length; t += 3) {
      const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3, x = S[a], y = S[a + 1], x1 = S[b] - x, y1 = S[b + 1] - y, x2 = S[c] - x, y2 = S[c + 1] - y, de = x1 * y2 - y1 * x2; if (Math.abs(de) < 1e-12) continue;
      const i1 = Math.floor((Math.max(0, x1, x2) + x - O[0]) / h), j1 = Math.floor((Math.max(0, y1, y2) + y - O[1]) / h); for (let j = Math.ceil((Math.min(0, y1, y2) + y - O[1]) / h - .001); j <= j1; j++) for (let i = Math.ceil((Math.min(0, x1, x2) + x - O[0]) / h - .001); i <= i1; i++) {
        const px = O[0] + i * h + jx - x, py = O[1] + j * h + jy - y, v = (px * y2 - py * x2) / de, w = (x1 * py - y1 * px) / de; if (v < 0 || w < 0 || v + w > 1) continue; (col[i + cx * j] ||= []).push(S[a + 2] + v * (S[b + 2] - S[a + 2]) + w * (S[c + 2] - S[a + 2]), de > 0 ? 1 : -1);
      }
    }
    const dentro = (i, j, z) => { const L = col[i + cx * j]; let s = 0; if (L) for (let k = 0; k < L.length; k += 2) if (L[k] > z) s += L[k + 1]; return s > 0; };
    // los vértices, por bloques
    const ca = i => ((S[i * 3] - O[0]) / H | 0) + D[0] * (((S[i * 3 + 1] - O[1]) / H | 0) + D[1] * ((S[i * 3 + 2] - O[2]) / H | 0)), cu = new Uint32Array(nb + 1), suelto = i => ini[i] === ini[i + 1]; for (let i = 0; i < nv; i++) if (!suelto(i)) cu[ca(i) + 1]++; for (let i = 0; i < nb; i++) cu[i + 1] += cu[i]; const dv = new Uint32Array(nv), v2 = cu.slice(); for (let i = 0; i < nv; i++) if (!suelto(i)) dv[v2[ca(i)]++] = i;      // los de los ojos van aparte
    const bl = new Int32Array(nb).fill(-1), L = []; for (let t = 0; t < tri.length; t += 3) { const q = [0, 1, 2].map(e => { const a = S[tri[t] * 3 + e], b = S[tri[t + 1] * 3 + e], c = S[tri[t + 2] * 3 + e]; return [(Math.min(a, b, c) - 1.2 * h - O[e]) / H | 0, (Math.max(a, b, c) + 1.2 * h - O[e]) / H | 0]; }); for (let z = q[2][0]; z <= q[2][1]; z++) for (let y = q[1][0]; y <= q[1][1]; y++) for (let x = q[0][0]; x <= q[0][1]; x++) { const i = x + D[0] * (y + D[1] * z); if (bl[i] < 0) { bl[i] = L.length; L.push(i); } } }
    const M = B + 1, M3 = M * M * M, V = new Float32Array(L.length * M3), cer = [], e1 = [0, 0, 0], e2 = [0, 0, 0], W = [0, 0, 0];
    /** Distancia con signo de un punto al triángulo t; el signo, según hacia dónde mira la piel ahí. */
    const aTri = (t, x, y, z) => {
      const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3; for (let e = 0; e < 3; e++) { e1[e] = S[b + e] - S[a + e]; e2[e] = S[c + e] - S[a + e]; } const px = x - S[a], py = y - S[a + 1], pz = z - S[a + 2], d1 = e1[0] * px + e1[1] * py + e1[2] * pz, d2 = e2[0] * px + e2[1] * py + e2[2] * pz; let v = 0, w = 0;
      if (!(d1 <= 0 && d2 <= 0)) { const aa = e1[0] * e1[0] + e1[1] * e1[1] + e1[2] * e1[2], ab = e1[0] * e2[0] + e1[1] * e2[1] + e1[2] * e2[2], ac = e2[0] * e2[0] + e2[1] * e2[1] + e2[2] * e2[2], de = aa * ac - ab * ab || 1e-12; v = (ac * d1 - ab * d2) / de; w = (aa * d2 - ab * d1) / de; if (v < 0 || w < 0 || v + w > 1) { const t1 = lim(d1 / (aa || 1e-12), 0, 1), t2 = lim(d2 / (ac || 1e-12), 0, 1), bb = aa - 2 * ab + ac || 1e-12, t3 = lim((d2 - d1 + aa - ab) / bb, 0, 1), f = (v, w) => (px - v * e1[0] - w * e2[0]) ** 2 + (py - v * e1[1] - w * e2[1]) ** 2 + (pz - v * e1[2] - w * e2[2]) ** 2, A = f(t1, 0), C = f(0, t2), E = f(1 - t3, t3); if (A <= C && A <= E) { v = t1; w = 0; } else if (C <= E) { v = 0; w = t2; } else { v = 1 - t3; w = t3; } } }
      const u = 1 - v - w, X = px - v * e1[0] - w * e2[0], Y = py - v * e1[1] - w * e2[1], Z = pz - v * e1[2] - w * e2[2], s = X * (u * NN[a] + v * NN[b] + w * NN[c]) + Y * (u * NN[a + 1] + v * NN[b + 1] + w * NN[c + 1]) + Z * (u * NN[a + 2] + v * NN[b + 2] + w * NN[c + 2]), d = Math.sqrt(X * X + Y * Y + Z * Z); return s < 0 ? -d : d;
    };
    for (let k = 0; k < L.length; k++) {
      const i = L[k], bx = i % D[0], by = (i / D[0] | 0) % D[1], bz = i / D[0] / D[1] | 0; cer.length = 0; for (let r = 1; r < 3 && cer.length < 70; r++) { cer.length = 0; for (let z = Math.max(0, bz - r); z <= Math.min(D[2] - 1, bz + r); z++) for (let y = Math.max(0, by - r); y <= Math.min(D[1] - 1, by + r); y++) for (let x = Math.max(0, bx - r); x <= Math.min(D[0] - 1, bx + r); x++) { const c = x + D[0] * (y + D[1] * z); for (let j = cu[c]; j < cu[c + 1]; j++) cer.push(dv[j]); } }
      // en el cuello los triángulos son grandes: no basta con mirar los del punto más cercano
      const nc = cer.length, pocos = nc < 260; let o = k * M3; for (let z = 0; z < M; z++) for (let y = 0; y < M; y++) for (let x = 0; x < M; x++, o++) {
        const X = O[0] + bx * H + x * h, Y = O[1] + by * H + y * h, Z = O[2] + bz * H + z * h; let m = Infinity, j = -1, m2 = Infinity, j2 = -1, m3 = Infinity, j3 = -1; for (let q = 0; q < nc; q++) { const v = cer[q] * 3, a = S[v] - X, b = S[v + 1] - Y, c = S[v + 2] - Z, d = a * a + b * b + c * c; if (d < m) { m3 = m2; j3 = j2; m2 = m; j2 = j; m = d; j = cer[q]; } else if (pocos && d < m3) { if (d < m2) { m3 = m2; j3 = j2; m2 = d; j2 = cer[q]; } else { m3 = d; j3 = cer[q]; } } } if (j < 0) { V[o] = dentro(bx * B + x, by * B + y, Z) ? -2 * H : 2 * H; continue; }
        m = Infinity; for (let u = 0; u < (pocos ? 3 : 1); u++) { const g = u ? u < 2 ? j2 : j3 : j; if (g >= 0) for (let q = ini[g]; q < ini[g + 1]; q++) { const d = aTri(de[q], X, Y, Z); if (Math.abs(d) < Math.abs(m)) m = d; } } m = Math.abs(m); V[o] = dentro(bx * B + x, by * B + y, Z) ? -m : m;
      }
    }
    const E0 = D[0] + 1, E1 = D[1] + 1, E2 = D[2] + 1, G = new Float32Array(E0 * E1 * E2).fill(1e9); for (let k = 0; k < L.length; k++) { const i = L[k], x = i % D[0], y = (i / D[0] | 0) % D[1], z = i / D[0] / D[1] | 0; for (let q = 0; q < 8; q++) { const a = q & 1, b = q >> 1 & 1, c = q >> 2; G[x + a + E0 * (y + b + E1 * (z + c))] = V[k * M3 + a * B + M * (b * B + M * c * B)]; } }
    for (let z = 0, o = 0; z < E2; z++) for (let y = 0; y < E1; y++) for (let x = 0; x < E0; x++, o++) {      // en las esquinas de los bloques, la distancia de verdad; en medio, mezclada: así no da saltos
      if (G[o] < 1e8) continue; let m = Infinity; const X = O[0] + x * H, Y = O[1] + y * H, Z = O[2] + z * H; for (let i = 0; i < nv; i += 3) { if (suelto(i)) continue; const a = S[i * 3] - X, b = S[i * 3 + 1] - Y, c = S[i * 3 + 2] - Z, d = a * a + b * b + c * c; if (d < m) m = d; } G[o] = Math.sqrt(m); if (dentro(x * B, y * B, Z)) G[o] *= -1;
    }
    const x1 = O[0] + D[0] * H, y1 = O[1] + D[1] * H, z1 = O[2] + D[2] * H;
    return (x, y, z) => {
      const a = lim(x, O[0], x1 - 1e-3), b = lim(y, O[1], y1 - 1e-3), c = lim(z, O[2], z1 - 1e-3); const fuera = a !== x || b !== y || c !== z ? hip(x - a, y - b, z - c) : 0; x = a; y = b; z = c; let u = (x - O[0]) / H, v = (y - O[1]) / H, w = (z - O[2]) / H; const i = u | 0, j = v | 0, k = w | 0, n = i + D[0] * (j + D[1] * k), g = bl[n]; if (g < 0) { u -= i; v -= j; w -= k; const o = i + E0 * (j + E1 * k), m = E0 * E1, A = G[o] + (G[o + 1] - G[o]) * u, E = G[o + E0] + (G[o + E0 + 1] - G[o + E0]) * u, C = G[o + m] + (G[o + m + 1] - G[o + m]) * u, K = G[o + m + E0] + (G[o + m + E0 + 1] - G[o + m + E0]) * u, l = A + (E - A) * v, r = l + (C + (K - C) * v - l) * w; return fuera ? hip(r, fuera) : r; }
      u = (u - i) * B; v = (v - j) * B; w = (w - k) * B; const p = Math.min(B - 1, u | 0), q = Math.min(B - 1, v | 0), r = Math.min(B - 1, w | 0); u -= p; v -= q; w -= r; const o = g * M3 + p + M * (q + M * r), m = M * M, A = V[o] + (V[o + 1] - V[o]) * u, E = V[o + M] + (V[o + M + 1] - V[o + M]) * u, C = V[o + m] + (V[o + m + 1] - V[o + m]) * u, K = V[o + m + M] + (V[o + m + M + 1] - V[o + m + M]) * u, l = A + (E - A) * v; return l + (C + (K - C) * v - l) * w;
    };
  }
  const hechas = new Map();
  /**
   * m: lo que devuelve medirCara. Devuelve { d, casco, oreja }, distancias en los milímetros de anatomía de m: d, la cabeza; casco, la misma sin orejas
   * (donde se apoya el pelo); oreja: [y de arriba, y de abajo].
   */
  function esculpir(m) {
    const b = m.bruto, g = { abre: m.abre, carne: m.carne, suave: m.suave, mayor: m.mayor, nino: m.nino }, clave = JSON.stringify([b, g, m.F, m.fondo]); if (hechas.has(clave)) return hechas.get(clave); abrir();
    const { P, e, globo, grados, error, formas } = ajustar(b, g), kz = m.fondo ? 1 : 1 / e / m.F, S = afinar(P), u = 1 / e / m.k;      // la distancia se mide sobre la malla tal cual; la anatomía, que va por tramos, solo traduce el punto
    const sin = new Float32Array(P), O = [...Array(Q.n).keys()].filter(i => Q.oreja[i]); for (let v = 0; v < 160; v++) for (const i of O) for (let c = 0; c < 3; c++) { let s = 0; for (const j of Q.vec[i]) s += sin[j * 3 + c]; sin[i * 3 + c] = s / Q.vec[i].length; }
    let a = Infinity, z = -Infinity; for (const i of O) { a = Math.min(a, S[i * 3 + 1]); z = Math.max(z, S[i * 3 + 1]); } const ojos = globo.map(G => [...G.c, G.r]), f = rejilla(S, Q.tri, 1.25, 8); let casco = null;
    const r = { d: (x, y, z) => { const cerca = z > 30 && y > -25 && y < 25; x = m.deX(x) * e; y = m.deY(y) * e; z = z / kz + ATRAS; let d = f(x, y, z); if (cerca) for (const o of ojos) { const q = hip(x - o[0], y - o[1], z - o[2]) - o[3]; if (q < d) d = q; } return d * u; }, casco: (x, y, z) => (casco ||= rejilla(afinar(sin), Q.tri, 2.5, 4))(m.deX(x) * e, m.deY(y) * e, z / kz + ATRAS) * u, oreja: [m.Y(a / e), m.Y(z / e)], grados, error, formas }; if (hechas.size > 3) hechas.clear(); hechas.set(clave, r); return r;
  }
  return { esculpir };
}
if (typeof module !== "undefined") module.exports = crearCabeza;
