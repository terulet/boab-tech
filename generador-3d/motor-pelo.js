/**
 * Pelo y barba de una cabeza realista, hebra a hebra: mechones que caminan pegados a la cabeza y se rizan, encima del volumen que ya lleva el color de la foto.
 * Cada hebra toma su color del sitio del que nace, así que no gasta textura. Recibe crearFormas(). Sin librerías.
 */
function crearPelo(F) {
  "use strict";
  const { lim, num } = F, hip = Math.hypot, paso = (a, b, v) => lim((v - a) / (b - a), 0, 1);
  /**
   * s: el modelo recién acabado (pos con la y hacia arriba). partes: las piezas. n: cuántas hebras de pelo caben.
   * Devuelve { pos, nor, uv, tan, idx, raiz } (raiz: el vértice del modelo del que sale cada uno) o null si no hay pelo que poner.
   */
  function hebras(s, partes, n) {
    const cab = partes.find(p => p.una && p.una.rostro && !p.resta), pelo = partes.find(p => p.def && p.def.tipo === "peinado" && !p.resta), m = cab && cab.una.rostro; if (!m || !s.pz || !(n > 0)) return null;
    let semilla = 7; const azar = () => { semilla = semilla + 0x6D2B79F5 | 0; let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, entre = (a, b) => a + (b - a) * azar(), campana = () => (azar() + azar() + azar() - 1.5) * 1.15;
    const { A, t: t0 } = cab, mm = m.k, suyo = (x, y, z) => { x -= t0[0]; y -= t0[1]; z -= t0[2]; return m.a(A[0] * x + A[3] * y + A[6] * z, A[1] * x + A[4] * y + A[7] * z, A[2] * x + A[5] * y + A[8] * z); }, rumbo = (x, y, z) => F.lleva(A, x * m.c - y * m.s, x * m.s + y * m.c, z);      // de la anatomía al plano, solo la dirección
    const P = s.pos, sal = { pos: [], nor: [], uv: [], tan: [], idx: [], raiz: [] }, unit = v => { const l = hip(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    /** Reparte n puntos por la piel de una pieza, donde vale(anatomía, normal) dé más que un azar. */
    const sembrar = (orden, n, vale) => {
      const T = [], S = []; let a = 0; for (let i = 0; i < s.idx.length; i += 3) { const p = s.idx[i] * 3, q = s.idx[i + 1] * 3, r = s.idx[i + 2] * 3; if (s.pz[p / 3] !== orden || s.pz[q / 3] !== orden || s.pz[r / 3] !== orden) continue; a += hip(...F.cruz([P[q] - P[p], P[q + 1] - P[p + 1], P[q + 2] - P[p + 2]], [P[r] - P[p], P[r + 1] - P[p + 1], P[r + 2] - P[p + 2]])); T.push(i); S.push(a); } const L = []; if (!T.length) return L;
      for (let v = 0; v < n * 6 && L.length < n; v++) { const w = azar() * a; let lo = 0, hi = S.length - 1; while (lo < hi) { const k = lo + hi >> 1; S[k] < w ? lo = k + 1 : hi = k; } const V = [0, 1, 2].map(k => s.idx[T[lo] + k]); let u = azar(), b = azar(); if (u + b > 1) { u = 1 - u; b = 1 - b; } const B = [1 - u - b, u, b], x = [0, 1, 2].map(e => (P[V[0] * 3 + e] * B[0] + P[V[1] * 3 + e] * B[1] + P[V[2] * 3 + e] * B[2]) * (e === 1 ? -1 : 1)), N = unit([0, 1, 2].map(e => (s.nor[V[0] * 3 + e] * B[0] + s.nor[V[1] * 3 + e] * B[1] + s.nor[V[2] * 3 + e] * B[2]) * (e === 1 ? -1 : 1))), an = suyo(...x), k = vale(an, N, x); if (!(k > azar())) continue; const j = B[0] > B[1] && B[0] > B[2] ? 0 : B[1] > B[2] ? 1 : 2; L.push({ x, an, N, v: V[j], uv: [0, 1].map(e => s.uv[V[0] * 2 + e] * B[0] + s.uv[V[1] * 2 + e] * B[1] + s.uv[V[2] * 2 + e] * B[2]) }); }
      return L;
    };
    // el color de cada hebra sale del sitio donde nace; si ahí la foto enseña piel o una sombra, de otro que sí sea pelo
    const tono = uv => { const o = (Math.min(s.th - 1, uv[1] * s.th | 0) * s.tw + Math.min(s.tw - 1, uv[0] * s.tw | 0)) * 4; return [s.tex[o], s.tex[o + 1], s.tex[o + 2]]; }, luz = c => c[0] * .3 + c[1] * .59 + c[2] * .11, medio = (L, f) => { const S = L.map(f).sort((a, b) => a - b); return S[S.length >> 1] || 0; };
    const colorear = (R, de, otra, claras) => { if (de.length < 20) return; const L = de.map(r => ({ uv: r.uv, c: tono(r.uv) })), l = medio(L, x => luz(x.c)), a = medio(L, x => x.c[0] - x.c[2]), vale = c => Math.abs(c[0] - c[2] - a) < 14 && luz(c) > l * .72 && luz(c) < l * 1.5 + 20, buenas = L.filter(x => vale(x.c)); if (!buenas.length) return; const gris = c => luz(c) - 2 * Math.abs(c[0] - c[2]); buenas.sort((x, y) => gris(x.c) - gris(y.c)); for (const r of R) if (otra(r) || !vale(tono(r.uv))) r.uv = buenas[Math.min(.999, azar() ** claras) * buenas.length | 0].uv; };      // más de las claras: entre hebra y hebra ya hay sombra
    /** Un mechón: camina por la superficie de la pieza p. o: { largo, alto, riza, vueltas, peina, cae, desde } en milímetros. Devuelve sus puntos y hacia dónde mira la piel en cada uno. */
    const camino = (p, x0, o, nod) => {
      const Q = [], NN = [], gira = azar() < .5 ? -1 : 1, fase = azar() * 6.283, am = o.riza * entre(.6, 1.35), vu = o.vueltas * entre(.7, 1.35), L = o.largo * entre(.75, 1.2), des = [campana(), campana(), campana()].map(v => v * .5), pe = hip(...o.peina), e = 2.5 * mm; let x = x0.slice();
      for (let j = 0; j < nod; j++) {
        const s = j / (nod - 1), h = p.d(...x), N = unit([p.d(x[0] + e, x[1], x[2]) - p.d(x[0] - e, x[1], x[2]), p.d(x[0], x[1] + e, x[2]) - p.d(x[0], x[1] - e, x[2]), p.d(x[0], x[1], x[2] + e) - p.d(x[0], x[1], x[2] - e)]), an = suyo(...x), f0 = unit([an[0] - o.desde[0], an[1] - o.desde[1], an[2] - o.desde[2]]); let f = rumbo(...[0, 1, 2].map(i => f0[i] * .9 * (1 - pe) + o.peina[i] + des[i] + (i === 1 ? o.cae * (1 - pe) : 0))); const q = punto(f, N); f = unit(f.map((v, i) => v - N[i] * q));
        const b = F.cruz(N, f), a = fase + gira * 6.283 * vu * s, r = am * Math.min(1, s * 2.2) * mm, alto = (o.alto * Math.sin(Math.min(1, s * 1.5) * 1.571) - 1.5 * (1 - s)) * mm - h + (s ? (Math.cos(a) * .75 + .45) * r : 0), c = Math.sin(a) * r; Q.push([0, 1, 2].map(i => x[i] + N[i] * alto + b[i] * c)); NN.push(N); x = x.map((v, i) => v - N[i] * h * .8 + f[i] * L * mm / (nod - 1));
      } return { Q, NN };
    };
    /** Las hebras de cada mechón, juntándose hacia la punta. */
    const peinar = (p, R, nod, cada, medidas, junta, r0, r1, sobra, capas) => {      // cada hebra es una cinta fina que mira hacia fuera, a distinta altura que sus vecinas
      const g = Math.max(1, Math.round(R.length / cada)), jefes = R.slice(0, g).map(r => ({ r, c: camino(p, r.x, medidas(r.an), nod) }));
      for (const r of R) {
        let J = jefes[0], d = Infinity; for (const j of jefes) { const k = (j.r.x[0] - r.x[0]) ** 2 + (j.r.x[1] - r.x[1]) ** 2 + (j.r.x[2] - r.x[2]) ** 2; if (k < d) { d = k; J = j; } } const of = r.x.map((v, i) => v - J.r.x[i]), fr = [campana(), campana(), campana()].map(v => v * 1.6 * mm), lr = entre(.8, 1.08), sube = capas * azar() * mm, H = [];
        for (let j = 0; j < nod; j++) { const s = j / (nod - 1), u = Math.min(1, s * lr) * (nod - 1), i = Math.min(nod - 2, u | 0), t = u - i, k = 1 - junta * s ** .8; H.push([0, 1, 2].map(e => J.c.Q[i][e] * (1 - t) + J.c.Q[i + 1][e] * t + of[e] * k + fr[e] * s + J.c.NN[i][e] * sube * Math.min(1, s * 2.5))); }
        if (sobra(H)) continue; const b0 = sal.pos.length / 3, gordo = entre(.6, 1.4) * mm;
        for (let j = 0; j < nod; j++) { const a = H[Math.max(0, j - 1)], b = H[Math.min(nod - 1, j + 1)], D = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), N = J.c.NN[j], X = unit(F.cruz(D, N)), Y = F.cruz(X, D), s = j / (nod - 1), rr = ((1 - s) ** .7 * (r0 - r1) + r1) * gordo; for (const k of [-1, 1]) { const q = X.map(v => v * k), M = unit(q.map((v, e) => v * .45 + Y[e] * .9)); sal.pos.push(H[j][0] + q[0] * rr, -(H[j][1] + q[1] * rr), H[j][2] + q[2] * rr); sal.nor.push(M[0], -M[1], M[2]); const l = punto(D, M), T = unit(D.map((v, e) => v - M[e] * l)); sal.tan.push(T[0], -T[1], T[2], 1); sal.uv.push(...r.uv); sal.raiz.push(r.v); } }
        for (let j = 0; j < nod - 1; j++) { const a = b0 + j * 2, Q = [a, a + 1, a + 2].map(i => sal.pos.slice(i * 3, i * 3 + 3)), u = F.cruz(Q[1].map((v, e) => v - Q[0][e]), Q[2].map((v, e) => v - Q[0][e])), n = sal.nor.slice(a * 3, a * 3 + 3); if (punto(u, n) > 0) sal.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else sal.idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      }
    };
    if (pelo) {
      const q = pelo.def, rizo = lim(num(q.rizo, .3), 0, 1), grueso = lim((Number.isFinite(q.alto) ? m.oy + m.T - q.alto : 12 * mm) / mm, 2, 60), corto = .62 + .4 * lim(grueso / 14, .3, 1.6);
      const R = sembrar(pelo.orden, n * 3 | 0, (a, N) => { const c = rumbo(a[0], a[1] + 20, a[2] + 5); return punto(unit(c), N) > .05 ? 1 : 0; });
      const ve = r => r.N[2] > .45 && r.an[2] > 10, vistos = R.filter(ve); colorear(R, vistos.length > 60 ? vistos : R, () => vistos.length > 60, .22);      // por detrás, con los mismos tonos que enseña la foto
      peinar(pelo, R, 8, 15, a => { const [x, y, z] = a, arriba = paso(-13, -48, y), nuca = z < -10 ? paso(25, 70, y) : 0, pat = z > 0 ? paso(-15, 15, y) : 0, k = paso(0, 25, z) * .95, lado = paso(-62, -42, y), p = unit([(Math.sign(x + .1) * .75 + x / 200) * (1 - .8 * lado), -.35 + 1.15 * lado, -.6]); return { largo: (27 + 14 * arriba - 10 * nuca - 12 * pat) * corto, alto: (1 + 3 * rizo) * (1 - .6 * Math.max(nuca, pat)) * Math.min(1, grueso / 8), riza: 8 * rizo * (.55 + .45 * arriba) * (1 - .6 * Math.max(nuca, pat)) * Math.min(1, grueso / 8), vueltas: .25 + 1.5 * rizo, cae: .55, peina: p.map(v => v * k), desde: [4, -84, -60] }; }, .74, .72, .24,
        H => { let f = 0; for (const h of H) if (pelo.d(...h) > 5 * mm && cab.d(...h) < 5 * mm) f++; return f > 1; }, 3);
    }
    if (m.vello && num(m.barba, 0) > 0) {      // la barba: hebras cortas, sobre todo por los lados, donde la foto no llega
      const R = sembrar(cab.orden, n * 2.5 | 0, ([x, y, z], N) => Math.abs(x) > 67 && z < 12 ? 0 : paso(.4, .95, m.vello(x, y, z)) * paso(135, 112, y) * (1 - .8 * paso(45, 70, z) * paso(118, 105, y))); colorear(R, R.filter(r => r.an[2] > 50 && r.N[2] > .45 && m.vello(...r.an) > .6 && r.an[1] > 62 && r.an[1] < 112), r => r.an[2] < 50 || (r.an[1] > 112 && azar() < .5), .45);
      peinar(cab, R, 3, 6, () => ({ largo: 4 + .7 * m.barba, alto: 1.4 + .12 * m.barba, riza: .5, vueltas: .5, cae: 1.3, peina: [0, 0, 0], desde: [0, 0, 74] }), .3, .34, .12, H => H.some(h => { const a = suyo(...h); return hip(a[0] / (m.comisura + 1), (a[1] - 72) / 6) < 1; }), 1);
    }
    return sal.idx.length ? { ...sal, pos: Float32Array.from(sal.pos), nor: Float32Array.from(sal.nor), tan: Float32Array.from(sal.tan) } : null;
  }
  /** Mete las hebras en el modelo ya terminado, en el mismo grupo que la cabeza, con sus huesos. */
  function juntar(m, H) {
    const nv = m.pos.length / 3, pega = (a, b, T) => { const r = new T(a.length + b.length); r.set(a); r.set(b, a.length); return r; }, copia = (a, k) => { const r = new a.constructor(H.raiz.length * k); H.raiz.forEach((v, i) => { for (let e = 0; e < k; e++) r[i * k + e] = a[v * k + e]; }); return pega(a, r, a.constructor); };
    const orden = m.pz[H.raiz[0]], t = m.idx.findIndex(v => m.pz[v] === orden), g = m.grupos.find(g => t >= g.desde && t < g.desde + g.n) || m.grupos[0], fin = g.desde + g.n, idx = new Uint32Array(m.idx.length + H.idx.length); idx.set(m.idx.subarray(0, fin)); idx.set(H.idx.map(v => v + nv), fin); idx.set(m.idx.subarray(fin), fin + H.idx.length);
    return { ...m, pos: pega(m.pos, H.pos, Float32Array), nor: pega(m.nor, H.nor, Float32Array), tan: pega(m.tan, H.tan, Float32Array), uv: pega(m.uv, H.uv, Float32Array), idx, pz: copia(m.pz, 1), ...(m.hj && { hj: copia(m.hj, 4), hw: copia(m.hw, 4) }), grupos: m.grupos.map(x => x === g ? { ...x, n: x.n + H.idx.length } : x.desde >= fin ? { ...x, desde: x.desde + H.idx.length } : x) };
  }
  return { hebras, juntar };
}
if (typeof module !== "undefined") module.exports = crearPelo;
