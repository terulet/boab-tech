/**
 * El taller: ejecuta el código que escribe la IA (o la persona) y lo convierte en un plano para el motor.
 * Sin librerías: es una sola función para mandarla a un Worker, donde el código corre aislado, o probarla en Node.
 *
 * El código escribe con la y hacia ARRIBA, el suelo en y = 0 y el objeto centrado en x = 0, z = 0.
 */
function crearTaller(F) {
  "use strict";
  const TIPOS = new Set(["elipsoide", "esfera", "caja", "cilindro", "capsula", "tubo", "cuerpo", "torno", "silueta", "toro", "aro", "muelle", "engranaje", "tornillo"]);
  const num = F.num, v3 = a => [0, 1, 2].map(i => num(a && a[i], 0));

  /**
   * correr: la función escrita por la IA. valores: lo elegido en los controles.
   * Devuelve { plano, medidas, avisos }; el plano ya va en los ejes del motor.
   */
  function ejecutar(correr, valores = {}) {
    const partes = [], medidas = [], avisos = [], moviles = {}, pila = [{ A: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0], movil: "" }]; let esqueletoDe = null, datos = {}, semilla = 20260101;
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
        if (partes.length >= 400) throw new Error("Hay más de 400 piezas. Usa repite y radial para lo que se repite, o quita las que no se ven.");
        if (p.rot) p = { ...p, rot: Array.isArray(p.rot) ? [-num(p.rot[0], 0), num(p.rot[1], 0), num(p.rot[2], 0)] : num(p.rot, 0) };
        const e = pila[pila.length - 1], quieta = e.A.every((x, i) => Math.abs(x - (i % 4 ? 0 : 1)) < 1e-9) && !e.t.some(Boolean), q = { ...p, ...(Array.isArray(p.desde) ? { desde: F.lleva(e.A, ...v3(p.desde)).map((x, i) => x + e.t[i]) } : !quieta && { en: { A: e.A, t: e.t } }), ...(e.movil && !p.movil && { movil: e.movil }) };
        partes.push(q); return q;
      },
      /** Un conjunto colocado y girado entero: dentro, las piezas se escriben alrededor de su propio origen. */
      grupo(o, f) {
        if (typeof o === "function") { f = o; o = {}; } if (typeof f !== "function") throw new Error("grupo() necesita una función con sus piezas.");
        const e = pila[pila.length - 1], B = giro(o.rot), t = v3(o.c || o.en); pila.push({ A: F.por(e.A, B), t: F.lleva(e.A, ...t).map((x, i) => x + e.t[i]), movil: o.movil || e.movil });
        try { return f(); } finally { pila.pop(); }
      },
      movil(nombre, o = {}) { const e = pila[pila.length - 1]; moviles[String(nombre)] = { ...o, ...(Array.isArray(o.pivote) && { pivote: F.lleva(e.A, ...v3(o.pivote)).map((x, i) => x + e.t[i]) }) }; },
      esqueleto(o) { esqueletoDe = o && typeof o === "object" ? o : null; },
      modelo(o) { if (o && typeof o === "object") datos = { ...datos, ...o }; },
      /** Azar que siempre sale igual, para piedras, hojas y manchas. */
      azar(a = 0, b = 1) { semilla = semilla + 0x6D2B79F5 | 0; let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return a + ((t ^ t >>> 14) >>> 0) / 4294967296 * (b - a); }
    };
    const vuelve = correr(taller); if (vuelve && typeof vuelve === "object" && !Array.isArray(vuelve) && !vuelve.tipo) datos = { ...datos, ...vuelve };
    if (!partes.some(p => !p.resta)) throw new Error("El código no crea ninguna pieza: usa pieza({ ... }).");
    let plano = { simetria: "no", ejeX: 0, ejeZ: 0, partes, moviles }; if (typeof datos.nombre === "string") plano.nombre = datos.nombre.slice(0, 60); if (num(datos.alto, 0) > 0) plano.alto_cm = num(datos.alto, 0); if (["x", "z", "no"].includes(datos.simetria)) plano.simetria = datos.simetria;
    if (esqueletoDe) { plano.esqueleto = Object.fromEntries(Object.entries(esqueletoDe).filter(([, p]) => Array.isArray(p)).map(([n, p]) => [n, v3(p)])); if (plano.simetria === "no") plano.simetria = Object.keys(plano.esqueleto).some(n => /[DI]$/.test(n) && Math.abs(plano.esqueleto[n][2]) > Math.abs(plano.esqueleto[n][0]) * 3) ? "z" : "x"; }
    // qué piezas no han salido, y todo a una escala con la que el motor trabaja cómodo
    const L = F.leerPartes(plano), salen = new Set(L.map(p => p.orden)), mal = partes.filter((_, i) => !salen.has(i)); if (mal.length) avisos.push("No han salido por faltarles datos o tener números no válidos: " + mal.slice(0, 12).map(p => `«${p.nombre || p.tipo}» (${p.tipo})`).join(", "));
    if (!L.some(p => !p.resta)) throw new Error("Ninguna pieza es válida. " + avisos.join(" "));
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const p of L) if (!p.resta) for (let e = 0; e < 3; e++) { a[e] = Math.min(a[e], p.caja[e]); b[e] = Math.max(b[e], p.caja[e + 3]); } const lado = Math.max(...b.map((x, e) => x - a[e]));
    if (lado < 550 || lado > 1700) plano = F.escalar(plano, 1000 / lado);
    return { plano: F.darVuelta(plano), medidas, avisos };
  }
  /** Los giros van como en three.js: rx lleva lo de arriba hacia delante, ry el frente hacia la derecha, rz lo de la derecha hacia arriba. */
  const giro = r => F.matriz(Array.isArray(r) ? [-num(r[0], 0), num(r[1], 0), num(r[2], 0)] : r) || [1, 0, 0, 0, 1, 0, 0, 0, 1];

  return { ejecutar };
}
if (typeof module !== "undefined") module.exports = crearTaller;
