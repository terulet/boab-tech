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

  /* ───── Lo que cuelga ───── */

  /** Lo que se mueve solo, por su nombre: [cómo se llama su hueso, lo tieso que es (1, una tela; 25, una antena), cuánto lo empuja el aire, cuánto se dobla]. */
  const BLANDAS = [
    [/\b(capa|capas|manto|capote|toga|velo)\b/, "Cape", .5, 1, 1.35], [/bufanda|panuelo|fular/, "Scarf", .8, .8, 1.3], [/estandarte|bandera|banderin|pendon|jirones|jiron\b/, "Banner", .6, .9, 1.5], [/\bcintas?\b|\blazos?\b|borlas?\b|flecos?\b/, "Ribbon", 1, .8, 1.5],
    [/lianas?\b|hiedra|enredadera|zarcillo/, "Vine", 1.2, .4, 1.2], [/coletas?\b|trenzas?\b|melena|cabellera/, "Hair", 2, .5, 1.2], [/plumas?\b|penacho|plumero/, "Plume", 13, .3, .6], [/antenas?\b/, "Antenna", 26, .1, .6], [/orejas?\b/, "Ear", 28, .15, .4], [/\b(cola|colas|rabo|tentaculos?)\b/, "Tail", 6, .15, 1.1], [/\bbarba\b/, "Beard", 7, .3, .8]
  ];
  /** Lo flexible que va de una parte a otra (una manguera, un tirante, unas riendas) y las faldas, que siguen a las dos piernas. */
  const FLEXIBLE = /manguera|cable|cuerda|soga|cadena|rienda|tirante|correa|cordon|hilo|tendon|latiguillo|goma\b/, FALDA = /\b(falda|faldon|faldones|vestido|tunica|delantal|kilt|tabardo|sotana|bata)/;
  const llano = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  /** Cómo de blanda es una pieza: { clase, rig, aire, tope } o null. cuelga, de 0 (tiesa) a 1 (una tela), lo dice quien la escribió. */
  function blandura(p) {
    const n = llano(p.nombre), k = BLANDAS.find(b => b[0].test(n)); if (p.cuelga === false || p.cuelga === 0) return null;
    if (p.cuelga) { const v = p.cuelga === true ? null : lim(+p.cuelga || 0, .02, 1); if (v !== null || !k) return { clase: k ? k[1] : "Soft", rig: .5 + 25 * (1 - (v ?? .8)) ** 2, aire: v ?? .8, tope: .5 + 1.2 * (v ?? .8) }; }
    return k ? { clase: k[1], rig: k[2], aire: k[3], tope: k[4] } : null;
  }

  /** Los dos ejes de través de un hueso en reposo. */
  const traves = (H, h) => { const e = unit(menos(h.fin, h.pos)), L = Math.abs(punto(H.izquierda, e)) > .9 ? U : H.izquierda, a = unit(mas(L, e, -punto(L, e))); return [a, cruz(e, a)]; };

  /* ───── Pesos ───── */

  const aTramo = (x, y, z, a, b) => { const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], X = x - a[0], Y = y - a[1], Z = z - a[2], t = lim((X * e[0] + Y * e[1] + Z * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2 || 1), 0, 1); return Math.hypot(X - e[0] * t, Y - e[1] * t, Z - e[2] * t); };
  const aHueso = (h, x, y, z) => { let m = 1e9; for (const [a, b] of h.tramos) m = Math.min(m, aTramo(x, y, z, a, b)); return m; };
  /**
   * Reparte la piel entre los huesos. piezas: [{ d(x,y,z), caja }] en los mismos ejes que P. Cada pieza sigue a los huesos
   * que lleva dentro; las que no llevan ninguno (un casco, una mochila, una espada) van fijas a lo que tocan.
   */
  function pesar(P, T, piezas, H) {
    const n = P.length / 3, HUECO = H.telas ? 0 : Math.max(0, 40 - H.length), nh = H.length + HUECO, W = new Float32Array(n * nh), de = new Int32Array(n), talla = largo(menos(H[4].fin, H[0].pos)) || 100;
    const cajas = piezas.map(p => p.caja), lejos = (c, x, y, z) => Math.max(c[0] - x, x - c[3], c[1] - y, y - c[4], c[2] - z, z - c[5]);
    // qué pieza manda en cada punto: la que tiene su superficie más cerca
    for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; let m = 1e9, k = 0; for (let j = 0; j < piezas.length; j++) { if (lejos(cajas[j], x, y, z) > m) continue; const d = Math.abs(piezas[j].d(x, y, z)); if (d < m) { m = d; k = j; } } de[i] = k; }
    // cuánto de cada hueso lleva dentro cada pieza: manda en ella si ninguna otra lo lleva mucho mejor
    const vivos = H.map((h, b) => b).filter(b => H[b].rol !== "raiz" && H[b].rol !== "tela"), raiz = H.findIndex(h => h.rol === "raiz");
    const lleno = piezas.map(p => H.map((h, b) => { if (p.quieta || b === raiz || h.rol === "tela") return 0; let s = 0, t = 0; for (const [a, c] of h.tramos) { const l = largo(menos(c, a)) || 1e-3; for (let i = 0; i < 12; i++) { t += l; const r = entre(a, c, (i + .5) / 12); if (lejos(p.caja, ...r) < 1 && p.d(...r) < 1) s += l; } } return s / t; }));
    for (const b of vivos) { const h = H[b]; if (Math.max(...lleno.map(l => l[b])) > .15) continue; let m = talla * .12, k = -1; piezas.forEach((p, j) => { if (p.quieta) return; let s = 0; for (let i = 0; i < 6; i++) s += Math.max(0, p.d(...entre(h.pos, h.fin, (i + .5) / 6))) / 6; if (s < m) { m = s; k = j; } }); if (k >= 0) lleno[k][b] = 1; }
    const tope = H.map((_, b) => Math.max(...lleno.map(l => l[b]))), dentro = lleno.map(l => vivos.filter(b => l[b] > .1 && l[b] >= tope[b] * .6));
    const pesos = (x, y, z, L) => { const r = L.map(b => 1 / (aHueso(H[b], x, y, z) + talla * .006) ** 5), s = r.reduce((a, b) => a + b, 0); return r.map(v => v / s); };
    const porPieza = piezas.map(() => []); for (let i = 0; i < n; i++) porPieza[de[i]].push(i); const bulto = piezas.map(p => (p.caja[3] - p.caja[0]) * (p.caja[4] - p.caja[1]) * (p.caja[5] - p.caja[2])), hecha = new Uint8Array(piezas.length);
    /** Lo que pesa cada hueso en un punto de una pieza ya resuelta. */
    const enPieza = (k, x, y, z) => { const w = new Float32Array(nh); if (dentro[k].length) { pesos(x, y, z, dentro[k]).forEach((v, q) => { w[dentro[k][q]] = v; }); return w; } const V = porPieza[k]; let m = 1e18, c = V[0]; for (let q = 0, s = Math.max(1, V.length / 700 | 0); q < V.length; q += s) { const i = V[q], d = (P[i * 3] - x) ** 2 + (P[i * 3 + 1] - y) ** 2 + (P[i * 3 + 2] - z) ** 2; if (d < m) { m = d; c = i; } } for (let b = 0; b < nh; b++) w[b] = W[c * nh + b]; return w; };
    // lo que no lleva hueso cuelga de lo que toca, que puede ser otra pieza sin hueso (el botón de una capa, la joya de un cinturón)
    const cerca = talla * .035, todas = (j, w) => { for (const i of porPieza[j]) W.set(w, i * nh); }, sin = [], roza = new Map();
    piezas.forEach((p, j) => {
      const V = porPieza[j]; if (!V.length) return; if (p.quieta && raiz >= 0) { const w = new Float32Array(nh); w[raiz] = 1; hecha[j] = 2; todas(j, w); } else if (dentro[j].length) { hecha[j] = 1; for (const i of V) W.set(enPieza(j, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), i * nh); } else sin.push(j);
    });
    // puntos repartidos por la superficie de cada una: en los vértices solos, un cilindro no notaría que se apoya de lado
    const muestras = new Map(sin.map(j => [j, []])), caras = new Map(sin.map(j => [j, { t: [], s: [0] }])), piel = j => Math.max(1e-6, caras.get(j).s.at(-1));
    for (let t = 0; t < T.length; t += 3) { const c = caras.get(de[T[t]]); if (!c) continue; const [a, b, d] = [0, 1, 2].map(e => T[t + e] * 3), u = [0, 1, 2].map(e => P[b + e] - P[a + e]), v = [0, 1, 2].map(e => P[d + e] - P[a + e]); c.t.push(t); c.s.push(c.s.at(-1) + Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])); }
    for (const [j, { t, s }] of caras) {
      const S = muestras.get(j), total = s.at(-1); if (!(total > 0)) { for (const i of porPieza[j].slice(0, 140)) S.push([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]); continue; }
      for (let q = 0, k = 0; q < 140; q++) { while (k < t.length - 1 && s[k + 1] < total * (q + .5) / 140) k++; let a = q * .754877666 % 1, b = q * .569840291 % 1; if (a + b > 1) { a = 1 - a; b = 1 - b; } const [A, B, D] = [0, 1, 2].map(e => T[t[k] + e] * 3); S.push([0, 1, 2].map(e => P[A + e] * (1 - a - b) + P[B + e] * a + P[D + e] * b)); }
    }
    const puntas = j => { const V = porPieza[j], s = Math.max(1, V.length / 60 | 0), L = []; for (let q = 0; q < V.length; q += s) { const i = V[q] * 3; L.push([P[i], P[i + 1], P[i + 2]]); } return L; };
    for (const j of sin) { const S = muestras.get(j), B = cajas[j], L = []; piezas.forEach((p, k) => { if (k === j || hecha[k] === 2 || !porPieza[k].length) return; const A = cajas[k]; if (A[0] - cerca > B[3] || B[0] - cerca > A[3] || A[1] - cerca > B[4] || B[1] - cerca > A[4] || A[2] - cerca > B[5] || B[2] - cerca > A[5]) return; let s = 0, m = cerca, c = null; for (const q of S) { if (lejos(A, ...q) > cerca) continue; const d = Math.max(0, p.d(...q)); if (d < cerca) s += 1 - d / cerca; if (d < m) { m = d; c = q; } } if (c) L.push([k, s / S.length, c]); }); roza.set(j, L); }
    const enMano = (k, q) => { const w = enPieza(k, ...q); let b = 0; for (let i = 1; i < H.length; i++) if (w[i] > w[b]) b = i; return H[b].rol === "mano"; };
    // capas, bufandas, coletas, penachos, estandartes: las piezas blandas de la misma clase que se tocan cuelgan juntas de una cadena de huesos
    const blanda = new Array(piezas.length).fill(null), medio = L => por(L.reduce((a, q) => mas(a, q), [0, 0, 0]), 1 / L.length), menor = L => L.reduce((a, v) => Math.min(a, v), 1e18), mayor = L => L.reduce((a, v) => Math.max(a, v), -1e18), corta = (L, k) => L.slice().sort((a, b) => a - b)[Math.min(L.length - 1, Math.floor(L.length * k))];
    if (!H.telas) {
      H.telas = []; const B = new Map(sin.map(j => [j, blandura(piezas[j])]).filter(b => b[1])), r = new Map([...B.keys()].map(j => [j, j])), f = j => { while (r.get(j) !== j) j = r.get(j); return j; };
      for (const j of B.keys()) for (const [k] of roza.get(j)) if (B.has(k) && B.get(k).clase === B.get(j).clase) r.set(f(j), f(k)); const G = new Map(); for (const j of B.keys()) { const k = f(j); if (!G.has(k)) G.set(k, { ...B.get(j), piezas: [] }); G.get(k).piezas.push(j); }
      for (const g of G.values()) for (const j of g.piezas) blanda[j] = g;
    } else for (const t of H.telas) for (const j of t.piezas) blanda[j] = t;
    /** Dónde cae un punto a lo largo de la cadena: 0 en el primer nudo, 1 en el segundo… Antes del primero, negativo. */
    const alLargo = (N, q) => { let m = 1e18, u = 0; for (let i = 0; i + 1 < N.length; i++) { const d = menos(N[i + 1], N[i]), v = menos(q, N[i]), t = lim(punto(v, d) / punto(d, d), i ? 0 : -9, i + 2 < N.length ? 1 : 9), s = largo(mas(v, d, -t)); if (s < m) { m = s; u = i + t; } } return u; };
    /** Las piezas de un grupo blando siguen a sus huesos: arriba, a lo que las sujeta; hacia la punta, cada vez más al último. */
    const ondea = t => { const nb = t.huesos.length; for (const j of t.piezas) { hecha[j] = 1; for (const i of porPieza[j]) { const u = alLargo(t.nodos, [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]), p = lim(u < .6 ? (u + .15) / .75 : u < 1.5 ? 1 + (u - .6) / .9 : u + .5, 0, nb), k = Math.min(nb - 1, Math.floor(p)), f = p - k, o = i * nh; for (let b = 0; b < nh; b++) W[o + b] = 0; if (k) W[o + t.huesos[k - 1]] = 1 - f; else for (const [b, v] of t.ata) W[o + b] = v * (1 - f); W[o + t.huesos[k]] += f; } } };
    /** Cuelga del cuerpo un grupo blando con huesos propios. false si casi no asoma: entonces va como lo demás. */
    const engancha = (g, amo) => {
      if (g.huesos) { ondea(g); return true; } const G = g.piezas.filter(j => !hecha[j] && porPieza[j].length), todos = G.flatMap(j => muestras.get(j)), salta = Math.ceil(todos.length / 6000) || 1, S = todos.filter((_, i) => i % salta === 0), n = S.length, gordo = Math.max(...G.map(j => bulto[j])); if (n < 8) return false;
      const rozan = [...new Set([amo, ...G.flatMap(j => roza.get(j).map(l => l[0]))])].filter(k => hecha[k] === 1 && !G.includes(k) && (k === amo || bulto[k] > gordo)), D = S.map(q => { let m = 1e9, k = amo; for (const c of rozan) { if (lejos(cajas[c], ...q) > m) continue; const d = Math.max(0, piezas[c].d(...q)); if (d < m) { m = d; k = c; } } return { q, d: m, k }; }).sort((a, b) => a.d - b.d);
      let K = D.filter(x => x.d < cerca); if (K.length > n * (g.clase === "Cape" ? .92 : .75)) return false; if (K.length < 3) K = D.slice(0, Math.max(3, Math.ceil(n * .12))); for (const j of G) S.push(...puntas(j));      // con sus extremos, para medir lo larga que es
      const y0 = menor(S.map(q => q[1])), alto = mayor(S.map(q => q[1])) - y0, arriba = mayor(K.map(x => x.q[1])); if (alto > talla * .2 && arriba > y0 + alto * .7) K = K.filter(x => x.q[1] > arriba - alto * .18);
      const A = medio(K.map(x => x.q)), e0 = unit(menos(medio(S), A)), punta = medio(S.slice().sort((a, b) => punto(b, e0) - punto(a, e0)).slice(0, Math.max(2, Math.ceil(S.length * .1)))), e = unit(menos(punta, A)), en = q => punto(menos(q, A), e), t0 = Math.max(0, corta(K.map(x => en(x.q)), .85)), t1 = corta(S.map(en), .985), L = t1 - t0;
      const nb = Math.min(L > talla * .42 ? 3 : L > talla * .2 ? 2 : 1, 40 - H.length); if (L < talla * .095 || nb < 1) return false;
      const N = Array.from({ length: nb + 1 }, (_, i) => { const t = t0 + L * i / nb, Q = S.filter(q => Math.abs(en(q) - t) < L * .22 / nb + talla * .01), c = Q.length > 1 ? medio(Q) : mas(A, e, t); return mas(c, e, t - en(c)); });
      const w = new Float32Array(nh); for (const x of K) enPieza(x.k, ...x.q).forEach((v, b) => { w[b] += v; }); let m = Math.max(...w); if (["Cape", "Scarf"].includes(g.clase)) { const q = H.map((h, b) => ["cabeza", "brazo", "antebrazo", "mano"].includes(h.rol) ? 0 : w[b]), t = Math.max(...q); if (t > m * .15) { w.fill(0); w.set(q); m = t; } }      // una bufanda va con el cuello, aunque roce la barbilla
      let s = 0; for (let b = 0; b < nh; b++) { if (w[b] < m * .3) w[b] = 0; s += w[b]; } let amoB = 0; for (let b = 1; b < nh; b++) if (w[b] > w[amoB]) amoB = b;
      const num = 1 + H.telas.filter(t => t.clase === g.clase).length; Object.assign(g, { piezas: G, nodos: N, ata: [...w].map((v, b) => [b, v / s]).filter(v => v[1]), huesos: [] });
      for (let i = 0; i < nb; i++) { g.huesos.push(H.length); H.push({ nombre: `${g.clase}${num}_${i + 1}`, rol: "tela", lado: -1, padre: i ? H.length - 1 : amoB, pos: N[i], fin: N[i + 1], tramos: [[N[i], N[i + 1]]] }); } H.telas.push(g); ondea(g); return true;
    };
    const cuelga = (j, amo) => {
      const f = piezas[amo].d, S = muestras.get(j), D = S.map(q => [Math.max(0, f(...q)), q]).sort((a, b) => a[0] - b[0]), juntos = D.filter(d => d[0] < cerca); hecha[j] = 1;
      // muy pegada (un cinturón, una manga): cada punto sigue al de debajo. Si no (una espada, una capa), va rígida desde donde se sujeta
      if ((juntos.length > S.length * .6 && bulto[amo] > bulto[j] * .5) || (blanda[amo]?.huesos && Math.max(...[0, 1, 2].map(e => cajas[j][e + 3] - cajas[j][e])) > largo(menos(blanda[amo].nodos.at(-1), blanda[amo].nodos[0])) * .3)) { for (const i of porPieza[j]) W.set(enPieza(amo, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), i * nh); return; }
      const n = llano(piezas[j].nombre), c = cajas[j], falda = FALDA.test(n) && /^(tela|cuero|lana)$/.test(piezas[j].material);
      if (falda || ((FLEXIBLE.test(n) || /^(tela|cuero|goma|lana)$/.test(piezas[j].material)) && Math.hypot(c[3] - c[0], c[4] - c[1], c[5] - c[2]) ** 2 * 6 > piel(j) * 4)) {      // piel(j) es dos veces su superficie: más de unas cuatro veces más larga que gruesa
        const R = [], K = roza.get(j).map(l => l[0]).filter(k => hecha[k] === 1 && k !== j); for (const q of S) { let m = cerca * (falda ? 1.5 : .6), k = -1; for (const a of K) { if (lejos(cajas[a], ...q) > m) continue; const d = Math.max(0, piezas[a].d(...q)); if (d < m) { m = d; k = a; } } if (k >= 0) R.push([q, enPieza(k, ...q)]); }
        const L = R.filter((_, i) => i % Math.max(1, R.length / 48 | 0) === 0), otro = (a, b) => { let s = 0; for (let i = 0; i < nh; i++) s += Math.abs(a[i] - b[i]); return s / 2; };
        if (L.some(x => otro(x[1], L[0][1]) > .5)) { const e = (talla * .02) ** 2; for (const i of porPieza[j]) { const o = i * nh; let t = 0; for (let b = 0; b < nh; b++) W[o + b] = 0; for (const [q, w] of L) { const v = 1 / ((P[i * 3] - q[0]) ** 2 + (P[i * 3 + 1] - q[1]) ** 2 + (P[i * 3 + 2] - q[2]) ** 2 + e) ** 1.5; t += v; for (let b = 0; b < nh; b++) if (w[b]) W[o + b] += w[b] * v; } for (let b = 0; b < nh; b++) W[o + b] /= t; } return; }
      }
      let K = (juntos.length > 2 ? juntos : D.slice(0, Math.max(3, Math.ceil(S.length * .12)))).map(d => d[1]); const y0 = piezas[j].caja[1], alto = piezas[j].caja[4] - y0, arriba = mayor(K.map(q => q[1])); if (alto > talla * .2 && arriba > y0 + alto * .7) K = K.filter(q => q[1] > arriba - alto * .18);      // lo que cuelga se sujeta por arriba
      const w = new Float32Array(nh); for (const q of K) enPieza(amo, ...q).forEach((v, b) => { w[b] += v; }); const m = Math.max(...w); let s = 0; for (let b = 0; b < nh; b++) { if (w[b] < m * .3) w[b] = 0; s += w[b]; } for (let b = 0; b < nh; b++) w[b] /= s; todas(j, w);
    };
    /**
     * Quién cuelga de quién. Primero se juntan las piezas sueltas que más superficie comparten (el remache con su hombrera, la solapa con su
     * mochila), y cada conjunto elige la parte del cuerpo que más toca en total: así un remache que además roza el peto no se va con él.
     * Después, dentro de cada conjunto, cada pieza se engancha a la que más toca de lo que ya está puesto.
     */
    {
      const palabras = piezas.map(p => llano(String(p.nombre || "").split("»")[0]).match(/[a-z]{4,}/g) || []), suelta = new Set(sin);
      // lo del mismo grupo y lo que lleva su nombre («remache del peto») tiende a ir junto; un mechón de pelo no sujeta nada
      const junto = (j, k) => { const a = piezas[j].conj || [], b = piezas[k].conj || [], N = palabras[k]; let n = 0; while (n < a.length && a[n] === b[n]) n++; return (1 + Math.min(n, 2) * .75) * (N.length && N.length < palabras[j].length + 1 && palabras[j].join() !== N.join() && N.every(w => palabras[j].includes(w)) ? 1.5 : 1) * (suelta.has(k) && (piezas[k].pelo || piezas[j].pelo) ? .4 : 1); };
      const C = new Map(sin.map(j => [j, new Map()])), pon = (a, b, v) => { const m = C.get(a); if (v > (m.get(b) || 0)) m.set(b, v); };
      for (const j of sin) for (const [k, s, q] of roza.get(j)) { pon(j, k, s * piel(j) * junto(j, k) * (hecha[k] && enMano(k, q) ? 4 : 1)); if (suelta.has(k)) pon(k, j, s * piel(j) * junto(k, j)); }
      const G = new Map(sin.map(j => [j, { a: piel(j), P: [j], M: new Map(C.get(j)), amo: -1 }])), topa = (a, b) => Math.max(a, b) + Math.min(a, b) * .3;      // tocar tres cosas metidas una en otra no es tocar tres veces
      const funde = (a, b) => { const A = G.get(a), B = G.get(b); B.M.delete(a); A.M.delete(b); B.a += A.a; B.P.push(...A.P); for (const [k, v] of A.M) B.M.set(k, (B.M.get(k) || 0) + v); if (B.amo < 0) B.amo = A.amo; G.delete(a); for (const X of G.values()) if (X.M.has(a)) { const v = X.M.get(a); X.M.delete(a); X.M.set(b, topa(X.M.get(b) || 0, v)); } };
      for (const g of new Set(blanda.filter(Boolean))) { const L = g.piezas.filter(j => G.has(j)); for (const j of L.slice(1)) funde(j, L[0]); }      // una coleta con su lazo va entera
      for (;;) { let c = -1, u = -1, m = 0; for (const [a, X] of G) if (X.amo < 0) for (const [k, v] of X.M) if (v > m * X.a) { m = v / X.a; c = a; u = k; } if (c < 0) break; if (G.has(u)) funde(c, u); else G.get(c).amo = u; }
      const nudo = new Map(); for (const X of G.values()) for (const j of X.P) nudo.set(j, X);
      /** Engancha una pieza, o su grupo blando entero, y dice cuáles han quedado puestas. */
      const pon1 = (j, amo) => { const g = blanda[j]; if (g && !g.no && engancha(g, amo)) return g.piezas; if (g) g.no = true; cuelga(j, amo); return [j]; };
      for (const X of [...G.values()].filter(X => X.amo >= 0).sort((a, b) => b.a - a.a)) {
        // primero la que más superficie apoya en el cuerpo; las demás, a la que más tocan. Al cuerpo solo si no tocan más a otra del conjunto: esa va antes
        const suya = new Map(X.P.map(j => [j, Math.max(0, ...X.P.map(k => C.get(j).get(k) || 0))])), une = new Map(), tira = k => { for (const j of X.P) if (!hecha[j]) { const v = (C.get(j).get(k) || 0) / piel(j) * (k === X.amo && v0(j) < suya.get(j) * .9 ? .01 : 1); if (v > (une.get(j)?.[0] || 0)) une.set(j, [v, k]); } }, v0 = j => C.get(j).get(X.amo) || 0;
        const puestas = L => { for (const q of L) { une.delete(q); tira(q); } }, ancla = X.P.filter(j => !hecha[j]).reduce((a, j) => a < 0 || v0(j) > v0(a) ? j : a, -1); tira(X.amo); if (ancla >= 0) puestas(pon1(ancla, X.amo));
        for (;;) { let m = 0, j = -1, amo = -1; for (const [i, [v, k]] of une) if (v > m) { m = v; j = i; amo = k; } if (j < 0) break; puestas(pon1(j, amo)); }
      }
      // lo que no toca a nadie va con lo más cercano del cuerpo, y arrastra a los suyos
      for (;;) {
        let m = 1e9, j = -1, amo = -1; for (const i of sin) if (!hecha[i]) piezas.forEach((p, k) => { if (hecha[k] !== 1 || !dentro[k].length || !porPieza[k].length) return; const S = muestras.get(i); let s = 1e9; for (let q = 0; q < S.length; q += 4) s = Math.min(s, Math.max(0, p.d(...S[q]))); if (s < m) { m = s; j = i; amo = k; } }); if (j < 0) break;
        for (let L = pon1(j, amo); L.length;) { const S = []; for (const k of L) for (const q of nudo.get(k)?.P || []) if (!hecha[q] && C.get(q).get(k)) S.push(...pon1(q, k)); L = S; }
      }
      const w = new Float32Array(nh); w[0] = 1; for (const i of sin) if (!hecha[i]) { hecha[i] = 1; todas(i, w); }
    }
    /** Qué se suelta del cuerpo en una postura. Dos piezas que se tocaban siguen juntas si algún punto de contacto se mueve igual con las dos. veces: lo que tarda en contar como suelto. */
    let roces = null; const separa = (posturas, veces = 1) => {
      if (!roces) { roces = []; for (let j = 0; j < piezas.length; j++) { const V = porPieza[j]; if (!V.length || piezas[j].quieta) continue; const S = V.filter((_, q) => q % Math.max(1, V.length / 90 | 0) === 0).map(i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]); piezas.forEach((p, k) => { if (k === j || p.quieta || !porPieza[k].length || cajas[k].some((v, e) => e < 3 ? v - 2 > cajas[j][e + 3] : v + 2 < cajas[j][e - 3])) return; const L = S.filter(q => lejos(cajas[k], ...q) < talla * .004 && p.d(...q) < talla * .004).slice(0, 24); if (L.length) roces.push([j, k, L.map(q => [q, enPieza(j, ...q), enPieza(k, ...q)])]); }); } }
      const lleva = (M, w, [x, y, z]) => { const s = [0, 0, 0]; for (let b = 0; b < nh; b++) if (w[b]) for (let e = 0; e < 3; e++) s[e] += w[b] * (M[b * 16 + e] * x + M[b * 16 + 4 + e] * y + M[b * 16 + 8 + e] * z + M[b * 16 + 12 + e]); return s; }, sale = new Map(), tope = talla * .03 * veces;
      const grupos = falta => { const r = piezas.map((_, i) => i), f = i => { while (r[i] !== i) i = r[i] = r[r[i]]; return i; }; roces.forEach(([j, k], n) => { if (falta[n] < tope) r[f(j)] = f(k); }); return f; }, quietos = grupos(roces.map(() => 0));
      for (const M of posturas) {
        const falta = roces.map(([, , L]) => Math.min(...L.map(([q, a, b]) => largo(menos(lleva(M, a, q), lleva(M, b, q)))))), f = grupos(falta), peso = new Map(), cuerpo = new Map(); piezas.forEach((_, i) => { if (porPieza[i].length) peso.set(f(i), (peso.get(f(i)) || 0) + bulto[i]); });
        piezas.forEach((_, i) => { if (porPieza[i].length) { const c = quietos(i); if (!cuerpo.has(c) || peso.get(f(i)) > peso.get(cuerpo.get(c))) cuerpo.set(c, f(i)); } });
        const cerca = new Map(); roces.forEach(([j, k], n) => { for (const [a, b] of [[j, k], [k, j]]) { const g = f(a); if (g === f(b) || g === cuerpo.get(quietos(a))) continue; const m = cerca.get(g); if (!m || falta[n] < m[0]) cerca.set(g, [falta[n], a, b]); } });
        for (const [g, [m, a, b]] of cerca) { const v = sale.get(a); if (!v || m > v.falta) sale.set(a, { pieza: a, de: b, falta: m, con: piezas.map((_, i) => i).filter(i => i !== a && porPieza[i].length && f(i) === g) }); }
      }
      // una hojita suelta no se nota: solo cuenta lo que tiene cierto tamaño. Y un mechón que se abre es lo suyo
      return [...sale.values()].filter(s => s.con.length > 2 || Math.max(...[0, 1, 2].map(e => cajas[s.pieza][e + 3] - cajas[s.pieza][e])) > talla * (piezas[s.pieza].pelo ? .25 : .09)).sort((a, b) => b.falta - a.falta);
    };
    // donde dos piezas se funden, el paso de un hueso a otro se suaviza por la superficie
    const llave = new Map(), id = new Int32Array(n), una = []; for (let i = 0; i < n; i++) { const k = `${Math.round(P[i * 3] * 20)},${Math.round(P[i * 3 + 1] * 20)},${Math.round(P[i * 3 + 2] * 20)}`; let q = llave.get(k); if (q === undefined) { llave.set(k, q = una.length); una.push(i); } id[i] = q; }
    const m = una.length, aristas = new Set(); for (let t = 0; t < T.length; t += 3) for (let e = 0; e < 3; e++) { const a = id[T[t + e]], b = id[T[t + (e + 1) % 3]]; if (a !== b) aristas.add(a < b ? a * 4194304 + b : b * 4194304 + a); }
    const A = Int32Array.from([...aristas].flatMap(k => [Math.floor(k / 4194304), k % 4194304])), lg = new Float32Array(A.length / 2); for (let e = 0; e < lg.length; e++) { const a = una[A[e * 2]] * 3, b = una[A[e * 2 + 1]] * 3; lg[e] = 1 / (Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]) + talla * .004); }
    const nv = H.length; let V = new Float32Array(m * nv); for (let q = 0; q < m; q++) V.set(W.subarray(una[q] * nh, una[q] * nh + nv), q * nv);
    let paso = 0; for (const x of lg) paso += 1 / x; paso = Math.max(1e-3, paso / (lg.length || 1)); const vueltas = Math.round(lim((talla * .03 / paso) ** 2 * 1.5, 4, 40));
    for (let v = 0; v < vueltas; v++) { const N = V.slice(), s = new Float32Array(m).fill(0); let medio = 0; for (const x of lg) medio += x; medio /= lg.length || 1; for (let q = 0; q < m; q++) { s[q] = medio * 2; for (let b = 0; b < nv; b++) N[q * nv + b] = V[q * nv + b] * s[q]; } for (let e = 0; e < lg.length; e++) { const a = A[e * 2], b = A[e * 2 + 1], w = lg[e]; s[a] += w; s[b] += w; for (let k = 0; k < nv; k++) { N[a * nv + k] += V[b * nv + k] * w; N[b * nv + k] += V[a * nv + k] * w; } } for (let q = 0; q < m; q++) for (let b = 0; b < nv; b++) N[q * nv + b] /= s[q]; V = N; }
    const hj = new Uint8Array(n * 4), hw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const o = id[i] * nv, L = []; for (let b = 0; b < nv; b++) if (V[o + b] > .004) L.push([V[o + b], b]); L.sort((a, b) => b[0] - a[0]); const Q = L.slice(0, 4), s = Q.reduce((a, q) => a + q[0], 0) || 1; Q.forEach(([w, b], e) => { hj[i * 4 + e] = b; hw[i * 4 + e] = w / s; }); if (!Q.length) hw[i * 4] = 1; }
    // para caer: a qué altura queda la cadera con el cuerpo inclinado hacia atrás o de lado y tocando el suelo, cada 5 grados. Las telas no cuentan
    if (!H.atras) {
      const tela = piezas.map(p => /capa\b|falda|tunica|manto|tela|bufanda|bandera|pelo|melena|pluma|cinta|coleta/i.test(String(p.nombre || "").normalize("NFD").replace(/[\u0300-\u036f]/g, ""))), F = H.frente, L = H.izquierda, C = H[0].pos, salta = Math.max(1, Math.floor(n / 30000)), brazos = ["brazo", "antebrazo", "mano"], apoyo = D => {
        const T = new Array(23).fill(-1e9); for (let i = 0; i < n; i += salta) { if (tela[de[i]] || ["raiz", "tela"].includes(H[hj[i * 4]].rol) || (!H.cuatro && brazos.includes(H[hj[i * 4]].rol))) continue; const b = (P[i * 3] - C[0]) * D[0] + (P[i * 3 + 2] - C[2]) * D[2], y = P[i * 3 + 1] - C[1]; for (let k = 0; k < 23; k++) { const v = b * Math.sin(k * Math.PI / 36) - y * Math.cos(k * Math.PI / 36); if (v > T[k]) T[k] = v; } } return T;
      }; H.atras = apoyo(por(F, -1)); H.lado = apoyo(por(L, -1));
      // lo gordo que es el cuerpo alrededor de cada hueso, para que lo que cuelga no lo atraviese; en lo que cuelga, su grosor
      const V = H.map(() => []), O = {}; for (let i = 0; i < n; i += salta) { const b = hj[i * 4], h = H[b]; if (hw[i * 4] < .5 || (h.rol !== "tela" && h.rol !== "cola" && tela[de[i]])) continue; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (h.rol !== "tela" && h.rol !== "cola") V[b].push(aTramo(x, y, z, h.pos, h.fin)); if (h.rol === "tela" || h.rol === "cola") { const [a, c] = traves(H, h), v = menos([x, y, z], h.pos); (O[b] ||= [[], [], [], [], []]).forEach((o, i) => o.push(i > 3 ? punto(v, unit(menos(h.fin, h.pos))) - largo(menos(h.fin, h.pos)) : punto(v, i < 2 ? a : c) * (i % 2 ? -1 : 1))); } }
      H.radios = V.map((v, b) => v.length ? corta(v, .75) : 0); H.bulto = H.map((_, b) => O[b] ? O[b].map(o => Math.max(0, corta(o, .96))) : null);
      // hasta dónde llegan manos y pies hacia cada lado, con lo que lleven: para pisar justo y no clavar en el suelo la espada ni el escudo
      const D = []; for (let x = -2; x < 3; x++) for (let y = -2; y < 3; y++) for (let z = -2; z < 3; z++) if (x & 1 || y & 1 || z & 1) D.push([x, y, z]); const E = H.map(h => h.rol === "mano" || h.rol === "pie" ? D.map(() => [-1e9, null]) : null);
      for (let i = 0; i < n; i++) { const b = hj[i * 4], L = E[b]; if (!L || hw[i * 4] < .5) continue; const v = [P[i * 3] - H[b].pos[0], P[i * 3 + 1] - H[b].pos[1], P[i * 3 + 2] - H[b].pos[2]]; for (let k = 0; k < D.length; k++) { const s = punto(v, D[k]); if (s > L[k][0]) L[k] = [s, v]; } } H.extremos = E.map(L => L && L[0][1] ? [...new Set(L.map(l => l[1]))] : null);
      // ¿lleva algo en la mano? Lo que cuelga de ella es mucho más largo que la mano
      H.forEach((h, b) => { if (h.rol !== "mano") return; let m = 0; for (let i = 0; i < n; i += salta) if (hj[i * 4] === b) m = Math.max(m, Math.hypot(P[i * 3] - h.pos[0], P[i * 3 + 1] - h.pos[1], P[i * 3 + 2] - h.pos[2])); h.agarra = m > largo(menos(h.fin, h.pos)) * 3.2; });
    }
    return { hj, hw, separa };
  }

  /* ───── Animaciones ───── */

  const giro = (e, a) => { const s = Math.sin(a / 2); return [e[0] * s, e[1] * s, e[2] * s, Math.cos(a / 2)]; }, NADA = [0, 0, 0, 1];
  /** Primero b y después a. */
  const junta = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const lleva = (q, v) => { const t = por(cruz(q, v), 2); return mas(mas(v, t, q[3]), cruz(q, t)); }, inversa = q => [-q[0], -q[1], -q[2], q[3]];
  /** El giro más corto que lleva la dirección a hasta la b, o solo una parte. */
  const haciaDe = (a, b, parte = 1) => { const c = lim(punto(a, b), -1, 1); let e = cruz(a, b); if (largo(e) < 1e-5) { if (c > 0) return NADA; e = cruz(a, Math.abs(a[0]) < .9 ? [1, 0, 0] : [0, 0, 1]); } return giro(unit(e), Math.acos(c) * parte); };

  /** El giro y el sitio de un hueso en el mundo, con la postura r. */
  const enMundo = (H, r, b) => { const h = H[b]; if (h.padre < 0) return { q: r.q[b], s: b ? h.pos : mas(h.pos, r.y) }; const p = enMundo(H, r, h.padre); return { q: junta(p.q, r.q[b]), s: mas(p.s, lleva(p.q, menos(h.pos, H[h.padre].pos))) }; };
  const mezcla = (a, b, k) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -k : k, q = a.map((x, e) => x * (1 - k) + b[e] * s), l = Math.hypot(...q) || 1; return q.map(x => x / l); };

  /**
   * Lo que cuelga se mueve solo: capas, bufandas, coletas, penachos, antenas y colas van detrás del cuerpo con su peso, su aire y sus rebotes,
   * sin atravesar el cuerpo ni el suelo. Se calcula una vez por animación, a 60 pasos por segundo, y en las que se repiten el final casa con el
   * principio.
   */
  const AIRE = { quieto: .05, saludar: .05, bailar: .06, sentado: .04, comer: .04, celebrar: .06, agachado: .1, andar: .2, trotar: .7, correr: 1.5, atacar: .1, golpear: .1 };
  function conFisica(H, lista) {
    const cad = (H.telas || []).map(t => ({ b: t.huesos, rig: t.rig, aire: t.aire, tope: t.tope })), colas = H.map((h, k) => h.rol === "cola" ? k : -1).filter(k => k >= 0); if (colas.length) cad.push({ b: colas, rig: 8, aire: .15, tope: 1 }); if (!cad.length) return lista;
    const F = H.frente, L = H.izquierda, R = H.radios || [], talla = largo(menos(H[4].fin, H[0].pos)), G = 9.8 * Math.max(H[4].fin[1], talla) / 1.6, ABAJO = [0, -1, 0], cuerpo = H.map((h, b) => b).filter(b => !["tela", "cola", "raiz", "mano", "pie"].includes(H[b].rol) && R[b] > 0);
    const cercaDe = (q, a, b) => { const d = menos(b, a); return mas(a, d, lim(punto(menos(q, a), d) / (punto(d, d) || 1), 0, 1)); };
    for (const c of cad) {
      c.padre = H[c.b[0]].padre; c.reposo = [...c.b.map(b => H[b].pos), H[c.b.at(-1)].fin]; c.dir = c.b.map(b => unit(menos(H[b].fin, H[b].pos))); c.l = c.b.map((_, i) => largo(menos(c.reposo[i + 1], c.reposo[i]))); const total = c.l.reduce((a, b) => a + b, 0); c.k = c.rig * G / total; c.aguanta = c.dir.map(d => mas(ABAJO, d, d[1]));
      // cuánto baja cada nudo hasta el suelo: lo que abulta su hueso hacia abajo, esté girado como esté; en reposo no empuja nada
      const ejes = c.b.map(b => traves(H, H[b])), baja = (i, q) => { const O = H.bulto?.[c.b[i]]; if (!O) return 0; const v = lleva(inversa(q), ABAJO), x = punto(v, ejes[i][0]), y = punto(v, ejes[i][1]); return Math.max(0, punto(v, c.dir[i])) * O[4] + (x > 0 ? x * O[0] : -x * O[1]) + (y > 0 ? y * O[2] : -y * O[3]); }, sobra = c.b.map((_, i) => Math.max(0, baja(i, NADA) - c.reposo[i + 1][1])); c.holgura = c.b.map((_, i) => lim(c.reposo[i + 1][1] - baja(i, NADA), 0, talla * .004)); c.piso = (i, q) => Math.max(0, baja(i, q) - sobra[i]) + c.holgura[i];
      // una tela ancha se dobla hacia delante y hacia atrás; de canto, casi nada: { su eje ancho, cuánto puede irse hacia él }
      c.plano = c.b.map((b, i) => { const O = H.bulto?.[b]; if (!O) return null; const x = Math.max(O[0], O[1]), y = Math.max(O[2], O[3]), k = Math.min(x, y) / (Math.max(x, y) || 1); return k > .6 ? null : { eje: ejes[i][x > y ? 0 : 1], tope: .1 + k * .6 }; });
      c.lejos = c.reposo.map(q => cuerpo.map(b => Math.min(R[b] * 1.02, largo(menos(q, cercaDe(q, H[b].pos, H[b].fin))) * .97)));      // en reposo no empuja nada
    }
    const tabla = a => {
      const n = Math.max(12, Math.round(a.dura * 60)), dt = a.dura / n, vueltas = a.queda ? 1 : Math.max(2, Math.ceil(2.4 / a.dura)) + 1, filas = [], viento = AIRE[a.nombre] ?? .04, est = cad.map(() => null);
      for (let s = 0; s <= n * vueltas; s++) {
        const u = a.queda ? Math.min(.9999, s / n) : s % n / n, r = a.f(u), graba = a.queda || s >= n * (vueltas - 2), fila = [], K = cuerpo.map(b => { const w = enMundo(H, r, b); return [w.s, mas(w.s, lleva(w.q, menos(H[b].fin, H[b].pos)))]; });
        cad.forEach((c, x) => {
          const m = c.b.length, p0 = enMundo(H, r, c.padre), W = c.b.map(b => enMundo(H, r, b)), meta = [...W.map(w => w.s), mas(W[m - 1].s, lleva(W[m - 1].q, menos(H[c.b[m - 1]].fin, H[c.b[m - 1]].pos)))]; let E = est[x] ||= { X: meta.map(q => q.slice()), A: meta.map(q => q.slice()) };
          const w = u * TAU, sopla = mas(por(F, -(1 + .28 * Math.sin(w * 2 + x) + .16 * Math.sin(w * 5 + x * 2))), L, .22 * Math.sin(w + x * 1.7) + .12 * Math.sin(w * 3 + x)), aire = mas(por(ABAJO, G), sopla, G * viento * c.aire), X = [meta[0]], posa = [], freno = 1 - Math.min(.5, 4.6 * dt), k = Math.min(.6, c.k * dt * dt);
          for (let i = 1; i <= m; i++) { const q = E.X[i], fuerza = mas(aire, lleva(p0.q, c.aguanta[i - 1]), -G), libre = q.map((v, e) => v + (v - E.A[i][e]) * freno + fuerza[e] * dt * dt); X.push(mas(libre, menos(meta[i], libre), k)); }
          for (let v = 0, Q; v < 2; v++) for (let i = 1; i <= m; i++) {
            if (i === 1) Q = p0.q; const girado = d => junta(haciaDe(lleva(Q, c.dir[i - 1]), d), Q), a = X[i - 1], l = c.l[i - 1], rumbo = unit(menos(meta[i], meta[i - 1])); let d = unit(menos(X[i], X[i - 1])); const g = Math.acos(lim(punto(d, rumbo), -1, 1)); if (g > c.tope) d = lleva(haciaDe(rumbo, d, c.tope / g), rumbo); const C = c.plano[i - 1], canto = C && lleva(W[i - 1].q, C.eje); if (C) { const s = punto(d, canto); if (Math.abs(s) > C.tope) d = unit(mas(d, canto, Math.sign(s) * C.tope - s)); } let q = mas(X[i - 1], d, c.l[i - 1]);
            K.forEach(([p, f], j) => { const o = cercaDe(q, p, f), t = menos(q, o), l = largo(t), z = c.lejos[i][j]; if (l < z) q = mas(o, l > 1e-3 ? por(t, 1 / l) : por(F, -1), z); }); 
            for (let z = 0; z < 3; z++) {      // en el suelo se tiende y casi no resbala
              const piso = c.piso(i - 1, girado(unit(menos(q, a)))); if (q[1] > piso - talla * .001) break; const y = lim((piso - a[1]) / l, -1, 1), o = E.X[i], k = v && !z ? .3 : 1; let h = z ? [q[0] - a[0], 0, q[2] - a[2]] : [o[0] + (q[0] - o[0]) * k - a[0], 0, o[2] + (q[2] - o[2]) * k - a[2]];
              if (C) { const s = unit([canto[0], 0, canto[2]]); h = mas(h, s, -punto(h, s) * (1 - C.tope)); } if (largo(h) < l * .02) h = por(F, -1); q = mas(mas(a, unit(h), l * Math.sqrt(1 - y * y)), U, l * y); posa[i] = true;
            }
            X[i] = q; Q = girado(unit(menos(q, a)));
          }
          est[x] = { X, A: E.X.map((q, i) => posa[i] ? X[i] : q) }; let q = p0.q; c.b.forEach((b, i) => { const t = junta(haciaDe(lleva(q, c.dir[i]), unit(menos(X[i + 1], X[i]))), q); r.q[b] = junta(inversa(q), t); q = t; fila.push(r.q[b]); });
        });
        if (graba) filas.push(fila);
      }
      if (a.queda) return filas; return Array.from({ length: n + 1 }, (_, j) => filas[n + j].map((q, b) => mezcla(q, filas[j][b], j / n)));      // el final se funde con lo que había justo antes del principio
    };
    const huesos = cad.flatMap(c => c.b); return lista.map(a => { let T = null; return { ...a, f: u => { T ||= tabla(a); const r = a.f(u), x = lim(u, 0, 1) * (T.length - 1), i = Math.min(T.length - 2, Math.floor(x)); huesos.forEach((b, k) => { r.q[b] = mezcla(T[i][k], T[i + 1][k], x - i); }); return r; } }; });
  }
  /** Las animaciones, con lo que cuelga moviéndose solo. fijas: solo las fórmulas, con lo que cuelga quieto. */
  const animaciones = (H, fijas) => { const M = formulas(H); return fijas ? M : conFisica(H, M); };

  /**
   * Las animaciones de un esqueleto: [{ nombre, dura, f(u), queda }]. f da, para u de 0 a 1, el giro de cada hueso y lo que se mueve la
   * cadera. queda: no vuelve al principio, se queda en la última postura.
   */
  function formulas(H) {
    const L = H.izquierda, F = H.frente, de = (rol, lado) => H.findIndex(h => h.rol === rol && (lado === undefined || h.lado === lado)), i = { cadera: 0, columna: 1, pecho: 2, cuello: 3, cabeza: 4 }, sin = Math.sin, cos = Math.cos, max0 = x => Math.max(0, x), dir = b => unit(menos(H[b].fin, H[b].pos));
    const S = [0, 1].map(s => ({ s, fuera: s ? por(L, -1) : L, brazo: de("brazo", s), ante: de("antebrazo", s), mano: de("mano", s), muslo: de("muslo", s), pierna: de("pierna", s), pie: de("pie", s) })), colas = H.map((h, k) => h.rol === "cola" ? k : -1).filter(k => k >= 0);
    const m0 = S.find(x => x.muslo >= 0), pata = m0 ? largo(menos(H[m0.muslo].fin, H[m0.muslo].pos)) + largo(menos(H[m0.pierna].fin, H[m0.pierna].pos)) : largo(menos(H[4].fin, H[0].pos)) * .5, m1 = m0 ? largo(menos(H[m0.muslo].fin, H[m0.muslo].pos)) : 0, m2 = pata - m1;
    const nuevo = () => ({ q: H.map(() => NADA), y: [0, 0, 0] }), pon = (r, b, ...q) => { if (b >= 0) r.q[b] = q.reduce((a, x) => junta(a, x), r.q[b]); }, lat = a => giro(L, a), eje = a => giro(U, a), fr = a => giro(F, a);
    // brazos en cruz o en alto: para andar se bajan
    const baja = S.map(x => { if (x.brazo < 0 || H.cuatro) return NADA; const d = dir(x.brazo), t = unit(mas([0, -1, 0], x.fuera, .2)), a = Math.acos(lim(punto(d, t), -1, 1)); return a > .5 ? haciaDe(d, t, a > 2.3 ? .55 : 1) : NADA; });
    const respira = (r, u, k = 1) => { const a = sin(u * TAU); pon(r, i.columna, lat(-.012 * k * a)); pon(r, i.pecho, lat(-.022 * k * a)); pon(r, i.cabeza, lat(.03 * k * a)); for (const x of S) if (!H.cuatro) pon(r, x.brazo, fr((x.s ? -1 : 1) * .02 * k * (1 + a))); r.y[1] -= pata * .006 * k * (.5 - .5 * cos(u * TAU)); colas.forEach((b, n) => pon(r, b, eje(.16 * k * sin(u * TAU - n * .7)))); };
    /** Una pata: a, cuánto va adelante; c, cuánto dobla la rodilla. */
    const paso = (r, A, B, C, a, c, plano = .75) => { pon(r, A, lat(-a)); pon(r, B, lat(c)); pon(r, C, lat((a - c) * plano)); };
    const suave = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, alta = H[0].pos[1], G5 = Math.PI / 36;
    /** A qué altura queda la cadera con el cuerpo inclinado t y tocando el suelo, y la inclinación en la que se queda tumbado. */
    const altura = (T, t) => { if (!T) return alta * cos(t) + pata * .2 * sin(t); const k = lim(t / G5, 0, T.length - 1.001), n = k | 0; return T[n] + (T[n + 1] - T[n]) * (k - n); }, tumbado = T => { let b = 17; if (T) for (let k = 10; k <= 18; k++) if (T[k] < T[b]) b = k; return b * G5; };
    const parte = (q, k) => { const s = q[3] < 0 ? por(q, -1) : q, a = 2 * Math.acos(lim(s[3], -1, 1)), l = Math.hypot(s[0], s[1], s[2]); return l < 1e-6 ? NADA : giro([s[0] / l, s[1] / l, s[2] / l], a * k); };
    /** Lleva un brazo a una postura, esté como esté en reposo: hacia dónde van el brazo y el antebrazo, en [fuera, arriba, delante]. k: cuánto. Lo que lleva en la mano se tuerce menos. */
    const alza = (r, x, a, b, k = 1) => {
      if (x.brazo < 0) return; const va = v => unit(mas(mas(por(x.fuera, v[0]), U, v[1]), F, v[2])), Q = haciaDe(dir(x.brazo), va(a), k), R = junta(haciaDe(lleva(Q, dir(x.ante)), va(b), k), Q); r.q[x.brazo] = Q; r.q[x.ante] = junta(inversa(Q), R); if (H[x.mano].agarra) r.q[x.mano] = parte(inversa(R), .6);
    };
    const mundo = (r, b) => enMundo(H, r, b);
    /** Dobla una pata para que su punta quede en T y plana, con la rodilla hacia donde ya la tiene (o hacia a). El tronco tiene que estar ya en su postura. */
    const clava = (r, A, B, C, T, a) => {
      if (A < 0) return; const p = mundo(r, H[A].padre), J = mas(p.s, lleva(p.q, menos(H[A].pos, H[H[A].padre].pos))), d1 = menos(H[B].pos, H[A].pos), d2 = menos(H[C].pos, H[B].pos), l1 = largo(d1), l2 = largo(d2), e0 = unit(menos(H[C].pos, H[A].pos)), n0 = mas(d1, e0, -punto(d1, e0)), D = menos(T, J), l = lim(largo(D), Math.abs(l1 - l2) * 1.05 + 1e-3, (l1 + l2) * .9995), e = unit(D), h = H.cuatro && largo(n0) > (l1 + l2) * .03 ? n0 : a, n = unit(mas(h, e, -punto(h, e))), c = lim((l1 * l1 + l * l - l2 * l2) / (2 * l1 * l), -1, 1), t = mas(por(e, c), n, Math.sqrt(1 - c * c));
      const w1 = junta(haciaDe(lleva(p.q, unit(d1)), t), p.q), w2 = junta(haciaDe(lleva(w1, unit(d2)), unit(menos(mas(J, e, l), mas(J, t, l1)))), w1); r.q[A] = junta(inversa(p.q), w1); r.q[B] = junta(inversa(w1), w2); r.q[C] = inversa(w2);
    };
    const NO = [0, 0, 0], pisa = (r, va = () => NO) => { for (const x of S) if (x.muslo >= 0) clava(r, x.muslo, x.pierna, x.pie, mas(H[x.pie].pos, va(x)), F); }, pisaDelante = (r, va = () => NO) => { for (const x of S) if (x.brazo >= 0) clava(r, x.brazo, x.ante, x.mano, mas(H[x.mano].pos, va(x)), por(F, -1)); };
    // el suelo: en reposo, lo más bajo de los pies (con peana, su parte de arriba)
    const bajo = (r, b, E) => { const w = mundo(r, b); let m = 1e9, p = null; for (const v of E) { const t = lleva(w.q, v), y = w.s[1] + t[1]; if (y < m) { m = y; p = t; } } return { w, m, p }; };
    const plantas = [...S.map(x => x.pie), ...(H.cuatro ? S.map(x => x.mano) : [])].filter(b => b >= 0).map(b => { const a = H[b].pos, p = H[b].fin, t = [0, -a[1], 0], u = [p[0] - a[0], -a[1], p[2] - a[2]]; return [b, H.extremos?.[b] || [t, u, mas(t, menos(u, t), -.4)]]; }), pisado = plantas.length ? Math.min(...plantas.map(([b, E]) => H[b].pos[1] + Math.min(...E.map(v => v[1])))) : 0;
    /** Sube o baja el cuerpo para que el pie más bajo toque el suelo justo. vuela: puede haber ratos sin ningún pie en el suelo, pero ninguno lo atraviesa. */
    const apoya = (r, vuela) => { const m = Math.min(...plantas.map(([b, E]) => bajo(r, b, E).m)) - pisado; if (plantas.length && (!vuela || m < 0)) r.y[1] -= m; return r; };
    const suelo = H.some(h => h.rol === "raiz") ? pisado : 0, manos = H.cuatro ? [] : S.map(x => x.mano).filter(b => b >= 0 && H.extremos?.[b]).map(b => [b, H.extremos[b], Math.min(suelo, H[b].pos[1] + Math.min(...H.extremos[b].map(v => v[1])))]);
    /** Si la espada, el escudo o la mano se meten en el suelo, gira la mano lo justo para que lo rocen. */
    const levanta = r => {
      for (const [b, E, z] of manos) for (let v = 0; v < 3; v++) { const { w, m, p } = bajo(r, b, E); if (m > z - 1e-3) break; const l = largo(p), h = Math.hypot(p[0], p[2]), y = lim((z - w.s[1]) / l, -1, 1), t = mas(por(h > l * .03 ? [p[0] / h, 0, p[2] / h] : F, Math.sqrt(1 - y * y)), U, y); r.q[b] = junta(inversa(mundo(r, H[b].padre).q), junta(haciaDe(por(p, 1 / l), t), w.q)); } return r;
    };
    const M = [];
    M.push({ nombre: "quieto", dura: 3.2, f: u => { const r = nuevo(); respira(r, u); return r; } });
    if (H.cuatro) {
      const patas = [[S[0], 1, 0], [S[0], 0, .25], [S[1], 1, .5], [S[1], 0, .75]], trota = [[S[0], 1, 0], [S[1], 0, 0], [S[1], 1, .5], [S[0], 0, .5]];
      const marcha = (r, u, lista, amp, dobla) => { for (const [x, atras, f] of lista) { const w = (u + f) * TAU, a = amp * sin(w), c = dobla * max0(cos(w)) ** 1.5; atras ? paso(r, x.muslo, x.pierna, x.pie, a, c, .6) : paso(r, x.brazo, x.ante, x.mano, a, c * .8, .6); } };
      M.push({ nombre: "andar", dura: 1.15, f: u => { const r = nuevo(), w = u * TAU; marcha(r, u, patas, .36, .7); r.y[1] = -pata * .02 * (1 - cos(w * 2)); pon(r, i.columna, eje(.04 * sin(w))); pon(r, i.cuello, lat(.05 * sin(w * 2))); colas.forEach((b, n) => pon(r, b, eje(.2 * sin(w - n * .8)))); return apoya(r); } });
      M.push({ nombre: "correr", dura: .55, f: u => { const r = nuevo(), w = u * TAU; for (const x of S) { const g = x.s ? .5 : 0; paso(r, x.muslo, x.pierna, x.pie, .72 * sin(w + g), 1.05 * max0(cos(w + g)) ** 1.4, .5); paso(r, x.brazo, x.ante, x.mano, .72 * sin(w + 2.6 + g), .95 * max0(cos(w + 2.6 + g)) ** 1.4, .5); } r.y[1] = pata * (.09 * sin(w - 1) - .03); pon(r, i.cadera, lat(.09 * sin(w))); pon(r, i.columna, lat(-.1 * sin(w))); pon(r, i.cuello, lat(-.1 * sin(w + .6))); colas.forEach((b, n) => pon(r, b, lat(-.25 * sin(w - n * .7)))); return apoya(r, true); } });
      M.push({ nombre: "trotar", dura: .72, f: u => { const r = nuevo(), w = u * TAU; marcha(r, u, trota, .5, 1); r.y[1] = pata * .045 * (Math.abs(sin(w)) - .6); colas.forEach((b, n) => pon(r, b, eje(.15 * sin(w - n * .8)))); return apoya(r, true); } });
      const ata = S.find(x => x.muslo >= 0), adelante = S.find(x => x.brazo >= 0), lomo = adelante ? Math.abs(punto(menos(H[adelante.brazo].pos, H[0].pos), F)) || pata : pata;
      if (ata && adelante) {
        M.push({ nombre: "sentado", dura: 3, f: u => {      // el trasero baja hasta el suelo y el pecho se queda a su altura
          const r = nuevo(), w = u * TAU, baja = pata * .56, t = Math.asin(lim(baja / lomo, 0, .8)); r.y[1] = -baja; pon(r, i.cadera, lat(-t)); pon(r, i.pecho, lat(-.02 * sin(w))); pon(r, i.cuello, lat(t * .5)); pon(r, i.cabeza, lat(t * .45 + .03 * sin(w)), eje(.12 * sin(w)));
          pisa(r, () => por(F, pata * .2)); pisaDelante(r, () => por(F, -lomo * (1 - cos(t)))); colas.forEach((b, n) => pon(r, b, eje(.3 * sin(w * 2 - n * .8)), lat(n ? 0 : t))); return r;
        } });
        M.push({ nombre: "comer", dura: 2.6, f: u => {
          const r = nuevo(), w = u * TAU; r.y[1] = -pata * .05; pon(r, i.cadera, lat(.1)); pon(r, i.columna, lat(.08)); pon(r, i.pecho, lat(.12)); pon(r, i.cuello, lat(.75 + .05 * sin(w))); pon(r, i.cabeza, lat(.28 + .1 * sin(w * 4))); pisa(r); pisaDelante(r); colas.forEach((b, n) => pon(r, b, eje(.22 * sin(w * 2 - n * .8)))); return r;
        } });
        M.push({ nombre: "atacar", dura: .9, f: u => {
          const r = nuevo(), carga = suave(0, .3, u) * (1 - suave(.34, .5, u)), da = suave(.36, .52, u) * (1 - suave(.62, 1, u)); r.y = mas([0, -pata * (.16 * carga + .04 * da), 0], F, pata * (.34 * da - .16 * carga)); pon(r, i.cadera, lat(.12 * carga - .2 * da)); pon(r, i.columna, lat(.1 * carga - .06 * da)); pon(r, i.cuello, lat(.25 * carga - .1 * da)); pon(r, i.cabeza, lat(-.2 * carga + .3 * da));
          pisa(r); pisaDelante(r, x => mas([0, pata * .5 * Math.sin(Math.PI * da), 0], F, pata * .5 * da)); colas.forEach((b, n) => pon(r, b, lat(-.25 * da + .15 * carga))); return r;
        } });
        M.push({ nombre: "caer", dura: 1.5, queda: true, f: u => {      // de lado
          const r = nuevo(), k = lim((u - .08) / .46, 0, 1), t = tumbado(H.lado) * k ** 2.2 - .07 * Math.sin(Math.PI * lim((u - .54) / .18, 0, 1)), floja = suave(0, .5, u); r.y = mas([0, altura(H.lado, t) - altura(H.lado, 0), 0], L, -alta * sin(t) * .8); pon(r, i.cadera, fr(t)); pon(r, i.cuello, lat(.25 * floja)); pon(r, i.cabeza, lat(.15 * floja));
          for (const x of S) { const g = x.s ? 1 : .6; paso(r, x.muslo, x.pierna, x.pie, .3 * floja * g, .45 * floja * g, .3); paso(r, x.brazo, x.ante, x.mano, .22 * floja * g, .3 * floja * g, .3); } return r;
        } });
      }
      return M;
    }
    const conPiernas = S.some(x => x.muslo >= 0), conBrazos = S.some(x => x.brazo >= 0);
    if (conPiernas) {
      M.push({ nombre: "andar", dura: 1.05, f: u => {
        const r = nuevo(), w = u * TAU; r.y[1] = -pata * .04 * (1 - cos(2 * w)); r.y = mas(r.y, L, pata * .02 * cos(w)); pon(r, i.cadera, eje(-.08 * sin(w)), fr(.03 * cos(w))); pon(r, i.columna, lat(.035), eje(.07 * sin(w))); pon(r, i.pecho, eje(.09 * sin(w))); pon(r, i.cabeza, eje(-.08 * sin(w)), lat(-.03));
        S.forEach((x, k) => { const g = w + x.s * Math.PI; paso(r, x.muslo, x.pierna, x.pie, .46 * sin(g) + .06, .1 + .95 * max0(cos(g)) ** 1.5); pon(r, x.brazo, lat(.42 * sin(g)), baja[k]); pon(r, x.ante, lat(-.22 - .2 * max0(-sin(g)))); }); return apoya(r);
      } });
      M.push({ nombre: "correr", dura: .64, f: u => {
        const r = nuevo(), w = u * TAU; r.y[1] = pata * (.1 * Math.abs(sin(w + .5)) - .09); pon(r, i.cadera, lat(.1), eje(-.12 * sin(w))); pon(r, i.columna, lat(.1), eje(.12 * sin(w))); pon(r, i.pecho, lat(.05), eje(.16 * sin(w))); pon(r, i.cabeza, eje(-.16 * sin(w)), lat(-.2));
        S.forEach((x, k) => { const g = w + x.s * Math.PI; paso(r, x.muslo, x.pierna, x.pie, .85 * sin(g) + .28, .3 + 1.55 * max0(cos(g - .3)) ** 1.4, .55); pon(r, x.brazo, lat(.8 * sin(g) + .1), baja[k]); pon(r, x.ante, lat(-1.35)); }); return apoya(r, true);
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
    const listas = () => M.map(a => ({ ...a, f: u => levanta(a.f(u)) })); if (!conPiernas) return listas();
    M.push({ nombre: "bailar", dura: 1.9, f: u => {
      const r = nuevo(), w = u * TAU, s = sin(w), b = .5 - .5 * cos(w * 2); r.y = mas([0, -pata * (.05 + .06 * b), 0], L, pata * .08 * s); pon(r, i.cadera, eje(.2 * s), fr(.09 * s)); pon(r, i.columna, eje(-.18 * s), fr(-.12 * s)); pon(r, i.pecho, eje(-.22 * s), fr(-.08 * s)); pon(r, i.cabeza, fr(.1 * s), lat(.09 * cos(w * 2)));
      pisa(r, x => [0, pata * .13 * max0(x.s ? s : -s) ** 1.6, 0]); S.forEach(x => { const v = x.s ? -s : s; alza(r, x, [.8, -.25 + .6 * v, .35], [.1 + .25 * v, .8 + .2 * v, .55 - .35 * v]); }); colas.forEach((q, n) => pon(r, q, eje(.35 * sin(w - n * .6)))); return r;
    } });
    M.push({ nombre: "celebrar", dura: 1.05, f: u => {
      const r = nuevo(), x0 = (u + .28) % 1, c = x0 < .5 ? sin(x0 * TAU) : 0, v = (x0 - .5) * 2, aire = v > 0 ? 4 * v * (1 - v) : 0, w = u * TAU; r.y[1] = pata * (.2 * aire - .13 * c); pon(r, i.columna, lat(.14 * c - .06 * aire)); pon(r, i.pecho, lat(-.1 * aire)); pon(r, i.cabeza, lat(-.16 - .1 * aire + .1 * c)); pisa(r, () => [0, pata * .25 * aire, 0]);
      S.forEach(x => alza(r, x, [.75 - .25 * aire, .35 + .6 * aire, .25], [.1 + .2 * aire, 1, .2 - .1 * aire])); colas.forEach((q, n) => pon(r, q, eje(.3 * sin(w - n * .7)))); return r;
    } });
    M.push({ nombre: "agachado", dura: 1.35, f: u => {
      const r = nuevo(), w = u * TAU, A = pata * .3; r.y[1] = -pata * (.27 + .02 * cos(w * 2)); pon(r, i.cadera, lat(.28), eje(-.08 * sin(w))); pon(r, i.columna, lat(.26), eje(.08 * sin(w))); pon(r, i.pecho, lat(.14), eje(.08 * sin(w))); pon(r, i.cabeza, lat(-.5), eje(-.08 * sin(w)));
      pisa(r, x => { const p = (u + (x.s ? .5 : 0)) % 1, q = (p - .6) / .4; return p < .6 ? por(F, A * (1 - p / .3)) : mas([0, pata * .16 * sin(Math.PI * q), 0], F, -A * cos(Math.PI * q)); }); S.forEach(x => { const v = sin(w + (x.s ? Math.PI : 0)); alza(r, x, [.35, -.85, .4 - .25 * v], [-.1, .35 - .15 * v, 1]); }); colas.forEach((q, n) => pon(r, q, eje(.15 * sin(w - n * .7)))); return r;
    } });
    M.push({ nombre: "recibir", dura: .6, f: u => {
      const r = nuevo(), k = suave(0, .16, u) * (1 - suave(.28, 1, u)); r.y = mas([0, -pata * .07 * k, 0], F, -pata * .15 * k); pon(r, i.cadera, lat(-.1 * k), eje(.12 * k)); pon(r, i.columna, lat(-.24 * k)); pon(r, i.pecho, lat(-.2 * k), eje(.16 * k)); pon(r, i.cabeza, lat(-.22 * k), eje(-.2 * k)); pisa(r); S.forEach(x => alza(r, x, [.75, -.35, .45], [.35, .1, 1], k * .8)); return r;
    } });
    M.push({ nombre: "caer", dura: 1.6, queda: true, f: u => {      // de espaldas: gira sobre los talones, rebota un poco y se queda en el suelo
      const r = nuevo(), k = lim((u - .1) / .46, 0, 1), t = tumbado(H.atras) * k ** 2.1 - .09 * Math.sin(Math.PI * lim((u - .56) / .18, 0, 1)), golpe = suave(0, .12, u) * (1 - suave(.2, .5, u)), floja = suave(.12, .6, u); r.y = mas([0, altura(H.atras, t) - altura(H.atras, 0), 0], F, -alta * sin(t) * .85); pon(r, i.cadera, lat(-t)); pon(r, i.columna, lat(-.2 * golpe + .08 * floja * (1 - floja) * 4)); pon(r, i.cabeza, lat(-.3 * golpe + .35 * floja * (1 - floja) * 4), eje(.25 * floja));
      S.forEach(x => { paso(r, x.muslo, x.pierna, x.pie, (x.s ? .42 : .08) * floja + .35 * golpe, (x.s ? .8 : .14) * floja + .6 * golpe, .2); alza(r, x, x.s ? [.9, .15, .1] : [.9, -.55, .1], x.s ? [.75, .55, .2] : [.9, -.2, .25], Math.max(floja, golpe * .5)); }); return r;
    } });
    M.push({ nombre: "sentado", dura: 3.2, f: u => {      // en un asiento a la altura de la rodilla
      const r = nuevo(), x0 = S.find(x => x.muslo >= 0); respira(r, u, .8); r.y[1] += H[x0.pie].pos[1] + m2 - H[x0.muslo].pos[1]; pon(r, i.columna, lat(.05)); pisa(r, () => por(F, m1 * .98)); S.forEach(x => alza(r, x, [.22, -.85, .45], [-.05, -.3, 1])); return r;
    } });
    return listas();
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
      const n = Math.max(8, Math.round(a.dura * porSegundo)), P = Array.from({ length: n + 1 }, (_, i) => a.f(i === n && !a.queda ? 0 : i / n)), pistas = [];
      // al saltar o golpear, el final es el principio: el último fotograma cierra la vuelta
      H.forEach((_, b) => { const giros = P.map(p => p.q[b].slice()); for (let i = 1; i <= n; i++) if (giros[i].reduce((s, x, e) => s + x * giros[i - 1][e], 0) < 0) giros[i] = giros[i].map(x => -x); const mueve = !b && P.some(p => p.y.some(x => Math.abs(x) > 1e-6)); if (giros.some(q => Math.abs(q[3]) < .999999) || mueve) pistas.push({ hueso: b, giros, ...(mueve && { sitios: P.map(p => p.y) }) }); });
      return { nombre: a.nombre, tiempos: P.map((_, i) => i / n * a.dura), pistas };
    });
  }

  /**
   * Una sola animación para el archivo del iPhone, que solo admite una: la elegida o, si no hay, una rutina corta que enseña varias. Las posturas
   * se funden al pasar de una a otra y el final casa con el principio. Menos de 10 segundos, y el iPhone la repite sin parar.
   */
  function rutina(H, elegida = "", porSegundo = 24) {
    const A = animaciones(H), una = n => A.find(a => a.nombre === n), sola = una(elegida); let L;
    if (sola) L = [[sola, sola.dura]]; else L = (H.cuatro ? [["quieto", 1.8], ["sentado", 3], ["andar", 2.3], ["quieto", 1.2]] : [["quieto", 1.6], ["saludar", 1.6], ["quieto", .8], ["bailar", 1.9], ["celebrar", 1.05], ["quieto", 1]]).map(([n, t]) => [una(n), t]).filter(x => x[0]);
    const funde = L.length > 1 ? .32 : 0, n = Math.round(L.reduce((s, x) => s + x[1], 0) * porSegundo), M = [], total = n / porSegundo, en = ([a], t) => a.f(a.queda ? Math.min(.9999, t / a.dura) : (t / a.dura % 1 + 1) % 1);
    for (let i = 0; i <= n; i++) {
      const t = i === n && !(sola && sola.queda) ? 0 : i / porSegundo; let k = 0, t0 = 0; while (k < L.length - 1 && t >= t0 + L[k][1]) t0 += L[k++][1]; let r = en(L[k], t - t0);
      const va = (j, tj, p) => { const o = en(L[j], tj); r = { q: r.q.map((q, b) => mezcla(q, o.q[b], p)), y: entre(r.y, o.y, p) }; }, s = x => x * x * (3 - 2 * x), d0 = t - t0, d1 = t0 + L[k][1] - t;      // a cada lado del cambio, media mezcla con la vecina
      if (funde && d0 < funde) { const j = (k + L.length - 1) % L.length; va(j, L[j][1] + d0, .5 * (1 - s(d0 / funde))); } else if (funde && d1 < funde) { const j = (k + 1) % L.length; va(j, -d1, .5 * (1 - s(d1 / funde))); } M.push(r);
    }
    for (let i = 1; i < M.length; i++) M[i].q = M[i].q.map((q, b) => { const a = M[i - 1].q[b]; return q[0] * a[0] + q[1] * a[1] + q[2] * a[2] + q[3] * a[3] < 0 ? q.map(x => -x) : q; });
    return { porSegundo, cuadros: M, dura: total };
  }

  return { huesos, pesar, animaciones, matrices, fotogramas, rutina };
}
if (typeof module !== "undefined") module.exports = crearEsqueleto;
