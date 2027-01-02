/**
 * El taller: ejecuta el código que escribe la IA (o la persona) y lo convierte en un plano para el motor.
 * Sin librerías: es una sola función para mandarla a un Worker, donde el código corre aislado, o probarla en Node.
 *
 * El código escribe con la y hacia ARRIBA, el suelo en y = 0 y el objeto centrado en x = 0, z = 0.
 */
function crearTaller(F) {
  "use strict";
  const TIPOS = new Set(["elipsoide", "esfera", "caja", "cilindro", "capsula", "tubo", "cuerpo", "torno", "silueta", "toro", "aro", "neumatico", "muelle", "engranaje", "tornillo", "texto", "cinta", "mechon"]);
  const num = F.num, v3 = a => [0, 1, 2].map(i => num(a && a[i], 0)), I = [1, 0, 0, 0, 1, 0, 0, 0, 1], quieto = A => A.every((x, i) => Math.abs(x - I[i]) < 1e-9);
  const POR_PUNTOS = new Set(["tubo", "cuerpo", "capsula", "muelle", "silueta", "torno"]);

  /** Giros exactamente como object.rotation.set(rx, ry, rz) de three.js, en grados. */
  function giro(r) {
    if (r === undefined || r === null) return I; const [a, b, c] = (Array.isArray(r) ? r : [0, 0, r]).map(g => num(g, 0) * Math.PI / 180), sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), sc = Math.sin(c), cc = Math.cos(c);
    return F.por([1, 0, 0, 0, ca, -sa, 0, sa, ca], F.por([cb, 0, sb, 0, 1, 0, -sb, 0, cb], [cc, -sc, 0, sc, cc, 0, 0, 0, 1]));
  }
  const junta = (P, Q) => ({ A: F.por(P.A, Q.A), t: F.lleva(P.A, ...Q.t).map((x, i) => x + P.t[i]) });
  /** Las copias de un conjunto entero: en fila, alrededor de un eje y en espejo, en los ejes de donde está escrito. */
  function copiasDe(o, base, k) {
    let L = [base]; const R = o.repite, G = o.radial;
    if (R && num(R.n, 1) > 1) { const n = F.lim(num(R.n, 1) | 0, 1, 60), d = v3(R.paso).map(x => x * k); L = L.flatMap(q => Array.from({ length: n }, (_, i) => ({ A: q.A, t: q.t.map((x, e) => x + d[e] * i) }))); }
    if (G && num(G.n, 1) > 1) {
      const n = F.lim(num(G.n, 1) | 0, 1, 60), e = { x: 0, y: 1, z: 2 }[G.eje] ?? 1, arco = num(G.arco, 360), c = base.t.slice(), [u, v] = [[1, 2], [0, 2], [0, 1]][e]; if (Array.isArray(G.c)) { c[u] = num(G.c[0], 0) * k; c[v] = num(G.c[1], 0) * k; }      // sin c, alrededor de su propio origen
      L = L.flatMap(q => Array.from({ length: n }, (_, i) => { const g = [0, 0, 0]; g[e] = (Math.abs(arco) >= 360 ? i / n : i / (n - 1)) * arco; const B = giro(g); return { A: F.por(B, q.A), t: F.lleva(B, ...q.t.map((x, j) => x - c[j])).map((x, j) => x + c[j]) }; }));
    }
    for (const [si, e] of [[o.espejo, 0], [o.espejoZ, 2]]) if (si === true) L = L.flatMap(q => [q, { A: q.A.map((x, i) => (i / 3 | 0) === e ? -x : x), t: q.t.map((x, i) => i === e ? -x : x) }]);
    return L;
  }
  /**
   * El giro propio de una pieza se guarda aparte: así se puede repetir ya girada y sus capas de color giran con ella.
   * Lo que se describe con puntos o con un perfil va alrededor de «c», si la da; lo demás gira alrededor de su centro.
   */
  function colocar(p) {
    const R = giro(p.rot), gira = !quieto(R), q = { ...p }, c = Array.isArray(p.c) ? v3(p.c) : null; delete q.rot;
    if (p.tipo === "cinta") { if ((!gira && !c) || !Array.isArray(p.puntos)) return q; delete q.c; q.puntos = p.puntos.filter(Array.isArray).map(k => [...F.lleva(R, ...v3(k)).map((x, i) => x + (c ? c[i] : 0)), ...k.slice(3)]); if (Array.isArray(p.cara)) q.cara = F.lleva(R, ...v3(p.cara)); return q; }
    if (POR_PUNTOS.has(p.tipo) && c) { delete q.c; if (p.tipo === "torno") q.c = [0, 0, 0]; if (gira || c.some(Boolean)) q.pon = { A: R, t: c }; return q; } if (!gira) return q;
    let C = c; if (!C) { const u = F.forma(q); if (!u) return q; C = [0, 1, 2].map(i => (u.caja[i] + u.caja[i + 3]) / 2); } const w = F.lleva(R, ...C); q.pon = { A: R, t: C.map((x, i) => x - w[i]) }; return q;
  }
  const SE_FUNDE = /^(piel|pelo|carne|cera|lana)$/;
  /** En qué eje se refleja un esqueleto del que solo se ha dado un lado: de pie, a lo ancho (x); un animal a lo largo de x, en z. */
  const ladoDe = (J, solo) => {
    const a = J.cadera, b = J.cuello || J.cabeza || J.pecho; if (a && b) { const d = b.map((v, i) => Math.abs(v - a[i])); if (d[0] > d[1] * .8 && d[0] > d[2]) return "z"; if (d[2] > d[1] * .8 && d[2] > d[0]) return "x"; }
    const junto = e => solo.every(n => J[n][e] > 0) || solo.every(n => J[n][e] < 0); return !junto(0) && junto(2) ? "z" : "x";
  };
  /** Dónde empieza y acaba cada capa: vale contarlo en los ejes de la pieza o desde su centro; se queda lo que cae sobre ella. */
  function centrarCapas(q, p) {
    if (!Array.isArray(p.c) || !Array.isArray(q.capas)) return q; const c = v3(p.c), va = POR_PUNTOS.has(p.tipo) ? -1 : 1; let K = null;
    const capas = q.capas.map(k => {
      const e = { x: 0, y: 1, z: 2 }[k && k.eje] ?? 1; if (!k || !(Number.isFinite(k.de) || Number.isFinite(k.a)) || !c[e]) return k; if (!K) { const u = F.forma(q); if (!u) return k; K = u.caja; }
      if (k.eje === "largo") return k; const de = num(k.de, K[e]), a = num(k.a, K[e + 3]), toca = d => Math.max(de, a) + d > K[e] && Math.min(de, a) + d < K[e + 3]; return toca(0) || !toca(c[e] * va) ? k : { ...k, de: de + c[e] * va, a: a + c[e] * va };
    });
    return { ...q, capas };
  }

  /**
   * correr: la función escrita por la IA. valores: lo elegido en los controles.
   * Devuelve { plano, medidas, avisos }; el plano ya va en los ejes del motor.
   */
  function ejecutar(correr, valores = {}) {
    const partes = [], medidas = [], avisos = [], moviles = {}, pila = [{ L: [{ A: I, t: [0, 0, 0] }], k: 1, movil: "" }]; let conjuntos = 0, esqueletoDe = null, datos = {}, semilla = num(valores["·semilla"], 20260101) | 0; const pieles = new Map();
    const taller = {
      /** Un control deslizante para la persona. Devuelve su valor. */
      medida(nombre, inicial, min, max, paso) {
        nombre = String(nombre).slice(0, 60); inicial = num(inicial, 1); min = Number.isFinite(min) ? min : 0; max = Number.isFinite(max) ? max : inicial * 3 || 1;
        paso = paso > 0 ? paso : [inicial, min, max].every(Number.isInteger) ? 1 : Math.pow(10, Math.floor(Math.log10((max - min) / 40 || 1)));
        const v = F.lim(Object.prototype.hasOwnProperty.call(valores, nombre) ? num(valores[nombre], inicial) : inicial, min, max);
        if (!medidas.some(m => m.nombre === nombre)) medidas.push({ nombre, valor: v, inicial, min, max, paso }); return v;
      },
      pieza(p) {
        if (!p || typeof p !== "object") throw new Error("pieza() necesita un objeto con sus datos.");
        if (!TIPOS.has(p.tipo)) throw new Error(`La pieza «${p.nombre || "sin nombre"}» tiene tipo "${p.tipo}", que no existe. Tipos: ${[...TIPOS].join(", ")}.`);
        if (p.tipo === "mechon") p = F.mechon(p); const e = pila[pila.length - 1]; let q = e.k === 1 ? p : F.escalar({ partes: [p] }, e.k).partes[0]; const cae = Array.isArray(p.desde), suelta = cae || (p.esparce && typeof p.esparce === "object");
        q = centrarCapas(colocar(q), e.k === 1 ? p : { ...p, c: Array.isArray(p.c) ? v3(p.c).map(x => x * e.k) : p.c }); if (p.fusion === undefined && !SE_FUNDE.test(F.limpiaMaterial(p.material))) q.fusion = 0; if (suelta && !cae && p.fusion === undefined && !p.mechon) q.fusion = 0; if (e.movil && !p.movil) q.movil = e.movil; if (e.quieta && p.quieta === undefined) q.quieta = true; if (pila.length > 1) q.conj = pila.slice(1).map(g => g.n);
        const pone = q => { if (partes.length >= 400) throw new Error("Hay más de 400 piezas, contando las de los bucles. Usa repite, radial, espejo o esparce para lo que se repite, o quita las que no se ven."); partes.push(q); };
        if (e.cae && !(suelta && !cae)) { const D = v3(p.desde), local = cae ? e.L.map(M => junta(M, { A: I, t: D.map(x => x * e.k) })) : e.L; if (e.cae.esparce) { delete q.desde; pone({ ...q, esparce: e.cae.esparce, local }); } else pone({ ...q, sobre: e.cae.sobre, hacia: e.cae.hacia, desde: e.cae.sitios.map(s => s.t), voltea: e.cae.sitios.map(s => s.voltea), ...(e.cae.sitios.some(s => !quieto(s.A)) && { ejes: e.cae.sitios.map(s => s.A), arriba: e.cae.sitios.map(s => s.U) }), local }); }      // todo el conjunto apoyado en otra pieza
        else if (cae) for (const M of e.L) pone({ ...q, ...(!quieto(M.A) && { ejes: M.A }), desde: F.lleva(M.A, ...v3(q.desde)).map((x, i) => x + M.t[i]) });
        else pone(suelta || (e.L.length === 1 && quieto(e.L[0].A) && !e.L[0].t.some(Boolean)) ? q : { ...q, en: e.L });
        return q;
      },
      /** Un conjunto colocado, girado, agrandado y repetido entero: dentro, las piezas se escriben alrededor de su propio origen. */
      grupo(o, f) {
        if (typeof o === "function") { f = o; o = {}; } if (typeof f !== "function") throw new Error("grupo() necesita una función con sus piezas."); o = o || {};
        const e = pila[pila.length - 1], k = e.k * F.lim(num(o.escala, 1), .01, 100);
        if (o.esparce && typeof o.esparce === "object" && !e.cae) {      // todo el conjunto, repartido por una superficie: flores, árboles, farolas
          pila.push({ L: copiasDe({ ...o, radial: null, repite: null, espejo: false, espejoZ: false }, { A: giro(o.rot), t: v3(o.c).map(x => x * k) }, k), k, n: ++conjuntos, movil: "", quieta: o.quieta === true || e.quieta, cae: { esparce: e.k === 1 ? o.esparce : F.escalar({ partes: [{ esparce: o.esparce }] }, e.k).partes[0].esparce } }); try { return f(); } finally { pila.pop(); }
        }
        if (Array.isArray(o.desde) && !e.cae) {      // cae sobre una superficie: dentro, z mira hacia fuera de ella
          const S = copiasDe(o, { A: I, t: v3(o.desde).map(x => x * e.k) }, e.k), sitios = e.L.flatMap(P => S.map(Q => ({ ...junta(P, Q), U: P.A }))).slice(0, 200).map(M => ({ t: M.t, A: M.A, U: M.U, voltea: F.determinante(M.A) < 0 }));
          pila.push({ L: [{ A: giro(o.rot), t: v3(o.c).map(x => x * k) }], k, n: ++conjuntos, movil: o.movil || e.movil, quieta: o.quieta === true || e.quieta, cae: { sitios, sobre: o.sobre, hacia: o.hacia } }); try { return f(); } finally { pila.pop(); }
        }
        const C = copiasDe(o, { A: giro(o.rot), t: v3(o.c || o.en).map(x => x * e.k) }, e.k), L = e.L.flatMap(P => C.map(Q => junta(P, Q))).slice(0, 400); pila.push({ L, k, n: ++conjuntos, movil: o.movil || e.movil, quieta: o.quieta === true || e.quieta, cae: e.cae });
        try { return f(); } finally { pila.pop(); }
      },
      /** El punto de la superficie de una pieza ya escrita más cercano a otro o, con «hacia», el primero que toca yendo en esa dirección. En .n, hacia dónde mira. */
      enPiel(nombre, punto, hacia) {
        const N = (Array.isArray(nombre) ? nombre : [nombre]).map(n => String(n).trim().toLowerCase()), i = partes.map((p, i) => [p, i]).filter(([p]) => !p.resta && N.some(n => F.seLlama(String(p.nombre || "").trim().toLowerCase(), n))).map(([, i]) => i), falta = i.filter(k => !pieles.has(k)); if (!i.length) throw new Error(`enPiel() no encuentra la pieza «${N.join(", ")}». Escríbela antes.`);
        for (const k of falta) pieles.set(k, F.leerPartes({ simetria: "no", ejeX: 0, ejeZ: 0, partes: [partes[k].desde || partes[k].esparce || partes[k].rodea !== undefined ? null : partes[k]] })); const L = i.flatMap(k => pieles.get(k)); if (!L.length) throw new Error(`enPiel() no puede medir «${N.join(", ")}»: se coloca sola después (desde, esparce o rodea).`);
        const e = pila[pila.length - 1], M = e.L[0], d = (x, y, z) => { let m = 1e9; for (const h of L) { const v = h.d(x, y, z); if (v < m) m = v; } return m; }, n = (x, y, z) => F.unit([d(x + .7, y, z) - d(x - .7, y, z), d(x, y + .7, z) - d(x, y - .7, z), d(x, y, z + .7) - d(x, y, z - .7)]), vuelve = P => { const w = P.map((x, j) => x - M.t[j]); return [0, 1, 2].map(j => (M.A[j] * w[0] + M.A[3 + j] * w[1] + M.A[6 + j] * w[2]) / e.k); };
        let P = F.lleva(M.A, ...v3(punto).map(x => x * e.k)).map((x, j) => x + M.t[j]);
        if (Array.isArray(hacia)) { const D = F.unit(F.lleva(M.A, ...v3(hacia))), P0 = P; let s = 0, fuera = 0; const va = q => P0.map((x, j) => x + D[j] * q); for (let v = 0; v < 400 && s < 4000; v++) { const w = d(...P); if (w < .05) { if (w < -.05 && s > fuera) { let a = fuera, b = s; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (d(...va(m)) > 0) a = m; else b = m; } P = va(b); } break; } fuera = s; s += Math.max(.3, w * .8); P = va(s); } if (s >= 4000) throw new Error(`enPiel(): desde [${v3(punto).map(Math.round)}] hacia [${v3(hacia)}] no se toca «${N.join(", ")}».`); }
        else for (let v = 0; v < 40; v++) { const w = d(...P); if (Math.abs(w) < .04) break; const g = n(...P); P = P.map((x, j) => x - g[j] * w * .9); }
        const S = vuelve(P); S.n = F.lleva([M.A[0], M.A[3], M.A[6], M.A[1], M.A[4], M.A[7], M.A[2], M.A[5], M.A[8]], ...n(...P)); return S;
      },
      /** Un punto de dentro de un grupo, en los ejes del modelo: para que algo de fuera llegue justo hasta él. */
      enModelo(punto) { const e = pila[pila.length - 1], M = e.L[0]; if (e.cae) throw new Error("enModelo() no vale dentro de un grupo con desde o esparce: se coloca solo después."); return F.lleva(M.A, ...v3(punto).map(x => x * e.k)).map((x, i) => x + M.t[i]); },
      /** Radio que tiene un perfil de torno a esa altura. */
      radioEn(perfil, y) { return F.radioEn(perfil, num(y, 0)); },
      movil(nombre, o = {}) { const e = pila[pila.length - 1], P = e.L[0], j = { x: 0, y: 1, z: 2 }[o.eje] ?? 2; moviles[String(nombre)] = { ...o, ...(!quieto(P.A) && { eje: [P.A[j], P.A[3 + j], P.A[6 + j]] }), ...(e.cae && { apoyado: true, eje: [P.A[j], P.A[3 + j], P.A[6 + j]] }), ...(Array.isArray(o.pivote) && { pivote: F.lleva(P.A, ...v3(o.pivote).map(x => x * e.k)).map((x, i) => x + P.t[i]) }) }; },
      esqueleto(o) { const e = pila[pila.length - 1], P = e.L[0]; esqueletoDe = o && typeof o === "object" ? Object.fromEntries(Object.entries(o).filter(([, p]) => Array.isArray(p)).map(([n, p]) => [n, F.lleva(P.A, ...v3(p).map(x => x * e.k)).map((x, i) => x + P.t[i])])) : null; },
      modelo(o) { if (o && typeof o === "object") datos = { ...datos, ...o }; },
      /** Azar que siempre sale igual, para piedras, hojas y manchas. */
      azar(a = 0, b = 1) { semilla = semilla + 0x6D2B79F5 | 0; let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return a + ((t ^ t >>> 14) >>> 0) / 4294967296 * (b - a); }
    };
    const vuelve = correr(taller); if (vuelve && typeof vuelve === "object" && !Array.isArray(vuelve) && !vuelve.tipo) datos = { ...datos, ...vuelve };
    if (!partes.some(p => !p.resta)) throw new Error("El código no crea ninguna pieza: usa pieza({ ... }).");
    let plano = { simetria: "no", ejeX: 0, ejeZ: 0, partes, moviles }; if (typeof datos.nombre === "string") plano.nombre = datos.nombre.slice(0, 60); if (num(datos.alto, 0) > 0) plano.alto_cm = num(datos.alto, 0); if (["x", "z", "no"].includes(datos.simetria)) plano.simetria = datos.simetria;
    if (esqueletoDe) { const J = plano.esqueleto = esqueletoDe, solo = Object.keys(J).filter(n => /D$/.test(n) && !J[n.slice(0, -1) + "I"]); if (plano.simetria === "no" && solo.length) plano.simetria = ladoDe(J, solo); }
    // qué piezas no han salido, y todo a una escala con la que el motor trabaja cómodo
    const L = F.leerPartes(plano), salen = new Set(L.map(p => p.orden)), mal = partes.filter((p, i) => !salen.has(i) && !(p.tipo === "cinta" && p.rodea !== undefined && p.sobre)); if (mal.length) avisos.push("No han salido por faltarles datos o tener números no válidos: " + mal.slice(0, 12).map(p => `«${p.nombre || p.tipo}» (${p.tipo})`).join(", "));
    if (!L.some(p => !p.resta)) throw new Error("Ninguna pieza es válida. " + avisos.join(" "));
    const nombres = new Set(partes.map(p => String(p.nombre || "").trim().toLowerCase())), perdidas = partes.flatMap(p => [...(Array.isArray(p.con) ? p.con : p.con ? [p.con] : []), ...(Array.isArray(p.sobre) ? p.sobre : [p.sobre]), p.esparce && p.esparce.sobre].filter(n => typeof n === "string" && ![...nombres].some(m => F.seLlama(m, n))).map(n => `«${p.nombre || p.tipo}» busca la pieza «${n}», que no existe`)); if (perdidas.length) avisos.push([...new Set(perdidas)].slice(0, 8).join("; "));
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const p of L) if (!p.resta && !p.def.desde && !p.def.esparce) for (let e = 0; e < 3; e++) { a[e] = Math.min(a[e], p.caja[e]); b[e] = Math.max(b[e], p.caja[e + 3]); } const lado = Math.max(...b.map((x, e) => x - a[e]));
    if (lado > 0 && (lado < 550 || lado > 1700)) plano = { ...F.escalar(plano, 1000 / lado), escala: 1000 / lado };
    return { plano: F.darVuelta(plano), medidas, avisos };
  }

  return { ejecutar, giro };
}
if (typeof module !== "undefined") module.exports = crearTaller;
