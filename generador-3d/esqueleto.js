/**
 * El esqueleto de personajes y animales: huesos con los nombres que usa Unity, cuánto tira cada hueso de cada punto
 * de la piel y animaciones hechas con fórmulas. Sin librerías: es una sola función para el Worker, la página o Node.
 *
 * Articulaciones (J), con la y hacia ARRIBA: cadera, pecho, cuello, cabeza (base del cráneo), coronilla y, por cada lado
 * (D: x mayor, I: x menor), hombro, codo, muneca, mano, ingle, rodilla, tobillo, punta. Opcional: cola1, cola2, cola3.
 */
function crearEsqueleto() {
  "use strict";
  const lim = (v, a, b) => v < a ? a : v > b ? b : v, TAU = 2 * Math.PI, U = [0, 1, 0];
  const mas = (a, b, k = 1) => a.map((x, e) => x + b[e] * k), menos = (a, b) => a.map((x, e) => x - b[e]), por = (a, k) => a.map(x => x * k), largo = a => Math.hypot(...a), unit = a => por(a, 1 / (largo(a) || 1)), punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], entre = (a, b, t) => a.map((x, e) => x + (b[e] - x) * t);

  /* ───── Huesos ───── */

  /** De las articulaciones a la lista de huesos { nombre, rol, lado, padre, pos, fin, tramos }. null si no llega para un esqueleto. */
  function huesos(J, suelo) {
    const v = n => Array.isArray(J[n]) && J[n].length === 3 && J[n].every(Number.isFinite) ? J[n] : null; let cadera = v("cadera"), cuello = v("cuello"), cabeza = v("cabeza"), pecho = v("pecho"), alto = v("coronilla");
    cabeza ||= cuello && alto && entre(cuello, alto, .25); cuello ||= cabeza && pecho && entre(pecho, cabeza, .8); if (!cadera || !cuello || !cabeza) return null; pecho ||= entre(cadera, cuello, .55); alto ||= mas(cabeza, menos(cabeza, cuello), 2);
    const talla0 = largo(menos(alto, cadera)); const lados = ["D", "I"].map(s => { const q = n => v(n + s), r = { hombro: q("hombro"), codo: q("codo"), muneca: q("muneca"), mano: q("mano"), ingle: q("ingle"), rodilla: q("rodilla"), tobillo: q("tobillo"), punta: q("punta") }; if (r.codo && r.muneca && !r.mano) r.mano = mas(r.muneca, menos(r.muneca, r.codo), .35); return r; });
    const brazos = lados.some(l => l.hombro && l.codo && l.muneca), piernas = lados.some(l => l.ingle && l.rodilla && l.tobillo); if (!brazos && !piernas) return null;
    // hacia dónde mira: en las patas, hacia la cabeza; de pie, hacia las puntas de los pies
    const tronco = menos(cuello, cadera), cuatro = brazos && piernas && Math.hypot(tronco[0], tronco[2]) > Math.abs(tronco[1]) * 1.2; let F = [0, 0, 0]; if (cuatro) F = [tronco[0], 0, tronco[2]]; else for (const l of lados) if (l.tobillo && l.punta) F = mas(F, [l.punta[0] - l.tobillo[0], 0, l.punta[2] - l.tobillo[2]]);
    F = largo(F) < 1e-3 ? [0, 0, 1] : unit(F); if (!cuatro) { const a = lados[0].hombro || lados[0].ingle, b = lados[1].hombro || lados[1].ingle; if (a && b) { const d = [a[0] - b[0], 0, a[2] - b[2]], n = unit(cruz(d, U)); if (largo(d) > 1e-3) F = punto(n, F) < 0 ? por(n, -1) : n; } }
    const L = cruz(U, F), H = [], pon = (nombre, rol, lado, padre, pos, fin, tramos = []) => H.push({ nombre, rol, lado, padre, pos, fin, tramos: [[pos, fin], ...tramos] }) - 1;
    const c0 = entre(cadera, pecho, .3), raiz = pon("Hips", "cadera", -1, -1, cadera, c0, lados.filter(l => l.ingle).map(l => [cadera, l.ingle])), col = pon("Spine", "columna", -1, raiz, c0, pecho), pec = pon("Chest", "pecho", -1, col, pecho, cuello, lados.filter(l => l.hombro).map(l => [entre(pecho, cuello, .75), entre(cuello, l.hombro, .8)])), cu = pon("Neck", "cuello", -1, pec, cuello, cabeza); pon("Head", "cabeza", -1, cu, cabeza, alto);
    const orden = lados.map(l => ({ ...l, izq: punto(menos(l.hombro || l.ingle || cadera, cadera), L) > 0 })).sort((a, b) => b.izq - a.izq);
    orden.forEach((l, i) => {
      const s = i ? "Right" : "Left"; if (l.hombro && l.codo && l.muneca) { const a = pon(s + "UpperArm", "brazo", i, pec, l.hombro, l.codo), b = pon(s + "LowerArm", "antebrazo", i, a, l.codo, l.muneca); pon(s + "Hand", "mano", i, b, l.muneca, l.mano); }
      if (l.ingle && l.rodilla && l.tobillo) { const a = pon(s + "UpperLeg", "muslo", i, raiz, l.ingle, l.rodilla), b = pon(s + "LowerLeg", "pierna", i, a, l.rodilla, l.tobillo); pon(s + "Foot", "pie", i, b, l.tobillo, l.punta || mas(l.tobillo, F, largo(menos(l.tobillo, l.rodilla)) * .35)); }
    });
    let p = raiz; const cola = ["cola1", "cola2", "cola3", "cola4"].map(v).filter(Boolean); cola.forEach((c, i) => { if (i + 1 < cola.length || !i) p = pon("Tail" + (i + 1), "cola", i, p, c, cola[i + 1] || mas(c, menos(c, cadera), .8)); });
    if (suelo) pon("Root", "raiz", -1, -1, [cadera[0], 0, cadera[2]], [cadera[0], talla0 * .1, cadera[2]]);      // para lo que no se mueve con él: una peana, el terreno
    H.frente = F; H.izquierda = L; H.cuatro = cuatro; return H;
  }

  /* ───── Pesos ───── */

  const aTramo = (x, y, z, a, b) => { const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], X = x - a[0], Y = y - a[1], Z = z - a[2], t = lim((X * e[0] + Y * e[1] + Z * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2 || 1), 0, 1); return Math.hypot(X - e[0] * t, Y - e[1] * t, Z - e[2] * t); };
  const aHueso = (h, x, y, z) => { let m = 1e9; for (const [a, b] of h.tramos) m = Math.min(m, aTramo(x, y, z, a, b)); return m; };
  /**
   * Reparte la piel entre los huesos. piezas: [{ d(x,y,z), caja }] en los mismos ejes que P. Cada pieza sigue a los huesos
   * que lleva dentro; las que no llevan ninguno (un casco, una mochila, una espada) van fijas a lo que tocan.
   */
  function pesar(P, T, piezas, H) {
    const n = P.length / 3, nh = H.length, W = new Float32Array(n * nh), de = new Int32Array(n), talla = largo(menos(H[4].fin, H[0].pos)) || 100;
    const cajas = piezas.map(p => p.caja), lejos = (c, x, y, z) => Math.max(c[0] - x, x - c[3], c[1] - y, y - c[4], c[2] - z, z - c[5]);
    // qué pieza manda en cada punto: la que tiene su superficie más cerca
    for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; let m = 1e9, k = 0; for (let j = 0; j < piezas.length; j++) { if (lejos(cajas[j], x, y, z) > m) continue; const d = Math.abs(piezas[j].d(x, y, z)); if (d < m) { m = d; k = j; } } de[i] = k; }
    // cuánto de cada hueso lleva dentro cada pieza: manda en ella si ninguna otra lo lleva mucho mejor
    const vivos = H.map((h, b) => b).filter(b => H[b].rol !== "raiz"), raiz = H.findIndex(h => h.rol === "raiz");
    const lleno = piezas.map(p => H.map((h, b) => { if (p.quieta || b === raiz) return 0; let s = 0, t = 0; for (const [a, c] of h.tramos) { const l = largo(menos(c, a)) || 1e-3; for (let i = 0; i < 12; i++) { t += l; const r = entre(a, c, (i + .5) / 12); if (lejos(p.caja, ...r) < 1 && p.d(...r) < 1) s += l; } } return s / t; }));
    for (const b of vivos) { const h = H[b]; if (Math.max(...lleno.map(l => l[b])) > .15) continue; let m = talla * .12, k = -1; piezas.forEach((p, j) => { if (p.quieta) return; let s = 0; for (let i = 0; i < 6; i++) s += Math.max(0, p.d(...entre(h.pos, h.fin, (i + .5) / 6))) / 6; if (s < m) { m = s; k = j; } }); if (k >= 0) lleno[k][b] = 1; }
    const tope = H.map((_, b) => Math.max(...lleno.map(l => l[b]))), dentro = lleno.map(l => vivos.filter(b => l[b] > .1 && l[b] >= tope[b] * .6));
    const pesos = (x, y, z, L) => { const r = L.map(b => 1 / (aHueso(H[b], x, y, z) + talla * .006) ** 5), s = r.reduce((a, b) => a + b, 0); return r.map(v => v / s); };
    const porPieza = piezas.map(() => []); for (let i = 0; i < n; i++) porPieza[de[i]].push(i); const bulto = piezas.map(p => (p.caja[3] - p.caja[0]) * (p.caja[4] - p.caja[1]) * (p.caja[5] - p.caja[2])), hecha = new Uint8Array(piezas.length);
    /** Lo que pesa cada hueso en un punto de una pieza ya resuelta. */
    const enPieza = (k, x, y, z) => { const w = new Float32Array(nh); if (dentro[k].length) { pesos(x, y, z, dentro[k]).forEach((v, q) => { w[dentro[k][q]] = v; }); return w; } const V = porPieza[k]; let m = 1e18, c = V[0]; for (let q = 0, s = Math.max(1, V.length / 700 | 0); q < V.length; q += s) { const i = V[q], d = (P[i * 3] - x) ** 2 + (P[i * 3 + 1] - y) ** 2 + (P[i * 3 + 2] - z) ** 2; if (d < m) { m = d; c = i; } } for (let b = 0; b < nh; b++) w[b] = W[c * nh + b]; return w; };
    // lo que no lleva hueso cuelga de lo que toca, y puede ser otra pieza sin hueso (el botón de una capa, la joya de un cinturón). Se tira
    // primero del enlace más fuerte: así el escudo sigue al asa y el asa a la mano, aunque el escudo roce también la pierna
    const cerca = talla * .035, todas = (j, w) => { for (const i of porPieza[j]) W.set(w, i * nh); }, sin = [], roza = new Map(), quien = piezas.map(() => []), une = new Map();
    piezas.forEach((p, j) => {
      const V = porPieza[j]; if (!V.length) return; if (p.quieta && raiz >= 0) { const w = new Float32Array(nh); w[raiz] = 1; hecha[j] = 2; todas(j, w); } else if (dentro[j].length) { hecha[j] = 1; for (const i of V) W.set(enPieza(j, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), i * nh); } else sin.push(j);
    });
    const muestras = new Map(sin.map(j => { const V = porPieza[j]; return [j, V.filter((_, q) => q % Math.max(1, V.length / 140 | 0) === 0).map(i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]])]; }));
    for (const j of sin) { const S = muestras.get(j), B = cajas[j], L = []; piezas.forEach((p, k) => { if (k === j || hecha[k] === 2 || !porPieza[k].length) return; const A = cajas[k]; if (A[0] - cerca > B[3] || B[0] - cerca > A[3] || A[1] - cerca > B[4] || B[1] - cerca > A[4] || A[2] - cerca > B[5] || B[2] - cerca > A[5]) return; let s = 0, m = cerca, c = null; for (const q of S) { if (lejos(A, ...q) > cerca) continue; const d = Math.max(0, p.d(...q)); if (d < cerca) s += 1 - d / cerca; if (d < m) { m = d; c = q; } } if (c) { L.push([k, s / S.length, c]); quien[k].push(j); } }); roza.set(j, L); }
    const enMano = (k, q) => { const w = enPieza(k, ...q); let b = 0; for (let i = 1; i < nh; i++) if (w[i] > w[b]) b = i; return H[b].rol === "mano"; };
    const tira = k => { for (const j of quien[k]) if (!hecha[j]) { const [, s, q] = roza.get(j).find(l => l[0] === k), v = s * (enMano(k, q) ? 2.5 : 1); if (!une.has(j) || v > une.get(j)[0]) une.set(j, [v, k]); } };
    const cuelga = (j, amo) => {
      const f = piezas[amo].d, S = muestras.get(j), D = S.map(q => [Math.max(0, f(...q)), q]).sort((a, b) => a[0] - b[0]), juntos = D.filter(d => d[0] < cerca); hecha[j] = 1;
      // muy pegada (un cinturón, una manga): cada punto sigue al de debajo. Si no (una espada, una capa), va rígida desde donde se sujeta
      if (juntos.length > S.length * .6 && bulto[amo] > bulto[j] * .5) { for (const i of porPieza[j]) W.set(enPieza(amo, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), i * nh); return; }
      let K = (juntos.length > 2 ? juntos : D.slice(0, Math.max(3, Math.ceil(S.length * .12)))).map(d => d[1]); const y0 = piezas[j].caja[1], alto = piezas[j].caja[4] - y0, arriba = Math.max(...K.map(q => q[1])); if (alto > talla * .2 && arriba > y0 + alto * .7) K = K.filter(q => q[1] > arriba - alto * .18);      // lo que cuelga se sujeta por arriba
      const w = new Float32Array(nh); for (const q of K) enPieza(amo, ...q).forEach((v, b) => { w[b] += v; }); const m = Math.max(...w); let s = 0; for (let b = 0; b < nh; b++) { if (w[b] < m * .3) w[b] = 0; s += w[b]; } for (let b = 0; b < nh; b++) w[b] /= s; todas(j, w);
    };
    piezas.forEach((_, k) => { if (hecha[k] === 1) tira(k); });
    for (let falta = sin.length; falta > 0; falta--) {
      let j = -1, amo = -1, v = 0; for (const [i, [s, k]] of une) if (s > v) { v = s; j = i; amo = k; }
      if (j < 0) { let m = 1e9; for (const i of sin) if (!hecha[i]) piezas.forEach((p, k) => { if (hecha[k] !== 1 || !dentro[k].length || !porPieza[k].length) return; const S = muestras.get(i); let s = 1e9; for (let q = 0; q < S.length; q += 4) s = Math.min(s, Math.max(0, p.d(...S[q]))); if (s < m) { m = s; j = i; amo = k; } }); }
      if (j < 0) { const w = new Float32Array(nh); w[0] = 1; for (const i of sin) if (!hecha[i]) todas(i, w); break; }
      une.delete(j); cuelga(j, amo); tira(j);
    }
    /** Qué se suelta del cuerpo en una postura. Dos piezas que se tocaban siguen juntas si algún punto de contacto se mueve igual con las dos. */
    let roces = null; const separa = posturas => {
      if (!roces) { roces = []; for (let j = 0; j < piezas.length; j++) { const V = porPieza[j]; if (!V.length || piezas[j].quieta) continue; const S = V.filter((_, q) => q % Math.max(1, V.length / 90 | 0) === 0).map(i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]); piezas.forEach((p, k) => { if (k === j || p.quieta || !porPieza[k].length || cajas[k].some((v, e) => e < 3 ? v - 2 > cajas[j][e + 3] : v + 2 < cajas[j][e - 3])) return; const L = S.filter(q => lejos(cajas[k], ...q) < talla * .004 && p.d(...q) < talla * .004).slice(0, 24); if (L.length) roces.push([j, k, L.map(q => [q, enPieza(j, ...q), enPieza(k, ...q)])]); }); } }
      const lleva = (M, w, [x, y, z]) => { const s = [0, 0, 0]; for (let b = 0; b < nh; b++) if (w[b]) for (let e = 0; e < 3; e++) s[e] += w[b] * (M[b * 16 + e] * x + M[b * 16 + 4 + e] * y + M[b * 16 + 8 + e] * z + M[b * 16 + 12 + e]); return s; }, sale = new Map(), tope = talla * .03;
      const grupos = falta => { const r = piezas.map((_, i) => i), f = i => { while (r[i] !== i) i = r[i] = r[r[i]]; return i; }; roces.forEach(([j, k], n) => { if (falta[n] < tope) r[f(j)] = f(k); }); return f; }, quietos = grupos(roces.map(() => 0));
      for (const M of posturas) {
        const falta = roces.map(([, , L]) => Math.min(...L.map(([q, a, b]) => largo(menos(lleva(M, a, q), lleva(M, b, q)))))), f = grupos(falta), peso = new Map(), cuerpo = new Map(); piezas.forEach((_, i) => { if (porPieza[i].length) peso.set(f(i), (peso.get(f(i)) || 0) + bulto[i]); });
        piezas.forEach((_, i) => { if (porPieza[i].length) { const c = quietos(i); if (!cuerpo.has(c) || peso.get(f(i)) > peso.get(cuerpo.get(c))) cuerpo.set(c, f(i)); } });
        const cerca = new Map(); roces.forEach(([j, k], n) => { for (const [a, b] of [[j, k], [k, j]]) { const g = f(a); if (g === f(b) || g === cuerpo.get(quietos(a))) continue; const m = cerca.get(g); if (!m || falta[n] < m[0]) cerca.set(g, [falta[n], a, b]); } });
        for (const [g, [m, a, b]] of cerca) { const v = sale.get(a); if (!v || m > v.falta) sale.set(a, { pieza: a, de: b, falta: m, con: piezas.reduce((s, _, i) => s + (porPieza[i].length && f(i) === g ? 1 : 0), 0) - 1 }); }
      }
      // una hojita suelta no se nota: solo cuenta lo que tiene cierto tamaño
      return [...sale.values()].filter(s => s.con > 2 || Math.max(...[0, 1, 2].map(e => cajas[s.pieza][e + 3] - cajas[s.pieza][e])) > talla * .09).sort((a, b) => b.falta - a.falta);
    };
    // donde dos piezas se funden, el paso de un hueso a otro se suaviza por la superficie
    const llave = new Map(), id = new Int32Array(n), una = []; for (let i = 0; i < n; i++) { const k = `${Math.round(P[i * 3] * 20)},${Math.round(P[i * 3 + 1] * 20)},${Math.round(P[i * 3 + 2] * 20)}`; let q = llave.get(k); if (q === undefined) { llave.set(k, q = una.length); una.push(i); } id[i] = q; }
    const m = una.length, aristas = new Set(); for (let t = 0; t < T.length; t += 3) for (let e = 0; e < 3; e++) { const a = id[T[t + e]], b = id[T[t + (e + 1) % 3]]; if (a !== b) aristas.add(a < b ? a * 4194304 + b : b * 4194304 + a); }
    const A = Int32Array.from([...aristas].flatMap(k => [Math.floor(k / 4194304), k % 4194304])), lg = new Float32Array(A.length / 2); for (let e = 0; e < lg.length; e++) { const a = una[A[e * 2]] * 3, b = una[A[e * 2 + 1]] * 3; lg[e] = 1 / (Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]) + talla * .004); }
    let V = new Float32Array(m * nh); for (let q = 0; q < m; q++) V.set(W.subarray(una[q] * nh, una[q] * nh + nh), q * nh);
    let paso = 0; for (const x of lg) paso += 1 / x; paso = Math.max(1e-3, paso / (lg.length || 1)); const vueltas = Math.round(lim((talla * .03 / paso) ** 2 * 1.5, 4, 40));
    for (let v = 0; v < vueltas; v++) { const N = V.slice(), s = new Float32Array(m).fill(0); let medio = 0; for (const x of lg) medio += x; medio /= lg.length || 1; for (let q = 0; q < m; q++) { s[q] = medio * 2; for (let b = 0; b < nh; b++) N[q * nh + b] = V[q * nh + b] * s[q]; } for (let e = 0; e < lg.length; e++) { const a = A[e * 2], b = A[e * 2 + 1], w = lg[e]; s[a] += w; s[b] += w; for (let k = 0; k < nh; k++) { N[a * nh + k] += V[b * nh + k] * w; N[b * nh + k] += V[a * nh + k] * w; } } for (let q = 0; q < m; q++) for (let b = 0; b < nh; b++) N[q * nh + b] /= s[q]; V = N; }
    const hj = new Uint8Array(n * 4), hw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const o = id[i] * nh, L = []; for (let b = 0; b < nh; b++) if (V[o + b] > .004) L.push([V[o + b], b]); L.sort((a, b) => b[0] - a[0]); const Q = L.slice(0, 4), s = Q.reduce((a, q) => a + q[0], 0) || 1; Q.forEach(([w, b], e) => { hj[i * 4 + e] = b; hw[i * 4 + e] = w / s; }); if (!Q.length) hw[i * 4] = 1; }
    return { hj, hw, separa };
  }

  /* ───── Animaciones ───── */

  const giro = (e, a) => { const s = Math.sin(a / 2); return [e[0] * s, e[1] * s, e[2] * s, Math.cos(a / 2)]; }, NADA = [0, 0, 0, 1];
  /** Primero b y después a. */
  const junta = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const lleva = (q, v) => { const t = por(cruz(q, v), 2); return mas(mas(v, t, q[3]), cruz(q, t)); }, inversa = q => [-q[0], -q[1], -q[2], q[3]];
  /** El giro más corto que lleva la dirección a hasta la b, o solo una parte. */
  const haciaDe = (a, b, parte = 1) => { const c = lim(punto(a, b), -1, 1); let e = cruz(a, b); if (largo(e) < 1e-5) { if (c > 0) return NADA; e = cruz(a, Math.abs(a[0]) < .9 ? [1, 0, 0] : [0, 0, 1]); } return giro(unit(e), Math.acos(c) * parte); };

  /** Las animaciones de un esqueleto: [{ nombre, dura, f(u) }]. f da, para u de 0 a 1, el giro de cada hueso y lo que se mueve la cadera. */
  function animaciones(H) {
    const L = H.izquierda, F = H.frente, de = (rol, lado) => H.findIndex(h => h.rol === rol && (lado === undefined || h.lado === lado)), i = { cadera: 0, columna: 1, pecho: 2, cuello: 3, cabeza: 4 }, sin = Math.sin, cos = Math.cos, max0 = x => Math.max(0, x), dir = b => unit(menos(H[b].fin, H[b].pos));
    const S = [0, 1].map(s => ({ s, fuera: s ? por(L, -1) : L, brazo: de("brazo", s), ante: de("antebrazo", s), mano: de("mano", s), muslo: de("muslo", s), pierna: de("pierna", s), pie: de("pie", s) })), colas = H.map((h, k) => h.rol === "cola" ? k : -1).filter(k => k >= 0);
    const m0 = S.find(x => x.muslo >= 0), pata = m0 ? largo(menos(H[m0.muslo].fin, H[m0.muslo].pos)) + largo(menos(H[m0.pierna].fin, H[m0.pierna].pos)) : largo(menos(H[4].fin, H[0].pos)) * .5, m1 = m0 ? largo(menos(H[m0.muslo].fin, H[m0.muslo].pos)) : 0, m2 = pata - m1;
    const nuevo = () => ({ q: H.map(() => NADA), y: [0, 0, 0] }), pon = (r, b, ...q) => { if (b >= 0) r.q[b] = q.reduce((a, x) => junta(a, x), r.q[b]); }, lat = a => giro(L, a), eje = a => giro(U, a), fr = a => giro(F, a);
    // brazos en cruz o en alto: para andar se bajan
    const baja = S.map(x => { if (x.brazo < 0 || H.cuatro) return NADA; const d = dir(x.brazo), t = unit(mas([0, -1, 0], x.fuera, .2)), a = Math.acos(lim(punto(d, t), -1, 1)); return a > .5 ? haciaDe(d, t, a > 2.3 ? .55 : 1) : NADA; });
    const respira = (r, u, k = 1) => { const a = sin(u * TAU); pon(r, i.columna, lat(-.012 * k * a)); pon(r, i.pecho, lat(-.022 * k * a)); pon(r, i.cabeza, lat(.03 * k * a)); for (const x of S) if (!H.cuatro) pon(r, x.brazo, fr((x.s ? -1 : 1) * .02 * k * (1 + a))); r.y[1] -= pata * .006 * k * (.5 - .5 * cos(u * TAU)); colas.forEach((b, n) => pon(r, b, eje(.16 * k * sin(u * TAU - n * .7)))); };
    /** Una pata: a, cuánto va adelante; c, cuánto dobla la rodilla. */
    const paso = (r, A, B, C, a, c, plano = .75) => { pon(r, A, lat(-a)); pon(r, B, lat(c)); pon(r, C, lat((a - c) * plano)); };
    const M = [];
    M.push({ nombre: "quieto", dura: 3.2, f: u => { const r = nuevo(); respira(r, u); return r; } });
    if (H.cuatro) {
      const patas = [[S[0], 1, 0], [S[0], 0, .25], [S[1], 1, .5], [S[1], 0, .75]], trota = [[S[0], 1, 0], [S[1], 0, 0], [S[1], 1, .5], [S[0], 0, .5]];
      const marcha = (r, u, lista, amp, dobla) => { for (const [x, atras, f] of lista) { const w = (u + f) * TAU, a = amp * sin(w), c = dobla * max0(cos(w)) ** 1.5; atras ? paso(r, x.muslo, x.pierna, x.pie, a, c, .6) : paso(r, x.brazo, x.ante, x.mano, a, c * .8, .6); } };
      M.push({ nombre: "andar", dura: 1.15, f: u => { const r = nuevo(), w = u * TAU; marcha(r, u, patas, .36, .7); r.y[1] = -pata * .02 * (1 - cos(w * 2)); pon(r, i.columna, eje(.04 * sin(w))); pon(r, i.cuello, lat(.05 * sin(w * 2))); colas.forEach((b, n) => pon(r, b, eje(.2 * sin(w - n * .8)))); return r; } });
      M.push({ nombre: "correr", dura: .55, f: u => { const r = nuevo(), w = u * TAU; for (const x of S) { const g = x.s ? .5 : 0; paso(r, x.muslo, x.pierna, x.pie, .72 * sin(w + g), 1.05 * max0(cos(w + g)) ** 1.4, .5); paso(r, x.brazo, x.ante, x.mano, .72 * sin(w + 2.6 + g), .95 * max0(cos(w + 2.6 + g)) ** 1.4, .5); } r.y[1] = pata * (.09 * sin(w - 1) - .03); pon(r, i.cadera, lat(.09 * sin(w))); pon(r, i.columna, lat(-.1 * sin(w))); pon(r, i.cuello, lat(-.1 * sin(w + .6))); colas.forEach((b, n) => pon(r, b, lat(-.25 * sin(w - n * .7)))); return r; } });
      M.push({ nombre: "trotar", dura: .72, f: u => { const r = nuevo(), w = u * TAU; marcha(r, u, trota, .5, 1); r.y[1] = pata * .045 * (Math.abs(sin(w)) - .6); colas.forEach((b, n) => pon(r, b, eje(.15 * sin(w - n * .8)))); return r; } });
      return M;
    }
    const conPiernas = S.some(x => x.muslo >= 0), conBrazos = S.some(x => x.brazo >= 0);
    if (conPiernas) {
      M.push({ nombre: "andar", dura: 1.05, f: u => {
        const r = nuevo(), w = u * TAU; r.y[1] = -pata * .04 * (1 - cos(2 * w)); r.y = mas(r.y, L, pata * .02 * cos(w)); pon(r, i.cadera, eje(-.08 * sin(w)), fr(.03 * cos(w))); pon(r, i.columna, lat(.035), eje(.07 * sin(w))); pon(r, i.pecho, eje(.09 * sin(w))); pon(r, i.cabeza, eje(-.08 * sin(w)), lat(-.03));
        S.forEach((x, k) => { const g = w + x.s * Math.PI; paso(r, x.muslo, x.pierna, x.pie, .46 * sin(g) + .06, .1 + .95 * max0(cos(g)) ** 1.5); pon(r, x.brazo, lat(.42 * sin(g)), baja[k]); pon(r, x.ante, lat(-.22 - .2 * max0(-sin(g)))); }); return r;
      } });
      M.push({ nombre: "correr", dura: .64, f: u => {
        const r = nuevo(), w = u * TAU; r.y[1] = pata * (.1 * Math.abs(sin(w + .5)) - .09); pon(r, i.cadera, lat(.1), eje(-.12 * sin(w))); pon(r, i.columna, lat(.1), eje(.12 * sin(w))); pon(r, i.pecho, lat(.05), eje(.16 * sin(w))); pon(r, i.cabeza, eje(-.16 * sin(w)), lat(-.2));
        S.forEach((x, k) => { const g = w + x.s * Math.PI; paso(r, x.muslo, x.pierna, x.pie, .85 * sin(g) + .28, .3 + 1.55 * max0(cos(g - .3)) ** 1.4, .55); pon(r, x.brazo, lat(.8 * sin(g) + .1), baja[k]); pon(r, x.ante, lat(-1.35)); }); return r;
      } });
    }
    if (conBrazos) M.push({ nombre: "saludar", dura: 1.6, f: u => {
      const r = nuevo(), x = S[1].brazo >= 0 ? S[1] : S[0], sg = x.s ? -1 : 1; respira(r, u * 1, .6); const w = u * TAU * 2, a = dir(x.brazo), Q = haciaDe(a, unit(mas(mas(por(x.fuera, .8), U, .5), F, .2))); r.q[x.brazo] = Q;
      const b = unit(menos(H[x.ante].fin, H[x.ante].pos)), t = unit(mas(mas(U, x.fuera, .25 + .45 * sin(w)), F, .15)); r.q[x.ante] = junta(junta(inversa(Q), haciaDe(lleva(Q, b), t)), Q); pon(r, x.mano, fr(sg * -.2 * sin(w - .6))); pon(r, i.cabeza, fr(sg * .06)); return r;
    } });
    if (conPiernas) M.push({ nombre: "saltar", dura: 1.25, f: u => {
      const r = nuevo(), sube = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, c = sube(0, .2, u) * (1 - sube(.22, .32, u)) + sube(.62, .7, u) * (1 - sube(.74, .95, u)) * .85, v = lim((u - .28) / .36, 0, 1), aire = u > .28 && u < .64 ? 4 * v * (1 - v) : 0, e = c * .95 + aire * .35, k = c * 1.75 + aire * .75;
      r.y[1] = pata * .62 * aire - (c > 0 ? pata - m1 * cos(e) - m2 * cos(k - e) : 0) * (aire ? 0 : 1); pon(r, i.columna, lat(.35 * c - .08 * aire)); pon(r, i.cabeza, lat(-.25 * c)); S.forEach((x, n) => { paso(r, x.muslo, x.pierna, x.pie, e, k, aire ? .1 : 1); pon(r, x.brazo, eje((x.s ? -1 : 1) * .7 * aire), lat(.9 * c - 1.9 * aire), baja[n]); pon(r, x.ante, lat(-.5 * c - .2 * aire)); }); return r;
    } });
    if (conBrazos) M.push({ nombre: "golpear", dura: .85, f: u => {
      const r = nuevo(), sube = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, x = S[1].brazo >= 0 ? S[1] : S[0], o = S.indexOf(x), sg = x.s ? -1 : 1, carga = sube(0, .35, u) * (1 - sube(.38, .52, u)), da = sube(.4, .52, u) * (1 - sube(.62, 1, u));
      pon(r, i.cadera, eje(sg * (.25 * carga - .2 * da))); pon(r, i.columna, eje(sg * (.35 * carga - .35 * da)), lat(-.1 * carga + .25 * da)); pon(r, i.cabeza, eje(-sg * (.4 * carga - .4 * da))); pon(r, x.brazo, eje(sg * .5 * da), lat(-2.4 * carga - 1.4 * da), baja[o]); pon(r, x.ante, lat(-1.3 * carga - .15 * da));
      S.forEach(p => { const k = p === x ? -1 : 1; paso(r, p.muslo, p.pierna, p.pie, k * .28 * (carga * .5 + da), .12 * (carga + da)); }); r.y = mas(r.y, F, pata * .16 * da); r.y[1] -= pata * .03 * (carga * .5 + da); return r;
    } });
    return M;
  }
  /** Matrices de los huesos (columnas) para una postura: lo que necesita la tarjeta gráfica. */
  function matrices(H, r) {
    const G = [], M = new Float32Array(H.length * 16);
    H.forEach((h, i) => {
      const p = h.padre < 0 ? null : G[h.padre], q = p ? junta(p.q, r.q[i]) : r.q[i], s = p ? mas(p.s, lleva(p.q, menos(h.pos, H[h.padre].pos))) : i ? h.pos : mas(h.pos, r.y); G.push({ q, s });
      const [x, y, z, w] = q, R = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)], c = h.pos;
      M.set([R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, s[0] - R[0] * c[0] - R[3] * c[1] - R[6] * c[2], s[1] - R[1] * c[0] - R[4] * c[1] - R[7] * c[2], s[2] - R[2] * c[0] - R[5] * c[1] - R[8] * c[2], 1], i * 16);
    });
    return M;
  }
  /** Las animaciones en fotogramas, para el GLB. */
  function fotogramas(H, porSegundo = 24) {
    return animaciones(H).map(a => {
      const n = Math.max(8, Math.round(a.dura * porSegundo)), P = Array.from({ length: n + 1 }, (_, i) => a.f(i === n ? 0 : i / n)), pistas = [];
      // al saltar o golpear, el final es el principio: el último fotograma cierra la vuelta
      H.forEach((_, b) => { const giros = P.map(p => p.q[b].slice()); for (let i = 1; i <= n; i++) if (giros[i].reduce((s, x, e) => s + x * giros[i - 1][e], 0) < 0) giros[i] = giros[i].map(x => -x); const mueve = !b && P.some(p => p.y.some(x => Math.abs(x) > 1e-6)); if (giros.some(q => Math.abs(q[3]) < .999999) || mueve) pistas.push({ hueso: b, giros, ...(mueve && { sitios: P.map(p => p.y) }) }); });
      return { nombre: a.nombre, tiempos: P.map((_, i) => i / n * a.dura), pistas };
    });
  }

  return { huesos, pesar, animaciones, matrices, fotogramas };
}
if (typeof module !== "undefined") module.exports = crearEsqueleto;
