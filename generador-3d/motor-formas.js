/**
 * Las formas del plano. Cada una sabe dos cosas: medir la distancia a su superficie (con eso se funde, se vacía
 * y se sacan normales exactas) y hacerse su propia malla limpia, con más o menos lados según el error permitido.
 * Sin librerías: es una sola función para poder mandarla entera a un Worker o probarla en Node.
 *
 * Ejes del plano: x a la derecha, y hacia ABAJO, z hacia quien mira. El lado mayor del objeto mide 1000.
 */
function crearFormas(CABEZA) {
  "use strict";
  /** Raíz de la suma de cuadrados: como Math.hypot, pero diez veces más rápida. */
  const hip = (a, b, c) => c === undefined ? Math.sqrt(a * a + b * b) : Math.sqrt(a * a + b * b + c * c);
  const INF = 1e20, TAU = 2 * Math.PI;
  const lim = (v, a, b) => v < a ? a : v > b ? b : v;
  const num = (v, d) => Number.isFinite(+v) && v !== null && v !== "" ? +v : d;
  const MIN = 1;      // nada más fino que esto

  /* ───── Giros: matrices 3×3 por filas ───── */

  const por = (A, B) => [0, 1, 2].flatMap(i => [0, 1, 2].map(j => A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]));
  const lleva = (A, x, y, z) => [A[0] * x + A[1] * y + A[2] * z, A[3] * x + A[4] * y + A[5] * z, A[6] * x + A[7] * y + A[8] * z];
  /** Primero rx (z hacia y), luego ry (z hacia x), luego rz (x hacia y), en grados. También vale la matriz ya hecha (9 números). */
  function matriz(rot) {
    if (Array.isArray(rot) && rot.length === 9) return rot.every((v, i) => Math.abs(v - (i % 4 ? 0 : 1)) < 1e-9) ? null : rot;
    const [a, b, c] = (Array.isArray(rot) ? rot : [0, 0, num(rot, 0)]).map(g => num(g, 0) * Math.PI / 180);
    if (!a && !b && !c) return null;
    const sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), sc = Math.sin(c), cc = Math.cos(c);
    return por(por([cc, -sc, 0, sc, cc, 0, 0, 0, 1], [cb, 0, sb, 0, 1, 0, -sb, 0, cb]), [1, 0, 0, 0, ca, sa, 0, -sa, ca]);
  }

  /* ───── Curvas y contornos ───── */

  /**
   * Pasa una curva suave por los puntos. Los quiebros de más de `umbral` grados se quedan en esquina.
   * dim: cuántas coordenadas son posición; las demás (el radio) se interpolan sin pasarse.
   */
  function refinar(pts, cerrado, umbral, paso, dim) {
    const n = pts.length; if (n < 3) return pts.map(p => p.slice());
    const P = i => pts[(i + n) % n], resta = (a, b) => { const r = []; let l = 0; for (let e = 0; e < dim; e++) { r.push(a[e] - b[e]); l += r[e] * r[e]; } l = Math.sqrt(l) || 1e-9; return [r.map(x => x / l), l]; };
    const ang = (a, b) => { let s = 0; for (let e = 0; e < dim; e++) s += a[e] * b[e]; return Math.acos(lim(s, -1, 1)) * 180 / Math.PI; };
    const tramos = cerrado ? n : n - 1, seg = Array.from({ length: tramos }, (_, i) => resta(P(i + 1), P(i)));
    const tan = pts.map((_, i) => {
      if (!cerrado && (i === 0 || i === n - 1)) return null;
      const a = seg[(i - 1 + tramos) % tramos][0], b = seg[i][0]; return ang(a, b) > umbral ? null : resta(P(i + 1), P(i - 1))[0];
    });
    const dobla = (s, t) => { const r = s.map((x, e) => 2 * x - t[e]); const l = Math.hypot(...r) || 1; return r.map(x => x / l); };
    // pendiente de lo que no es posición: sin pasarse de los valores vecinos
    const pend = (i, c) => { if (!cerrado && (i === 0 || i === n - 1)) return 0; const j = (i - 1 + tramos) % tramos, a = (P(i)[c] - P(i - 1)[c]) / seg[j][1], b = (P(i + 1)[c] - P(i)[c]) / seg[i][1]; return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const sal = [];
    for (let i = 0; i < tramos; i++) {
      const a = P(i), b = P(i + 1), [s, L] = seg[i], j = (i + 1) % n; let u = tan[i], v = tan[j];
      const esq0 = !u && (cerrado || i > 0), esq1 = !v && (cerrado || j < n - 1 || (!cerrado && j === n));
      if (!u) u = v && !esq0 ? dobla(s, v) : s; if (!v) v = tan[i] && !esq1 ? dobla(s, tan[i]) : s;
      const k = lim(Math.ceil((ang(u, s) + ang(s, v)) / paso), 1, 40);
      for (let q = 0; q < k; q++) {
        const t = q / k, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = 3 * t2 - 2 * t3, h3 = t3 - t2;
        sal.push(a.map((x, e) => h0 * x + h2 * b[e] + L * (e < dim ? h1 * u[e] + h3 * v[e] : h1 * pend(i, e) + h3 * pend(j, e))));
      }
    }
    if (!cerrado) sal.push(pts[n - 1].slice());
    return sal;
  }

  const area2 = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  const sinRepetir = P => P.filter((p, i) => { const q = P[(i + 1) % P.length]; return hip(p[0] - q[0], p[1] - q[1]) > 1e-4; });

  /** Distancia exacta con signo a un contorno cerrado (el primero) con agujeros (los demás). Cada celda recuerda los segmentos que le pueden tocar. */
  function contorno(polis) {
    const S = []; for (const poli of polis) { const P = sinRepetir(poli), n = P.length; if (n < 3) continue; P.forEach((p, i) => { const q = P[(i + 1) % n], e = q[0] - p[0], f = q[1] - p[1]; S.push([p[0], p[1], e, f, e * e + f * f]); }); }
    if (!S.length) return () => 1e3;
    const xs = S.map(s => s[0]), ys = S.map(s => s[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), M = Math.max(8, Math.max(w, h) * .1), x0 = Math.min(...xs) - M, y0 = Math.min(...ys) - M;
    const c = Math.max(w + 2 * M, h + 2 * M) / 56, nx = Math.ceil((w + 2 * M) / c), ny = Math.ceil((h + 2 * M) / c), celdas = new Array(nx * ny);
    const dist = (s, x, y) => { const wx = x - s[0], wy = y - s[1], t = lim((wx * s[2] + wy * s[3]) / s[4], 0, 1); return hip(wx - s[2] * t, wy - s[3] * t); };
    // de cada casilla: las aristas que pueden ser la más cercana, si su centro está dentro y si la cruza alguna arista
    const llena = (i, j) => { const x = x0 + (i + .5) * c, y = y0 + (j + .5) * c, D = S.map(s => dist(s, x, y)), m = Math.min(...D); let n = 0; for (const s of S) if ((s[1] > y) !== (s[1] + s[3] > y) && x < s[0] + s[2] * (y - s[1]) / s[3]) n ^= 1; return celdas[j * nx + i] = { L: S.filter((_, k) => D[k] <= m + c * 1.4143), dentro: n, cruza: m <= c * .7072, x, y }; };
    return (x, y) => {
      const i = Math.floor((x - x0) / c), j = Math.floor((y - y0) / c), fuera = i < 0 || j < 0 || i >= nx || j >= ny, a = lim(i, 0, nx - 1), b = lim(j, 0, ny - 1), q = celdas[b * nx + a] || llena(a, b), L = q.L; let m = INF, n = fuera ? 0 : q.dentro;
      if (!q.cruza || fuera) { for (let k = 0; k < L.length; k++) { const s = L[k], wx = x - s[0], wy = y - s[1], t = (wx * s[2] + wy * s[3]) / s[4], u = t < 0 ? 0 : t > 1 ? 1 : t, dx = wx - s[2] * u, dy = wy - s[3] * u, d = dx * dx + dy * dy; if (d < m) m = d; } return n ? -Math.sqrt(m) : Math.sqrt(m); }
      // ¿cuántas aristas hay entre el centro de la casilla y este punto? Vale también para contornos que se cruzan
      const gx = x - q.x, gy = y - q.y;
      for (let k = 0; k < L.length; k++) {
        const s = L[k], wx = x - s[0], wy = y - s[1], t = (wx * s[2] + wy * s[3]) / s[4], u = t < 0 ? 0 : t > 1 ? 1 : t, dx = wx - s[2] * u, dy = wy - s[3] * u, d = dx * dx + dy * dy; if (d < m) m = d;
        const cx = q.x - s[0], cy = q.y - s[1], p = gy * cx - gx * cy; if (p >= 0 !== (p - gy * s[2] + gx * s[3] >= 0) && s[2] * wy - s[3] * wx >= 0 !== (s[2] * cy - s[3] * cx >= 0)) n ^= 1;
      }
      return n ? -Math.sqrt(m) : Math.sqrt(m);
    };
  }

  /** Triángulos de un polígono con agujeros, cortando orejas. */
  function orejas(polis) {
    const orienta = (P, mas) => (area2(P) > 0) === mas ? P : P.slice().reverse();
    let V = orienta(sinRepetir(polis[0]), true).map(p => [p[0], p[1]]);
    for (const H of polis.slice(1).map(sinRepetir).filter(p => p.length > 2).map(p => orienta(p, false)).sort((a, b) => Math.max(...b.map(p => p[0])) - Math.max(...a.map(p => p[0])))) {
      let m = 0; H.forEach((p, i) => { if (p[0] > H[m][0]) m = i; });
      const M = H[m]; let mejor = -1, d = INF;      // el vértice visible más cercano hace de puente
      const cruza = (a, b, p, q) => { const o = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); return o(a, b, p) * o(a, b, q) < -1e-9 && o(p, q, a) * o(p, q, b) < -1e-9; };
      V.forEach((p, i) => {
        const l = hip(p[0] - M[0], p[1] - M[1]); if (l >= d) return;
        for (let k = 0; k < V.length; k++) if (cruza(M, p, V[k], V[(k + 1) % V.length])) return;
        for (let k = 0; k < H.length; k++) if (cruza(M, p, H[k], H[(k + 1) % H.length])) return;
        d = l; mejor = i;
      });
      if (mejor < 0) continue;
      V = [...V.slice(0, mejor + 1), ...H.slice(m), ...H.slice(0, m + 1), ...V.slice(mejor)];
    }
    const n = V.length, L = Array.from({ length: n }, (_, i) => i), tri = [], cr = (a, b, c) => (V[b][0] - V[a][0]) * (V[c][1] - V[a][1]) - (V[b][1] - V[a][1]) * (V[c][0] - V[a][0]);
    for (let guarda = 0; L.length > 3 && guarda < n * 3; guarda++) {
      let mejor = -1, nota = -INF; const k = L.length;
      for (let i = 0; i < k; i++) {
        const a = L[(i - 1 + k) % k], b = L[i], c = L[(i + 1) % k], s = cr(a, b, c); if (s <= 1e-9) continue;
        let libre = true;
        for (let j = 0; j < k && libre; j++) {
          const q = L[j]; if (q === a || q === b || q === c) continue; const Q = V[q];
          if ((Q[0] === V[a][0] && Q[1] === V[a][1]) || (Q[0] === V[b][0] && Q[1] === V[b][1]) || (Q[0] === V[c][0] && Q[1] === V[c][1])) continue;
          if (cr(a, b, q) >= 0 && cr(b, c, q) >= 0 && cr(c, a, q) >= 0) libre = false;
        }
        if (!libre) continue;
        const l = Math.max((V[a][0] - V[c][0]) ** 2 + (V[a][1] - V[c][1]) ** 2, (V[a][0] - V[b][0]) ** 2 + (V[a][1] - V[b][1]) ** 2, (V[b][0] - V[c][0]) ** 2 + (V[b][1] - V[c][1]) ** 2), f = s / l;      // las orejas más redondas primero
        if (f > nota) { nota = f; mejor = i; if (f > .85) break; }
      }
      if (mejor < 0) { mejor = L.findIndex((_, i) => Math.abs(cr(L[(i - 1 + k) % k], L[i], L[(i + 1) % k])) < 1e-6); if (mejor < 0) mejor = 0; L.splice(mejor, 1); continue; }
      tri.push(L[(mejor - 1 + k) % k], L[mejor], L[(mejor + 1) % k]); L.splice(mejor, 1);
    }
    if (L.length === 3) tri.push(...L);
    return { pts: V, tri };
  }

  /* ───── Mallas a partir de anillos ───── */

  /** Lados de un círculo de radio r para que la cuerda no se aparte más de e. */
  const lados = (r, e, minimo = 6) => lim(Math.ceil(Math.PI / Math.acos(1 - Math.min(.7, e / Math.max(r, 1e-6)))), minimo, 160);
  /** Trozos de un cuarto de círculo. El relieve ya redondea el canto: basta con un chaflán casi siempre. */
  const cuartos = (r, e) => r < e * 1.2 ? 0 : lim(Math.ceil(Math.PI / 4 / Math.acos(1 - Math.min(.9, e * 2.5 / r))), 1, 12);
  const circulo = (n, f) => Array.from({ length: n }, (_, i) => f(Math.cos(i * TAU / n), Math.sin(i * TAU / n)));

  /** Une anillos con los mismos puntos (o de un solo punto: un polo). Los extremos abiertos se tapan. */
  function piel(anillos, cerrado) {
    const pos = [], tri = [], ini = [];
    for (const a of anillos) { ini.push(pos.length / 3); for (const p of a) pos.push(p[0], p[1], p[2]); }
    const une = (i, j) => {
      const A = anillos[i].length, B = anillos[j].length, a = ini[i], b = ini[j], n = Math.max(A, B);
      if (n > 1) for (let k = 0; k < n; k++) { const l = (k + 1) % n; if (A === 1) tri.push(a, b + k, b + l); else if (B === 1) tri.push(a + k, b, a + l); else tri.push(a + k, b + k, b + l, a + k, b + l, a + l); }
    };
    for (let i = 0; i + 1 < anillos.length; i++) une(i, i + 1);
    const tapa = (i, alReves) => {      // en zigzag: triángulos menos afilados que en abanico
      let a = 0, b = anillos[i].length - 1; const o = ini[i], t = (x, y, z) => alReves ? tri.push(o + x, o + z, o + y) : tri.push(o + x, o + y, o + z);
      for (let turno = 0; b - a > 1; turno ^= 1) if (turno) { t(a, a + 1, b); a++; } else { t(a, b - 1, b); b--; }
    };
    if (cerrado) une(anillos.length - 1, 0); else { tapa(0, false); tapa(anillos.length - 1, true); }
    return { pos, tri };
  }

  /** Junta puntos iguales, quita triángulos vacíos y deja las caras mirando hacia fuera. */
  function soldar({ pos, tri }, tol = 1e-3) {
    const sitio = new Map(), a = new Int32Array(pos.length / 3), P = [], T = [];
    for (let i = 0; i < a.length; i++) {
      const k = Math.round(pos[i * 3] / tol) + "," + Math.round(pos[i * 3 + 1] / tol) + "," + Math.round(pos[i * 3 + 2] / tol); let j = sitio.get(k);
      if (j === undefined) { sitio.set(k, j = P.length / 3); P.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); } a[i] = j;
    }
    let v = 0;
    for (let t = 0; t < tri.length; t += 3) {
      const [x, y, z] = [a[tri[t]], a[tri[t + 1]], a[tri[t + 2]]]; if (x === y || y === z || x === z) continue; T.push(x, y, z);
      const X = x * 3, Y = y * 3, Z = z * 3; v += P[X] * (P[Y + 1] * P[Z + 2] - P[Y + 2] * P[Z + 1]) - P[X + 1] * (P[Y] * P[Z + 2] - P[Y + 2] * P[Z]) + P[X + 2] * (P[Y] * P[Z + 1] - P[Y + 1] * P[Z]);
    }
    if (v < 0) for (let t = 0; t < T.length; t += 3) { const x = T[t]; T[t] = T[t + 1]; T[t + 1] = x; }
    return { pos: P, tri: T };
  }

  /** Placa: un contorno (con agujeros) entre dos alturas de z. */
  function placa(polis, z0, z1) {
    const { pts, tri: caras } = orejas(polis), n = pts.length, pos = [], tri = [];
    for (const z of [z0, z1]) for (const p of pts) pos.push(p[0], p[1], z(p[0], p[1]));
    for (let t = 0; t < caras.length; t += 3) tri.push(caras[t], caras[t + 2], caras[t + 1], n + caras[t], n + caras[t + 1], n + caras[t + 2]);
    // paredes: los bordes que solo usa una cara (los puentes a los agujeros los usan dos)
    const clave = i => Math.round(pts[i][0] * 1e3) + "," + Math.round(pts[i][1] * 1e3), hay = new Set(); for (let t = 0; t < caras.length; t++) hay.add(clave(caras[t]) + "|" + clave(caras[t % 3 === 2 ? t - 2 : t + 1]));
    for (let t = 0; t < caras.length; t++) { const a = caras[t], b = caras[t % 3 === 2 ? t - 2 : t + 1]; if (!hay.has(clave(b) + "|" + clave(a))) tri.push(a, b, n + b, a, n + b, n + a); }
    return { pos, tri };
  }

  /* ───── Ruido y letras ───── */

  const suerte = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 - 1640531527); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  /** Ruido suave de media 0 (de -1 a 1). */
  function ruido(x, y, z) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = w * w * (3 - 2 * w), m = (p, q, t) => p + (q - p) * t;
    return m(m(m(suerte(i, j, k), suerte(i + 1, j, k), a), m(suerte(i, j + 1, k), suerte(i + 1, j + 1, k), a), b), m(m(suerte(i, j, k + 1), suerte(i + 1, j, k + 1), a), m(suerte(i, j + 1, k + 1), suerte(i + 1, j + 1, k + 1), a), b), c) * 2 - 1;
  }
  /** Distancia a la segunda semilla menos a la primera: 0 en los bordes de cada celda, como piedras rotas o barro seco. */
  function celdas(x, y, z) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = 9, b = 9;
    for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) { const X = i + p, Y = j + q, Z = k + r, d = hip(X + .1 + .8 * suerte(X, Y, Z) - x, Y + .1 + .8 * suerte(Y, Z, X + 57) - y, Z + .1 + .8 * suerte(Z, X, Y + 113) - z); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    return b - a;
  }
  /** Relieve de verdad en la superficie (campo «relieve»): { tipo: roca | bultos | corteza | grietas, tam, alto }. */
  function conRelieve(p, u) {
    const r = p.relieve; if (!r || typeof r !== "object") return u; const h = lim(num(r.alto, 8), 0, 200); if (!(h > .2)) return u; const t = Math.max(6, num(r.tam, 60)), f = u.d, k = r.tipo || "bultos", s = num(r.semilla, 1) * 17.3, C = u.caja, L = [0, 1, 2].map(e => C[e + 3] - C[e]), largo = { x: 0, y: 1, z: 2 }[r.eje] ?? L.indexOf(Math.max(...L));
    const torcida = (k === "cuerda" || k === "trenza") && u.recorre, cabos = lim(num(r.cabos, 3) | 0, 2, 8), vez = torcida && (u.ronda ? u.mide / Math.max(1, Math.round(u.mide / t)) : t);
    const g = torcida ? (x, y, z) => { const [n, a] = u.recorre((x - s) * t, (y - s) * t, (z - s) * t); let q; if (k === "cuerda") q = n * u.mide / vez + a / TAU * cabos; else { const l = Math.sin(a); q = n * u.mide / vez + Math.abs(l) * .8 + (l > 0 ? .5 : 0); } q = (q - Math.floor(q)) * 2 - 1; const v = q * q; return k === "cuerda" ? -v * v * .35 - v * .65 : -Math.max(v * v * .4 + v * .6, 1 - Math.min(1, Math.abs(Math.sin(a)) * 5)); } : k === "roca" ? (x, y, z) => { const c = 1 - Math.min(1, celdas(x, y, z) * 1.15); return -c * c + .35 * ruido(x * 2.1, y * 2.1, z * 2.1); } : k === "grietas" ? (x, y, z) => { const c = celdas(x + .25 * ruido(x * 2, y * 2, z * 2), y, z); return c < .13 ? -1 + c / .13 : 0; }
      : k === "corteza" ? (x, y, z) => { const q = [x, y, z]; q[largo] *= .16; const c = celdas(q[0] + .3 * ruido(x * .7, y * .7, z * .7), q[1], q[2]); return -(1 - Math.min(1, c * 1.7)) + .25 * ruido(x * 2.5, y * 2.5, z * 2.5); } : (x, y, z) => ruido(x, y, z) * .75 + ruido(x * 2.2 + 5, y * 2.2, z * 2.2) * .35;
    return { d: (x, y, z) => { const v = f(x, y, z); if (v > h * 3 || v < -h * 3) return v; return v - h * g(x / t + s, y / t + s, z / t + s); }, guia: u.guia, recorre: u.recorre, punto: u.punto, mide: u.mide, ronda: u.ronda, malla: null, fino: Math.min(u.fino || 4, k === "bultos" ? t / 3 : torcida ? Math.max(1.5, t / 6) : t / 5), caja: C.map((v, i) => i < 3 ? v - h : v + h), salto: Math.max(u.salto || 0, 2) };
  }
  // Letras de trazo en una rejilla de 4 × 6 con la y hacia arriba: trazos separados por espacio y puntos por raya; ~ los curva y @ los cierra.
  const LETRAS = { A: "0,0|2,6|4,0 .7,2|3.3,2", B: "0,0|0,6 ~0,6|1.2,6|2.4,6|3.5,5.4|3.5,3.8|2.4,3.2|1.2,3.2|0,3.2 ~1.2,3.2|2.4,3.2|3.9,2.5|3.9,.8|2.6,0|1.3,0|0,0", C: "~3.9,4.8|2.9,5.9|1.3,5.8|.1,4.2|.1,1.8|1.3,.2|2.9,.1|3.9,1.2", D: "0,0|0,6 ~0,6|1,6|2,6|3.8,4.7|3.8,1.3|2,0|1,0|0,0", E: "3.6,6|0,6|0,0|3.6,0 0,3.1|2.9,3.1", F: "3.6,6|0,6|0,0 0,3.1|2.9,3.1", G: "~3.9,4.8|2.9,5.9|1.3,5.8|.1,4.2|.1,1.8|1.3,.2|2.8,.1|3.9,1.1 3.9,1.1|3.9,2.8|2.4,2.8", H: "0,0|0,6 4,0|4,6 0,3.1|4,3.1", I: "1,0|1,6", J: "~3,6|3,3.8|3,1.6|2.3,.2|1,.1|0,1.3", K: "0,0|0,6 3.8,6|0,2.5 1.3,3.7|4,0", L: "0,6|0,0|3.5,0", M: "0,0|0,6|2.3,2.2|4.6,6|4.6,0", N: "0,0|0,6|4,0|4,6", O: "@~2,6|.4,5|0,3|.4,1|2,0|3.6,1|4,3|3.6,5", P: "0,0|0,6 ~0,6|1.3,6|2.6,6|3.8,5.2|3.8,3.6|2.6,2.8|1.3,2.8|0,2.8", Q: "@~2,6|.4,5|0,3|.4,1|2,0|3.6,1|4,3|3.6,5 2.6,1.6|4.2,-.3", R: "0,0|0,6 ~0,6|1.3,6|2.6,6|3.8,5.2|3.8,3.7|2.6,2.9|1.3,2.9|0,2.9 2.1,2.9|4,0", S: "~3.7,5|2.6,6|1,5.8|.2,4.7|.9,3.5|3,2.7|3.8,1.5|2.9,.2|1.2,0|.1,1.1", T: "0,6|4,6 2,6|2,0", U: "~0,6|0,3.8|0,1.7|.9,.2|3.1,.2|4,1.7|4,3.8|4,6", V: "0,6|2,0|4,6", W: "0,6|1.3,0|2.6,4.4|3.9,0|5.2,6", X: "0,0|4,6 0,6|4,0", Y: "0,6|2,2.9|4,6 2,2.9|2,0", Z: "0,6|4,6|0,0|4,0",
    0: "@~2,6|.4,5|0,3|.4,1|2,0|3.6,1|4,3|3.6,5", 1: ".3,4.7|1.8,6|1.8,0", 2: "~.1,4.7|1,5.9|2.8,5.9|3.7,4.6|3,3.1|.1,0 .1,0|3.9,0", 3: "~.2,5|1.3,6|3,5.8|3.6,4.5|2.8,3.3|1.6,3.1 ~1.6,3.1|3.2,2.9|3.9,1.6|3,.2|1.2,0|.1,1.1", 4: "2.9,0|2.9,6|0,1.6|4,1.6", 5: "3.5,6|.6,6|.3,3.2 ~.3,3.2|1.9,3.8|3.5,3.1|3.8,1.6|2.8,.2|1.2,0|.1,1", 6: "~3.4,5.6|2,6|.6,5|0,3|.1,1.5|1.2,.1|2.8,.1|3.8,1.3|3.6,2.9|2.3,3.7|.9,3.2|.1,2", 7: "0,6|3.9,6|1.3,0", 8: "@~2,3.2|.6,3.9|.5,5.2|2,6|3.5,5.2|3.4,3.9 @~2,3.2|.3,2.3|.2,.9|2,0|3.8,.9|3.7,2.3", 9: "~.6,.4|2,0|3.4,1|4,3|3.9,4.5|2.8,5.9|1.2,5.9|.2,4.7|.4,3.1|1.7,2.3|3.1,2.8|3.9,4",
    ".": ".5,.1|.5,.15", ",": ".7,.3|.3,-.9", ":": ".5,.9|.5,.95 .5,3.7|.5,3.75", "!": ".5,6|.5,1.9 .5,.1|.5,.15", "\u00a1": ".5,0|.5,4.1 .5,5.9|.5,5.95", "?": "~0,4.8|.9,5.9|2.5,5.9|3.3,4.7|2.7,3.5|1.6,2.8|1.6,1.8 1.6,.1|1.6,.15", "\u00bf": "~3.3,1.2|2.4,.1|.8,.1|0,1.3|.6,2.5|1.7,3.2|1.7,4.2 1.7,5.9|1.7,5.95", "-": "0,3|2.4,3", "+": "0,3|3,3 1.5,1.5|1.5,4.5", "/": "0,-.3|2.8,6.3", "'": ".4,6|.4,4.6", '"': ".2,6|.2,4.6 1.4,6|1.4,4.6", "&": "~4,0|.9,4|1,5.6|2.2,6|3,5|2.2,3.7|.4,2.2|.2,.9|1.4,0|2.9,.4|4,2.3", "%": "0,0|4,6 @~.8,6|.1,5.2|.8,4.4|1.5,5.2 @~3.2,1.6|2.5,.8|3.2,0|3.9,.8", "#": ".9,0|1.4,6 2.7,0|3.2,6 0,2|4,2 .2,4|4.2,4", "(": "~1.4,6.5|.3,4.7|.3,1.3|1.4,-.5", ")": "~0,6.5|1.1,4.7|1.1,1.3|0,-.5", "$": "~3.7,5|2.6,5.8|1,5.6|.2,4.6|.9,3.5|3,2.7|3.8,1.6|2.9,.4|1.2,.2|.1,1.1 2,6.6|2,-.6", "\u20ac": "~3.9,4.9|2.9,5.9|1.6,5.7|.7,4.2|.7,1.8|1.6,.3|2.9,.1|3.9,1.1 0,3.6|2.8,3.6 0,2.4|2.6,2.4", "=": "0,3.9|3,3.9 0,2.1|3,2.1", "<": "3,5|0,3|3,1", ">": "0,5|3,3|0,1", "*": "1.5,3|1.5,6 .2,3.7|2.8,5.3 2.8,3.7|.2,5.3", "°": "@~1,6|.2,5.2|1,4.4|1.8,5.2" };
  const ACENTO = { "\u0301": "1.7,7.2|2.7,8.1", "\u0300": "2.3,7.2|1.3,8.1", "\u0308": "1,7.5|1,7.55 3,7.5|3,7.55", "\u0303": "~.6,7.3|1.3,7.9|2.7,7.3|3.4,7.9", "\u0302": ".9,7.2|2,8.1|3.1,7.2", "\u0327": "~2.2,0|2.5,-.7|1.7,-1.2" };
  /** Un texto como líneas en el plano: { L: [[[x, y], …]], w, h } con el centro en 0 y la y hacia ARRIBA. alto: el de las mayúsculas. */
  function trazosDe(texto, alto, grueso) {
    const k = alto / 6, L = [], de = [], filas = String(texto ?? "").toUpperCase().slice(0, 160).split("\n").slice(0, 8), salto = 9.2, hueco = Math.max(1.3, grueso / k * 1.35 + .55); let w = 0, glifo = 0;
    filas.forEach((f, n) => {
      let x = 0, y = -n * salto; const F = [];
      for (const c of f.normalize("NFD")) {
        const ac = ACENTO[c], t = ac || LETRAS[c]; if (!t) { if (c === " ") x += 2.6; continue; } let m = 0;
        for (const q of t.split(" ")) { de.push(ac ? glifo : glifo + 1); const cierra = q[0] === "@", curva = q.includes("~"); let P = q.replace(/[@~]/g, "").split("|").map(v => v.split(",").map(Number)); if (curva) P = refinar(P, cierra, 181, 8, 2); if (cierra) P.push(P[0].slice()); m = Math.max(m, ...P.map(v => v[0])); const o = ac ? F.x : x; F.push(P.map(v => [v[0] + o, v[1] + y])); }
        if (!ac) { F.x = x + (m - 4) / 2; x += m + hueco; glifo++; }
      }
      const a = Math.max(0, x - hueco); w = Math.max(w, a); for (const P of F) L.push(P.map(v => [v[0] - a / 2, v[1]]));
    });
    const h = 6 + (filas.length - 1) * salto, y0 = 6 - h / 2; return { L: L.map(P => P.map(v => [v[0] * k, (v[1] - y0) * k])), de, w: w * k, h: h * k };
  }
  /** El borde de todo lo que queda a menos de r de unas líneas: [[contorno, ...agujeros], ...]. f: distancia a las líneas. */
  function siluetas(f, L, r) {
    const xs = L.flat().map(v => v[0]), ys = L.flat().map(v => v[1]), h = Math.max(r * .55, (Math.max(...ys) - Math.min(...ys)) / 90, .2), x0 = Math.min(...xs) - r - h * 1.5, y0 = Math.min(...ys) - r - h * 1.5, nx = Math.ceil((Math.max(...xs) + r + h * 1.5 - x0) / h) + 1, ny = Math.ceil((Math.max(...ys) + r + h * 1.5 - y0) / h) + 1;
    const V = new Float64Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[j * nx + i] = f(x0 + i * h, y0 + j * h) - r || 1e-9;
    const sigue = new Map(), sitio = new Map(), une = (a, b) => sigue.set(a, b), corte = (a, b) => { const k = a < b ? a * 1e6 + b : b * 1e6 + a; if (!sitio.has(k)) { const t = V[a] / (V[a] - V[b]), ax = a % nx, ay = a / nx | 0, bx = b % nx, by = b / nx | 0; let p = [x0 + (ax + (bx - ax) * t) * h, y0 + (ay + (by - ay) * t) * h]; for (let n = 0; n < 3; n++) { const d = f(...p) - r, e = r * .05, gx = f(p[0] + e, p[1]) - f(p[0] - e, p[1]), gy = f(p[0], p[1] + e) - f(p[0], p[1] - e), l = hip(gx, gy) || 1; p = [p[0] - gx / l * d, p[1] - gy / l * d]; } sitio.set(k, p); } return k; };
    for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) {      // lo de dentro queda siempre a la izquierda
      const a = j * nx + i, b = a + 1, c = b + nx, d = a + nx, k = (V[a] < 0) + 2 * (V[b] < 0) + 4 * (V[c] < 0) + 8 * (V[d] < 0), A = () => corte(a, b), B = () => corte(b, c), C = () => corte(d, c), D = () => corte(a, d);
      if (k === 1) une(A(), D()); else if (k === 2) une(B(), A()); else if (k === 3) une(B(), D()); else if (k === 4) une(C(), B()); else if (k === 5) { une(A(), D()); une(C(), B()); } else if (k === 6) une(C(), A()); else if (k === 7) une(C(), D()); else if (k === 8) une(D(), C()); else if (k === 9) une(A(), C()); else if (k === 10) { une(B(), A()); une(D(), C()); } else if (k === 11) une(B(), C()); else if (k === 12) une(D(), B()); else if (k === 13) une(A(), B()); else if (k === 14) une(D(), A());
    }
    const lazos = []; while (sigue.size) { const [ini] = sigue.keys(), P = []; let k = ini; while (sigue.has(k)) { P.push(sitio.get(k)); const q = sigue.get(k); sigue.delete(k); k = q; } if (P.length > 3) lazos.push(P); }
    const dentro = (P, [x, y]) => { let s = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) s = !s; return s; };
    const fuera = lazos.filter(P => area2(P) > 0).map(P => [P]); for (const H of lazos.filter(P => area2(P) < 0)) { const m = fuera.filter(q => dentro(q[0], H[0])).sort((a, b) => area2(a[0]) - area2(b[0]))[0]; if (m) m.push(H); } return fuera;
  }
  /** Distancia en el plano a un montón de líneas. Por casillas: en cada una solo se miran las líneas que pueden ser la más cercana. */
  function aLineas(L) {
    const S = []; for (const P of L) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], ex = b[0] - a[0], ey = b[1] - a[1]; S.push([a[0], a[1], ex, ey, 1 / (ex * ex + ey * ey || 1)]); } if (!S.length) return () => 1e3;
    const lejos = (s, x, y) => { const X = x - s[0], Y = y - s[1], t = lim((X * s[2] + Y * s[3]) * s[4], 0, 1), a = X - s[2] * t, b = Y - s[3] * t; return a * a + b * b; };
    const xs = S.flatMap(s => [s[0], s[0] + s[2]]), ys = S.flatMap(s => [s[1], s[1] + s[3]]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), M = Math.max(4, Math.min(w, h) * .3, Math.max(w, h) * .04), x0 = Math.min(...xs) - M, y0 = Math.min(...ys) - M, c = Math.max(w + 2 * M, h + 2 * M) / Math.min(160, 8 + S.length), nx = Math.ceil((w + 2 * M) / c), ny = Math.ceil((h + 2 * M) / c), celdas = new Array(nx * ny);
    const llena = q => { const x = x0 + (q % nx + .5) * c, y = y0 + ((q / nx | 0) + .5) * c, D = S.map(s => Math.sqrt(lejos(s, x, y))), m = Math.min(...D) + c * 1.4143; return celdas[q] = S.filter((_, k) => D[k] <= m); };
    return (x, y) => { const i = Math.floor((x - x0) / c), j = Math.floor((y - y0) / c), q = j * nx + i, K = i < 0 || j < 0 || i >= nx || j >= ny ? S : celdas[q] || llena(q); let m = INF; for (let k = 0; k < K.length; k++) { const d = lejos(K[k], x, y); if (d < m) m = d; } return Math.sqrt(m); };
  }

  /* ───── Las formas ───── */

  const v3 = (a, d) => [0, 1, 2].map(i => num(a && a[i], d));

  /** Forma centrada en c que se puede girar: f mide y m hace la malla en sus propios ejes. */
  function centrada(p, c, alcance, f, m, fino) {
    const F = matriz(p.rot), e = F ? [0, 1, 2].map(i => Math.abs(F[i * 3]) * alcance[0] + Math.abs(F[i * 3 + 1]) * alcance[1] + Math.abs(F[i * 3 + 2]) * alcance[2]) : alcance;
    const [a, b, k] = c;
    return {
      d: F ? (x, y, z) => { x -= a; y -= b; z -= k; return f(F[0] * x + F[3] * y + F[6] * z, F[1] * x + F[4] * y + F[7] * z, F[2] * x + F[5] * y + F[8] * z); } : (x, y, z) => f(x - a, y - b, z - k),
      caja: [a - e[0], b - e[1], k - e[2], a + e[0], b + e[1], k + e[2]], fino,
      malla: m && (er => { const r = m(er), P = r.pos; for (let i = 0; i < P.length; i += 3) { const q = F ? lleva(F, P[i], P[i + 1], P[i + 2]) : [P[i], P[i + 1], P[i + 2]]; P[i] = q[0] + a; P[i + 1] = q[1] + b; P[i + 2] = q[2] + k; } return r; })
    };
  }

  /* ───── Cabeza humana realista ───── */

  // Anatomía en milímetros de una cabeza media: x desde el medio de la cara, y desde la línea de los ojos (hacia abajo), z desde los oídos hacia delante.
  const ROSTRO = { coronilla: -112, cejas: -19, nariz: 48, boca: 71, menton: 119, ojo: 32, lado: 70, aleta: 18, comisura: 25 };
  const une = (a, b, k) => { const h = lim(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); }, quita = (a, b, k) => -une(-a, b, k), escalon = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const huevo = (x, y, z, a, b, c, r, s, t) => { x = (x - a) / r; y = (y - b) / s; z = (z - c) / t; const k = hip(x, y, z), g = hip(x / r, y / s, z / t); return k < 1e-6 ? -Math.min(r, s, t) : k * (k - 1) / g; };
  const palo = (x, y, z, A, B) => { const X = B[0] - A[0], Y = B[1] - A[1], Z = B[2] - A[2], t = lim(((x - A[0]) * X + (y - A[1]) * Y + (z - A[2]) * Z) / (X * X + Y * Y + Z * Z), 0, 1); return hip(x - A[0] - X * t, y - A[1] - Y * t, z - A[2] - Z * t) - A[3] - (B[3] - A[3]) * t; };
  /** Pasa por los puntos [a, b] sin ondas, y por fuera sigue recto: para llevar las medidas de la foto a las de la anatomía. */
  function regla(P) {
    P = P.slice().sort((a, b) => a[0] - b[0]).filter((k, i, L) => !i || k[0] - L[i - 1][0] > 1e-3); const n = P.length, s = P.slice(1).map((k, i) => (k[1] - P[i][1]) / (k[0] - P[i][0])), m = P.map((_, i) => !i ? s[0] : i === n - 1 ? s[n - 2] : s[i] * s[i - 1] <= 0 ? 0 : 2 * s[i] * s[i - 1] / (s[i] + s[i - 1]));
    return v => { if (v <= P[0][0]) return P[0][1] + (v - P[0][0]) * m[0]; if (v >= P[n - 1][0]) return P[n - 1][1] + (v - P[n - 1][0]) * m[n - 1]; let i = 0; while (v > P[i + 1][0]) i++; const w = P[i + 1][0] - P[i][0], t = (v - P[i][0]) / w, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * w * m[i] + (3 * t2 - 2 * t3) * P[i + 1][1] + (t3 - t2) * w * m[i + 1]; };
  }
  /** orejas: [y de arriba, y de abajo, de punta a punta]. Con la cabeza echada atrás se ven más bajas de lo que están: se llevan casi hasta ahí, para que de lado no caigan en la quijada. */
  function orejaDe(p, X, Y) {
    const o = p.orejas; if (!Array.isArray(o) || !o.every(Number.isFinite) || o.length < 3) return { y: 12, k: 1, sale: 1, alta: -17 }; const a = Y(o[0]), b = Y(o[1]), k = lim((b - a) / 58, .8, 1.35), y = 12 + lim((a + b) / 2 - 12, -20, 50) * .85; return { y, k, sale: lim((X(o[2] / 2) - 68.5) / 15, .6, 1.3), alta: y - 29 * k };
  }
  /** Los puntos de la cara que da el plano, hechos reglas: a(x, y, z) lleva un punto del plano a la anatomía. */
  function medirCara(p) {
    const par = (k, d) => Array.isArray(k) && k.length > 1 && k.slice(0, 2).every(Number.isFinite) ? k : d, I = par(p.ojoI), D = par(p.ojoD), M = par(p.menton); if (!I || !D || !M) return null; const [oi, od] = I[0] < D[0] ? [I, D] : [D, I];
    const ox = (oi[0] + od[0]) / 2, oy = (oi[1] + od[1]) / 2, sep = hip(od[0] - oi[0], od[1] - oi[1]) / 2, ladeo = lim(Math.atan2(od[1] - oi[1], od[0] - oi[0]), -.6, .6), c = Math.cos(ladeo), s = Math.sin(ladeo), gira = (x, y) => [(x - ox) * c + (y - oy) * s, -(x - ox) * s + (y - oy) * c];
    const my = gira(M[0], M[1])[1]; if (!(sep > 1) || !(my > sep)) return null; const e = my / ROSTRO.menton, alto = (k, d) => { const q = Number.isFinite(k) ? [ox, k] : par(k); return q ? gira(...q)[1] : d * e; };
    const N = lim(alto(p.nariz, ROSTRO.nariz), my * .25, my * .6), B = lim(alto(p.boca, ROSTRO.boca), N + my * .06, my * .85), C = Math.min(alto(p.cejas, ROSTRO.cejas), -my * .05), T = Math.min(alto(p.coronilla, ROSTRO.coronilla), C - my * .3), lado = lim(num(p.ancho, sep * 2 * ROSTRO.lado / ROSTRO.ojo) / 2, sep * 1.5, sep * 3.2);
    const enY = [[T, ROSTRO.coronilla], [C, ROSTRO.cejas], [0, 0], [N, ROSTRO.nariz], [B, ROSTRO.boca], [my, ROSTRO.menton]], enX = [[-lado, -ROSTRO.lado], [-sep, -ROSTRO.ojo], [0, 0], [sep, ROSTRO.ojo], [lado, ROSTRO.lado]], alReves = L => regla(L.map(([a, b]) => [b, a])), Y = regla(enY), X = regla(enX), k = (e + lado / ROSTRO.lado) / 2, z0 = num(p.z, 0), F = num(p.fondo, 0) > 0 ? p.fondo / 195 : k;
    const ancho = (v, d) => Number.isFinite(v) ? X(v / 2) : d, gordo = num(p.barba, 0) * .8, O = Array.isArray(p.orejas) && p.orejas.length > 2 && p.orejas.every(Number.isFinite) ? p.orejas : null;
    const bruto = { sep, cejas: C, nariz: N, boca: B, menton: my - gordo, coronilla: T, lado, aleta: Number.isFinite(p.anchoNariz) ? p.anchoNariz / 2 : undefined, comisura: Number.isFinite(p.anchoBoca) ? p.anchoBoca / 2 : undefined, quijada: Number.isFinite(p.mandibula) ? p.mandibula / 2 - gordo : undefined, orejas: O ? [alto([ox, O[0]]), alto([ox, O[1]]), O[2] / 2] : undefined };
    return { bruto, X, Y, deX: alReves(enX), deY: alReves(enY), fondo: num(p.fondo, 0) > 0, suave: lim(num(p.suave, gordo ? 0 : .35), 0, 1), mayor: lim(num(p.mayor, 0), 0, 1), nino: lim(num(p.nino, 0), 0, 1), a: (x, y, z) => { const q = gira(x, y); return [X(q[0]), Y(q[1]), (z - z0) / F]; }, k: Math.min(k, F), e: k, F, ox, oy, z0, c, s, sep, lado, T, my, aleta: lim(ancho(p.anchoNariz, ROSTRO.aleta), 12, 28), comisura: lim(ancho(p.anchoBoca, ROSTRO.comisura), 16, 36), quijada: lim(Number.isFinite(p.mandibula) ? (X(p.mandibula / 2) - num(p.barba, 0) / k * .8) / 56 : 1, .7, 1.35), abre: lim(num(p.abiertos, 1), 0, 1.6), barba: lim(num(p.barba, 0) / k, 0, 40), oreja: orejaDe(p, X, Y), hueso: lim(num(p.hueso, .5), 0, 1), carne: lim(num(p.carne, .5), 0, 1) };
  }
  /** Distancia a la cabeza, en milímetros de anatomía. Es un solo volumen: la cara de la foto se proyecta encima sin cortes. */
  function esculpirCara(m) {
    if (CABEZA) {
      const K = CABEZA.esculpir(m), co = m.comisura, barba = m.barba, pelusa = regla([[0, 52], [14, 52], [30, 58], [45, 46], [58, 24], [68, -4]]), o = [(K.oreja[0] + K.oreja[1]) / 2, lim((K.oreja[1] - K.oreja[0]) / 58, .6, 1.4)]; m.oreja = { ...m.oreja, y: o[0], k: o[1], alta: o[0] - 29 * o[1] };
      const vello = (x, y, z) => { const X = Math.abs(x); return escalon(-12, 28, y - pelusa(X)) * (.6 + .4 * escalon(82, 112, y)) * escalon(.8, 2.4, hip(Math.max(0, X - co + 5) / 7, (y - 72) / 7)) * escalon(-30, 5, z) * escalon(150, 128, y); }; m.vello = barba ? vello : null;      // dónde crece la barba
      return (x, y, z) => {
        const baja = (y - .2 * z - 134) * .98, mete = Math.max(0, baja + 30), d = K.d(x, y, z) + .005 * mete * mete; if (d > 40) return Math.max(d - barba, baja);
        return -une(-(barba ? d - barba * vello(x, y, z) : d), -baja, 20);      // por abajo acaba en el cuello, que lo pone el plano
      };
    }
    const q = m.quijada, q2 = Math.pow(q, 1.5), q3 = Math.pow(q, 2.5), S = formaLisa({ tipo: "cuerpo", eje: "y", material: "piel", cuadrado: .12, puntas: .6, secciones: [[-46, 0, 14, 66, 78], [-18, 0, 20, 68, 69], [4, 0, 26, 68, 59], [26, 0, 28, 67, 57], [48, 0, 32, 62 * q, 54], [70, 0, 40, 56 * q2, 47], [92, 0, 53, 45 * q3, 37], [108, 0, 63, 31 * q2, 27], [119, 0, 69, 18 * q, 18]] }).d;
    const g = m.hueso, f = m.carne, al = m.aleta, co = m.comisura, up = 4.6 * m.abre, lo = 3.6 * m.abre, barba = m.barba, pelusa = regla([[0, 52], [14, 52], [30, 58], [45, 46], [58, 24], [68, -4]]);
    return (x0, y, z) => {
      const x = Math.abs(x0); let d = une(huevo(x, y, z, 0, -38, -2, 73, 75, 97), S(x, y, z), 16); if (d > 60) return d - 22;
      if (z > -40 && y > 20) d = une(d, palo(x, y, z, [49 * q2, 64, 16, 10], [20 * q, 105, 70, 10]), 22);      // mandíbula
      if (z > -8) {
        d = une(d, huevo(x, y, z, 44, 19, 57, 20, 12, 20), 20); d = une(d, huevo(x, y, z, 34, 46, 61, 21, 26, 16 + 5 * f), 22);      // pómulo y mejilla
        d = quita(d, huevo(x, y, z, 85, -24, 48, 15, 26, 28), 18);      // sien
        d = une(d, palo(x, y, z, [9, -17, 83 + 3 * g, 7], [30, -21, 80 + 3 * g, 6.5]), 14); d = une(d, palo(x, y, z, [30, -21, 80 + 3 * g, 6.5], [54, -10, 60, 4]), 14);      // arco de las cejas
        d = quita(d, huevo(x, y, z, 31, 1, 99, 20, 12, 16), 11);      // cuenca
        d = une(d, huevo(x, y, z, 0, 69, 72, 31, 27, 23), 13); d = une(d, huevo(x, y, z, 0, 105, 77, 19, 13, 18), 13); d = quita(d, palo(x, y, z, [0, 89, 104, 5], [14, 90, 98, 4]), 9);      // morro, mentón y el surco entre los dos
        if (z > 45) {
          // ojo: el globo, y los párpados abiertos en almendra
          const ex = x - 31.5, h = Math.max(0, 1 - (ex / 15) ** 2), b = hip(ex, y, z - 70), hueco = Math.max(-up * h - y + ex * .03, y - lo * h); d = une(d, b - 14.4, 5); d = une(d, palo(ex, y, z - 70, [-9, -6.5 * m.abre - 2.5, 12.2, 1.6], [9, -6 * m.abre - 2.5, 11, 1.6]), 3); d = quita(d, Math.max(hueco, Math.abs(ex) - 13.5, b - 22, 60 - z), 1); d = une(d, b - 13.5, .8);
          // nariz
          d = une(d, palo(x, y, z, [0, -12, 84, 6], [0, 16, 95, 7.5]), 11); d = une(d, palo(x, y, z, [0, 14, 94, 7], [0, 36, 104, 10]), 7); d = une(d, huevo(x, y, z, al - 7.5, 39, 93, 7.5, 8, 11), 6);
          d = quita(d, huevo(x, y, z, al * .42, 48, 99, al * .22, 5, 6), 2.5); d = quita(d, palo(x, y, z, [al + 3, 43, 94, 2], [co + 9, 66, 89, 1]), 9);      // ventanas de la nariz y surco hasta la boca
          // labios: el hueco entre los dos queda marcado
          d = quita(d, palo(x, y, z, [0, 51, 101, 2.5], [0, 62, 103, 2.5]), 4);
          const a = Math.min(x / co, 1.3), cae = 97 - 13 * a * a; d = une(d, palo(x, y, z, [0, 67.4, 93.5, 4.2], [co * .36, 66.4, 92.6, 4.6]), 3.5); d = une(d, palo(x, y, z, [co * .36, 66.4, 92.6, 4.6], [co, 71, 82, 2.4]), 3.5); d = une(d, palo(x, y, z, [0, 76.6, 91.6, 5.8], [co * .45, 76, 89.6, 5.2]), 3.5); d = une(d, palo(x, y, z, [co * .45, 76, 89.6, 5.2], [co, 71.5, 81, 2.4]), 3.5);
          if (x < co + 3) d = quita(d, Math.max(hip(y - 71.2 - a * .6, z - cae - 1.6) - 2.3 + 2 * a ** 4, x - co + 3), 2.5);
        }
      }
      // barba: el mismo volumen, más gordo por donde crece
      if (barba) d -= barba * escalon(-12, 28, y - pelusa(x)) * (.6 + .4 * escalon(82, 112, y)) * escalon(.8, 2.4, hip(x / (co + 2), (y - 72) / 7)) * escalon(-30, 5, z);
      // oreja: la lámina, el reborde, el pliegue de dentro y el hueco
      if (x > 48 && z < 45 && z > -60 && y > m.oreja.alta - 28 && y < m.oreja.y + 63 * m.oreja.k) {
        const X = (x - 68.5) / m.oreja.sale, ca = .87, sa = .5, u = -(z + 2) * ca + X * sa, w = X * ca + (z + 2) * sa, t = .2, yo = (y - m.oreja.y) / m.oreja.k * 1.1, U = u * 1.1 * Math.cos(t) - yo * Math.sin(t) - 12, V = u * 1.1 * Math.sin(t) + yo * Math.cos(t), rx = V > 0 ? 16.5 - 5 * escalon(0, 26, V) : 16.5, k = hip(U / rx, V / 32), borde = (k - 1) * Math.min(rx, 20) * .8;
        let o = hip(Math.max(borde, 0), Math.max(Math.abs(w - 1) - 1.6, 0)) - 1.2; const sube = escalon(26, 12, V); o = une(o, hip(borde + 1.5, w - 3) - 1.4 - 1.5 * sube, 2); o = une(o, Math.max(hip((k - .62) * 15, w - 2.4) - 2, -U - 4, V - 16), 2.5); o = une(o, huevo(U, V, w, -11, 4, 1.5, 4, 6, 4), 3); o = quita(o, huevo(U, V, w, -3.5, 4, 5, 7, 10, 5), 2.5); o = une(o, huevo(U, V, w, 2, 25, 1, 7.5, 7, 3), 4); d = une(d, o, 3.5);
      }
      return d;
    };
  }
  /** Pelo de una cabeza realista: un casco con la línea de nacimiento que se ve en la foto, a ras de piel en el borde. */
  function esculpirPelo(p, m) {
    const sinBarba = { ...m, barba: 0 }, rostro = esculpirCara(sinBarba), casco = CABEZA && CABEZA.esculpir(sinBarba).casco; m = { ...m, oreja: sinBarba.oreja };
    const Y = y => m.a(m.ox + (y - m.oy) * -m.s, m.oy + (y - m.oy) * m.c, 0)[1], alto = (v, d) => Number.isFinite(v) ? Y(v) : d, fr = alto(p.frente, -78), en = alto(p.entradas, fr + 6), pa = lim(alto(p.patilla, 18), -10, CABEZA ? 46 : 60), nu = alto(p.nuca, 62), M = num(p.grueso, 0) / m.k;
    const arriba = lim(Number.isFinite(p.alto) ? -112 - Y(p.alto) : M || 12, 2, 90), lados = lim(Number.isFinite(p.ancho) ? p.ancho / 2 / m.lado * 70 - 70 : M || 9, 1.5, 80), atras = lim(num(p.atras, 0) > 0 ? p.atras / m.F : M || (arriba + lados) / (CABEZA && nu < 90 ? 3 : 2), 2, 90), rizo = lim(num(p.rizo, .3), 0, 1);
    // la línea de nacimiento, de la frente a la nuca: la patilla, recta; encima de la oreja, a ras de ella; por detrás la rodea
    const xs = Number.isFinite(p.sienes) ? Math.min(66, Math.abs(m.a(m.ox + p.sienes / 2 * m.c, m.oy + p.sienes / 2 * m.s, 0)[0])) : 0, gs = xs ? lim(Math.atan2(xs / 70, 60 * Math.cbrt(1 - (xs / 68) ** 3) / 90), .85, CABEZA ? 1.3 : 1.21) : CABEZA ? 1.3 : 1.21;      // hasta dónde entra el pelo por la sien
    const linea = regla([[0, fr], [.3, fr + .3 * (en - fr)], [Math.min(.72, gs - .24), en], [gs - .13, Math.min(-26, (en + pa) / 2)], [gs, pa - 8], ...(CABEZA ? [[1.37, pa], [1.5, pa - 3], [1.57, m.oreja.alta + 8]] : [[1.34, pa], [1.42, pa - 2], [1.5, m.oreja.alta + 8]]), [1.78, m.oreja.alta + 8], [1.95, m.oreja.y + 10], [2.3, nu - 10], [2.7, nu], [3.2, nu]]);
    const cara = formaLisa({ tipo: "cuerpo", eje: "y", material: "piel", cuadrado: .12, puntas: .6, secciones: [[-46, 0, 14, 66, 78], [-18, 0, 20, 68, 69], [4, 0, 26, 68, 59], [26, 0, 28, 67, 57], [48, 0, 32, 62 * m.quijada, 54], [80, 0, 46, 50 * m.quijada, 42]] }).d;
    /** Mechones: nacen en la coronilla y bajan; con rizo se tuercen. Devuelve el bulto de cada mechón, sus hebras y las hebras finas, de -1 a 1. */
    const k = .5 + 1.5 * rizo, R = 6.2, hebras = (x, y, z) => {
      const r = hip(x, z + 22) || 1, a = x / r, c = (z + 22) / r, b = Math.atan2(r, -38 - y) * 82, w = ruido(a * 4 + 7, b / 17, c * 4), v = ruido(a * 5, b / 15 + 20, c * 5 + 3), q = ruido(a * R + k * w, b / (30 - 16 * rizo) + .8 * v * k, c * R + k * v);
      const s = ruido(a * R * 2.6 + 2 * k * w + q, b / (34 - 14 * rizo), c * R * 2.6 + 2 * k * v), t = ruido(a * R * 6 + 3 * k * w + 2 * q, b / 30 + s, c * R * 6 + 3 * k * v); return [q, 1 - Math.abs(s) * 3.2, t, escalon(12, 38, b)];      // en el remolino se juntan todas: ahí, lisas
    };
    const d = (x0, y, z) => {
      const yb = y - m.oreja.alta - 17, x = Math.abs(x0), d = casco ? casco(x0, y, z) : une(huevo(x, y, z, 0, -38, -2, 73, 75, 97), cara(x, y, z), 16); if (d > 130) return d - 95; let nuca = d; if (z < 60 && !casco) nuca = une(d, palo(x, y, z, [0, 20, -36, 50], [0, 110, -18, 43]), 20);
      const g = Math.atan2(x / 70, z / 90), l = hip(x / 73, (y + 38) / 75, z / 97) || 1, a = (x / 73 / l) ** 2, b = y < -38 ? ((y + 38) / 75 / l) ** 2 : 0, e = Math.max(0, 1 - a - b), oreja = escalon(1.36, 1.5, g) * escalon(2, 1.84, g), delante = escalon(1.5, 1.38, g), patilla = delante * escalon(gs - .23, gs - .11, g), baja = escalon(-5, Math.max(20, nu), y), [q, s1, s2, n] = hebras(x0, y, z); if (patilla > 0 && y > -60 && d < 30) nuca += (rostro(x0, y, z) - nuca) * patilla * escalon(-60, -40, y);      // la patilla va pegada a la cara de verdad
      const T = Math.max(3 + .3 * patilla, (arriba * b + lados * a + (arriba * .75 * escalon(-20, 20, z) + atras * escalon(20, -20, z)) * e) * (1 - .8 * escalon(Math.min(-50, pa - 70) + 20, pa - 4, y) * patilla) * (1 - .6 * escalon(-58, -6, yb) * (1 - patilla) * escalon(1, 1.2, g) * escalon(2.15, 1.85, g)) * (1 - .72 * baja * (1 - delante))), h = linea(g) + (2 * ruido(x0 / 6, 3, z / 6) + 3.5 * q) * (1 - .75 * oreja) * (1 - .6 * patilla), cae = (linea(g + .05) - linea(g - .05)) / 7.6, al = (h - y) / (1 + (Math.sqrt(1 + cae * cae) - 1) * escalon(75, 15, h - y) * (1 - oreja)), s = escalon(-5, 6 - 2 * patilla + (casco ? 9 * escalon(35, 70, z) * escalon(-45, -65, y) : 0) + T * ((1.5 - patilla + 1.5 * escalon(0, -40, z)) * (1 - oreja) + .35 * oreja), al);
      return Math.max(nuca + 4 - (T + 4) * s - s * n * Math.min(1, T / 9) * (1 - .6 * patilla * escalon(pa - 50, pa - 15, y)) * ((1.7 + 3.4 * rizo) * q + (.9 + 1.1 * rizo) * s1 + .6 * s2), (-3 - al) * .8);
    };
    return { d, tono: (x, y, z) => { const [q, s, t, n] = hebras(x, y, z); return lim((.55 * q + .4 * s + .5 * t) * n, -1, 1); } };
  }

  /** Cadena de cápsulas con radio que cambia. pts: [x, y, z, r, medio ancho]. ancho: el mayor medio ancho plano en z (cinta), 0 si es redonda. */
  function cadena(pts, ancho, comba, C, rz2, zc, suave) {
    const n = pts.length - 1, L = new Float64Array(n * 11), G = [], POR = 5, K = suave && !ancho ? new Float64Array(n * 2) : null; let ultimo = 0;
    // el grosor pasa de un tramo al siguiente sin escalón: si no, un mechón sale con anillos
    if (K) { const l = Array.from({ length: n }, (_, i) => Math.hypot(...[0, 1, 2].map(e => pts[i + 1][e] - pts[i][e])) || 1e-6), s = l.map((v, i) => (pts[i + 1][3] - pts[i][3]) / v), m = i => i <= 0 ? s[0] : i >= n ? s[n - 1] : s[i - 1] * s[i] <= 0 ? 0 : (s[i - 1] * l[i] + s[i] * l[i - 1]) / (l[i - 1] + l[i]); for (let i = 0; i < n; i++) { const d = s[i] * l[i]; K[i * 2] = m(i) * l[i] - d; K[i * 2 + 1] = d - m(i + 1) * l[i]; } }
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; L.set([a[0], a[1], a[2], a[3], e[0], e[1], e[2], b[3] - a[3], 1 / ((ancho ? e[0] ** 2 + e[1] ** 2 : e[0] ** 2 + e[1] ** 2 + e[2] ** 2) || 1), a[4] || 0, (b[4] || 0) - (a[4] || 0)], i * 11); }
    for (let i = 0; i < n; i += POR) { const P = pts.slice(i, Math.min(n, i + POR) + 1), c = [0, 1, 2].map(e => P.reduce((s, p) => s + p[e], 0) / P.length); G.push(...c, Math.max(...P.map(p => hip(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) + Math.max(...P.map(p => p[3])) + ancho); }
    const g = Float64Array.from(G), ng = g.length / 4;
    /** Distancia a un grupo de tramos, si mejora la que ya hay. */
    const mide = (k, x, y, z, m) => {
      for (let i = k * POR * 11, fin = Math.min(n, (k + 1) * POR) * 11; i < fin; i += 11) {
        const X = x - L[i], Y = y - L[i + 1]; let Z = z - L[i + 2], t = (X * L[i + 4] + Y * L[i + 5] + (ancho ? 0 : Z * L[i + 6])) * L[i + 8]; t = t < 0 ? 0 : t > 1 ? 1 : t; Z -= L[i + 6] * t;
        if (ancho) { Z = (Z < 0 ? -Z : Z) - L[i + 9] - L[i + 10] * t; if (Z < 0) Z = 0; }
        const a = X - L[i + 4] * t, b = Y - L[i + 5] * t; let v = Math.sqrt(a * a + b * b + Z * Z) - L[i + 3] - L[i + 7] * t; if (K) { const q = i / 11 * 2; v -= t * (1 - t) * (K[q] * (1 - t) + K[q + 1] * t); } if (v < m) m = v;
      }
      return m;
    };
    return (x, y, z) => {
      if (comba) { const l = hip(x - C[0], y - C[1]) || 1, k = 1 + comba * Math.min(1.3, (z - zc) ** 2 / rz2) / l; x = C[0] + (x - C[0]) * k; y = C[1] + (y - C[1]) * k; }      // los bordes caen hacia la rueda
      const u = ultimo; let m = mide(u, x, y, z, INF);      // se empieza por el tramo que ganó la última vez: suele volver a ganar
      for (let k = 0, o = 0; k < ng; k++, o += 4) { if (k === u) continue; const a = x - g[o], b = y - g[o + 1], c = z - g[o + 2], lejos = m + g[o + 3]; if (lejos <= 0 || a * a + b * b + c * c > lejos * lejos) continue; const v = mide(k, x, y, z, m); if (v < m) { m = v; ultimo = k; } }
      return m;
    };
  }
  /** Lo mismo que aclarar, para un contorno cerrado en el plano. */
  function aclararPoli(P, e) {
    if (P.length < 5) return P; let a = 0, b = 0, m = -1; P.forEach((p, i) => { const d = hip(p[0] - P[0][0], p[1] - P[0][1]); if (d > m) { m = d; b = i; } });
    const Q = P.map(p => [p[0], p[1], 0, 0]), r = [...aclarar(Q.slice(a, b + 1), e).slice(0, -1), ...aclarar([...Q.slice(b), Q[0]], e).slice(0, -1)]; return r.length > 2 ? r : P;
  }
  /** Quita los puntos que casi caen en la recta entre sus vecinos. */
  function aclarar(pts, e) {
    const vale = new Uint8Array(pts.length), cinta = pts[0].length > 4; vale[0] = vale[pts.length - 1] = 1;
    const parte = (a, b) => {
      let m = 0, k = -1; const A = pts[a], B = pts[b], d = [0, 1, 2, 3].map(i => B[i] - A[i]), l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1;
      for (let i = a + 1; i < b; i++) { const w = [0, 1, 2, 3].map(j => pts[i][j] - A[j]), t = lim((w[0] * d[0] + w[1] * d[1] + w[2] * d[2]) / l, 0, 1), q = hip(w[0] - d[0] * t, w[1] - d[1] * t, w[2] - d[2] * t) + Math.abs(w[3] - d[3] * t) + (cinta ? Math.abs(pts[i][4] - A[4] - (B[4] - A[4]) * t) : 0); if (q > m) { m = q; k = i; } }
      if (m > e) { vale[k] = 1; parte(a, k); parte(k, b); }
    };
    parte(0, pts.length - 1); return pts.filter((_, i) => vale[i]);
  }
  const unit = a => { const l = hip(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /** Tubo redondo a lo largo de los puntos, con las puntas en media esfera. */
  function mallaTubo(pts, e, esquinas) {
    const Q = aclarar(pts.filter((p, i) => !i || hip(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]) > 1e-3), e * .6), n = Q.length, r = Math.max(...Q.map(p => p[3])), N = lados(r, e, 5);
    if (n < 2) return piel([[[Q[0][0], Q[0][1], Q[0][2]]]]);
    const D = Q.slice(1).map((p, i) => unit([p[0] - Q[i][0], p[1] - Q[i][1], p[2] - Q[i][2]])), an = [], d0 = D[0], d1 = D[n - 2], m = lim(Math.ceil(lados(r, e * 1.6, 4) / 4), 1, 8);
    let u = unit(cruz(d0, Math.abs(d0[2]) < .8 ? [0, 0, 1] : [1, 0, 0]));
    const anillo = (c, R, d) => { const k = u[0] * d[0] + u[1] * d[1] + u[2] * d[2]; u = unit([u[0] - d[0] * k, u[1] - d[1] * k, u[2] - d[2] * k]); const v = cruz(d, u); an.push(R < 1e-6 ? [c] : circulo(N, (a, b) => [0, 1, 2].map(i => c[i] + R * (u[i] * a + v[i] * b)))); };
    const punta = (p, d, s) => { for (let i = 0; i < m; i++) { const f = (s > 0 ? i + 1 : m - i) / m * Math.PI / 2, x = p[3] * Math.sin(f) * s, R = p[3] * Math.cos(f); anillo([p[0] + d[0] * x, p[1] + d[1] * x, p[2] + d[2] * x], i === (s > 0 ? m - 1 : 0) ? 0 : R, d); } };
    punta(Q[0], d0, -1);
    for (let i = 0; i < n; i++) {
      const a = D[Math.max(0, i - 1)], b = D[Math.min(n - 2, i)], g = Math.acos(lim(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)), k = esquinas && g > .5 ? Math.ceil(g / .55) : 0;
      if (!k) anillo(Q[i], Q[i][3], unit([a[0] + b[0], a[1] + b[1], a[2] + b[2]]));
      else for (let j = 0; j <= k; j++) anillo(Q[i], Q[i][3], unit([0, 1, 2].map(q => a[q] * (1 - j / k) + b[q] * j / k)));      // codo
    }
    punta(Q[n - 1], d1, 1);
    return piel(an);
  }

  /** Dientes de un engranaje en el plano xy. */
  const rueda = (n, R, hondo) => { const P = []; for (let i = 0; i < n; i++) for (const [f, r] of [[.02, R - hondo], [.24, R - hondo], [.38, R], [.62, R], [.76, R - hondo]]) { const a = (i + f) / n * TAU; P.push([Math.cos(a) * r, Math.sin(a) * r]); } return P; };

  /* ───── A lo largo de una pieza ───── */

  /** Punto y dirección a una fracción (0 a 1) de una línea de puntos. */
  function puntoEn(P, f) {
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hip(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2])); const s = lim(f, 0, 1) * L[P.length - 1]; let i = 1; while (i < P.length - 1 && L[i] < s) i++;
    const a = P[i - 1], b = P[i], t = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return [[0, 1, 2].map(e => a[e] + (b[e] - a[e]) * t), unit([0, 1, 2].map(e => b[e] - a[e]))];
  }
  /** Mide a lo largo de una línea de puntos: [fracción del largo, vuelta alrededor en radianes (0 mira a z)]. Y su largo total. */
  function recorrido(P) {
    const n = P.length - 1, L = [0], D = [], U = []; for (let i = 0; i < n; i++) { const e = [0, 1, 2].map(k => P[i + 1][k] - P[i][k]), l = hip(...e); L.push(L[i] + l); D.push(l ? e.map(v => v / l) : D[i - 1] || [1, 0, 0]); }
    // en cada punto, la dirección media y un marco que gira lo justo: así nada salta al pasar de un tramo al siguiente
    const V = P.map((_, i) => unit([0, 1, 2].map(e => (D[i - 1] || D[i])[e] + (D[i] || D[i - 1])[e]))); let u = Math.abs(D[0][2]) < .9 ? [0, 0, 1] : [1, 0, 0]; for (const d of V) { const k = u[0] * d[0] + u[1] * d[1] + u[2] * d[2]; u = unit(u.map((v, e) => v - d[e] * k)); U.push(u); } const T = L[n] || 1;
    return { mide: T, punto: f => puntoEn(P, f), recorre: (x, y, z) => {
      let m = INF, k = 0; for (let i = 0; i < n; i++) { const a = P[i], d = D[i], X = x - a[0], Y = y - a[1], Z = z - a[2], s = lim(X * d[0] + Y * d[1] + Z * d[2], 0, L[i + 1] - L[i]), q = (X - d[0] * s) ** 2 + (Y - d[1] * s) ** 2 + (Z - d[2] * s) ** 2; if (q < m) { m = q; k = i; } }
      const a = P[k], b = P[k + 1], p = V[k], q = V[k + 1], f = (x - a[0]) * p[0] + (y - a[1]) * p[1] + (z - a[2]) * p[2], g = (x - b[0]) * q[0] + (y - b[1]) * q[1] + (z - b[2]) * q[2], t = f <= 0 ? 0 : g >= 0 ? 1 : f / (f - g), d = unit([0, 1, 2].map(e => p[e] + (q[e] - p[e]) * t)), u = [0, 1, 2].map(e => U[k][e] + (U[k + 1][e] - U[k][e]) * t), v = cruz(d, u), X = x - a[0] - (b[0] - a[0]) * t, Y = y - a[1] - (b[1] - a[1]) * t, Z = z - a[2] - (b[2] - a[2]) * t;
      return [(L[k] + (L[k + 1] - L[k]) * t) / T, Math.atan2(X * v[0] + Y * v[1] + Z * v[2], X * u[0] + Y * u[1] + Z * u[2])];
    } };
  }
  /** Lo mismo para lo que va derecho por un eje: un cilindro, un torno, una caja. */
  function derecho(u, e) {
    const C = u.caja, a = C[e], l = C[e + 3] - a || 1, [i, j] = e === 0 ? [2, 1] : e === 1 ? [2, 0] : [1, 0], ci = (C[i] + C[i + 3]) / 2, cj = (C[j] + C[j + 3]) / 2, s = e === 1 ? -1 : 1;      // de abajo arriba, de izquierda a derecha y de atrás adelante
    return { mide: l, punto: f => { const c = [0, 0, 0], d = [0, 0, 0]; c[e] = a + l * (s < 0 ? 1 - f : f); c[i] = ci; c[j] = cj; d[e] = s; return [c, d]; }, recorre: (x, y, z) => { const q = [x, y, z], t = (q[e] - a) / l; return [s < 0 ? 1 - t : t, Math.atan2(q[j] - cj, q[i] - ci)]; } };
  }

  /* ───── Mechones y cintas ───── */

  /** Un mechón de pelo: nace en el origen un poco hundido, crece hacia +y y la punta, fina, se despega hacia z. */
  function mechon(p) {
    const q = { ...p }, L = Math.max(6, num(p.largo, 60)), w = Math.max(2, num(p.ancho, L * .32)) / 2, g = Math.max(2, num(p.grueso, w * 1.15)) / 2, v = num(p.levanta, g * 1.5), r = num(p.riza, 0); for (const k of ["largo", "ancho", "grueso", "levanta", "riza"]) delete q[k];
    return { ...q, ...(p.fusion === undefined && { fusion: lim(g * 1.2, 3, 12) }), mechon: L, tipo: "cuerpo", eje: "y", cuadrado: 0, secciones: [[-.12, .34, .5, -1], [.12, .8, .92, -.45], [.36, 1, 1, -.05, .16], [.62, .74, .8, 0, .5], [.84, .38, .46, 0, .82], [1, .07, .12, 0, 1]].map(([t, a, b, z, s = 0]) => [L * t, t > 0 ? r * t * t : 0, g * z + v * s, Math.max(MIN, w * a), Math.max(MIN, g * b)]) };
  }
  /**
   * Por dónde va una cinta, punto a punto: [x, y, z, medio ancho, nx, ny, nz, lo que caen sus bordes]. Suelta en el aire, la cara plana mira
   * hacia «cara» o, si es un anillo, hacia fuera. Pegada a otra pieza, la hace ceñir().
   */
  function marcosDe(p) {
    if (Array.isArray(p.marcos)) return p.marcos; const w = Math.max(MIN, num(p.ancho, 20) / 2), cierra = p.cerrado === true; let P = (p.puntos || []).filter(Array.isArray).map(k => [num(k[0], 0), num(k[1], 0), num(k[2], 0), Math.max(MIN, num(k[3], w))]); if (P.length < 2) return null;
    if (p.curvo !== false && P.length > 2) P = refinar(P, cierra, 181, 6, 3); const c = [0, 1, 2].map(e => P.reduce((s, k) => s + k[e], 0) / P.length), cara = Array.isArray(p.cara) ? unit(v3(p.cara, 0)) : null;
    return P.map((k, i) => { const n = P.length, a = P[cierra ? (i + n - 1) % n : Math.max(0, i - 1)], b = P[cierra ? (i + 1) % n : Math.min(n - 1, i + 1)], T = unit([0, 1, 2].map(e => b[e] - a[e])); let N = cara || (cierra ? [0, 1, 2].map(e => k[e] - c[e]) : [0, 0, 1]), q = N[0] * T[0] + N[1] * T[1] + N[2] * T[2]; N = N.map((v, e) => v - T[e] * q); if (hip(...N) < 1e-3) { N = Math.abs(T[1]) < .9 ? [0, -1, 0] : [1, 0, 0]; q = N[0] * T[0] + N[1] * T[1] + N[2] * T[2]; N = N.map((v, e) => v - T[e] * q); } return [...k, ...unit(N), 0]; });
  }
  function cinta(p) {
    const M = marcosDe(p); if (!M || M.length < 2) return null; const g = Math.max(MIN, num(p.grosor, 5)) / 2, cierra = p.cerrado === true, n = M.length, tr = cierra ? n : n - 1, o = Math.min(g * .9, 1.6), POR = 5, A = 24, L = new Float64Array(tr * A), S = [0], G = [];
    for (let i = 0; i < tr; i++) { const a = M[i], b = M[(i + 1) % n], e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hip(...e) || 1e-6; S.push(S[i] + l); L.set([a[0], a[1], a[2], e[0] / l, e[1] / l, e[2] / l, l, a[3], b[3] - a[3], a[4], a[5], a[6], b[4] - a[4], b[5] - a[5], b[6] - a[6], a[7] || 0, (b[7] || 0) - (a[7] || 0)], i * A); }
    // en cada unión, el plano que parte en dos el ángulo: así dos tramos seguidos casan sin raya por fuera de la curva
    for (let i = 0; i < tr; i++) for (const [k, j] of [[17, i ? i - 1 : cierra ? tr - 1 : 0], [20, i < tr - 1 ? i + 1 : cierra ? 0 : i]]) { const u = [0, 1, 2].map(e => L[i * A + 3 + e]), v = unit(u.map((x, e) => x + L[j * A + 3 + e])); L.set(v[0] * u[0] + v[1] * u[1] + v[2] * u[2] > .3 ? v : u, i * A + k); }
    const alto = Math.max(...M.map(k => hip(k[3], g + (k[7] || 0)))) + g; for (let i = 0; i < tr; i += POR) { const P = []; for (let j = i; j <= Math.min(tr, i + POR); j++) P.push(M[j % n]); const c = [0, 1, 2].map(e => P.reduce((s, k) => s + k[e], 0) / P.length); G.push([...c, Math.max(...P.map(k => hip(k[0] - c[0], k[1] - c[1], k[2] - c[2]))) + alto]); }
    // en el tramo i: distancia, y si se pide, a qué altura del grosor, a lo ancho y a lo largo cae el punto
    const uno = (i, x, y, z, sal) => {
      const j = i * A; let X = x - L[j], Y = y - L[j + 1], Z = z - L[j + 2]; const ex = L[j + 3], ey = L[j + 4], ez = L[j + 5], l = L[j + 6], da = X * L[j + 17] + Y * L[j + 18] + Z * L[j + 19], db = (ex * l - X) * L[j + 20] + (ey * l - Y) * L[j + 21] + (ez * l - Z) * L[j + 22], q = da < 0 ? -da : db < 0 ? -db : 0, t = da + db < l * .05 ? lim((X * ex + Y * ey + Z * ez) / l, 0, 1) : da < 0 ? 0 : db < 0 ? 1 : da / (da + db), s = t * l;
      let tx = L[j + 17] + (L[j + 20] - L[j + 17]) * t, ty = L[j + 18] + (L[j + 21] - L[j + 18]) * t, tz = L[j + 19] + (L[j + 22] - L[j + 19]) * t; const lt = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1; tx /= lt; ty /= lt; tz /= lt; X -= ex * s; Y -= ey * s; Z -= ez * s; let nx = L[j + 9] + L[j + 12] * t, ny = L[j + 10] + L[j + 13] * t, nz = L[j + 11] + L[j + 14] * t; const m = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= m; ny /= m; nz /= m;
      const w = L[j + 7] + L[j + 8] * t, b = X * (ty * nz - tz * ny) + Y * (tz * nx - tx * nz) + Z * (tx * ny - ty * nx), k = Math.min(1.4, Math.abs(b) / w), a = X * nx + Y * ny + Z * nz + (L[j + 15] + L[j + 16] * t) * k * k, u = Math.abs(a) - g + o, v = Math.abs(b) - w + o;
      if (sal) { sal[0] = S[i] + s; sal[1] = b; sal[2] = a; sal[3] = w; } const U = u > 0 ? u : 0, V = v > 0 ? v : 0; return U || V || q ? Math.sqrt(U * U + V * V + q * q) - o : Math.max(u, v) - o;
    };
    let ultimo = 0; const ng = G.length, busca = (x, y, z) => {
      let m = INF, q = 0; const mira = k => { for (let i = k * POR, fin = Math.min(tr, i + POR); i < fin; i++) { const v = uno(i, x, y, z); if (v < m) { m = v; q = i; ultimo = k; } } };
      const u = ultimo; mira(u); for (let k = 0; k < ng; k++) { if (k === u) continue; const c = G[k], a = x - c[0], b = y - c[1], d = z - c[2], lejos = m + c[3]; if (lejos <= 0 || a * a + b * b + d * d > lejos * lejos) continue; mira(k); } return [m, q];
    }, sal = [0, 0, 0, 1];
    const malla = er => {
      // menos secciones donde va derecha
      const vale = new Uint8Array(n), fin = cierra ? n : n - 1, parte = (a, b) => { const P = M[a], Q = M[b % n], e = [0, 1, 2].map(i => Q[i] - P[i]), l = e[0] ** 2 + e[1] ** 2 + e[2] ** 2 || 1; let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const c = M[i], t = lim(((c[0] - P[0]) * e[0] + (c[1] - P[1]) * e[1] + (c[2] - P[2]) * e[2]) / l, 0, 1), r = hip(...[0, 1, 2].map(j => c[j] - P[j] - e[j] * t)) + Math.abs(c[3] - P[3] - (Q[3] - P[3]) * t) + hip(...[4, 5, 6].map(j => c[j] - P[j] - (Q[j] - P[j]) * t)) * c[3] * .6; if (r > m) { m = r; k = i; } } if (m > er * .5) { vale[k] = 1; parte(a, k); parte(k, b); } }; vale[0] = 1; if (cierra) { const h = n >> 1; vale[h] = 1; parte(0, h); parte(h, n); } else { vale[fin] = 1; parte(0, fin); }
      const K = Math.max(...M.map(k => k[7] || 0)) > er * .4 ? 4 : 1, q = er < o * 1.2 ? 2 : 1, an = [];
      for (let i = 0; i < n; i++) {
        if (!vale[i]) continue; const k = M[i], a = M[cierra ? (i + n - 1) % n : Math.max(0, i - 1)], b = M[cierra ? (i + 1) % n : Math.min(n - 1, i + 1)], T = unit([0, 1, 2].map(e => b[e] - a[e])), h = k[4] * T[0] + k[5] * T[1] + k[6] * T[2], N = unit([0, 1, 2].map(e => k[4 + e] - T[e] * h)), B = cruz(T, N), w = Math.max(k[3], o * 1.05), c = k[7] || 0, R = [];
        const pon = (v, a) => { const d = a - c * Math.min(1.96, (v / w) ** 2); R.push([0, 1, 2].map(e => k[e] + B[e] * v + N[e] * d)); };
        for (let j = 0; j <= K; j++) pon((w - o) * (1 - 2 * j / K), g); for (let j = 1; j < q; j++) pon(-w + o - o * Math.sin(j / q * Math.PI / 2), g - o + o * Math.cos(j / q * Math.PI / 2)); pon(-w, g - o); pon(-w, o - g); for (let j = 1; j < q; j++) pon(-w + o - o * Math.cos(j / q * Math.PI / 2), o - g - o * Math.sin(j / q * Math.PI / 2));
        for (let j = 0; j <= K; j++) pon((w - o) * (2 * j / K - 1), -g); for (let j = 1; j < q; j++) pon(w - o + o * Math.sin(j / q * Math.PI / 2), o - g - o + o * (1 - Math.cos(j / q * Math.PI / 2))); pon(w, o - g); pon(w, g - o); for (let j = 1; j < q; j++) pon(w - o + o * Math.cos(j / q * Math.PI / 2), g - o + o * Math.sin(j / q * Math.PI / 2)); an.push(R);
      }
      return piel(an, cierra);
    };
    return { d: (x, y, z) => busca(x, y, z)[0], malla, fino: Math.min(g * 2, ...M.map(k => k[3])), salto: 1.4, guia: (x, y, z) => { const j = busca(x, y, z)[1] * A; return [L[j + 3], L[j + 4], L[j + 5]]; }, mide: S[tr], ronda: cierra, punto: f => puntoEn(cierra ? [...M, M[0]] : M, f), recorre: (x, y, z) => { uno(busca(x, y, z)[1], x, y, z, sal); return [sal[0] / S[tr], sal[2] >= 0 ? 0 : Math.PI, sal[1], sal[3], sal[2]]; }, caja: [0, 1, 2].map(e => Math.min(...M.map(k => k[e])) - alto).concat([0, 1, 2].map(e => Math.max(...M.map(k => k[e])) + alto)) };
  }
  /** Reparte los puntos de una línea a distancias iguales; lo que no es posición va detrás. */
  function parejo(P, paso, cierra) {
    const Q = cierra ? [...P, P[0]] : P, L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + hip(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1], Q[i][2] - Q[i - 1][2])); const T = L[Q.length - 1], n = Math.max(cierra ? 8 : 2, Math.min(260, Math.ceil(T / paso)));
    let j = 1; return Array.from({ length: cierra ? n : n + 1 }, (_, i) => { const s = T * i / n; while (j < Q.length - 1 && L[j] < s) j++; const t = lim((s - L[j - 1]) / (L[j] - L[j - 1] || 1), 0, 1); return Q[j].map((v, e) => Q[j - 1][e] + (v - Q[j - 1][e]) * t); });
  }
  /**
   * Una cinta que se ciñe sola. d: distancia a lo que rodea; P: camino que se pide, [x, y, z, medio ancho], o un aro ya tenso con sus normales
   * ([…, nx, ny, nz]). Cae hasta la superficie, se tensa como una correa de verdad (salta por encima de los huecos) y se ladea con lo que pisa.
   */
  function cenir(d, P, { cierra = false, grosor = 5, alza = 0, tensa = true, curvo = true, aro = false } = {}) {
    const h = .7, grad = (x, y, z) => [(d(x + h, y, z) - d(x - h, y, z)) / (2 * h), (d(x, y + h, z) - d(x, y - h, z)) / (2 * h), (d(x, y, z + h) - d(x, y, z - h)) / (2 * h)], wm = Math.max(...P.map(k => k[3])), paso = lim(wm * .45, 3, 9);
    const baja = k => { let [x, y, z] = k, g = [0, -1, 0]; for (let i = 0; i < 40; i++) { const v = d(x, y, z), G = grad(x, y, z), m = G[0] ** 2 + G[1] ** 2 + G[2] ** 2; if (m < 1e-6) break; g = G; if (Math.abs(v) < .03) break; let q = v / Math.max(m, .08); const l = Math.sqrt(m) * Math.abs(q), tope = Math.max(3, Math.abs(v)); if (l > tope) q *= tope / l; x -= G[0] * q * .95; y -= G[1] * q * .95; z -= G[2] * q * .95; } return [x, y, z, k[3], ...unit(g)]; };
    let S; if (aro) S = P; else { S = parejo(curvo && P.length > 2 ? refinar(P, cierra, 181, 6, 3) : P, paso, cierra).map(baja); S = parejo(S, paso, cierra).map(baja); }
    const n = S.length, ant = i => cierra ? (i + n - 1) % n : Math.max(0, i - 1), sig = i => cierra ? (i + 1) % n : Math.min(n - 1, i + 1);
    if (!aro) for (let v = 0; v < 14; v++) S = S.map((k, i) => !cierra && (!i || i === n - 1) ? k : [0, 1, 2].map(e => k[e] * .4 + (S[ant(i)][e] + S[sig(i)][e]) * .3).concat(k[3])).map(baja);
    const alisa = (V, k, veces) => { for (let v = 0; v < veces; v++) { const W = V.map((a, i) => { const p = V[ant(i)], q = V[sig(i)]; return k ? unit([0, 1, 2].map(e => a[e] * 2 + p[e] + q[e])) : (a * 2 + p + q) / 4; }); V = W; } return V; };
    let N = alisa(S.map(k => k.slice(4, 7)), true, aro ? 2 : 5); const H = new Float64Array(n), en = i => [0, 1, 2].map(e => S[i][e] + N[i][e] * H[i]);
    if (tensa && !aro) for (let v = 0; v < 300; v++) { let cambia = 0; for (let i = cierra ? 0 : 1; i < (cierra ? n : n - 1); i++) { const a = en(ant(i)), b = en(sig(i)), q = Math.max(0, [0, 1, 2].reduce((s, e) => s + ((a[e] + b[e]) / 2 - S[i][e]) * N[i][e], 0)), w = Math.max(0, H[i] + (q - H[i]) * 1.5); cambia = Math.max(cambia, Math.abs(w - H[i])); H[i] = w; } if (cambia < .01) break; }
    const C = S.map((_, i) => en(i)); N = alisa(N, true, H.some(v => v > 1) ? 4 : 1);
    // cómo está la superficie a los dos lados: la cinta se ladea y, si hace falta, deja caer los bordes
    const suelo = (Q, m, tope) => { let t = 0; while (t < 2 * tope) { const v = d(Q[0] - m[0] * (t - tope), Q[1] - m[1] * (t - tope), Q[2] - m[2] * (t - tope)); if (v < .04) return tope - t; t += Math.max(.25, v * .8); } return -tope; };
    let ladeo = [], sube = [], cae = []; const T = S.map((_, i) => unit([0, 1, 2].map(e => C[sig(i)][e] - C[ant(i)][e]))); N = N.map((m, i) => { const q = m[0] * T[i][0] + m[1] * T[i][1] + m[2] * T[i][2]; return unit(m.map((v, e) => v - T[i][e] * q)); });
    C.forEach((c, i) => { const w = S[i][3], B = cruz(T[i], N[i]), l = w * .86, tope = w * .9 + 3, a = suelo(c.map((v, e) => v + B[e] * l), N[i], tope), b = suelo(c.map((v, e) => v - B[e] * l), N[i], tope), m = suelo(c, N[i], tope), k = lim((a - b) / 2, -w * .7, w * .7), medio = (a + b) / 2; ladeo.push(Math.atan2(k, l)); sube.push(Math.max(m, medio, 0)); cae.push(lim((Math.max(m, 0) - medio) / .74, 0, w * .55)); });
    ladeo = alisa(ladeo, false, 3); sube = alisa(sube, false, 2); cae = alisa(cae, false, 3);
    return C.map((c, i) => { const B = cruz(T[i], N[i]), a = Math.cos(ladeo[i]), b = Math.sin(ladeo[i]), m = N[i].map((v, e) => v * a - B[e] * b), s = sube[i] + alza + grosor / 2 - .8; return [...c.map((v, e) => v + N[i][e] * s), S[i][3], ...m, cae[i]]; });
  }
  /** Un aro alrededor de algo, por el plano que pasa por c y tiene el eje W: se busca la superficie de fuera adentro y se tensa. Para ceñir(). */
  function lazo(d, c, W, R, ancho, tensa = true) {
    W = unit(W); const U = unit(cruz(Math.abs(W[1]) < .9 ? [0, 1, 0] : [1, 0, 0], W)), V = cruz(W, U), n = 144; let K = [];
    for (let i = 0; i < n; i++) { const g = i / n * TAU, a = Math.cos(g), b = Math.sin(g), D = [0, 1, 2].map(e => U[e] * a + V[e] * b); let r = R; while (r > 0) { const v = d(c[0] + D[0] * r, c[1] + D[1] * r, c[2] + D[2] * r); if (v < .04) break; r -= Math.max(.25, v * .8); } if (r > 0) K.push([a * r, b * r]); }
    if (K.length < 12) return null;
    if (tensa) { const Q = K.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]), gira = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), media = L => { const s = []; for (const p of L) { while (s.length > 1 && gira(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } s.pop(); return s; }; K = [...media(Q), ...media(Q.reverse())]; }
    const giro = K.reduce((s, k, i) => { const q = K[(i + 1) % K.length]; return s + hip(q[0] - k[0], q[1] - k[1]); }, 0), P = parejo(K.map(k => [k[0], k[1], 0]), lim(Math.min(ancho * .3, giro / 60), 1.5, 9), true), m = P.length;
    return P.map((k, i) => { const a = P[(i + m - 1) % m], b = P[(i + 1) % m], x = b[1] - a[1], y = a[0] - b[0], l = hip(x, y) || 1; return [...[0, 1, 2].map(e => c[e] + U[e] * k[0] + V[e] * k[1]), ancho / 2, ...[0, 1, 2].map(e => (U[e] * x + V[e] * y) / l)]; });
  }

  /** En cuántas puntas se abre un mechón: las que diga `mechas`; sin decirlo, el pelo repartido por una pieza se abre en tres. */
  const puntasDe = p => p.tipo !== "cuerpo" || !p.mechon || !Array.isArray(p.secciones) || p.secciones.length < 3 ? 1 : p.mechas !== undefined ? lim(Math.round(num(p.mechas, 1)), 1, 5) : p.siembra && p.siembra.n >= 24 && limpiaMaterial(p.material) === "pelo" && p.mechon > 3 * Math.max(...p.secciones.map(k => num(k[3], 0))) ? 3 : 1;
  /** Un mechón abierto en varias puntas: nacen juntas y se separan hacia el final, cada una con su largo. */
  function manojo(p, n) {
    const S = p.secciones, a = S[0][0], b = S[S.length - 1][0], w = Math.max(...S.map(k => k[3])), g = Math.max(...S.map(k => k[4])), v = p.siembra ? p.siembra.j : 0;
    const U = Array.from({ length: n }, (_, i) => {
      const s = i / (n - 1) * 2 - 1, largo = [1, .84, .93, .78, .88][(i * 2 + v) % 5], alza = ((i * 2 + v) % 3 - 1) * .2, gordo = n < 3 ? .7 : .6;
      return formaLisa({ ...p, secciones: S.map(([u, x, z, A, B]) => { const t = (u - a) / (b - a); return [a + (u - a) * largo, x + s * w * (.36 + .5 * t * t), z + g * alza * (.4 + t), Math.max(MIN, A * gordo), Math.max(MIN, B * .85)]; }) });
    }).filter(Boolean); if (!U.length) return null;
    // la misma cuenta que un cuerpo, con las secciones ya medidas en una tabla: hay cientos de mechones y se miran muchas veces
    const m = U.length, K = 32, T = new Float64Array(m * (K + 1) * 4), E = new Float64Array(m * 5); U.forEach((u, i) => { const c = u.corta; E.set([c.a0, c.a1, c.Da, c.Db, K / (c.a1 - c.a0)], i * 5); for (let k = 0; k <= K; k++) { const v = c.en(c.a0 + (c.a1 - c.a0) * k / K); T.set([v[1], v[2], v[3], v[4]], (i * (K + 1) + k) * 4); } });
    const G = new Float64Array(6), medir = (x, y, z, apunta) => {
      let i1 = 0, d1 = INF, d2 = INF, t1 = 0, g1 = 0, h1 = 0;
      for (let i = 0; i < m; i++) {
        const e = i * 5, a0 = E[e], a1 = E[e + 1], q = y <= a0 ? 0 : y >= a1 ? K : (y - a0) * E[e + 4], k = q >= K ? K - 1 : q | 0, f = q - k, j = (i * (K + 1) + k) * 4, A = T[j + 2] + (T[j + 6] - T[j + 2]) * f, B = T[j + 3] + (T[j + 7] - T[j + 3]) * f, X = (x - T[j] - (T[j + 4] - T[j]) * f) / A, Z = (z - T[j + 1] - (T[j + 5] - T[j + 1]) * f) / B;
        const v = (Math.sqrt(X * X + Z * Z) - 1) * (A < B ? A : B), c = a0 - y > y - a1 ? a0 - y : y - a1, D = y < (a0 + a1) / 2 ? E[e + 2] : E[e + 3], V = v + D, C = c + D, d = V > 0 && C > 0 ? Math.sqrt(V * V + C * C) - D : v > c ? v : c;
        if (d < d1) { d2 = d1; d1 = d; i1 = i; t1 = q; g1 = X; h1 = Z; } else if (d < d2) d2 = d;
      }
      if (apunta) { G[0] = i1; G[1] = d1; G[2] = d2; G[3] = t1 / K; G[4] = g1; G[5] = h1; } return d1;
    }, mira = (x, y, z) => medir(x, y, z, false);
    return { ...U[m >> 1], d: mira, guia: (x, y, z) => { medir(x, y, z, true); return U[G[0]].guia(x, y, z); }, recorre: (x, y, z) => { medir(x, y, z, true); return [G[3], Math.atan2(G[4], G[5]) + G[0] * 1.7, lim((G[2] - G[1]) / (w * .22), 0, 1)]; },
      malla: U.every(u => u.malla) ? er => { const pos = [], tri = []; for (const u of U) { const m = u.malla(er), k = pos.length / 3; for (const x of m.pos) pos.push(x); for (const x of m.tri) tri.push(x + k); } return { pos, tri }; } : null,
      fino: Math.min(...U.map(u => u.fino)), caja: [0, 1, 2, 3, 4, 5].map(e => (e < 3 ? Math.min : Math.max)(...U.map(u => u.caja[e]))) };
  }

  /** Devuelve { d(x, y, z), caja, malla(error), fino, recorre } o null si faltan datos. */
  function forma(p) {
    if (p.tipo === "mechon") p = mechon(p); const puntas = puntasDe(p); let u = puntas > 1 ? manojo(p, puntas) : p.tipo === "cinta" ? cinta(p) : formaLisa(p); if (!u) return null;
    if (!u.recorre) { const l = [0, 1, 2].map(e => u.caja[e + 3] - u.caja[e]), e = p.tipo === "torno" || p.tipo === "cilindro" ? 1 : l.indexOf(Math.max(...l)); u = { ...u, ...derecho(u, e) }; } return conRelieve(p, u);
  }
  function formaLisa(p) {
    // cinta con el ancho en x o en y: es la misma pieza con dos ejes cambiados
    if (p.tipo === "tubo" && !p.rz && (p.rx || p.ry)) {
      const e = p.rx ? 0 : 1, cambia = k => { const q = k.slice(); while (q.length < 3) q.push(0); [q[e], q[2]] = [q[2], q[e]]; return q; }, c = Array.isArray(p.centro) ? p.centro : null;
      const u = formaLisa({ ...p, rx: 0, ry: 0, rz: p.rx || p.ry, puntos: (p.puntos || []).filter(Array.isArray).map(cambia), centro: c && (c.length > 2 ? cambia(c) : e ? c : [c[1], c[0]]) }); if (!u) return null;
      return { ...u, guia: (x, y, z) => cambia(e ? u.guia(x, z, y) : u.guia(z, y, x)), punto: f => u.punto(f).map(cambia), recorre: (x, y, z) => e ? u.recorre(x, z, y) : u.recorre(z, y, x), d: e ? (x, y, z) => u.d(x, z, y) : (x, y, z) => u.d(z, y, x), caja: [...cambia(u.caja.slice(0, 3)), ...cambia(u.caja.slice(3))], malla: u.malla && (er => { const m = u.malla(er), P = m.pos, T = m.tri; for (let i = 0; i < P.length; i += 3) { const v = P[i + e]; P[i + e] = P[i + 2]; P[i + 2] = v; } for (let i = 0; i < T.length; i += 3) { const v = T[i]; T[i] = T[i + 1]; T[i + 1] = v; } return m; }) };
    }
    switch (p.tipo) {
      case "tubo": case "muelle": {      // rz: medio ancho en z (cinta, guardabarros)
        let pts;
        if (p.tipo === "muelle") {
          const a = v3(p.a, 0), b = v3(p.b, 100), R = Math.max(3, num(p.R, 30)), r = Math.max(MIN, num(p.r, 5)), v = lim(num(p.vueltas, 6), 1, 40), n = Math.ceil(v * 14), d = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u = unit(cruz(d, Math.abs(d[2]) < .8 ? [0, 0, 1] : [1, 0, 0])), w = cruz(d, u);
          pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, g = t * v * TAU, c = Math.cos(g) * R, s = Math.sin(g) * R; return [0, 1, 2].map(e => a[e] + (b[e] - a[e]) * t + u[e] * c + w[e] * s).concat(r); });
        } else pts = (p.puntos || []).filter(Array.isArray).map(k => [num(k[0], 0), num(k[1], 0), num(k[2], 0), Math.max(MIN, num(k[3], num(p.r, 10))), ...(p.rz ? [Math.max(0, num(k[4], num(p.rz, 0)))] : [])]);
        if (pts.length < 2) return null;
        const suave = p.curvo !== false && p.tipo === "tubo"; if (p.cerrado === true && pts.length > 2) { if (suave) pts = refinar(pts, true, 181, 4.5, 3); pts.push(pts[0].slice()); } else if (suave) pts = refinar(pts, false, 181, 4.5, 3);
        const mx = Math.max(...pts.map(k => k[3])); if (p.rz) pts = pts.map(k => [k[0], k[1], k[2], k[3], Math.max(0, num(k[4], 0) - mx)]); const ancho = p.rz ? Math.max(...pts.map(k => k[4])) : 0, comba = ancho && Array.isArray(p.centro) ? num(p.comba, 0) : 0, C = [num(p.centro && p.centro[0], 0), num(p.centro && p.centro[1], 0)], rz = Math.max(1, num(p.rz, 0)), zc = pts[0][2];
        const m = e => {
          if (!ancho) return mallaTubo(pts, e, !suave && p.tipo === "tubo");
          // cinta: la sección es un rectángulo con los cantos redondos; los bordes pueden caer hacia el centro
          const p0 = p, Q = aclarar(pts, e * .6), n = Q.length, q = Math.max(1, cuartos(mx, e * .7)), w = comba ? lim(Math.ceil(Math.sqrt(Math.abs(comba) / e) * .8), 2, 8) : 1;
          const an = Q.map((p, i) => {
            const cierra = p0.cerrado === true, a = Q[i ? i - 1 : cierra ? n - 2 : 0], b = Q[i < n - 1 ? i + 1 : cierra ? 1 : n - 1], l = hip(b[0] - a[0], b[1] - a[1]) || 1, N = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], S = [], ancho = p[4];
            for (let j = 0; j <= w; j++) S.push([1, -ancho + 2 * ancho * j / w]); for (let j = 1; j < 2 * q; j++) { const g = Math.PI / 2 - j / q * Math.PI / 2; S.push([Math.sin(g), ancho + p[3] * Math.cos(g)]); }
            for (let j = 0; j <= w; j++) S.push([-1, ancho - 2 * ancho * j / w]); for (let j = 1; j < 2 * q; j++) { const g = -Math.PI / 2 + j / q * Math.PI / 2; S.push([Math.sin(g), -ancho - p[3] * Math.cos(g)]); }
            const fin = i === 0 || i === n - 1 ? (i ? 1 : -1) * p[3] * .7 : 0;
            return S.map(([k, z]) => { let x = p[0] + N[0] * p[3] * k + (b[0] - a[0]) / l * fin, y = p[1] + N[1] * p[3] * k + (b[1] - a[1]) / l * fin; z += p[2]; if (comba) { const L = hip(x - C[0], y - C[1]) || 1, f = 1 - comba * Math.min(1.3, (z - zc) ** 2 / rz ** 2) / L; x = C[0] + (x - C[0]) * f; y = C[1] + (y - C[1]) * f; } return [x, y, z]; });
          });
          return piel(an);
        };
        const cb = Math.abs(comba) * 1.3, guia = (x, y, z) => { let m = INF, k = 0; for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], X = b[0] - a[0], Y = b[1] - a[1], Z = b[2] - a[2], t = lim(((x - a[0]) * X + (y - a[1]) * Y + (z - a[2]) * Z) / (X * X + Y * Y + Z * Z || 1), 0, 1), d = (x - a[0] - X * t) ** 2 + (y - a[1] - Y * t) ** 2 + (z - a[2] - Z * t) ** 2; if (d < m) { m = d; k = i; } } return unit([0, 1, 2].map(e => pts[k + 1][e] - pts[k][e])); };
        return { d: cadena(pts, ancho, comba, C, rz ** 2, zc, suave), guia, ...recorrido(pts), ronda: p.cerrado === true, malla: m, fino: Math.min(...pts.map(k => k[3])), caja: [0, 1, 2].map(i => Math.min(...pts.map(k => k[i])) - mx - (i === 2 ? ancho : cb)).concat([0, 1, 2].map(i => Math.max(...pts.map(k => k[i])) + mx + (i === 2 ? ancho : cb))) };
      }
      case "capsula": {
        const a = v3(p.a, 0), b = v3(p.b, 0), ra = Math.max(MIN, num(p.ra, num(p.r, 20))), rb = Math.max(MIN, num(p.rb, ra)), e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = e[0] ** 2 + e[1] ** 2 + e[2] ** 2 || 1, R = Math.max(ra, rb);
        return {
          guia: () => unit(e), ...(l > 1.01 && recorrido([a, b])),
          d: (x, y, z) => { const X = x - a[0], Y = y - a[1], Z = z - a[2], t = lim((X * e[0] + Y * e[1] + Z * e[2]) / l, 0, 1); return hip(X - e[0] * t, Y - e[1] * t, Z - e[2] * t) - ra - (rb - ra) * t; },
          malla: er => mallaTubo([[...a, ra], l > 1.01 ? [...b, rb] : [b[0] + .01, b[1], b[2], rb]], er), fino: Math.min(ra, rb),
          caja: [0, 1, 2].map(i => Math.min(a[i], b[i]) - R).concat([0, 1, 2].map(i => Math.max(a[i], b[i]) + R))
        };
      }
      case "cuerpo": {     // secciones [x, y, z, medio alto, medio fondo] a lo largo de x; con eje "y", [y, x, z, medio ancho, medio fondo]; con eje "z", [z, x, y, medio ancho, medio alto]
        const S0 = (p.secciones || []).filter(k => Array.isArray(k) && k.length > 4), vuelve = S0.length > 1 && num(S0[0][0], 0) > num(S0[S0.length - 1][0], 0), S = S0.map(k => k.slice(0, 5).map(v => num(v, 0))).sort((a, b) => a[0] - b[0]).filter((k, i, L) => !i || k[0] - L[i - 1][0] > .01);
        if (S.length < 2) return null;
        const e = 2 + 6 * lim(num(p.cuadrado, 0), 0, 1), n = S.length, val = [0, 0, 0, 0, 0], ie = 2 / e;
        const pend = (i, j) => i <= 0 || i >= n - 1 ? (S[Math.min(n - 1, i + 1)][j] - S[Math.max(0, i - 1)][j]) / (S[Math.min(n - 1, i + 1)][0] - S[Math.max(0, i - 1)][0] || 1) : (S[i + 1][j] - S[i - 1][j]) / (S[i + 1][0] - S[i - 1][0] || 1);
        const T = S.map((_, i) => [0, 1, 2, 3, 4].map(j => pend(i, j))), a0 = S[0][0], a1 = S[n - 1][0];
        const en = u => {
          let i = 0; while (i < n - 2 && u > S[i + 1][0]) i++;
          const A = S[i], B = S[i + 1], w = B[0] - A[0], t = (u - A[0]) / w, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = (t3 - 2 * t2 + t) * w, h2 = 3 * t2 - 2 * t3, h3 = (t3 - t2) * w;
          for (let j = 1; j < 5; j++) val[j] = h0 * A[j] + h1 * T[i][j] + h2 * B[j] + h3 * T[i + 1][j];
          if (val[3] < MIN) val[3] = MIN; if (val[4] < MIN) val[4] = MIN;
        };
        // puntas: cuánto se redondean los dos extremos, de 0 (corte plano) a 1 (media bola). Lo vivo sale redondo y lo duro, con el canto matado
        const blando = /^(piel|pelo|carne|cera|lana)$/.test(limpiaMaterial(p.material)) ? .75 : /^(tela|cuero)$/.test(limpiaMaterial(p.material)) ? .3 : 0, punta = k => { const g = Math.min(k[3], k[4]); return g <= MIN * 1.5 ? 0 : Math.min(g * (p.puntas == null ? blando || Math.min(.15, 8 / g) : lim(num(p.puntas, 0), 0, 1)), (a1 - a0) * .45); }, Da = punta(S[0]), Db = punta(S[n - 1]), am = (a0 + a1) / 2;
        const d = (x, y, z) => {
          en(lim(x, a0, a1)); const Y = Math.abs(y - val[1]) / val[3], Z = Math.abs(z - val[2]) / val[4];
          const k = e === 2 ? hip(Y, Z) : Math.pow(Math.pow(Y, e) + Math.pow(Z, e), 1 / e), v = (k - 1) * Math.min(val[3], val[4]), c = Math.max(a0 - x, x - a1), D = x < am ? Da : Db;
          if (!(D > 0)) return v > 0 && c > 0 ? hip(v, c) : Math.max(v, c); const V = v + D, C = c + D; return V > 0 && C > 0 ? hip(V, C) - D : Math.max(v, c);
        };
        const m = er => {
          const us = [a0];
          for (let i = 0; i < n - 1; i++) {
            let k = 1; const A = S[i], B = S[i + 1];
            for (const t of [.25, .5, .75]) { en(A[0] + (B[0] - A[0]) * t); for (let j = 1; j < 5; j++) k = Math.max(k, Math.ceil(Math.sqrt(Math.abs(val[j] - A[j] - (B[j] - A[j]) * t) / er * 1.1))); }
            k = Math.min(k, 10); for (let q = 1; q <= k; q++) us.push(A[0] + (B[0] - A[0]) * q / k);
          }
          const arco = D => { const k = D > er * .2 ? Math.max(2, cuartos(D, er) + 1) : 0; return Array.from({ length: k + 1 }, (_, i) => { const f = k ? i / k * Math.PI / 2 : Math.PI / 2; return [D * (1 - Math.cos(f)), D * (1 - Math.sin(f))]; }); };
          const an = [...arco(Da).map(([x, q]) => [a0 + x, q]), ...us.filter(u => u > a0 + Da + (a1 - a0) * .004 && u < a1 - Db - (a1 - a0) * .004).map(u => [u, 0]), ...arco(Db).reverse().map(([x, q]) => [a1 - x, q])];
          const N = Math.max(e > 2.5 ? 12 : 8, Math.ceil(lados(Math.max(...S.map(k => Math.max(k[3], k[4]))), er) / 4) * 4), po = v => Math.sign(v) * Math.pow(Math.abs(v), ie);
          const r = piel(an.map(([u, q]) => { en(u); const k = 1 - q / Math.min(val[3], val[4]); return k < .02 ? [[u, val[1], val[2]]] : circulo(N, (a, b) => [u, val[1] + val[3] * k * po(a), val[2] + val[4] * k * po(b)]); }));
          return r;
        };
        const lim2 = [INF, -INF, INF, -INF]; for (let i = 0; i < n - 1; i++) for (let q = 0; q <= 12; q++) { en(S[i][0] + (S[i + 1][0] - S[i][0]) * q / 12); for (const j of [0, 1]) { lim2[j * 2] = Math.min(lim2[j * 2], val[j + 1] - val[j + 3] - .5); lim2[j * 2 + 1] = Math.max(lim2[j * 2 + 1], val[j + 1] + val[j + 3] + .5); } }
        const y = [lim2[0], lim2[1]], z = [lim2[2], lim2[3]], fino = Math.min(...S.map(k => Math.max(MIN, Math.min(k[3], k[4]))));
        const cambia = (r, f) => { for (let i = 0; i < r.pos.length; i += 3) { const q = f(r.pos[i], r.pos[i + 1], r.pos[i + 2]); r.pos[i] = q[0]; r.pos[i + 1] = q[1]; r.pos[i + 2] = q[2]; } return r; };
        const va = u => { en(lim(u + 3, a0, a1)); const b = val[1], c = val[2], g = vuelve ? -1 : 1; en(lim(u - 3, a0, a1)); return unit([6 * g, (b - val[1]) * g, (c - val[2]) * g]); };      // de la primera sección escrita a la última
        const va3 = (ida, mete) => ({ mide: a1 - a0, punto: f => { const u = a0 + (a1 - a0) * (vuelve ? 1 - f : f), D = va(u); en(u); return [mete(u, val[1], val[2]), mete(...D)]; }, recorre: (x, y, z) => { const [u, a, b] = ida(x, y, z), t = lim((u - a0) / (a1 - a0), 0, 1); en(lim(u, a0, a1)); return [vuelve ? 1 - t : t, Math.atan2((a - val[1]) / val[3], (b - val[2]) / val[4])]; } });
        if (p.eje === "y") return { salto: 2, corta: { a0, a1, Da, Db, en: u => { en(u); return val; } }, ...va3((x, y, z) => [y, x, z], (u, a, b) => [a, u, b]), guia: (X, Y) => { const g = va(Y); return [g[1], g[0], g[2]]; }, d: (X, Y, Z) => d(Y, X, Z), malla: er => cambia(m(er), (u, a, b) => [a, u, b]), caja: [y[0], a0, z[0], y[1], a1, z[1]], fino };
        if (p.eje === "z") return { salto: 2, ...va3((x, y, z) => [z, x, y], (u, a, b) => [a, b, u]), guia: (X, Y, Z) => { const g = va(Z); return [g[1], g[2], g[0]]; }, d: (X, Y, Z) => d(Z, X, Y), malla: er => cambia(m(er), (u, a, b) => [a, b, u]), caja: [y[0], z[0], a0, y[1], z[1], a1], fino };
        return { salto: 2, ...va3((x, y, z) => [x, y, z], (u, a, b) => [u, a, b]), guia: va, d, malla: m, caja: [a0, y[0], z[0], a1, y[1], z[1]], fino };
      }
      case "cabeza": {      // una cabeza humana realista, ajustada a los puntos de la cara que se leen en la foto
        const m = medirCara(p); if (!m) return null; const f = esculpirCara(m), k = m.k, R = Math.max(m.lado * 1.55, m.sep * 3), b = m.barba * m.e, P = [m.ox - R - b, m.oy + m.T * 1.12 - 4, m.z0 - 110 * m.F, m.ox + R + b, m.oy + m.my * 1.12 + b + 6, m.z0 + (CABEZA ? 134 : 126) * m.F + b];
        const C = [m.ox, m.oy + (m.T + m.my) / 2, m.z0]; return { ...centrada(p, C, [0, 1, 2].map(i => Math.max(P[i + 3] - C[i], C[i] - P[i])), (x, y, z) => { const q = m.a(x + C[0], y + C[1], z + C[2]); return f(q[0], q[1], q[2]) * k; }, null, 5 * k), detalle: lim(600 / (m.my - m.T), 1.5, 6), rostro: m };
      }
      case "peinado": {      // el pelo corto o medio de esa cabeza
        const m = p.cabeza && medirCara(p.cabeza); if (!m) return null; const { d: f, tono } = esculpirPelo(p, m), k = m.k, g = Math.max(num(p.grueso, 0), num(p.atras, 0), Number.isFinite(p.ancho) ? p.ancho / 2 - m.lado : 0, Number.isFinite(p.alto) ? m.oy + m.T - p.alto : 0, 14 * k) + 8 * k, C = [m.ox, m.oy, m.z0];
        return { ...centrada(p, C, [m.lado * 1.1 + g, Math.max(-m.T * 1.05 + g, m.my * .9), 100 * m.F + g], (x, y, z) => { const q = m.a(x + C[0], y + C[1], z + C[2]); return f(q[0], q[1], q[2]) * k; }, null, 4 * k), detalle: lim(200 / (m.my - m.T), 1, 2.5), tono: (x, y, z) => tono(...m.a(x, y, z)) };
      }
      case "esfera": case "elipsoide": {
        const c = v3(p.c, 0), r = (Array.isArray(p.r) ? v3(p.r, 50) : [p.r, p.r, p.r].map(n => num(n, 50))).map(n => Math.max(MIN, Math.abs(n))), corto = Math.min(...r) ** 2, q = r.indexOf(Math.min(...r)), [i, j] = [(q + 1) % 3, (q + 2) % 3];
        return centrada(p, c, r, (x, y, z) => {
          const a = x / r[0], b = y / r[1], e = z / r[2], k0 = hip(a, b, e), k1 = hip(a / r[0], b / r[1], e / r[2]);
          return k0 > 1 ? k0 * (k0 - 1) / k1 : (k1 - Math.sqrt(k1 * k1 + (1 - k0 * k0) / corto)) * corto;      // por dentro, la distancia de verdad aunque sea muy plana
        }, er => {
          const R = Math.max(r[i], r[j]), N = lados(R, er), m = R < er * 1.8 ? 2 : Math.max(3, Math.ceil(lados(R, er * 1.3) / 2)), an = [], pt = (u, a, b) => { const s = [0, 0, 0]; s[q] = u * r[q]; s[i] = a * r[i]; s[j] = b * r[j]; return s; };
          for (let k = 0; k <= m; k++) { const f = k / m * Math.PI; an.push(k && k < m ? circulo(N, (a, b) => pt(-Math.cos(f), Math.sin(f) * a, Math.sin(f) * b)) : [pt(k ? 1 : -1, 0, 0)]); }
          return piel(an);
        }, r[q]);
      }
      case "caja": {
        const c = v3(p.c, 0), r = v3(p.r, 50).map(n => Math.max(MIN, Math.abs(n))), mn = Math.min(...r), o = lim(num(p.redondeo, Math.min(8, mn * .35)), 0, mn);
        return centrada(p, c, r, (x, y, z) => {
          const a = Math.abs(x) - r[0] + o, b = Math.abs(y) - r[1] + o, e = Math.abs(z) - r[2] + o;
          return hip(Math.max(a, 0), Math.max(b, 0), Math.max(e, 0)) + Math.min(Math.max(a, b, e), 0) - o;
        }, er => {
          const n = cuartos(o, er), O = n ? o : 0, an = [], anillo = (ro, y) => { const A = []; for (let q = 0; q < 4; q++) for (let i = 0; i <= n; i++) { const g = (q + (n ? i / n : .5)) * Math.PI / 2, sx = q === 0 || q === 3 ? 1 : -1, sz = q < 2 ? 1 : -1; A.push([sx * (r[0] - O) + ro * Math.cos(g), y, sz * (r[2] - O) + ro * Math.sin(g)]); } return A; };
          for (let i = 0; i <= n; i++) { const f = n ? i / n * Math.PI / 2 : 0; an.push(anillo(O * Math.sin(f), -r[1] + O * (1 - Math.cos(f)))); }
          for (let i = n; i >= 0; i--) { const f = n ? i / n * Math.PI / 2 : 0; an.push(anillo(O * Math.sin(f), r[1] - O * (1 - Math.cos(f)))); }
          return piel(an);
        }, mn);
      }
      case "cilindro": {   // eje vertical antes de girar; r = [radio x, media altura, radio z]
        const c = v3(p.c, 0), r = v3(p.r, 50).map(n => Math.max(MIN, Math.abs(n))), mn = Math.min(...r), o = lim(num(p.redondeo, Math.min(6, mn * .3)), 0, mn), R = Math.min(r[0], r[2]);
        return centrada(p, c, r, (x, y, z) => {
          const k = hip(x / r[0], z / r[2]), a = (k - 1) * R + o, b = Math.abs(y) - r[1] + o;
          return hip(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - o;
        }, er => {
          const n = cuartos(o, er), O = n ? o : 0, N = lados(Math.max(r[0], r[2]), er), an = [], anillo = (f, y) => circulo(N, (a, b) => [a * r[0] * (1 - (O - O * Math.sin(f)) / R), y, b * r[2] * (1 - (O - O * Math.sin(f)) / R)]);
          for (let i = 0; i <= n; i++) { const f = n ? i / n * Math.PI / 2 : Math.PI / 2; an.push(anillo(f, -r[1] + (n ? O * (1 - Math.cos(f)) : 0))); }
          for (let i = n; i >= 0; i--) { const f = n ? i / n * Math.PI / 2 : Math.PI / 2; an.push(anillo(f, r[1] - (n ? O * (1 - Math.cos(f)) : 0))); }
          return piel(an);
        }, mn);
      }
      case "toro": {       // anillo en el plano xy antes de girar
        const c = v3(p.c, 0), R = Math.max(3, num(p.R, 60)), r = Math.max(MIN, num(p.r, 12));
        return centrada(p, c, [R + r, R + r, r], (x, y, z) => hip(hip(x, y) - R, z) - r, er => {
          const N = lados(R + r, er, 10), n = lados(r, er); return piel(circulo(N, (a, b) => circulo(n, (u, v) => [a * (R + r * u), b * (R + r * u), r * v])), true);
        }, r);
      }
      case "aro": {        // anillo plano, como un disco de freno: R por fuera, r por dentro, grosor en z
        const c = v3(p.c, 0), R = Math.max(3, num(p.R, 60)), r = lim(num(p.r, R * .7), 0, R - 1), g = Math.max(MIN, num(p.grosor, 8) / 2), m = (R + r) / 2, a = (R - r) / 2;
        if (r < 1) return centrada(p, c, [R, R, g], (x, y, z) => { const u = hip(x, y) - R, v = Math.abs(z) - g; return hip(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0); },      // sin agujero: un disco macizo
          er => { const an = z => circulo(lados(R, er, 10), (u, v) => [u * R, v * R, z]); return piel([[[0, 0, -g]], an(-g), an(g), [[0, 0, g]]]); }, Math.min(R, g));
        return centrada(p, c, [R, R, g], (x, y, z) => { const u = Math.abs(hip(x, y) - m) - a, v = Math.abs(z) - g; return hip(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0); },
          er => piel(circulo(lados(R, er, 10), (u, v) => [[R, -g], [R, g], [r, g], [r, -g]].map(([q, z]) => [u * q, v * q, z])), true), Math.min(a, g));
      }
      case "neumatico": {  // la goma de una rueda, de cara a z: R por fuera, r el hueco de la llanta. redondo: 0 coche, 1 moto. tacos: cuántos alrededor
        const c = v3(p.c, 0), R = Math.max(6, num(p.R, 100)), r = lim(num(p.r, R * .68), R * .15, R * .95), W = Math.max(MIN, num(p.ancho, R * .45) / 2), h = R - r, q = lim(num(p.redondo, .3), 0, 1), m = (a, b) => a + (b - a) * q;
        const lado = refinar([[r, W * .74], [r + h * .1, W * .87], [r + h * .4, W], [R - h * m(.3, .5), W * m(.985, .95)], [R - h * m(.09, .23), W * m(.86, .72)], [R - h * m(.018, .06), W * m(.48, .38)], [R, 0]], false, 14, 2, 1.5), Q = [...lado.slice(0, -1).map(k => [k[0], -k[1]]), ...lado.slice().reverse()], mide = contorno([Q]);
        const n = p.tacos === true ? Math.round(R * 6.283 / (W * .7)) : lim(num(p.tacos, 0) | 0, 0, 120), H = lim(num(p.hondo, h * .1), .5, h * .4), campo = H > R * .035, paso = R * 6.283 / Math.max(1, n), a = campo ? paso * .19 : paso * .1, b = campo ? W * .1 : W * .045, blando = H * .45, liso = (x, y, z) => mide(hip(x, y), z);
        const surcos = (x, y, z, v) => {      // cuánto se hunde la banda en ese punto
          const ro = hip(x, y), borde = lim((ro - R + h * .42) / (h * .12), 0, 1); if (!(borde > 0) || v < -H * 3 || v > H * 3) return v; const l = Math.abs(z), banda = l < W * .34 ? 0 : 1, u = (Math.atan2(y, x) / 6.283185 + 1) * n + (campo ? banda * .5 + (z > 0 ? .25 : 0) * banda : (z > 0 ? .5 : 0) + l / W * .9), f = (.5 - Math.abs(u - Math.floor(u) - .5)) * paso;
          const largo = Math.min(Math.abs(l - W * .34), campo ? INF : Math.abs(l - W * .66)) - b, corto = campo || l > W * .4 && l < W * .92 || l < W * .3 && l > W * .1 ? f - a : INF; return v + H * borde * lim(.5 - Math.min(largo, corto) / blando, 0, 1);
        };
        const una = centrada(p, c, [R, R, W], n ? (x, y, z) => surcos(x, y, z, liso(x, y, z)) : liso, n && campo ? null : er => piel(circulo(lados(R, er, 14), (u, v) => aclararPoli(Q, er * .5).map(k => [u * k[0], v * k[0], k[1]])), true), n && campo ? Math.min(H, a) : Math.min(W, h / 2)); return n ? { ...una, salto: 2.6 } : una;
      }
      case "torno": {      // perfil [[y, radio], …] girado alrededor de un eje vertical en (x, z)
        let perfil = (p.perfil || []).map(k => [Math.max(0, num(k && k[1], NaN)), num(k && k[0], NaN)]).filter(k => k[0] === k[0] && k[1] === k[1]); const va = vaYvuelve(perfil), hueco = (p.hueco === true || va === "pared") && perfil.length > 3;      // hueco: el perfil va por fuera y vuelve por dentro
        if (!hueco && perfil.length && perfil[0][1] > perfil[perfil.length - 1][1]) perfil.reverse();      // dos puntos a la misma altura son un escalón: su orden cuenta
        if (!hueco && !va) perfil.sort((a, b) => a[1] - b[1]); else if (hueco && hip(perfil[0][0] - perfil[perfil.length - 1][0], perfil[0][1] - perfil[perfil.length - 1][1]) < .01) perfil.pop();
        if (perfil.length < 2) return null;
        // el eje cuenta como tapa: un perfil que llega a él no se redondea en la punta
        if (p.curvo !== false) perfil = refinar(perfil, hueco && perfil[0][0] > 0 && perfil[perfil.length - 1][0] > 0, 38, 2.5, 2).map(k => [Math.max(0, k[0]), k[1]]);
        if (va && !hueco) {      // un ala que cae o se levanta: se cierra recta hasta la altura del punto más bajo (o más alto), sin cruzarse
          const a = perfil[0], b = perfil[perfil.length - 1], m = Math.min(...perfil.filter(k => k[0] < a[0]).map(k => k[1])), M = Math.max(...perfil.filter(k => k[0] < b[0]).map(k => k[1])); if (m < a[1] - .5) perfil.unshift([a[0], m]); if (M > b[1] + .5) perfil.push([b[0], M]);
        }
        const c = v3(p.c, 0), aplasta = lim(num(p.aplasta, 1), .1, 3), ys = perfil.map(k => k[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), ym = (y0 + y1) / 2, R = Math.max(...perfil.map(k => k[0]), 2);
        const otro = -Math.min(R, (y1 - y0) / 2 + 2), medio = perfil.map(k => [k[0] || otro, k[1] - ym]), mide = contorno([hueco ? medio : [[otro, medio[0][1]], ...medio, [otro, medio[medio.length - 1][1]]]]);      // se cierra más allá del eje, para que el centro no cuente como superficie
        return centrada(p, [c[0], ym, c[2]], [R, (y1 - y0) / 2, R * aplasta], (x, y, z) => mide(hip(x, z / aplasta), y), er => {
          const N = lados(R * Math.max(1, aplasta), er, 8), Q = aclarar(perfil.map(k => [k[0], k[1] - ym, 0, 0]), er * .5);
          return piel(Q.map(k => k[0] > .02 ? circulo(N, (a, b) => [a * k[0], k[1], b * k[0] * aplasta]) : [[0, k[1], 0]]), hueco);
        }, Math.max(MIN, hueco ? Math.min(...perfil.slice(1).map((k, i) => hip(k[0] - perfil[i][0], k[1] - perfil[i][1])).filter(x => x > .5), 6) : Math.min(R, (y1 - y0) / 2)));
      }
      case "silueta": case "engranaje": {    // contorno dibujado en el plano xy, con grosor
        const eng = p.tipo === "engranaje", c = v3(p.c, 0), limpia = L => (L || []).map(k => [num(k && k[0], NaN), num(k && k[1], NaN)]).filter(k => k[0] === k[0] && k[1] === k[1]);
        let pts = eng ? rueda(lim(num(p.dientes, 24) | 0, 5, 80), Math.max(4, num(p.R, 60)), lim(num(p.hondo, num(p.R, 60) * .12), .5, num(p.R, 60) * .5)) : limpia(p.puntos); if (pts.length < 3) return null;
        let agujeros = eng ? (num(p.r, 0) > 1 ? [circulo(Math.max(12, Math.min(48, Math.round(num(p.r, 0))))
          , (a, b) => [a * num(p.r, 0), b * num(p.r, 0)])] : []) : (Array.isArray(p.agujeros) ? p.agujeros : []).map(h => h && Number.isFinite(h[2]) && !Array.isArray(h[0]) ? circulo(24, (a, b) => [num(h[0], 0) + a * h[2], num(h[1], 0) + b * h[2]]) : limpia(h)).filter(h => h.length > 2);
        if (!eng && p.curvo !== false) { pts = refinar(pts, true, 42, 3, 2); agujeros = agujeros.map(h => refinar(h, true, 42, 3, 2)); }
        const z0 = eng ? 0 : num(p.z, 0), g = Math.max(MIN, num(p.grosor, eng ? 10 : 40) / 2), ab = eng ? 0 : lim(num(p.abombado, .3), 0, 1), inc = num(p.inclina, 0) / 100;
        const xs = pts.map(k => k[0]), ys = pts.map(k => k[1]), ym = (Math.min(...ys) + Math.max(...ys)) / 2, al = Math.abs(inc) * (Math.max(...ys) - ym), polis = [pts, ...agujeros], mide = contorno(polis);
        const llano = g * (1 - ab), bom = g * ab;      // abombado: el canto es un cuarto de elipse, g hacia dentro y bom de alto
        const d = (x, y, z) => {
          const a = mide(x, y), b = Math.abs(z - z0 - (y - ym) * inc); if (!ab) return a > 0 && b > g ? hip(a, b - g) : Math.max(a, b - g);
          if (a <= -g) return b - g; const u = (a + g) / g, w = Math.max(0, b - llano) / bom, k0 = hip(u, w), k1 = hip(u / g, w / bom); return k1 < 1e-9 ? b - g : Math.max(b - g, a > 0 && b <= llano ? a : k0 * (k0 - 1) / k1);
        };
        const malla = ab > .03 ? null : er => placa(eng && num(p.hondo, num(p.R, 60) * .12) < er * 1.6 ? [circulo(lados(num(p.R, 60), er), (a, b) => [a * num(p.R, 60), b * num(p.R, 60)]), ...agujeros.map(h => aclararPoli(h, er * .6))] : polis.map(h => aclararPoli(h, er * .6)), (x, y) => z0 - g + (y - ym) * inc, (x, y) => z0 + g + (y - ym) * inc), caja = [Math.min(...xs), Math.min(...ys), z0 - g - al, Math.max(...xs), Math.max(...ys), z0 + g + al];
        if (!eng && !p.rot && !Array.isArray(p.c)) return { d, malla, caja, fino: g, salto: ab && ab < .6 ? 2.5 : 0 };
        // con c o rot, los puntos van respecto a su propio centro
        const lx = (caja[0] + caja[3]) / 2, ly = (caja[1] + caja[4]) / 2, base = eng || Array.isArray(p.c) ? [0, 0, 0] : [lx, ly, z0], al2 = [0, 1, 2].map(i => Math.max(Math.abs(caja[i] - base[i]), Math.abs(caja[i + 3] - base[i])));
        return centrada(p, eng || Array.isArray(p.c) ? c : base, al2, (x, y, z) => d(x + base[0], y + base[1], z + base[2]), malla && (er => { const r = malla(er); for (let i = 0; i < r.pos.length; i++) r.pos[i] -= base[i % 3]; return r; }), g);
      }
      case "texto": {      // letras en relieve, de cara a z: alto de las mayúsculas, grueso del trazo y grosor hacia fuera
        const c = v3(p.c, 0), g = Math.max(.6, num(p.grosor, 8) / 2), mide = k => { const alto = Math.max(4, num(p.alto, 60) * k), r = lim(num(p.grueso, num(p.alto, 60) * .17) * k / 2, .6, alto * .2); return { alto, r, T: trazosDe(p.texto, alto - 2 * r, 2 * r) }; };
        let m = mide(1); const cabe = num(p.ancho, 0), va = m.T.w + 2 * m.r; if (cabe > 0 && va > cabe) m = mide(cabe / va);      // si no cabe en ese ancho, encoge
        const { alto, r, T } = m, en = T.L.map(P => P.map(v => [v[0], -v[1]])); if (!en.length) return null;
        const f = aLineas(en), W = T.w / 2 + r, H = T.h / 2 + r + alto * .3, o = Math.min(r, g) * .4;
        return centrada(p, c, [W, H, g], (x, y, z) => { const a = f(x, y) - r + o, b = Math.abs(z) - g + o; return hip(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - o; }, er => {
          const pos = [], tri = []; for (const n of new Set(T.de)) for (const P of siluetas(aLineas(en.filter((_, i) => T.de[i] === n)), en.filter((_, i) => T.de[i] === n), r)) { const m = placa(P.map(k => aclararPoli(k, Math.min(er * .6, r * .2))), () => -g, () => g), k = pos.length / 3; pos.push(...m.pos); for (const t of m.tri) tri.push(t + k); }
          return { pos, tri };
        }, Math.min(r, g));
      }
      case "tornillo": {   // cabeza hexagonal con su arandela, de cara a z antes de girar
        const c = v3(p.c, 0), r = Math.max(MIN, num(p.r, 7)), h = Math.max(MIN, num(p.alto, r * .8)) / 2, q = Math.sqrt(3) / 2, W = r * 1.3, a = h * .35;
        return centrada(p, c, [W, W, h], (x, y, z) => {
          const X = Math.abs(x), Y = Math.abs(y), hex = Math.max(X * q + Y * .5, Y) - r * q, v = Math.abs(z) - h, d1 = hip(Math.max(hex, 0), Math.max(v, 0)) + Math.min(Math.max(hex, v), 0), u = hip(x, y) - W, w = Math.abs(z + h - a) - a;
          return Math.min(d1, hip(Math.max(u, 0), Math.max(w, 0)) + Math.min(Math.max(u, w), 0));
        }, er => {
          if (W < er * 2.2) return piel([circulo(6, (u, v) => [u * r, v * r, -h]), circulo(6, (u, v) => [u * r, v * r, h])]);      // de lejos basta la cabeza
          const N = lados(W, er, 8), A = piel([circulo(N, (u, v) => [u * W, v * W, -h]), circulo(N, (u, v) => [u * W, v * W, -h + 2 * a])]), o = r * .14, B = piel([circulo(6, (u, v) => [u * r, v * r, -h + 2 * a]), circulo(6, (u, v) => [u * r, v * r, h - o]), circulo(6, (u, v) => [u * (r - o), v * (r - o), h])]), n = A.pos.length / 3;
          B.tri.splice(72, 12);      // la base de la cabeza queda tapada por la arandela
          return { pos: [...A.pos, ...B.pos], tri: [...A.tri, ...B.tri.map(i => i + n)] };
        }, Math.min(r, h));
      }
    }
    return null;
  }

  /* ───── Del plano de la IA a la lista de piezas, con sus copias ───── */

  function leerColor(c) {
    let h = String(c || "").trim().replace(/^#/, ""); if (/^[0-9a-f]{3}$/i.test(h)) h = [...h].map(x => x + x).join("");      // también en corto: #c33
    return /^[0-9a-f]{6}$/i.test(h) ? [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)) : null;
  }
  const limpiaMaterial = m => String(m || "").normalize("NFD").replace(/[^a-z]/gi, "").toLowerCase();

  /** Una copia es la pieza de partida llevada por x' = A·x + t. */
  function copiar(una, A, t) {
    const [a, b, c] = t, f = una.d, igual = A.every((v, i) => Math.abs(v - (i % 4 ? 0 : 1)) < 1e-12), k = una.caja;
    const C = [0, 1, 2].map(i => (k[i] + k[i + 3]) / 2), E = [0, 1, 2].map(i => (k[i + 3] - k[i]) / 2), Q = lleva(A, ...C).map((v, i) => v + t[i]), H = [0, 1, 2].map(i => Math.abs(A[i * 3]) * E[0] + Math.abs(A[i * 3 + 1]) * E[1] + Math.abs(A[i * 3 + 2]) * E[2]);
    const d = igual ? (a || b || c ? (x, y, z) => f(x - a, y - b, z - c) : f) : (x, y, z) => { x -= a; y -= b; z -= c; return f(A[0] * x + A[3] * y + A[6] * z, A[1] * x + A[4] * y + A[7] * z, A[2] * x + A[5] * y + A[8] * z); };
    return { d, caja: [...Q.map((v, i) => v - H[i]), ...Q.map((v, i) => v + H[i])], A, t };
  }

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], determinante = A => A[0] * (A[4] * A[8] - A[5] * A[7]) - A[1] * (A[3] * A[8] - A[5] * A[6]) + A[2] * (A[3] * A[7] - A[4] * A[6]);
  const nombres = c => (Array.isArray(c) ? c : [c]).filter(n => typeof n === "string" && n.trim()).map(n => n.trim().toLowerCase()), FINO = /(^|[\s_-])(ojos?|iris|pupilas?|parpados?|párpados?|nariz|labios?|pestañas?|dientes?|colmillos?)(?![a-zñáéíóú])|^brillo/i;
  /** Lo que se escribe punto a punto no tiene un giro propio en su forma: gira entero al colocarlo, sobre su centro; un mechón, sobre su raíz. */
  const SIN_GIRO = /^(cuerpo|tubo|capsula|muelle|cinta|mechon)$/;
  function leerPartes(plano, tope = 1600) {
    const sal = [];
    for (let [orden, p] of (plano && Array.isArray(plano.partes) ? plano.partes : []).slice(0, 900).entries()) {
      if (!p || typeof p !== "object") continue;
      if (p.tipo === "peinado") p = { ...p, cabeza: plano.partes.find(k => k && k.tipo === "cabeza" && (!p.sobre || seLlama(k.nombre, [p.sobre].flat()[0]))) || plano.partes.find(k => k && k.tipo === "cabeza") };
      let una; try { una = forma(p); } catch { una = null; }
      if (!una || !una.caja.every(Number.isFinite)) continue;
      const turnoDe = [], base = { nombre: String(p.nombre || p.tipo).slice(0, 40), material: limpiaMaterial(p.material), movil: typeof p.movil === "string" ? p.movil.trim().slice(0, 40) : "", de: sal.length, orden, unico: p.unico === true, fusion: CABEZA && p.material === "piel" && (p.tipo === "cabeza" || /cuello|nuca|neck/i.test(p.nombre || "")) && plano.partes.some(k => k && k.tipo === "cabeza") ? Math.max(12, num(p.fusion, 0)) : Number.isFinite(p.fusion) ? lim(p.fusion, 0, 80) : p.tipo === "peinado" ? 0 : null, resta: p.resta === true, con: p.con ? nombres(p.con) : null, detalle: lim(num(p.detalle, una.detalle || (FINO.test(p.nombre || "") ? 2.5 : 1)), .3, 6), quieta: p.quieta === true, dibujo: p.dibujo === true || p.tipo === "cabeza", pintar: p.pintar === true && !!leerColor(p.color), color: leerColor(p.color), detras: p.detras === "igual" ? "igual" : leerColor(p.detras), una, def: p };
      // copias: en fila o siguiendo un camino, luego alrededor de un eje, y por último los espejos
      let L = [[I3, [0, 0, 0]]];
      const R = p.repite, nr = R ? lim(num(R.n, 1) | 0, 1, 200) : 1, G = p.radial, ng = G ? lim(num(G.n, 1) | 0, 1, 120) : 1;
      if (R && Array.isArray(R.camino) && R.camino.length > 1) {      // cadena, oruga, collar: la pieza va descrita en [0,0,0] mirando a x
        const cam = refinar(R.camino.map(k => v3(k, 0)), R.cerrado === true, 100, 8, 3), C = R.cerrado === true ? [...cam, cam[0]] : cam, largo = [0]; for (let i = 1; i < C.length; i++) largo.push(largo[i - 1] + Math.hypot(...[0, 1, 2].map(e => C[i][e] - C[i - 1][e])));
        L = Array.from({ length: nr }, (_, i) => { const s = largo[C.length - 1] * (R.cerrado === true ? i / nr : nr > 1 ? i / (nr - 1) : 0); let j = 1; while (j < C.length - 1 && largo[j] < s) j++; const f = (s - largo[j - 1]) / (largo[j] - largo[j - 1] || 1), q = [0, 1, 2].map(e => C[j - 1][e] + (C[j][e] - C[j - 1][e]) * f), X = unit([0, 1, 2].map(e => C[j][e] - C[j - 1][e])), Y = unit(cruz(Math.abs(X[2]) < .95 ? [0, 0, 1] : [0, 1, 0], X)), Z = cruz(X, Y); return [[X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]], q]; });
      } else if (nr > 1) L = Array.from({ length: nr }, (_, i) => [I3, [0, 1, 2].map(e => num(R.paso && R.paso[e], 0) * i)]);
      const gira = !p.pon && SIN_GIRO.test(p.tipo) && Array.isArray(p.rot) && matriz(p.rot); if (gira) { const m = p.tipo === "mechon" ? [0, 0, 0] : [0, 1, 2].map(i => (una.caja[i] + una.caja[i + 3]) / 2), w = lleva(gira, ...m), va = m.map((x, i) => x - w[i]); L = L.map(([A, t]) => [por(A, gira), lleva(A, ...va).map((x, i) => x + t[i])]); }
      if (p.pon && Array.isArray(p.pon.A)) L = L.map(([A, t]) => [por(A, p.pon.A), lleva(A, ...p.pon.t).map((x, i) => x + t[i])]);      // girada entera antes de repetirla
      if (ng > 1) {
        const eje = { x: 0, y: 1, z: 2 }[G.eje] ?? 2, [u, v] = [[1, 2], [0, 2], [0, 1]][eje], c = [0, 0, 0], arco = lim(Math.abs(num(G.arco, 360)), 1, 360), va = num(G.arco, 360) < 0 ? -1 : 1; c[u] = num(G.c && G.c[0], 0); c[v] = num(G.c && G.c[1], 0);
        const vueltas = Array.from({ length: ng }, (_, i) => { const w = (arco >= 360 ? i / ng : i / (ng - 1)) * arco * va * Math.PI / 180, A = I3.slice(); A[u * 3 + u] = A[v * 3 + v] = Math.cos(w); A[u * 3 + v] = -Math.sin(w); A[v * 3 + u] = Math.sin(w); return A; });
        L = L.flatMap(([A, t]) => vueltas.map(B => [por(B, A), lleva(B, t[0] - c[0], t[1] - c[1], t[2] - c[2]).map((x, i) => x + c[i])]));
      }
      const enX = [-1, 0, 0, 0, 1, 0, 0, 0, 1], enZ = [1, 0, 0, 0, 1, 0, 0, 0, -1], S = (Array.isArray(p.en) ? p.en : [p.en]).filter(M => M && Array.isArray(M.A) && Array.isArray(M.t)), dentro = Array.isArray(p.en);
      if (dentro) { if (p.espejo === true) L = L.flatMap(([A, t]) => [[A, t], [por(enX, A), [-t[0], t[1], t[2]]]]); if (p.espejoZ === true) L = L.flatMap(([A, t]) => [[A, t], [por(enZ, A), [t[0], t[1], -t[2]]]]); }      // escrita dentro de un conjunto: el espejo es el del conjunto
      if (S.length) L = S.flatMap(M => L.map(([A, t]) => [por(M.A, A), lleva(M.A, ...t).map((x, i) => x + M.t[i])]));      // un conjunto colocado y girado entero, una vez o varias
      const ex = 2 * num(plano.ejeX, 500), ez = 2 * num(plano.ejeZ, 0), X = p.espejo === true && !dentro, Z = p.espejoZ === true && !dentro;
      const W = p.siembra && L.length / p.siembra.t.length;      // lo sembrado recuerda en qué sitio cae cada copia: la versión ligera deja uno de cada varios
      // tonos: las copias van tomando cada color por turno; cada color es una pieza aparte, con su textura
      const tonos = Array.isArray(p.tonos) && !p.siembra && !p.esparce ? p.tonos.map(leerColor).filter(Boolean).slice(0, 8) : [], K = Math.max(1, Math.min(tonos.length, L.length)), suya = base;
      for (let k = 0; k < K; k++) for (const [i, [A, t]] of L.entries()) {
        if (i % K !== k) continue; const base = tonos.length ? turnoDe[k] ||= { ...suya, de: sal.length, color: tonos[k] } : suya; if (sal.length >= tope) break;
        const pon = (A, t, espejo) => { if (p.tipo === "texto" && determinante(A) < 0) { const w = lleva(A, una.caja[0] + una.caja[3], 0, 0); t = t.map((x, i) => x + w[i]); A = por(A, enX); } sal.push({ ...base, par: X || Z, espejo, ...copiar(una, A, t), copia: sal.length - base.de, ...(W && { raiz: p.siembra.t[i / W | 0], turno: p.siembra.j + p.siembra.k * (i / W | 0), sitios: p.siembra.n }) }); };      // unas letras en espejo se leen igual: dan media vuelta sobre sí mismas
        pon(A, t, dentro && determinante(A) < 0);
        if (X) pon(por(enX, A), [ex - t[0], t[1], t[2]], true);
        if (Z) pon(por(enZ, A), [t[0], t[1], ez - t[2]], true);
        if (X && Z) pon(por(enZ, por(enX, A)), [ex - t[0], t[1], ez - t[2]], false);
      }
    }
    return sal;
  }

  /** Un plano escrito con la y hacia ARRIBA, como sale natural al programar, pasa a los ejes del motor. */
  function darVuelta(plano) {
    const y3 = k => Array.isArray(k) ? k.map((v, i) => i === 1 ? -num(v, 0) : v) : k, S = [1, -1, 1];
    const partes = plano.partes.map(p => {
      const q = { ...p }; for (const n of ["c", "a", "b", "centro", "desde"]) if (Array.isArray(p[n])) q[n] = Array.isArray(p[n][0]) ? p[n].map(y3) : y3(p[n]);
      if (Array.isArray(p.puntos)) q.puntos = p.puntos.map(y3); if (Array.isArray(p.agujeros)) q.agujeros = p.agujeros.map(h => Array.isArray(h) && Array.isArray(h[0]) ? h.map(y3) : y3(h));
      if (Array.isArray(p.secciones)) { const j = p.eje === "y" ? 0 : p.eje === "z" ? 2 : 1; q.secciones = p.secciones.map(k => Array.isArray(k) ? k.map((v, i) => i === j ? -num(v, 0) : v) : k); }
      if (Array.isArray(p.perfil)) q.perfil = p.perfil.map(k => Array.isArray(k) ? [-num(k[0], 0), k[1]] : k);
      const vuelta = A => A.map((v, i) => v * S[i / 3 | 0] * S[i % 3]); if (Array.isArray(p.rot)) q.rot = p.rot.length === 9 ? vuelta(p.rot) : [-num(p.rot[0], 0), num(p.rot[1], 0), -num(p.rot[2], 0)]; else if (p.rot) q.rot = -num(p.rot, 0); if (p.inclina) q.inclina = -num(p.inclina, 0);
      if (p.repite) q.repite = { ...p.repite, ...(p.repite.paso && { paso: y3(p.repite.paso) }), ...(Array.isArray(p.repite.camino) && { camino: p.repite.camino.map(y3) }) };
      if (p.radial) { const e = p.radial.eje || "z", c = Array.isArray(p.radial.c) ? p.radial.c.map(v => num(v, 0)) : [0, 0]; q.radial = { ...p.radial, c: e === "y" ? c : e === "x" ? [-c[0], c[1]] : [c[0], -c[1]], arco: num(p.radial.arco, 360) * (e === "y" ? 1 : -1) }; }
      if (Array.isArray(p.capas)) q.capas = p.capas.map(c => c && (c.eje || "y") === "y" ? { ...c, ...(c.de !== undefined && { de: -num(c.de, 0) }), ...(c.a !== undefined && { a: -num(c.a, 0) }) } : c);
      if (Array.isArray(p.capas)) q.capas = q.capas.map(c => c && (Array.isArray(c.puntos) || Array.isArray(c.c)) && (c.eje || "z") !== "y" ? { ...c, ...(Array.isArray(c.puntos) && { puntos: c.puntos.map(y3) }), ...(Array.isArray(c.c) && { c: y3(c.c) }) } : c);      // los dibujos se escriben mirando la cara de frente
      if (Array.isArray(p.capas)) q.capas = q.capas.map(c => c && Array.isArray(c.lado) ? { ...c, lado: y3(c.lado) } : c && Number.isFinite(c.lado) && (c.eje || (/^(dibujo|linea|texto)$/.test(c.tipo) ? "z" : "y")) === "y" ? { ...c, lado: -c.lado } : c);
      if (Array.isArray(p.cara)) q.cara = y3(p.cara); if (p.rodea && typeof p.rodea === "object") q.rodea = { ...p.rodea, ...(p.rodea.eje === "y" && { en: -num(p.rodea.en, 0) }), ...(Array.isArray(p.rodea.inclina) && { inclina: [-num(p.rodea.inclina[0], 0), num(p.rodea.inclina[1], 0), -num(p.rodea.inclina[2], 0)] }) };
      if (p.esparce) { const e = p.esparce; q.esparce = { ...e, alReves: true, ...(Array.isArray(e.lado) && { lado: y3(e.lado) }), ...(Array.isArray(e.hacia) && { hacia: [-num(e.hacia[0], 0), num(e.hacia[1], 0), -num(e.hacia[2], 0)] }), ...(Array.isArray(e.zona) && e.zona.length === 6 && { zona: [e.zona[0], -num(e.zona[4], 1e4), e.zona[2], e.zona[3], -num(e.zona[1], -1e4), e.zona[5]] }) }; }
      if (Array.isArray(p.hacia)) q.hacia = y3(p.hacia); for (const n of ["ejes", "arriba"]) if (Array.isArray(p[n])) q[n] = Array.isArray(p[n][0]) ? p[n].map(vuelta) : vuelta(p[n]);
      if (p.pon) q.pon = { A: vuelta(p.pon.A), t: y3(p.pon.t) }; if (Array.isArray(p.local)) q.local = p.local.map(M => ({ A: vuelta(M.A), t: y3(M.t) }));
      if (p.en) q.en = Array.isArray(p.en) ? p.en.map(M => ({ A: vuelta(M.A), t: y3(M.t) })) : { A: vuelta(p.en.A), t: y3(p.en.t) }; return q;
    });
    const moviles = plano.moviles && Object.fromEntries(Object.entries(plano.moviles).map(([n, m]) => [n, m && Array.isArray(m.pivote) ? { ...m, pivote: y3(m.pivote) } : m]));
    return { ...plano, partes, ...(moviles && { moviles }), ...(plano.esqueleto && { esqueleto: Object.fromEntries(Object.entries(plano.esqueleto).map(([n, p]) => [n, y3(p)])) }) };
  }
  const MIDE_ANCHO = new Set(["neumatico", "texto", "cinta", "mechon"]);
  /** Agranda o encoge un plano entero: todo lo que es una longitud. */
  const SIN_MEDIDA = new Set(["rot", "n", "mechas", "dientes", "vueltas", "cuadrado", "abombado", "aplasta", "inclina", "arco", "cantidad", "ancho", "borde", "fuerza", "rug", "metal", "giro", "A", "alto_cm", "semilla", "varia", "abre", "lado", "hacia", "detalle", "eje", "recto", "cara", "espiral", "cabos", "ejes", "arriba", "conj"]);
  function escalar(plano, k) {
    const va = v => typeof v === "number" ? v * k : Array.isArray(v) ? v.map(va) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([n, x]) => [n, SIN_MEDIDA.has(n) || (n === "rodea" && typeof x === "number") || (n === "en" && typeof x === "number" && !/^[xyz]$/.test(v.eje)) || (v.eje === "largo" && (n === "de" || n === "a")) ? x : va(x)])) : v;
    const partes = plano.partes.map(p => { const q = va(p); if (p && MIDE_ANCHO.has(p.tipo) && Number.isFinite(p.ancho)) q.ancho = p.ancho * k; return q; });      // en estas, «ancho» es una medida
    return { ...plano, partes, ...(plano.moviles && { moviles: va(plano.moviles) }), ...(plano.esqueleto && { esqueleto: va(plano.esqueleto) }), ...(plano.ejeX !== undefined && { ejeX: plano.ejeX * k }), ...(plano.ejeZ !== undefined && { ejeZ: plano.ejeZ * k }) };
  }

  /** Malla de una copia, ya en su sitio, con las caras hacia fuera. */
  function mallaDe(parte, e, cache) {
    if (!parte.una.malla) return null;
    let m = cache && cache.get(parte.de); if (!m) { m = soldar(parte.una.malla(e)); if (cache) cache.set(parte.de, m); }
    const { A, t } = parte, P = m.pos, pos = new Float32Array(P.length), det = A[0] * (A[4] * A[8] - A[5] * A[7]) - A[1] * (A[3] * A[8] - A[5] * A[6]) + A[2] * (A[3] * A[7] - A[4] * A[6]), tri = Uint32Array.from(m.tri);
    for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; pos[i] = A[0] * x + A[1] * y + A[2] * z + t[0]; pos[i + 1] = A[3] * x + A[4] * y + A[5] * z + t[1]; pos[i + 2] = A[6] * x + A[7] * y + A[8] * z + t[2]; }
    if (det < 0) for (let i = 0; i < tri.length; i += 3) { const x = tri[i]; tri[i] = tri[i + 1]; tri[i + 1] = x; }
    return { pos, tri };
  }

  /** ¿Sube siempre el perfil de un torno? «»: sí. «pared»: va por fuera y vuelve por dentro (tazas, aros, arandelas). «vuelta»: se dobla sobre sí mismo, pero es macizo (el ala caída de un sombrero). */
  function vaYvuelve(P) {
    if (P.length < 4) return ""; let sube = 0, baja = 0, largo = 0; for (let i = 1; i < P.length; i++) { const d = P[i][1] - P[i - 1][1]; if (d > 0) sube += d; else baja -= d; largo += hip(P[i][0] - P[i - 1][0], d); }
    const alto = Math.max(...P.map(k => k[1])) - Math.min(...P.map(k => k[1])), a = P[0], b = P[P.length - 1], n = P.length;
    if (Math.min(sube, baja) < Math.max(1.5, alto * .06)) return a[0] > 1 && b[0] > 1 && Math.abs(a[0] - b[0]) < 1 && Math.abs(a[1] - P[1][1]) < .5 && Math.abs(b[1] - P[n - 2][1]) < .5 && P[1][0] > a[0] + 1 && P[n - 2][0] > b[0] + 1 ? "pared" : "";      // un aro al que le falta la cara de dentro
    return P.slice(1, -1).some(k => k[0] < 1) || (a[0] > 1 && b[0] > 1 && hip(a[0] - b[0], a[1] - b[1]) < largo * .3) ? "pared" : "vuelta";
  }
  /** Radio de un perfil de torno a una altura, con su misma curva suave: para colocar cosas alrededor. */
  function radioEn(perfil, y) {
    const P = (Array.isArray(perfil) ? perfil : []).map(k => [Math.max(0, num(k && k[1], 0)), num(k && k[0], 0)]), va = vaYvuelve(P); if (!va) P.sort((a, b) => a[1] - b[1]); const L = refinar(P, false, 38, 2.5, 2); if (!L.length) return 0;
    if (va) { const ys = L.map(k => k[1]); y = lim(y, Math.min(...ys), Math.max(...ys)); let m = 0; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], d = b[1] - a[1]; if (y >= Math.min(a[1], b[1]) && y <= Math.max(a[1], b[1])) m = Math.max(m, Math.abs(d) < 1e-6 ? Math.max(a[0], b[0]) : a[0] + (b[0] - a[0]) * (y - a[1]) / d); } return m; }      // por fuera
    if (y <= L[0][1]) return L[0][0]; for (let i = 1; i < L.length; i++) if (y <= L[i][1]) { const a = L[i - 1], b = L[i]; return Math.max(0, a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1] || 1)); } return L[L.length - 1][0];
  }
  /** ¿Esta pieza se llama así? «escalón» vale también por «escalón 1», «escalón 2»… */
  const seLlama = (nombre, n) => { const a = String(nombre || "").trim().toLowerCase(), b = String(n || "").trim().toLowerCase(); return a === b || (!!b && a.startsWith(b + " ") && /^[\d\s.,-]+$/.test(a.slice(b.length + 1))); };

  return { ruido, trazosDe, aLineas, contorno, forma, mechon, cenir, lazo, copiar, radioEn, seLlama, determinante, leerPartes, darVuelta, escalar, mallaDe, soldar, matriz, lleva, por, refinar, orejas, medirCara, lados, leerColor, limpiaMaterial, num, lim, unit, cruz };
}
if (typeof module !== "undefined") module.exports = crearFormas;
