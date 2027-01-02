/**
 * Conjuntos: varios modelos a juego pedidos de una vez.
 *
 * La IA decide primero la ficha (estilo, paleta y lista de piezas con su altura real). Después cada pieza se hace como un modelo normal, con la
 * ficha delante y con una foto y los materiales de la primera que se termine: así todas parecen de la misma mano.
 *
 *   it.conjunto = { id, pedido, n }                                                       antes de pensarlo
 *               = { …, nombre, estilo, paleta: [{ nombre, color, material, uso }], piezas: [{ nombre, alto }],
 *                   muestra: { id, de, foto, materiales } }                               después; es el mismo objeto en todas sus piezas
 *   it.puesto   = qué pieza del conjunto es
 */
"use strict";

const GUIA_CONJUNTO = `Eres director de arte de un estudio de videojuegos. La persona quiere un CONJUNTO de {N} modelos 3D a juego: «{PEDIDO}».
Decide las {N} piezas y la ficha de estilo que comparten. Cada una la hará después un modelador que solo verá la ficha y la descripción de la suya: cuanto más concreta sea la ficha, más parecerán de la misma mano.

- Si la persona nombra piezas, van esas; completa hasta {N} con las que mejor casen. Cada pieza es UN solo objeto o personaje, útil por sí mismo en un juego. Nada de escenas ni de «varios…», y ninguna repetida: distintas en forma, en tamaño y en función, con una protagonista grande y vistosa, varias medianas y alguna pequeña.
- Pon la primera la que mejor enseñe el estilo y use más colores de la paleta: servirá de muestra a las demás.
- "estilo", de 60 a 120 palabras: época y ambiente; proporciones (macizas, esbeltas, cabezonas…); cómo son las formas y los cantos; el grosor en centímetros de lo que se repite (tablas, marcos, clavos, costuras); qué desgaste llevan; y un MOTIVO que aparece en todas (un emblema, un herraje, una cenefa, un nudo).
- "paleta": de 5 a 8 colores, con su material y para qué se usa cada uno. Pocos, con carácter y con un acento vivo. Los materiales: pintura, metal, cromo, goma, plastico, cristal, ceramica, cuero, tela, papel, madera, piedra, tierra, hierba, hoja, hueso, piel o pelo.
- "pedido" de cada pieza, de 35 a 80 palabras: qué es, su forma, sus partes, los detalles que la hacen especial y dónde lleva el motivo. Sin repetir el estilo.
- "alto_cm": su altura real, coherente con las demás.

Responde solo con JSON, sin explicaciones:
{"nombre":"Taberna pirata","estilo":"…","paleta":[{"nombre":"roble viejo","color":"#6b4428","material":"madera","uso":"tablas y patas"}],"piezas":[{"nombre":"Barril de ron","pedido":"…","alto_cm":95}]}`;

/** Lo que contesta la IA, comprobado. null si no vale. */
function leerConjunto(r, n) {
  const t = (v, L) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, L), piezas = (Array.isArray(r?.piezas) ? r.piezas : []).filter(p => p && t(p.nombre, 60) && t(p.pedido || p.descripcion, 9)).slice(0, n); if (piezas.length < 2) return null;
  const usados = new Set(), unico = v => { let s = v, k = 2; while (usados.has(s.toLowerCase())) s = `${v} ${k++}`; usados.add(s.toLowerCase()); return s; };
  return {
    nombre: t(r.nombre, 48) || "Conjunto", estilo: t(r.estilo, 1400), paleta: (Array.isArray(r.paleta) ? r.paleta : []).filter(c => /^#[\da-f]{6}$/i.test(c?.color)).slice(0, 10).map(c => ({ nombre: t(c.nombre, 40) || "color", color: c.color.toLowerCase(), material: t(c.material, 20), uso: t(c.uso, 80) })),
    piezas: piezas.map(p => ({ nombre: unico(t(p.nombre, 48)), pedido: t(p.pedido || p.descripcion, 1200), alto: Math.min(1e5, Math.max(.5, +p.alto_cm || 50)) }))
  };
}

/** La ficha del conjunto, tal como la lee quien hace una de sus piezas. */
function fichaConjunto({ id, conjunto: c, puesto = 0 }) {
  const y = c.piezas[puesto] || c.piezas[0], m = c.muestra && c.muestra.id !== id ? c.muestra : null, num = v => String(Math.round(v * 100) / 100);
  return [
    `Es una de las ${c.piezas.length} piezas de un conjunto a juego, «${c.nombre}». Tiene que parecer hecha por la misma mano que las demás.`, c.estilo && "Estilo de todas: " + c.estilo,
    c.paleta.length && "Paleta de todas, con estos colores exactos; de una pieza a su vecina puedes variar un poco el tono: " + c.paleta.map(p => `${p.nombre} ${p.color}${p.material && ` (${p.material})`}${p.uso && ", para " + p.uso}`).join("; ") + ".",
    `Alturas reales en centímetros: ${c.piezas.map(p => `${p.nombre}${p === y ? " (la tuya)" : ""} ${num(p.alto)}`).join(", ")}. Empieza con modelo({nombre:"${y.nombre.replace(/["\\]/g, "")}", alto:${num(y.alto)}}). Lo que se repite en todas (clavos, herrajes, grosor de tablas y telas) mide lo mismo en centímetros: en la tuya, si su lado mayor es el alto, 1 cm son ${num(1000 / y.alto)} unidades.`,
    m?.materiales && `«${m.de}» ya está terminada y estos son sus materiales. Usa los mismos, con sus mismas capas:\n\`\`\`js\n${m.materiales}\n\`\`\``
  ].filter(Boolean).join("\n");
}

/** De un código, los colores con nombre y las constantes que describen materiales (color, material, capas): lo que otra pieza puede copiar tal cual. */
function materialesDe(codigo, tope = 4000) {
  const colores = new Map(); for (const m of codigo.matchAll(/([\p{L}_$][\p{L}\p{N}_$]*)\s*=\s*("#[\da-f]{3,6}"|\[\s*(?:"#[\da-f]{3,6}"\s*,?\s*)+\])/giu)) if (!colores.has(m[1])) colores.set(m[1], m[2]);
  const sal = colores.size ? ["const " + [...colores].slice(0, 30).map(([k, v]) => `${k} = ${v}`).join(", ") + ";"] : []; let n = sal.join("").length;
  for (const m of codigo.matchAll(/(?:^|[,;{]\s*|\n\s*|const\s+|let\s+)([\p{L}_$][\p{L}\p{N}_$]*)\s*=\s*((?:\([^()]*\)|[\p{L}_$][\p{L}\p{N}_$]*)\s*=>\s*\(\s*)?\{/gu)) {
    let i = m.index + m[0].length - 1, hondo = 0, cad = "", fin = -1;
    for (let j = i; j < codigo.length && j < i + 1200; j++) { const k = codigo[j]; if (cad) { if (k === "\\") j++; else if (k === cad) cad = ""; continue; } if (k === '"' || k === "'" || k === "`") cad = k; else if (k === "{" || k === "[" || k === "(") hondo++; else if ((k === "}" || k === "]" || k === ")") && !--hondo) { fin = j + 1; break; } }
    if (fin < 0) continue; const cuerpo = codigo.slice(i, fin); if (!/\b(color|material)\s*:/.test(cuerpo) || /\b(tipo|puntos|pivote)\s*:(?!\s*"(desgaste|suciedad|degradado|banda|rayas|cuadros|lunares|manchas|costura|dibujo|linea|texto|roca|bultos|corteza|grietas|cuerda|trenza)")/.test(cuerpo)) continue;
    const linea = `const ${m[1]} = ${(m[2] || "") + cuerpo}${m[2] ? ")" : ""};`; if (n + linea.length > tope) break; n += linea.length; sal.push(linea);
  }
  return sal.join("\n");
}

/* ───── Todas juntas ───── */

/** Dónde va cada una para que se vean todas: las altas detrás y las bajas delante, con la mayor de cada fila en medio. L: [{ ancho, fondo, alto }], en cm. */
function colocarJuntas(L) {
  const orden = L.map((_, i) => i).sort((a, b) => L[b].alto - L[a].alto), filas = L.length < 4 ? 1 : L.length < 9 ? 2 : 3, ancho = L.reduce((s, x) => s + x.ancho, 0), aire = ancho / L.length * .16 + 1, sal = []; let z = 0, q = 0;
  for (let f = 0; f < filas; f++) {
    const fila = []; let w = 0; while (q < orden.length && (f === filas - 1 || !fila.length || w + L[orden[q]].ancho / 2 < ancho / filas) && orden.length - q > filas - 1 - f) { const i = orden[q++]; fila.push(i); w += L[i].ancho; }
    const puesta = []; fila.forEach((i, k) => { if (k % 2) puesta.push(i); else puesta.unshift(i); }); const fondo = Math.max(...fila.map(i => L[i].fondo)), largo = w + aire * (fila.length - 1); if (f) z += fondo / 2 + aire; let x = -largo / 2;
    for (const i of puesta) { sal[i] = [x + L[i].ancho / 2, z]; x += L[i].ancho + aire; } z += fondo / 2;
  }
  const medio = z / 2 - Math.max(...L.map((x, i) => i === orden[0] ? x.fondo : 0)) / 4; return sal.map(([x, y]) => [x, y - medio]);
}

/**
 * Junta varios modelos en uno, cada uno a su tamaño real y como objeto aparte, con un solo atlas de texturas.
 * L: [{ m, alto (cm), nombre }]. Devuelve { modelo, alto (cm) }.
 */
function juntarModelos(L) {
  const cajas = L.map(({ m }) => { const a = [1 / 0, 1 / 0, 1 / 0], b = [-1 / 0, -1 / 0, -1 / 0]; for (let i = 0; i < m.pos.length; i++) { const e = i % 3, v = m.pos[i]; if (v < a[e]) a[e] = v; if (v > b[e]) b[e] = v; } return [a, b]; });
  const cm = L.map(({ m, alto }) => alto / m.alto), sitio = colocarJuntas(cajas.map(([a, b], i) => ({ ancho: (b[0] - a[0]) * cm[i], fondo: (b[2] - a[2]) * cm[i], alto: (b[1] - a[1]) * cm[i] })));
  let lado = 0; cajas.forEach(([a, b], i) => { lado = Math.max(lado, (b[1] - a[1]) * cm[i], ...[0, 2].map(e => 2 * (Math.abs(sitio[i][e / 2]) + (b[e] - a[e]) / 2 * cm[i]))); }); const E = 1000 / lado;      // el lado mayor, 1000, como en cualquier modelo
  const suma = f => L.reduce((s, x) => s + f(x.m), 0), nv = suma(m => m.pos.length / 3), ni = suma(m => m.idx.length), pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), tan = new Float32Array(nv * 4), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni), grupos = [], usados = new Set();
  const G = Math.ceil(Math.sqrt(L.length)), R = Math.ceil(L.length / G); let v0 = 0, i0 = 0, alto = 0;
  L.forEach(({ m, nombre }, n) => {
    const [a, b] = cajas[n], k = cm[n] * E, d = [sitio[n][0] * E - (a[0] + b[0]) / 2 * k, -a[1] * k, sitio[n][1] * E - (a[2] + b[2]) / 2 * k], pon = (x, e) => x * k + d[e]; alto = Math.max(alto, (b[1] - a[1]) * k);
    for (let i = 0; i < m.pos.length; i++) pos[v0 * 3 + i] = pon(m.pos[i], i % 3); nor.set(m.nor, v0 * 3); tan.set(m.tan, v0 * 4); for (let i = 0; i < m.uv.length; i += 2) { uv[v0 * 2 + i] = (n % G + m.uv[i]) / G; uv[v0 * 2 + i + 1] = ((n / G | 0) + m.uv[i + 1]) / R; } for (let i = 0; i < m.idx.length; i++) idx[i0 + i] = m.idx[i] + v0;
    let suyo = nombre, q = 2; while (usados.has(suyo)) suyo = `${nombre} ${q++}`; usados.add(suyo); for (const g of m.grupos?.length ? m.grupos : [{ nombre: "", desde: 0, n: m.idx.length }]) { const mueve = g.nombre && g.giro && !m.huesos; grupos.push({ nombre: mueve ? `${suyo} · ${g.nombre}` : suyo, clase: g.clase || "", desde: i0 + g.desde, n: g.n, pivote: mueve ? g.pivote.map(pon) : [d[0] + (a[0] + b[0]) / 2 * k, 0, d[2] + (a[2] + b[2]) / 2 * k], eje: mueve ? g.eje : [0, 1, 0], giro: mueve ? g.giro : 0 }); }
    v0 += m.pos.length / 3; i0 += m.idx.length;
  });
  const lamina = (px, w, h) => { const T = [Math.max(...L.map(({ m }) => m[w] || m.tw)), Math.max(...L.map(({ m }) => m[h] || m.th))], W = T[0] * G, H = T[1] * R, s = new Uint8ClampedArray(W * H * 4); L.forEach(({ m }, n) => estampar(s, W, n % G * T[0], (n / G | 0) * T[1], T[0], T[1], m[px], m[w] || m.tw, m[h] || m.th)); return [s, W, H]; };
  const [tex, tw, th] = lamina("tex", "tw", "th"), [nrm, nw, nh] = lamina("nrm", "nw", "nh"), [mr] = lamina("mr", "nw", "nh");
  return { modelo: { pos, nor, tan, uv, idx, pz: null, tex, tw, th, nrm, mr, nw, nh, grupos, huesos: null, alto, objetos: L.length }, alto: alto / E };
}
/** Pone una imagen en un hueco de otra, del tamaño del hueco. */
function estampar(s, W, x0, y0, w, h, px, a, b) {
  if (a === w && b === h) { for (let y = 0; y < h; y++) s.set(px.subarray(y * w * 4, (y + 1) * w * 4), ((y0 + y) * W + x0) * 4); return; }
  for (let y = 0; y < h; y++) { const v = Math.min(b - 1, Math.max(0, (y + .5) * b / h - .5)), j = v | 0, J = Math.min(b - 1, j + 1), f = v - j; for (let x = 0; x < w; x++) { const u = Math.min(a - 1, Math.max(0, (x + .5) * a / w - .5)), i = u | 0, I = Math.min(a - 1, i + 1), g = u - i, o = ((y0 + y) * W + x0 + x) * 4; for (let e = 0; e < 4; e++) s[o + e] = (px[(j * a + i) * 4 + e] * (1 - g) + px[(j * a + I) * 4 + e] * g) * (1 - f) + (px[(J * a + i) * 4 + e] * (1 - g) + px[(J * a + I) * 4 + e] * g) * f; } }
}
if (typeof module !== "undefined") module.exports = { GUIA_CONJUNTO, leerConjunto, fichaConjunto, materialesDe, colocarJuntas, juntarModelos };
