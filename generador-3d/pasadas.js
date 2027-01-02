/**
 * Las pasadas de la IA: qué se le enseña en cada paso, qué se le pide y cómo se aplica lo que contesta.
 * Usa las guías de instrucciones-imagen.js y de instrucciones-texto.js, y lo que hay en app.js (cola, motor y visor).
 */
"use strict";

/* ───── Imágenes para la IA ───── */

const aBlob = (c, tipo = "image/jpeg") => new Promise(r => c.toBlob(r, tipo, .93));
const lienzoNuevo = (w, h, fondo) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); if (fondo) { const g = c.getContext("2d"); g.fillStyle = fondo; g.fillRect(0, 0, c.width, c.height); } return c; };
const dePixeles = (px, w, h) => { const c = lienzoNuevo(w, h); c.getContext("2d").putImageData(new ImageData(px, w, h), 0, 0); return c; };

/**
 * Imagen con una regla por encima. capas: lienzos que cubren el mismo rectángulo, de abajo arriba.
 * marco: { w, h, u, v }; u y v dicen qué número lleva el píxel 0 y cuánto suma cada píxel. trozo: [x0, y0, x1, y1] en píxeles del marco.
 * rotulos: [{ x, y, t }], nombres escritos encima, también en píxeles del marco.
 */
function conRegla(capas, { w, h, u, v }, trozo, rotulos = []) {
  const [x0, y0, x1, y1] = trozo || [0, 0, w, h], W = x1 - x0, H = y1 - y0, M = 38, E = Math.min(1540 / Math.max(W, H), Math.sqrt(1.08e6 / (W * H)));      // lo más grande que la IA llega a ver
  const c = lienzoNuevo(W * E + M * 2, H * E + M * 2, "#fff"), g = c.getContext("2d"); g.imageSmoothingQuality = "high";
  for (const k of capas) { const a = k.width / w, b = k.height / h; g.drawImage(k, x0 * a, y0 * b, W * a, H * b, M, M, W * E, H * E); }
  g.font = "13px sans-serif"; g.textBaseline = "middle"; g.textAlign = "center"; g.fillStyle = "#c0008a"; g.lineWidth = 1;
  for (const [vertical, [v0, k], ini, fin] of [[0, u, x0, x1], [1, v, y0, y1]]) {
    const paso = [5, 10, 25, 50, 100, 200].find(p => p / Math.abs(k) * E >= 34) || 200, a = v0 + k * ini, b = v0 + k * fin;
    for (let i = Math.ceil(Math.min(a, b) / paso - 1e-6); i * paso <= Math.max(a, b) + 1e-6; i++) {
      const p = M + ((i * paso - v0) / k - ini) * E, doble = i % 2 === 0; g.strokeStyle = `rgba(255,0,200,${doble ? .4 : .17})`; g.beginPath();
      if (vertical) { g.moveTo(M - 5, p); g.lineTo(c.width - M + 5, p); } else { g.moveTo(p, M - 5); g.lineTo(p, c.height - M + 5); } g.stroke();
      if (doble) for (const q of vertical ? [[M / 2 - 1, p], [c.width - M / 2 + 1, p]] : [[p, M / 2], [p, c.height - M / 2]]) g.fillText(i * paso, ...q);
    }
  }
  g.font = "600 13px sans-serif"; g.lineJoin = "round"; const cajas = [];
  for (const { x, y, t } of rotulos) {
    const X = M + (x - x0) * E, Y = M + (y - y0) * E, a = g.measureText(t).width / 2 + 3, q = [X - a, Y - 8, X + a, Y + 8]; if (cajas.some(o => o[0] < q[2] && o[2] > q[0] && o[1] < q[3] && o[3] > q[1])) continue; cajas.push(q);
    g.strokeStyle = "rgba(255,255,255,.92)"; g.lineWidth = 4; g.strokeText(t, X, Y); g.fillStyle = "#101820"; g.fillText(t, X, Y);
  }
  return c;
}
/** Varias imágenes juntas en una, en cuadrícula, para no pasarse del número que admite la IA. */
function enUna(L) {
  const cw = Math.max(...L.map(c => c.width)), ch = Math.max(...L.map(c => c.height)), col = [1, 2, 3, 4].filter(n => n <= L.length).reduce((a, n) => { const f = n => { const r = cw * n / (ch * Math.ceil(L.length / n)); return Math.max(r, 1 / r) + (n * Math.ceil(L.length / n) - L.length) * .15; }; return f(n) < f(a) ? n : a; }, 1), fil = Math.ceil(L.length / col), k = Math.min(1, Math.sqrt(1.18e6 / (cw * col * ch * fil)));
  const c = lienzoNuevo(cw * col * k, ch * fil * k, "#fff"), g = c.getContext("2d"); g.imageSmoothingQuality = "high"; L.forEach((x, i) => g.drawImage(x, i % col * cw * k, Math.floor(i / col) * ch * k, x.width * k, x.height * k)); return c;
}
/** Deja la lista en `max` imágenes como mucho: junta las del final de dos en dos, o de más en más. */
function caber(L, max) {
  L = L.filter(Boolean); if (L.length <= max) return L; const n = Math.ceil((L.length - max) / Math.max(1, max - 1)) + 1, fuera = []; let sobran = L.length - max, i = L.length;
  while (sobran > 0 && i > 0) { const k = Math.min(n, sobran + 1, i); fuera.unshift(enUna(L.slice(i - k, i))); i -= k; sobran -= k - 1; } return [...L.slice(0, i), ...fuera];
}

const tomasDe = it => [it.fotos.frente, ...it.tomas];
/** Los números de una foto: los del plano si el dibujo va de frente; si no, los de la propia foto (su lado mayor, 1000). */
function marcoDe(it, i = 0) {
  const o = tomasDe(it)[i].lienzo; if (it.metodo !== "recto") { const e = 1000 / Math.max(o.width, o.height); return { w: o.width, h: o.height, u: [0, e], v: [0, e] }; }
  if (i) {      // de lado o de espaldas: sus números son los mismos del objeto, ya a la escala de la de frente
    const f = tomasDe(it)[i], L = Math.max(o.width, o.height) / 1000, v = motor.prepararVista(pixeles(o), f.tolerancia, [], (f.contorno || []).map(k => [k[0] * L, k[1] * L])), b = marcoDe(it), e = motor.encajar(b, v, GIRO_DE[f.mira]), m = 14 / v.esc; e.u[0] -= e.sx * (it.plano?.corre?.[i] || 0); return { w: o.width, h: o.height, u: e.u, v: e.v, caja: [v.x0 - m, v.y0 - m, v.x0 + v.W / v.esc + m, v.y0 + v.H / v.esc + m], W: Math.abs(e.u[1]) * v.W / v.esc, H: b.H };
  }
  const v = motor.prepararVista(pixeles(o), it.tolerancia), m = 14 / v.esc; return { w: o.width, h: o.height, u: [-v.x0 * v.esc, v.esc], v: [-v.y0 * v.esc, v.esc], caja: [v.x0 - m, v.y0 - m, v.x0 + v.W / v.esc + m, v.y0 + v.H / v.esc + m], W: v.W, H: v.H, liso: v.liso };
}
/** Los bordes de las piezas, en azul claro, para ponerlos encima de la foto. */
function capaBordes(m) { const b = new ImageData(m.w, m.h), D = m.de, w = m.w; for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < w - 1; x++) { const q = y * w + x; if (D[q] !== D[q + 1] || D[q] !== D[q + w]) b.data.set([0, 215, 255, 240], q * 4); } const c = lienzoNuevo(m.w, m.h); c.getContext("2d").putImageData(b, 0, 0); return c; }
const capaPiezas = m => dePixeles(m.px, m.w, m.h);
/** Los nombres de las piezas que más se ven en un trozo del mapa, en el centro de lo que se ve de cada una. */
function rotulosDe(m, partes, w, h, trozo, max = 34, minimo = 40) {
  const ex = m.w / w, ey = m.h / h, [x0, y0, x1, y1] = trozo ? [trozo[0] * ex, trozo[1] * ey, trozo[2] * ex, trozo[3] * ey] : [0, 0, m.w, m.h], S = new Map();
  for (let y = Math.max(0, y0 | 0); y < Math.min(m.h, y1); y += 2) for (let x = Math.max(0, x0 | 0); x < Math.min(m.w, x1); x += 2) { const d = m.de[y * m.w + x]; if (!d) continue; let s = S.get(d); if (!s) S.set(d, s = []); s.push(x, y); }
  // el centro de un aro o de dos piezas gemelas cae fuera: se parte por la mitad hasta dar con un sitio que sea suyo
  const sitio = (L, d) => { for (let k = 0; ; k++) { const n = L.length / 2; let a = 0, b = 0; for (let i = 0; i < L.length; i += 2) { a += L[i]; b += L[i + 1]; } a /= n; b /= n; if (k > 5 || n < 8 || m.de[Math.round(b) * m.w + Math.round(a)] === d) return [a, b]; let va = 0, vb = 0; for (let i = 0; i < L.length; i += 2) { va += (L[i] - a) ** 2; vb += (L[i + 1] - b) ** 2; } const e = va >= vb ? 0 : 1, c = e ? b : a, q = []; for (let i = 0; i < L.length; i += 2) if (L[i + e] <= c) q.push(L[i], L[i + 1]); L = q.length && q.length < L.length ? q : L.slice(0, L.length / 4 * 2); } };
  return [...S].filter(([, s]) => s.length > minimo).sort((a, b) => b[1].length - a[1].length).slice(0, max).map(([d, s]) => { const [x, y] = sitio(s, d); return { x: x / ex, y: y / ey, t: String(partes[d - 1]?.nombre || "").slice(0, minimo < 40 ? 60 : 30), d }; }).filter(r => r.t);
}
/** Una vista sin perspectiva, con los números de los ejes del objeto. */
function conEjes(m, partes, titulo) {
  const eje = (a, mitad, e) => [a.centro - a.signo * mitad, a.signo / e], c = conRegla([capaPiezas(m)], { w: m.w, h: m.h, u: eje(m.ancho, m.U, m.ex), v: eje(m.alto, m.V, m.ey) }, null, rotulosDe(m, partes, m.w, m.h, null, 60)), s = lienzoNuevo(c.width, c.height + 26, "#fff"), g = s.getContext("2d");
  g.drawImage(c, 0, 26); g.font = "600 16px sans-serif"; g.fillStyle = "#101820"; g.textBaseline = "middle"; g.fillText(`${titulo}. A lo ancho, ${m.ancho.eje}; a lo alto, ${m.alto.eje}`, 12, 14); return s;
}
/** Cuatro ampliaciones que se pisan un poco, para leer bien los detalles pequeños. */
function ampliaciones(grande, marco) {
  const [x0, y0, x1, y1] = marco.caja || [0, 0, marco.w, marco.h], w = x1 - x0, h = y1 - y0; return [[0, 0], [.42, 0], [0, .42], [.42, .42]].map(([a, b]) => conRegla([grande], marco, [x0 + a * w, y0 + b * h, x0 + (a + .58) * w, y0 + (b + .58) * h]));
}

/* ───── Hablar con la IA ───── */

/** Pregunta y devuelve el texto. Si la respuesta es tan larga que se corta, le pide que siga donde lo dejó. */
async function pedir(it, turnos, imagenes, alEscribir) {
  const signal = corte3d.signal, base = typeof turnos === "string" ? [{ role: "user", content: turnos }] : turnos, images = imagenes?.length ? await Promise.all(imagenes.map(c => aBlob(c))) : null; let sal = "", lista = base;
  if (signal.aborted) throw { code: "cancelled" };
  for (let n = 0; n < 4; n++) {
    const antes = sal, r = await sample(lista, { ...(images && { images }), model: MODELO_IA, modelTier: "complex", cache: false, signal, onText: ({ text }) => alEscribir?.(antes + text) });
    if (signal.aborted) throw { code: "cancelled" };
    const quien = r.modelApplied ? NOMBRES_IA[r.modelApplied] || r.modelApplied : `Claude (nivel ${{ complex: "máximo", default: "normal", quick: "rápido" }[r.modelTierApplied] || "automático"})`; if (!it.ia?.includes(quien)) it.ia = [...(it.ia || []), quien];
    let t = r.text; if (n) { t = t.replace(/^\s*```\w*\n?/, ""); if (/^\s*\{\s*"(nombre|cambia|metodo)"/.test(t)) sal = ""; else for (let k = Math.min(200, sal.length, t.length); k > 5; k--) if (sal.endsWith(t.slice(0, k))) { t = t.slice(k); break; } }
    sal += t; if (!r.truncated) break; sal = sal.trimEnd();
    if (!sal) { lista = base.map((m, i) => i < base.length - 1 ? m : { ...m, content: m.content + "\n\nIMPORTANTE: la vez anterior te quedaste sin espacio antes de escribir nada. No ensayes ni calcules la respuesta por adelantado: escríbela directamente." }); continue; }      // se le fue todo en pensar
    lista = [...base, { role: "assistant", content: sal }, { role: "user", content: "Tu respuesta se ha cortado por ser larga. Sigue exactamente en el carácter siguiente al último que escribiste, sin repetir nada, sin explicar y sin bloque de código." }];
  }
  return sal;
}
const sinColas = t => t.replace(/,\s*(?=[}\]])/g, "");
/** Lo que se puede leer de un JSON a medio escribir: corta en el último objeto completo y cierra lo que quedaba abierto. */
function jsonParcial(t) {
  const i0 = t.indexOf("{"), pila = []; let cad = false, fin = -1, cierre = ""; if (i0 < 0) return null;
  for (let i = i0; i < t.length; i++) {
    const c = t[i]; if (cad) { if (c === "\\") i++; else if (c === '"') cad = false; continue; }
    if (c === '"') cad = true; else if (c === "{" || c === "[") pila.push(c === "{" ? "}" : "]");
    else if (c === "}" || c === "]") { pila.pop(); if (!pila.length) { fin = i + 1; cierre = ""; break; } if ((c === "}" && pila[pila.length - 1] === "]") || pila.length === 1) { fin = i + 1; cierre = [...pila].reverse().join(""); } }
  }
  if (fin < 0) return null; try { return JSON.parse(sinColas(t.slice(i0, fin) + cierre)); } catch { return null; }
}
function leerJSON(t) { const s = t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1); for (const x of [s, sinColas(s)]) try { const p = JSON.parse(x); if (p && typeof p === "object" && !Array.isArray(p)) return p; } catch {} const p = jsonParcial(t); if (p) return p; throw { code: "invalid_json" }; }
const pedirJSON = async (it, partes, imagenes, alEscribir) => leerJSON(await pedir(it, partes.filter(Boolean).join("\n\n"), imagenes, alEscribir));
/** De un código a medio escribir, las instrucciones que ya están completas. */
function codigoParcial(t) {
  const c = extraerCodigo(t); let hondo = 0, cad = "", fin = 0;
  for (let i = 0; i < c.length; i++) {
    const k = c[i]; if (cad) { if (k === "\\") i++; else if (k === cad) cad = ""; continue; }
    if (k === "/" && (c[i + 1] === "/" || c[i + 1] === "*")) { const j = c.indexOf(c[i + 1] === "/" ? "\n" : "*/", i + 2); if (j < 0) break; i = j; continue; }
    if (k === '"' || k === "'" || k === "`") cad = k; else if ("([{".includes(k)) hondo++; else if (")]}".includes(k)) hondo--; if (!hondo && (k === ";" || k === "}")) fin = i + 1;
  }
  return c.slice(0, fin);
}

/* ───── Planos ───── */

const claveDe = n => String(n || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
/** Cada pieza con un nombre distinto, para poder señalarla. */
function nombrar(partes, usados = new Set()) { return partes.map(p => { const b = String(p.nombre || p.tipo || "pieza").trim() || "pieza"; let n = b, k = 2; while (usados.has(claveDe(n))) n = `${b} ${k++}`; usados.add(claveDe(n)); return n === p.nombre ? p : { ...p, nombre: n }; }); }
const esPieza = p => p && typeof p === "object" && !Array.isArray(p) && (typeof p.tipo === "string" || Array.isArray(p.traza) || Array.isArray(p.calco));
/** Las piezas como se escribieron: sin las variantes repartidas, que hace el programa a partir de ellas. */
const comoSeEscribio = partes => partes.filter(p => p && !p.deEsparce).map(p => p.siembra ? p.siembra.de : p);
/** El plano tal como lo ve la IA: sin lo que calcula el programa y con números cortos. */
function paraIA(plano) {
  const corto = v => typeof v === "number" ? Math.round(v * 10) / 10 : Array.isArray(v) ? v.map(corto) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, corto(x)])) : v, { ajustado, corre, fotos, alto_cm, contorno, ...p } = plano;
  p.partes = comoSeEscribio(p.partes).map(({ en, marcos, ...q }) => { if (Array.isArray(q.traza) || Array.isArray(q.calco)) { const { puntos, ...r } = q; return r; } return Array.isArray(q.foto) || Array.isArray(q.desde) ? q : en ? { ...q, en } : q; });
  if (fotos) p.fotos = fotos.map(f => ({ puntos: f.puntos })); return JSON.stringify(corto(p));
}
/** Lo que una pieza conserva aunque pase a tener otra forma. */
const NO_ES_FORMA = new Set(["nombre", "color", "material", "detras", "dibujo", "pintar", "transparente", "luz", "rug", "metal", "detalle", "capas", "relieve", "movil", "espejo", "espejoZ", "unico", "resta", "fusion", "con", "sobre", "n", "foto", "desde", "hacia", "quieta", "cuelga"]);
/** La IA manda solo los cambios: se aplican sobre el plano. sin: "cambia" para dejar quietas las piezas que ya estaban. */
function conCambios(plano, r, sin) {
  const p = { ...structuredClone({ ...plano, partes: comoSeEscribio(plano.partes) }) }, lista = x => Array.isArray(x) ? x.filter(Boolean) : [], quita = new Set(sin ? [] : lista(r.quita).map(x => claveDe(x.nombre || x))), cambia = new Map(sin ? [] : lista(r.cambia).filter(x => x.nombre).map(x => [claveDe(x.nombre), x])), puestas = new Map(), i0 = claveDe; delete p.ajustado; let n = quita.size + cambia.size;
  p.partes = p.partes.filter(x => !quita.has(claveDe(x.nombre))).map(x => {
    const c = cambia.get(claveDe(x.nombre)); if (!c) return x; cambia.delete(claveDe(x.nombre)); const y = { ...(c.tipo && x.tipo && c.tipo !== x.tipo ? Object.fromEntries(Object.entries(x).filter(([k]) => NO_ES_FORMA.has(k))) : x), ...c, nombre: x.nombre }; delete y.tras; for (const k in y) if (y[k] === null) delete y[k];
    if (["foto", "traza", "calco", "desde"].some(k => c[k])) for (const k of ["foto", "traza", "calco", "desde"]) if (!c[k]) delete y[k]; if (c.c || c.puntos || c.a) for (const k of ["foto", "traza", "calco", "desde", "en"]) if (!c[k]) delete y[k]; return y;
  });
  const nuevas = [...cambia.values(), ...lista(r.nuevas)].filter(esPieza); n += nuevas.length;
  // "tras": una pieza nueva puede pedir su sitio en la lista; las que piden la misma quedan en su orden
  for (const { tras, ...q } of nuevas) { let i = tras ? p.partes.findLastIndex(x => claveDe(x.nombre) === claveDe(tras)) : -1; if (i >= 0) { while (puestas.get(p.partes[i + 1]) === i0(tras)) i++; puestas.set(q, i0(tras)); p.partes.splice(i + 1, 0, q); } else p.partes.push(q); }
  p.partes = nombrar(p.partes).slice(0, 400);
  if (r.puntos && p.puntos) Object.assign(p.puntos, r.puntos); if (r.moviles && !Array.isArray(r.moviles)) p.moviles = { ...p.moviles, ...r.moviles }; if (r.esqueleto && !Array.isArray(r.esqueleto)) p.esqueleto = { ...p.esqueleto, ...r.esqueleto };
  if (p.fotos) lista(r.fotos).forEach((f, i) => { if (p.fotos[i] && f.puntos) Object.assign(p.fotos[i].puntos, f.puntos); }); return { plano: p, n };
}

/* ───── Desde fotos ───── */

/** Primera mirada: método, foto principal y contornos cuando el fondo no es liso. */
async function mirarFotos(it) {
  const todas = tomasDe(it), irregular = todas.map((f, i) => { const p = pixeles(reducir(f.lienzo, 384)); return motor.recortar(p.px, p.w, p.h, f.tolerancia).liso ? 0 : i + 1; }).filter(Boolean), escala = o => { const e = 1000 / Math.max(o.width, o.height); return { w: o.width, h: o.height, u: [0, e], v: [0, e] }; };
  const r = await pedirJSON(it, [GUIA_MIRAR, `${todas.length > 1 ? `Son ${todas.length} fotos` : "Es 1 foto"}. ${irregular.length ? "Con fondo irregular (dales contorno): " + irregular.join(", ") + "." : "Fondo liso en todas."}${todas.some(f => f.lado) ? " La persona dice que son: " + todas.map((f, i) => `${i + 1}, ${{ lado: "de lado", espalda: "de espaldas" }[f.lado] || "de frente"}`).join("; ") + "." : ""}`], caber(todas.map(f => conRegla([f.lienzo], escala(f.lienzo))), maxImagenes)).catch(e => { if (e.code !== "invalid_json") throw e; }) || {};
  if (!Array.isArray(r.fotos)) r.fotos = []; const giros = [];      // sin respuesta clara se sigue igual, con la primera foto como principal
  todas.forEach((f, i) => {
    const d = r.fotos[i] || {}, L = Math.max(f.lienzo.width, f.lienzo.height) / 1000, w = f.lienzo.width / L, h = f.lienzo.height / L, g = [90, 180, 270].includes(d.rotar) ? d.rotar : 0; f.vista = typeof d.vista === "string" ? d.vista.slice(0, 40) : ""; f.fuera = d.mismo === false; f.mira = ["derecha", "izquierda", "espalda"].includes(d.lado) ? d.lado : f.lado === "espalda" ? "espalda" : null; f.defrente = d.lado === "frente" || d.lado === undefined && i === 0;
    const c = (Array.isArray(d.contorno) ? d.contorno : []).filter(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)).slice(0, 200); f.contorno = c.length < 6 ? [] : c.map(([x, y]) => g === 90 ? [h - y, x] : g === 180 ? [w - x, h - y] : g === 270 ? [y, w - x] : [x, y]); f.cara = !g && Array.isArray(d.cara) && d.cara.length === 4 && d.cara.every(Number.isFinite) && d.cara[2] - d.cara[0] > 8 && d.cara[3] - d.cara[1] > 8 ? d.cara : null; if (g) giros.push([f, g]);
  });
  for (const [f, g] of giros) { f.lienzo = girado(f.lienzo, g); f.url = comoURL(girado(await lienzoDe(f.url), g)); f.mini = null; }
  const rectas = r.metodo === "recto" && todas.filter(f => !f.fuera && !f.mira).length === 1 && todas.every(f => f.fuera || f.mira || f.defrente), f = rectas ? todas.find(f => !f.fuera && !f.mira) : todas[Math.round(r.principal) - 1], p = f && !f.fuera ? f : todas[0]; if (p !== it.fotos.frente) { it.tolerancia = p.tolerancia; it.mini = null; }
  it.fotos.frente = p; it.tomas = todas.filter(x => x !== p && !x.fuera); it.metodo = r.metodo === "recto" && (!it.tomas.length || rectas) ? "recto" : "espacio"; const quitadas = todas.length - 1 - it.tomas.length;
  if (quitadas) decir(`${it.nombre}: ${quitadas === 1 ? "una foto no es" : quitadas + " fotos no son"} del mismo objeto y no se ${quitadas === 1 ? "usa" : "usan"}.`);
}
/** ¿Sale en la foto principal la cara de una persona de verdad? Y ¿está ya esculpida? */
const caraReal = it => !!it.fotos?.frente.cara, caraHecha = it => !!it.plano?.partes?.some(p => p?.tipo === "cabeza");
/** Lo que la IA necesita saber de las fotos, igual en todas las pasadas. */
async function material(it) {
  const espacio = it.metodo === "espacio", F = tomasDe(it), marcos = F.map((_, i) => marcoDe(it, i)), fotos = F.map((f, i) => conRegla([f.lienzo], marcos[i], marcos[i].caja)), guia = espacio ? GUIA_ESPACIO : GUIA_IMAGEN;
  const notas = espacio ? (F.length > 1 ? `Son ${F.length} fotos del mismo objeto. La 1 es la principal. ` + F.map((f, i) => `${i + 1}: ${f.vista || "sin descripción"}`).join("; ") + "." : `Es 1 foto: ${F[0].vista || "sin descripción"}.`) : `El objeto ocupa x de 0 a ${Math.round(marcos[0].W)} e y de 0 a ${Math.round(marcos[0].H)}. ${marcos[0].liso ? "El fondo es liso." : "El fondo NO es liso: da el contorno."}${F.length > 1 ? ` Hay ${F.length} fotos del mismo objeto, ya puestas a la misma escala; la 1 es la de frente, y las demás llevan en su cuadrícula los números del propio objeto: ` + F.slice(1).map((f, i) => f.mira === "espalda" ? `la ${i + 2}, de espaldas: en horizontal, x (crece hacia la izquierda); en vertical, y` : `la ${i + 2}, de lado, mirando a la ${f.mira} de la imagen: en horizontal, z (crece hacia la ${f.mira}); en vertical, y; se ve el lado de x ${f.mira === "derecha" ? "menor" : "mayor"}`).join("; ") + ". MIDE en ellas la z de cada pieza, su fondo y lo que hay detrás: no lo supongas. Cada pieza tiene que casar en todas a la vez. giro e inclinacion van a 0. Con foto, traza o calco, añade n: el número de la foto en la que has leído [u,v]." : ""}`, cara = caraHecha(it) ? "\n\n" + CARA_HECHA : "";
  return { espacio, F, marcos, fotos, guia, repaso: "La guía con la que se hizo, para que sigas sus ejes, sus unidades y sus formas (no hay que hacerlo entero otra vez):\n" + guia.split("\nResponde SOLO con JSON")[0], notas: notas + cara };
}
/** Comprueba el plano de la IA y le añade los contornos que ya se conocen. */
function validar(it, p) {
  if (!p || !Array.isArray(p.partes)) throw { code: "invalid_json" }; p.partes = nombrar(p.partes.filter(esPieza)); if (!p.partes.length) throw { code: "invalid_json" }; delete p.ajustado; if (it.metodo !== "espacio") { if (it.tomas.length) p.giro = p.inclinacion = 0; return p; }      // con foto de lado y de espaldas, los ejes ya son los del objeto
  if (!p.puntos || !Array.isArray(p.fotos)) throw { code: "invalid_json" }; return { ...p, fotos: tomasDe(it).map((f, i) => ({ puntos: p.fotos[i]?.puntos || {}, huecos: p.fotos[i]?.huecos || [], contorno: f.contorno || [] })) };
}
/** Cómo se pasa de la foto al objeto y dónde se ve cada pieza, en toda la foto o en un trozo: así la IA no tiene que echar las cuentas de la cámara. */
const pasoAlObjeto = (m, N) => "Para pasar de la foto al objeto: " + m.camaras.map(c => (N ? `en la foto ${c.foto + 1}, ` : "") + ["x", "y", "z"].map((n, e) => `sumar 10 a ${n} mueve [${c.escala[e]}]`).join(", ")).join("; ") + " en [u,v] (hacia el centro del objeto; lo cercano se mueve algo más).";
const dondeCae = (it, f, marco, trozo) => { const e = 1000 / Math.max(marco.w, marco.h); return rotulosDe(f, it.plano.partes, marco.w, marco.h, trozo, 400, 4).map(r => ({ d: r.d, t: `${r.t} [${Math.round(r.x * e)},${Math.round(r.y * e)}]` })); };
/** Todo lo que el programa ha medido del modelo, para que la IA no tenga que adivinarlo. */
function medido(it) {
  const m = it.modelo, espacio = it.metodo === "espacio", L = [`Medido por el programa. La silueta del modelo coincide con la de la foto al ${Math.round(m.cobertura * 100)} %.`], cada = (t, a) => { if (a?.length) L.push(t + a.join("; ") + "."); }, N = m.camaras?.length > 1;
  if (espacio && m.camaras?.length) {
    L.push("Error medio de los puntos de referencia: " + m.camaras.map(c => c.desvio.toFixed(1)).join(", ") + " unidades de la foto. " + pasoAlObjeto(m, N));
    cada("Puntos que no casan ([u,v] en la foto; o está mal leído, o su [x,y,z] no es ese): ", m.fallos);
  }
  if (espacio) for (const f of m.mapas || []) {
    const R = dondeCae(it, f, { w: f.w / f.ex, h: f.h / f.ey }), ve = new Set(R.map(r => r.d)); cada(`Dónde se ve cada pieza${N ? ` en la foto ${f.foto + 1}` : " en la foto"}, el centro de lo que asoma en [u,v]: `, R.map(r => r.t));
    if (!N) cada("No asoman en la foto: ", it.plano.partes.filter((p, i) => p && !p.resta && !ve.has(i + 1)).map(p => p.nombre).slice(0, 60));
  }
  cada("Zonas de la foto sin ninguna pieza encima, [u0,v0,u1,v1] (el rectángulo que las rodea; pueden ser tiras finas): ", (m.camaras || []).flatMap(c => (c.huecos || []).map(h => `[${h}]${N ? ` en la foto ${c.foto + 1}` : ""}`)).slice(0, 12));
  cada("Piezas que se salen de la silueta de la foto, y por qué lado les sobra: ", m.avisos); cada("Puede que tapadas por otra que en la foto está detrás (se deduce por el color; mira si es verdad): ", m.tapadas); cada("Movidas solas por el programa, para que su color caiga en su sitio de la foto o para que toquen a su vecina, en [x,y,z] (el JSON ya lo lleva; si alguna estaba bien, devuélvela con \"fija\":true y no la tocará más): ", m.movidas); cada("Sueltas en el aire: ", m.sueltas); cada("Pegadas que no han encontrado superficie: ", m.sinSitio); cada("Al moverse el personaje (corta la pieza en la articulación, tapa el hueco con otra o haz que toque lo que la lleva): ", m.separadas); if (m.uso?.copias >= m.uso?.tope) L.push(`No caben más de ${m.uso.tope} copias y las últimas de la lista no han salido: quita repeticiones que no se vean.`); return L.join("\n");
}
/** Desde dónde mira la foto principal, dicho con los ejes del objeto. */
function deDonde(it) { const c = it.modelo.camaras?.[0]; if (!c) return ""; const d = [Math.sin(c.giro) * Math.cos(c.alza), -Math.sin(c.alza), Math.cos(c.giro) * Math.cos(c.alza)]; return "La foto principal mira el objeto desde: " + d.map((x, e) => Math.abs(x) < .2 ? "" : ["x", "y", "z"][e] + (x > 0 ? " mayor" : " menor") + (Math.abs(x) > .75 ? " (sobre todo)" : "")).filter(Boolean).join(", ") + ". Lo que da al lado contrario es lo que no se ve."; }

/** Guarda un plano nuevo si el modelo que sale no empeora. Devuelve si se ha quedado. */
async function probarPlano(it, plano, margen, miradas) {
  const antes = it.modelo, viejo = it.plano, parecido = antes?.cobertura ?? 0, conFoto = antes && !antes.previo && !antes.cerrado; const r = await rehacer(it, { plano, rapido: true, miradas });
  if (margen !== null && conFoto && r.cobertura < parecido - margen) { it.plano = viejo; it.modelo = antes; if (it === actual) mostrar(); return false; }
  if (viejo) guardarVersion(it, { plano: viejo }); return true;
}
const CAMBIOS_PUNTOS = `Si un punto de referencia está mal, añade "puntos":{"nombre":[x,y,z]} o "fotos":[{"puntos":{"nombre":[u,v]}}], una entrada por foto y solo con lo que cambia.`;
const cuentaPiezas = t => { marcha.piezas = (t.match(/"tipo"|"traza"|"calco"/g) || []).length; pintarMarcha(); };

async function crearDeFotos(it) {
  const M = await material(it), grande = M.F.length === 1 && maxImagenes > 4 ? await lienzoDe(M.F[0].url) : null, cerca = grande ? ampliaciones(grande, M.marcos[0]) : [];
  const nota = M.notas + (cerca.length ? " Después de la foto van 4 ampliaciones de ella MISMA, con su misma numeración: úsalas para leer las medidas con precisión y ver las piezas pequeñas." + (M.espacio ? " En \"fotos\" va solo una." : "") : ""), escribe = t => { cuentaPiezas(t); adelantar(it, () => { const p = jsonParcial(t); return p?.partes?.length > 2 && { ...p, fotos: undefined, puntos: undefined, partes: p.partes.filter(esPieza) }; }); };
  const crea = async extra => { let p; try { p = validar(it, await pedirJSON(it, [M.guia, nota, caraReal(it) && CARA_DESPUES, extra], caber([...M.fotos, ...cerca], maxImagenes), escribe)); } catch (e) { const a = e.code === "upstream_error" && e.text && jsonParcial(e.text); if (!(a?.partes?.length > 11)) throw e; p = validar(it, a); } dice(it, "Esculpiendo"); await probarPlano(it, p, null); return p; };
  let p; try { p = await crea(); } catch (e) { if (e.anulado || (e.code && e.code !== "invalid_json")) throw e; p = await crea("Un intento anterior falló: " + (e.message || "el JSON no era válido") + " Revisa los puntos de referencia y devuelve el JSON completo."); }
  if (typeof p.nombre === "string" && p.nombre.trim()) it.nombre = p.nombre.trim().slice(0, 60); if (p.alto_cm > 0) it.alto = Math.min(1e5, p.alto_cm);
}
/** La foto con los bordes de las piezas encima, y las piezas de colores con su nombre. */
function careo(it, M, i, trozo) {
  const m = it.modelo.mapas.find(x => x.foto === i); if (!m) return []; const k = M.marcos[i], z = trozo || k.caja, r = rotulosDe(m, it.plano.partes, k.w, k.h, z, 60); return [conRegla([M.F[i].grande || M.F[i].lienzo, capaBordes(m)], k, z), conRegla([capaPiezas(m)], k, z, r)];
}
async function comparar(it) {
  const M = await material(it), pares = it.modelo.mapas.slice(0, 4).map(m => careo(it, M, m.foto)), una = pares.length === 1, seis = fotografiar(it.modelo, SEIS.fotos);
  const r = await pedirJSON(it, [M.repaso, M.notas, GUIA_COMPARAR, turno(), medido(it), PEGADAS, CAMBIOS_PLANO, M.espacio && CAMBIOS_PUNTOS, "Si no hay nada que mejorar, responde {}.", "JSON actual:\n" + paraIA(it.plano)], caber([...pares.flatMap(p => una ? p : [enUna(p)]), seis, ...M.fotos], maxImagenes), cuentaPiezas);
  return aplicarCambios(it, r, M.espacio ? .03 : .05);
}
/** Con la cabeza ya esculpida, fuera las piezas de la cara que se quieran poner encima. */
function sinCaraDoble(it, r) {
  if (!caraHecha(it)) return r; const sobra = p => p && DE_LA_CARA.test(claveDe(p.nombre)) && p.tipo !== "cabeza" && p.tipo !== "peinado", suya = new Set(it.plano.partes.filter(p => p && (p.tipo === "cabeza" || p.tipo === "peinado")).map(p => claveDe(p.nombre))), L = x => Array.isArray(x) ? x : [];
  return { ...r, nuevas: L(r.nuevas).filter(p => !sobra(p)), quita: L(r.quita).filter(n => !suya.has(claveDe(n?.nombre || n))), cambia: L(r.cambia).map(p => p && suya.has(claveDe(p.nombre)) ? { ...p, tipo: undefined } : p).map(p => { if (p && p.tipo === undefined) delete p.tipo; return p; }) };
}
/** La cara de una persona de verdad: la IA lee las medidas en la foto ampliada y la cabeza se esculpe con ellas. Devuelve false si no hay una cara así. */
async function esculpirLaCara(it, margen = .04) {
  const m = it.modelo, M = await material(it), k = M.marcos[0], f = M.F[0], L = Math.max(k.w, k.h) / 1000, J = it.plano.esqueleto || {}, c = m.camaras?.find(c => c.foto === 0), P = c?.cam && motor.proyector(...c.cam), ve = P ? (x, y, z) => P.f(x, y, z, [0, 0, 0, 0, 0]).slice(0, 2) : (x, y) => [x, y], aPx = ([u, v]) => [(u - k.u[0]) / k.u[1], (v - k.v[0]) / k.v[1]];
  const punto = n => Array.isArray(J[n]) && J[n].length === 3 && J[n].every(Number.isFinite) ? J[n] : null, alto = punto("coronilla"), base = punto("cabeza") || punto("cuello"); let z = f.cara?.map(n => n * L);      // el trozo de foto que se amplía
  if (!z && alto && base) { const a = aPx(ve(...alto)), b = aPx(ve(...base)), h = Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.25, x = (a[0] + b[0]) / 2; z = [x - h * .5, a[1] - h * .05, x + h * .5, a[1] + h * 1.1]; } if (!z || (M.espacio && !P)) return false;
  const w = z[2] - z[0], h = z[3] - z[1], caja = (p, q, r) => [Math.max(0, z[0] - w * p), Math.max(0, z[1] - h * q), Math.min(k.w, z[2] + w * p), Math.min(k.h, z[3] + h * r)], cerca = caja(.12, .06, .1), ancha = caja(.55, .5, .35); f.grande ||= await lienzoDe(f.url).catch(() => null); let im; try { const foto = f.grande || f.lienzo; im = [conRegla([foto], k, cerca), conRegla([foto], k, ancha), careo(it, M, 0, ancha)[1]]; } finally { f.grande = null; }
  const pide = nota => pedirJSON(it, [GUIA_CARA, "Van: la cara de cerca; la cabeza entera con el pelo; y la cabeza del modelo de ahora, con cada pieza de un color y su nombre.", "Las piezas de ahora: " + it.plano.partes.filter(p => p && p.nombre).map(p => p.nombre).join("; "), nota], caber(im, maxImagenes));
  let centro, fondo; const mitad = [(z[0] + z[2]) / 2, (z[1] + z[3]) / 2], uv = [k.u[0] + k.u[1] * mitad[0], k.v[0] + k.v[1] * mitad[1]]; if (alto && base) { centro = [(alto[0] + base[0]) / 2, (alto[1] + base[1]) / 2]; fondo = (alto[2] + base[2]) / 2; } else { centro = P ? [it.plano.ejeX ?? 500, 60] : uv; fondo = it.plano.ejeZ || 0; }
  const pon = r => r && r.humana !== false ? rostro.poner(it.plano, r, { ve, z: fondo, centro, camara: c?.cam ? c.giro : 0 }) : false; let s = pon(await pide()); if (s === null) s = pon(await pide("Un intento anterior no servía: las medidas no eran las de una cara (ojos, nariz, boca y barbilla van de arriba abajo, y la cara no puede estar casi de perfil). Léelas otra vez.")); if (!s) return false; dice(it, "Esculpiendo la cara"); return probarPlano(it, { ...s.plano, partes: nombrar(s.plano.partes) }, margen);
}
/** Pone los cambios; si con todos empeora, se queda solo con las piezas nuevas. */
async function aplicarCambios(it, r, margen = .03) {
  if (!r || typeof r !== "object") return false; r = sinCaraDoble(it, r); const a = conCambios(it.plano, r); if (!a.n && !r.puntos && !r.fotos) return false; dice(it, "Esculpiendo"); if (await probarPlano(it, a.plano, margen)) return true;
  const b = conCambios(it.plano, r, "cambia"); return b.n && b.plano.partes.length > it.plano.partes.length ? probarPlano(it, b.plano, margen) : false;
}
/** Trozos de foto que se van a mirar de cerca. cuantos: 2 o 4. */
function zonas(it, M, cuantos) {
  const L = it.modelo.mapas.map(m => { let a = m.w, b = m.h, c = 0, d = 0; for (let y = 0; y < m.h; y += 2) for (let x = 0; x < m.w; x += 2) if (m.de[y * m.w + x]) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } const k = M.marcos[m.foto], ex = k.w / m.w, ey = k.h / m.h; return { i: m.foto, z: [a * ex - 8, b * ey - 8, c * ex + 8, d * ey + 8] }; }).filter(q => q.z[2] > q.z[0]);
  const parte = ({ i, z: [a, b, c, d] }, n) => n < 2 ? [{ i, z: [a, b, c, d] }] : n === 2 ? (c - a > d - b ? [[a, b, a + (c - a) * .55, d], [a + (c - a) * .45, b, c, d]] : [[a, b, c, b + (d - b) * .55], [a, b + (d - b) * .45, c, d]]).map(z => ({ i, z })) : [[0, 0], [.45, 0], [0, .45], [.45, .45]].map(([p, q]) => ({ i, z: [a + (c - a) * p, b + (d - b) * q, a + (c - a) * (p + .55), b + (d - b) * (q + .55)] }));
  if (L.length < 2) return parte(L[0], cuantos); return cuantos < 4 ? L.slice(0, 2) : [...parte(L[0], 2), ...L.slice(1, 3)].slice(0, 4);
}
async function detallar(it, vuelta, cuantos) {
  const M = await material(it); for (const f of M.F) f.grande ||= await lienzoDe(f.url).catch(() => null); let Z = zonas(it, M, cuantos); Z = Z.length > 2 ? Z.slice(vuelta * 2, vuelta * 2 + 2) : vuelta ? [] : Z; if (!Z.length) return;
  const piezas = Z.map(() => 0), hechas = await Promise.allSettled(Z.map(({ i, z }, n) => {
    const k = M.marcos[i], [a, b, c, d] = z, w = (c - a) * .54, h = (d - b) * .54, trozos = maxImagenes > 5 ? [[a, b, a + w, b + h], [c - w, b, c, b + h], [a, d - h, a + w, d], [c - w, d - h, c, d]] : maxImagenes > 3 ? (c - a > d - b ? [[a, b, a + w, d], [c - w, b, c, d]] : [[a, b, c, b + h], [a, d - h, c, d]]) : [z], im = [...trozos.map(t => conRegla([M.F[i].grande || M.F[i].lienzo], k, t)), ...careo(it, M, i, z)], f = it.modelo.mapas.find(x => x.foto === i),
      sitio = it.metodo === "espacio" && f && it.modelo.camaras?.length ? pasoAlObjeto({ camaras: it.modelo.camaras.filter(c => c.foto === i) }) + " Dónde se ve ahora cada pieza de la zona, el centro de lo que asoma en [u,v]: " + dondeCae(it, f, k, z).map(r => r.t).join("; ") + "." : "", val = (e, p) => Math.round(k[e][0] + k[e][1] * p), zona = `La zona va de [${val("u", z[0])},${val("v", z[1])}] a [${val("u", z[2])},${val("v", z[3])}]${M.F.length > 1 ? ` de la foto ${i + 1} (${M.F[i].vista || "sin descripción"})` : ""}.` + (Z.length > 1 && Z[1 - n]?.i === i ? ` A la vez se repasa otra zona, de [${val("u", Z[1 - n].z[0])},${val("v", Z[1 - n].z[1])}] a [${val("u", Z[1 - n].z[2])},${val("v", Z[1 - n].z[3])}]: en la franja común haz solo lo que quede más cerca del centro de la tuya.` : "");
    return pedirJSON(it, [M.repaso, M.notas, GUIA_DETALLE, zona, sitio, PEGADAS, CAMBIOS_PLANO, "JSON actual:\n" + paraIA(it.plano)], caber(im, maxImagenes), t => { piezas[n] = (t.match(/"tipo"|"traza"|"calco"/g) || []).length; marcha.piezas = piezas.reduce((a, b) => a + b, 0); pintarMarcha(); }).then(r => ({ r, i }));
  }));
  for (const f of M.F) f.grande = null; const malo = hechas.find(h => h.status === "rejected"); if (malo && (malo.reason?.code !== "invalid_json" || hechas.every(h => h.status === "rejected"))) throw malo.reason;
  const junto = { cambia: [], nuevas: [], quita: [] }; for (const h of hechas) if (h.status === "fulfilled") { const { r, i } = h.value; for (const k of ["cambia", "nuevas"]) for (const p of Array.isArray(r[k]) ? r[k] : []) if (p) junto[k].push(p.foto || p.traza || p.calco ? { ...p, n: p.n || i + 1 } : p); if (Array.isArray(r.quita)) junto.quita.push(...r.quita); }
  return aplicarCambios(it, junto);
}
const MIRADAS = [[Math.PI, 0, "Desde z menor"], [Math.PI / 2, 0, "Desde x menor"], [-Math.PI / 2, 0, "Desde x mayor"], [0, Math.PI / 2, "Desde arriba"], [0, -Math.PI / 2, "Desde abajo"]];
async function completarOculto(it) {
  const M = await material(it), miradas = MIRADAS.map(([a, b]) => [a, b, true]); if (!it.modelo.miradas?.length) await rehacer(it, { rapido: true, miradas });
  const m = it.modelo, im = [fotografiar(m, SEIS.fotos), ...m.miradas.map((v, i) => conEjes(v, it.plano.partes, MIRADAS[i][2])), ...(M.espacio ? M.fotos.slice(0, 1) : M.fotos)];
  const r = await pedirJSON(it, [M.repaso, M.notas, GUIA_OCULTO, deDonde(it), PEGADAS, CAMBIOS_PLANO, "JSON actual:\n" + paraIA(it.plano)], caber(im, maxImagenes), cuentaPiezas); return aplicarCambios(it, r);
}
const ARREGLA_CARA = "Arregla la cara";
async function arreglarCara(it) {
  if (!it.modelo?.mapas) await rehacer(it, { rapido: true }); const r = await esculpirLaCara(it, null); if (!r) throw new Error("No he encontrado una cara de persona real que se vea bien en la foto. Los dibujos, muñecos y cascos se quedan como están.");
}
async function cambiarDeFotos(it, cambio) {
  const M = await material(it), miradas = MIRADAS.map(([a, b]) => [a, b]); if (!it.modelo?.miradas?.length || !it.modelo.mapas) await rehacer(it, { rapido: true, miradas }); const m = it.modelo;
  const r = await pedirJSON(it, [M.repaso, M.notas, "TU TAREA AHORA. " + GUIA_CORREGIR + "«" + cambio + "»", "Van el modelo en seis vistas; la foto con los bordes de las piezas encima y las piezas de colores con sus nombres; vistas sin perspectiva con los ejes del objeto; y la foto.", PEGADAS, CAMBIOS_PLANO, "JSON actual:\n" + paraIA(it.plano)],
    caber([fotografiar(m, SEIS.fotos), ...careo(it, M, 0), ...m.miradas.map((v, i) => conEjes(v, it.plano.partes, MIRADAS[i][2])), M.fotos[0]], maxImagenes), cuentaPiezas);
  const a = conCambios(it.plano, sinCaraDoble(it, r)); if (!a.n) throw new Error("La IA no ha encontrado qué cambiar. Dilo con otras palabras, nombrando la parte."); dice(it, "Esculpiendo"); await probarPlano(it, a.plano, null);
}

/* ───── Desde palabras ───── */

const enBloque = c => "```js\n" + c.trim() + "\n```";
const cuentaCodigo = t => { marcha.piezas = (t.match(/\bpieza\(/g) || []).length; pintarMarcha(); };
/** Ejecuta el código; si falla, se lo enseña a la IA para que lo arregle, dos veces como mucho. */
async function probarCodigo(it, codigo, guia, valores = {}) {
  for (let n = 0; ; n++) {
    try { it.nuevo = { codigo, ...await ejecutarCodigo(codigo, valores) }; return codigo; }
    catch (e) {
      if (e.anulado || n >= 2) throw e.anulado ? e : new Error("El código de la IA no funciona: " + e.message); dice(it, "La IA arregla un error de su código");
      const t = await pedir(it, [{ role: "user", content: guia }, { role: "assistant", content: enBloque(codigo) }, { role: "user", content: `Ese código da este error: ${e.message}\nCorrígelo. ${BLOQUES}` }], null, cuentaCodigo);
      codigo = await ponerBloques(it, codigo, t, guia);
    }
  }
}
/** Aplica los trozos cambiados. Si alguno no aparece en el código, pide el código entero. */
async function ponerBloques(it, codigo, texto, guia) {
  if (!/<<<<[\s\S]*====/.test(texto)) { const c = extraerCodigo(texto); return /\bpieza\(/.test(c) && c.length > codigo.length * .4 ? c : codigo; }
  const r = aplicarBloques(codigo, texto); if (!r.fallos.length) return r.codigo;
  const t = await pedir(it, [{ role: "user", content: guia }, { role: "assistant", content: enBloque(codigo) }, { role: "user", content: `Has pedido estos cambios, pero alguno de los trozos no aparece tal cual en el código:\n${texto}\n\nDevuelve el código COMPLETO con todos esos cambios ya puestos, en un solo bloque js.` }], null, cuentaCodigo), c = extraerCodigo(t);
  return /\bpieza\(/.test(c) ? c : r.codigo;
}
const guiaTexto = it => GUIA_TEXTO + "\n\nCrea este objeto: " + (it.pedido || it.nombre) + (it.conjunto?.piezas ? "\n\n" + fichaConjunto(it) : "");
/** La foto de la pieza que ya está hecha del mismo conjunto, para igualar su acabado. sitio: cómo se llama esa imagen. */
async function muestraDe(it, sitio) { const m = it.conjunto?.muestra; if (!puedeVer || !m || m.id === it.id) return null; try { return { foto: await lienzoDe(m.foto), nota: `${sitio} es «${m.de}», del mismo conjunto y ya terminada: iguala su acabado, el grosor de sus remates, su desgaste y su nivel de detalle, sin copiar su forma.` }; } catch { return null; } }
/** Piensa las piezas de un conjunto. La que estaba en la cola pasa a ser la primera, y las demás van detrás. */
async function pensarConjunto(it) {
  const c = it.conjunto, guia = GUIA_CONJUNTO.replaceAll("{N}", c.n).replace("{PEDIDO}", () => c.pedido); let r = null; for (let n = 0; n < 2 && !r; n++) try { r = leerConjunto(await pedirJSON(it, [guia], null, t => { marcha.piezas = (t.match(/"alto_cm"/g) || []).length; pintarMarcha(); }), c.n); } catch (e) { if (n || e.code !== "invalid_json") throw e; }
  if (!r) throw { code: "invalid_json" }; const P = r.piezas; Object.assign(c, r, { piezas: P.map(({ nombre, alto }) => ({ nombre, alto })) }); const pon = (x, i) => Object.assign(x, { nombre: P[i].nombre, pedido: P[i].pedido, alto: P[i].alto, altoFijo: true, conjunto: c, puesto: i });
  pon(it, 0); cola.splice(cola.indexOf(it) + 1, 0, ...P.slice(1).map((_, i) => pon({ ...base(), tipo: "texto", codigo: null, valores: {}, retoques: {} }, i + 1))); pintarCola(); guardarCola();
}
async function escribirCodigo(it) {
  const guia = guiaTexto(it), v = await muestraDe(it, "La imagen"), t = await pedir(it, v ? guia + "\n\n" + v.nota : guia, v && [v.foto], t => { cuentaCodigo(t); if (it === actual) $("programa").value = extraerCodigo(t); adelantar(it, async () => { const c = codigoParcial(t); return /\bpieza\(/.test(c) && (await ejecutarCodigo(c, {}, true)).plano; }); });
  const c = extraerCodigo(t); if (!/\bpieza\(/.test(c)) throw new Error("La IA no ha escrito el modelo. Prueba a describirlo de otra forma."); await ponerCodigo(it, await probarCodigo(it, c, guia));
}
/** El código pasa a ser el del modelo y se construye deprisa. */
async function ponerCodigo(it, codigo, valores = {}) {
  if (it.codigo) guardarVersion(it); it.codigo = codigo; it.valores = valores; it.retoques = {}; await prepararPlano(it, it.nuevo?.codigo === codigo ? it.nuevo : null); it.nuevo = null; const n = it.plano.nombre; if (n) it.nombre = n; dice(it, "Esculpiendo"); await rehacer(it, { rapido: true });
}
/** En qué revisión va y si volverá a ver el modelo: así sabe cuánto puede arriesgar. */
const turno = () => { const [k, n] = marcha.turno || [1, 1]; return k < n ? `Es la revisión ${k} de ${n}: después de tus cambios lo verás otra vez.` : "Es la última revisión: lo que cambies ahora ya no lo volverás a ver, así que no hagas cambios grandes de los que no estés seguro."; };
/** Las vistas del modelo, de lejos y de cerca, y si tiene algo que se mueve, con todo abierto o andando. nota: lo que se ve en cada imagen. */
function vistasTexto(it) {
  const m = it.modelo, cara = caraDe(m), L = [fotografiar(m, cara ? [...SEIS.texto.slice(0, 5), [.6, -.8]] : SEIS.texto)], abre = m.grupos.some(g => g.giro && Math.abs(g.giro) < 360), an = m.huesos && esqueleto.animaciones(m.huesos).find(a => a.nombre === "andar") || null, t = visor.ok && ladosDe(m), ancho = t && Math.max(t[0], t[2]) > t[1] * 1.35, nota = [`La primera imagen tiene seis vistas: arriba, desde +z, en tres cuartos y desde +x; abajo, desde -z, desde arriba y ${cara ? "desde debajo del suelo" : "de cerca"}.`];
  const cerca = ancho ? [[.5, .2, 1.9, .85, 0], [.5, .2, 1.9, -.85, 0]] : [[.4, .14, 1.9, 0, cara && !m.huesos.cuatro ? -.1 : -.85], [.4, .14, 1.9, 0, .85]]; const mitades = ancho ? "su mitad izquierda y su mitad derecha" : `su ${cara && !m.huesos.cuatro ? "parte del medio" : "mitad de arriba"} y su mitad de abajo`;
  L.push(fotografiar(m, cara ? [cara, [Math.PI + .6, .2, 1.35], ...cerca] : [...cerca, [Math.PI + .6, .2, 1.35], [.6, -.8]], {}, 540, 2)); nota.push(`La segunda, el mismo modelo más de cerca: arriba, ${cara ? "la cabeza y por detrás" : mitades}; abajo, ${cara ? mitades : "por detrás y visto desde debajo del suelo"}.`);
  if (abre) { L.push(fotografiar(m, [[.6, .3, .82], [-.7, .15, .82], [.2, .5, 1.5]], { mover: true, tiempo: Math.PI / 1.6 })); nota.push("Otra, con las piezas móviles abiertas del todo: comprueba el eje, el sentido y lo que se ve dentro."); }
  if (an) { L.push(fotografiar(m, [[.6, .15], [Math.PI / 2, .05], [Math.PI + .6, .15]], { pose: esqueleto.matrices(m.huesos, an.f(.25)) })); nota.push("Otra, con el personaje andando: comprueba que nada se abre ni se suelta por las articulaciones."); }
  return { L, nota: nota.join(" ") };
}
/** Desde dónde mirar la cabeza de un personaje, un poco ladeada, para que llene el recuadro. null si no tiene. */
function caraDe(m) {
  const b = m.huesos ? m.huesos.findIndex(h => h.rol === "cabeza") : -1; if (b < 0 || !m.hj) return null; const P = m.pos, c = [1 / 0, 1 / 0, 1 / 0, -1 / 0, -1 / 0, -1 / 0]; let n = 0;
  for (let i = 0; i < P.length / 3; i++) { let k = 0, w = 0; for (let e = 0; e < 4; e++) if (m.hw[i * 4 + e] > w) { w = m.hw[i * 4 + e]; k = m.hj[i * 4 + e]; } if (k !== b) continue; n++; for (let e = 0; e < 3; e++) { const v = P[i * 3 + e]; if (v < c[e]) c[e] = v; if (v > c[e + 3]) c[e + 3] = v; } }
  const F = m.huesos.frente || [0, 0, 1]; return n > 60 ? [Math.atan2(F[0], F[2]) - .4, .08, 1, 0, 0, c] : null;
}
/** Lo que mide el modelo en cada eje. */
function ladosDe(m) { const P = m.pos, a = [1 / 0, 1 / 0, 1 / 0], b = [-1 / 0, -1 / 0, -1 / 0]; for (let i = 0; i < P.length; i++) { const e = i % 3; if (P[i] < a[e]) a[e] = P[i]; if (P[i] > b[e]) b[e] = P[i]; } return b.map((v, e) => v - a[e]); }
const avisosTexto = it => {
  const m = it.modelo, u = m.uso, L = [...(it.avisos || []), m.sueltas?.length && "Sueltas en el aire: " + m.sueltas.join("; "), m.sinSitio?.length && "No encuentran dónde pegarse: " + m.sinSitio.join("; "), m.separadas?.length && "Al moverse el personaje, " + m.separadas.join("; ") + ": corta la pieza en la articulación, tapa el hueco con otra o haz que toque lo que la lleva", u && `Usadas ${u.piezas} de 400 piezas y ${u.copias} de ${u.tope} copias${u.copias >= u.tope ? ": no caben más, y las últimas de la lista no han salido; quita repeticiones que no se vean" : ""}`];
  return L.filter(Boolean).map(a => "Medido por el programa. " + a + ".").join("\n");
};
/** Prueba cada control del modelo en sus dos topes, sin esculpir nada: devuelve lo que falla, para que la IA lo arregle antes de que la persona lo mueva. */
async function probarMedidas(it) {
  const casos = (it.medidas || []).slice(0, 12).flatMap(m => [m.min, m.max].filter(v => v !== m.valor).map(v => [m.nombre, v])), hoy = new Set(it.avisos || []), mal = [], fin = performance.now() + 9000;
  const uno = async () => { for (let c; (c = casos.shift()) && performance.now() < fin;) try { const r = await ejecutarCodigo(it.codigo, { ...it.valores, [c[0]]: c[1] }); for (const a of (r.avisos || []).slice(0, 2)) if (!hoy.has(a)) { hoy.add(a); mal.push(`con «${c[0]}» en ${c[1]}, ${a}`); } } catch (e) { mal.push(`con «${c[0]}» en ${c[1]} el código se para: ${e.message}`); } };
  await Promise.all([uno(), uno(), uno()]); return mal.slice(0, 6).map(x => "Medido por el programa. Al mover los controles: " + x.replace(/\.$/, "") + ". Arregla esa fórmula o acorta sus topes.").join("\n");
}
async function revisarCodigo(it) {
  if (!puedeVer) return false;      // sin ver el modelo no hay nada que revisar
  const guia = guiaTexto(it), v = vistasTexto(it), h = v.L.length < maxImagenes && await muestraDe(it, "La última imagen"), t = await pedir(it, [{ role: "user", content: guia }, { role: "assistant", content: enBloque(it.codigo) }, { role: "user", content: [GUIA_REVISION_TEXTO.replace("{TURNO}", turno()).replace("{VISTAS}", v.nota), avisosTexto(it), await probarMedidas(it), h && h.nota].filter(Boolean).join("\n\n") }], h ? [...v.L, h.foto] : caber(v.L, maxImagenes), cuentaCodigo);
  if (!/<<<<|```/.test(t)) return false; const nuevo = await ponerBloques(it, it.codigo, t, guia); if (nuevo.trim() === it.codigo.trim()) return false; await ponerCodigo(it, await probarCodigo(it, nuevo, guia)); return true;
}
async function cambiarCodigo(it, cambio) {
  if (!it.modelo) { await prepararPlano(it); await rehacer(it, { rapido: true }); } const guia = guiaTexto(it), v = vistasTexto(it), tocadas = Object.entries(it.retoques || {}).map(([n, r]) => `«${n}»: ${r.quita ? "quitada" : [r.color && "color " + r.color, r.material && "material " + r.material].filter(Boolean).join(", ")}`), mov = Object.entries(it.valores || {}).filter(([n]) => n[0] !== "·").map(([n, x]) => `${n} = ${x}`);
  const t = await pedir(it, [{ role: "user", content: guia }, { role: "assistant", content: enBloque(it.codigo) }, { role: "user", content: [GUIA_CAMBIO_TEXTO, "El cambio: «" + cambio + "»", tocadas.length && "La persona ya ha retocado a mano estas piezas; pásalo también al código: " + tocadas.join("; ") + ".", mov.length && "Y ha movido estos controles; déjalos como valores iniciales: " + mov.join(", ") + ".", "El modelo actual. " + v.nota].filter(Boolean).join("\n\n") }], puedeVer ? caber(v.L, maxImagenes) : null, cuentaCodigo);
  const nuevo = await ponerBloques(it, it.codigo, t, guia); if (nuevo.trim() === it.codigo.trim()) throw new Error("La IA no ha encontrado qué cambiar. Dilo con otras palabras, nombrando la parte."); await ponerCodigo(it, await probarCodigo(it, nuevo, guia));
}

/* ───── El proceso entero, paso a paso ───── */

const PASOS = {
  mirar: ["La IA mira las fotos", mirarFotos], crear: ["La IA construye el modelo", crearDeFotos], cara: ["La cara, de cerca", esculpirLaCara], comparar1: ["La IA lo compara con la foto", comparar], comparar2: ["Segunda comparación con la foto", comparar], comparar3: ["Última comparación con la foto", comparar],
  detalle1: ["Detalles pequeños, de cerca", (it, n) => detallar(it, 0, n)], detalle2: ["Más detalles, de cerca", (it, n) => detallar(it, 1, n)], oculto: ["Lo que la foto no enseña", completarOculto],
  escribir: ["La IA escribe el código", escribirCodigo], revisar1: ["La IA revisa y mejora", revisarCodigo], revisar2: ["Segunda revisión", revisarCodigo], revisar3: ["Tercera revisión", revisarCodigo]
};
const PLANES = {
  imagen: { rapido: ["mirar", "crear", "cara", "comparar1"], normal: ["mirar", "crear", "cara", "comparar1", "comparar2", "detalle1", "oculto"], maximo: ["mirar", "crear", "cara", "comparar1", "comparar2", "detalle1", "detalle2", "oculto", "comparar3"] },
  texto: { rapido: ["escribir", "revisar1"], normal: ["escribir", "revisar1", "revisar2"], maximo: ["escribir", "revisar1", "revisar2", "revisar3"] }
};
/** Hace lo que falte de un modelo. Cada paso queda apuntado: si algo se corta, se sigue desde ahí. */
const DE_COLOR = /\b(colou?r|pint|roj|azul|verd|amarill|naranj|morad|lila|rosa|negr|blanc|gris|marr[oó]n|dorad|platead|turquesa|violeta|oscur|clar[oa]s?\b)/i;
async function procesar(it, cambio) {
  const texto = it.tipo === "texto", esfuerzo = $("esfuerzo").value, pasos = cambio ? ["cambio"] : (PLANES[it.tipo][esfuerzo] || PLANES[it.tipo].normal).filter(p => p !== "cara" || !it.hecho?.mirar || caraReal(it)); it.estado = "trabajando"; it.hecho ||= {}; marcha.de = pasos.length + 1; marcha.n = 0;
  await conexion;
  if (!texto && !it.modelo && !it.plano) { dice(it, "Sacando el volumen de la silueta"); await rehacer(it, { rapido: true }); }
  if (!sample || (!texto && !puedeVer)) { if (texto) throw new Error("La IA solo responde al abrir esta página en claude.ai."); await rehacer(it); it.estado = "listo"; dice(it, "Solo silueta, sin IA"); return; }
  if (it.conjunto && !it.conjunto.piezas) { dice(it, "La IA piensa el conjunto"); await pensarConjunto(it); }
  if (cambio && it.aspecto && DE_COLOR.test(cambio)) { it.aspecto = null; pintarColores(); }      // va de colores: se hace sobre los suyos, o no se vería
  if (it.modelo?.original) { Object.assign(it.modelo, it.modelo.original, { original: null }); if (visor.malla?.g === it.modelo) { visor.repintar(it.modelo); pintar(); } }
  if (it.modelo?.estilo) { dice(it, "Preparando el modelo"); if (texto && !it.plano) await prepararPlano(it); await rehacer(it, { rapido: true }); }      // la IA mira el modelo normal, no el de cubos
  if (cambio) { marcha.n = 1; marcha.piezas = 0; dice(it, "La IA hace el cambio"); await (texto ? cambiarCodigo : cambio === ARREGLA_CARA ? arreglarCara : cambiarDeFotos)(it, cambio); guardarCola(); }
  else for (const [i, p] of pasos.entries()) {
    const igual = pasos.filter(q => q.slice(0, 5) === p.slice(0, 5)); marcha.turno = [igual.indexOf(p) + 1, igual.length]; marcha.n = i + 1; marcha.piezas = 0; if (it.hecho[p]) continue; if (p === "cara" && !caraReal(it)) { it.hecho[p] = true; continue; } if (/^(comparar2|revisar[23])$/.test(p) && (it.hecho.sinMas || (texto && !puedeVer))) { it.hecho[p] = true; continue; }
    if (!it.modelo && it.plano) { dice(it, "Preparando lo que ya estaba hecho"); await rehacer(it, { rapido: true }); } if (texto && !it.modelo && it.codigo) { await prepararPlano(it); await rehacer(it, { rapido: true }); }
    dice(it, PASOS[p][0]); await graficaLista(); const espera = ["crear", "escribir", "mirar"].includes(p);
    try { const r = await PASOS[p][1](it, esfuerzo === "maximo" ? 4 : 2); if (/^(comparar|revisar)/.test(p)) it.hecho.sinMas = r === false; }
    catch (e) { if (espera || e.anulado || (e.code && e.code !== "invalid_json")) throw e; }      // ya hay un modelo: si una revisión sale mal, se sigue con el que había
    it.hecho[p] = true; if (it.modelo) it.modelo.miradas = null; guardarCola(); pintarCola();
  }
  marcha.n = marcha.de; marcha.piezas = 0; dice(it, "Acabado final"); await rehacer(it); it.estado = "listo"; dice(it, "Terminado"); it.mini = retratar(it.modelo);
  if (it.conjunto && !it.conjunto.muestra && visor.ok && !it.modelo.estilo && !it.aspecto) it.conjunto.muestra = { id: it.id, de: it.nombre, foto: fotografiar(it.modelo, [[.6, .22], [Math.PI + .6, .22]]).toDataURL("image/jpeg", .85), materiales: materialesDe(it.codigo) };      // las demás se fijan en esta
}
