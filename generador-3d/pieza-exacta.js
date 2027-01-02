/**
 * «Pieza exacta»: piezas de un color con medidas en milímetros, para imprimir en 3D. La IA escribe código para la librería JSCAD,
 * que se ejecuta en un Worker aislado y con límite de tiempo. Usa el visor, los avisos y la descarga de app.js.
 */
"use strict";

const LIBRERIA = "https://cdn.jsdelivr.net/npm/@jscad/modeling@2.13.0/dist/jscad-modeling.min.js";
const EJEMPLOS_PIEZA = {
engranaje:
`const { polygon, cylinder } = jscad.primitives
const { extrudeLinear } = jscad.extrusions
const { subtract } = jscad.booleans
const { translate } = jscad.transforms

const dientes = medida('Número de dientes', 18, 8, 60)
const modulo  = medida('Tamaño del diente (módulo)', 3, 1, 6)
const grosor  = medida('Grosor', 8, 2, 30)
const eje     = medida('Diámetro del eje', 8, 2, 30)

const paso = modulo * dientes / 2
const fuera = paso + modulo, dentro = paso - 1.25 * modulo
const puntos = []
for (let i = 0; i < dientes; i++) {
  for (const [f, r] of [[0, dentro], [0.25, fuera], [0.5, fuera], [0.75, dentro]]) {
    const a = (i + f) / dientes * Math.PI * 2
    puntos.push([r * Math.cos(a), r * Math.sin(a)])
  }
}
const rueda = extrudeLinear({ height: grosor }, polygon({ points: puntos }))
const radioEje = Math.min(eje / 2, dentro - 2)
const hueco = translate([0, 0, grosor / 2], cylinder({ radius: radioEje, height: grosor + 2, segments: 48 }))
return subtract(rueda, hueco)`,
soporte:
`const { polygon, cuboid } = jscad.primitives
const { extrudeLinear } = jscad.extrusions
const { subtract } = jscad.booleans
const { rotateX, translate } = jscad.transforms

const ancho = medida('Ancho', 75, 40, 120)
const alto  = medida('Altura del respaldo', 90, 40, 140)
const incl  = medida('Inclinación (grados)', 20, 5, 40)
const hueco = medida('Hueco para el móvil', 13, 8, 25)
const t     = medida('Grosor', 6, 3, 10)

const dx = alto * Math.tan(incl * Math.PI / 180)
const x = t + hueco            // donde empieza el respaldo
const fondo = x + t + dx + 8
const perfil = polygon({ points: [
  [0, 0], [fondo, 0], [fondo, t],
  [x + t, t], [x + t + dx, t + alto], [x + dx, t + alto], [x, t],
  [t, t], [t, t + 12], [0, t + 12]
] })
let pieza = rotateX(Math.PI / 2, extrudeLinear({ height: ancho }, perfil))
pieza = translate([-fondo / 2, ancho / 2, 0], pieza)
// ranura para el cable de carga
const ranura = cuboid({ size: [x, 14, t + 26], center: [-fondo / 2 + x / 2 - 0.5, 0, (t + 26) / 2 - 1] })
return subtract(pieza, ranura)`,
maceta:
`const { polygon, cylinder } = jscad.primitives
const { extrudeRotate } = jscad.extrusions
const { subtract } = jscad.booleans

const boca    = medida('Diámetro de la boca', 90, 40, 180)
const base    = medida('Diámetro de la base', 62, 30, 160)
const alto    = medida('Altura', 80, 30, 180)
const pared   = medida('Grosor de la pared', 3, 1.2, 8)
const desague = medida('Diámetro del desagüe', 12, 0, 25)
const lados   = medida('Lados', 12, 5, 64, 1)

const perfil = polygon({ points: [
  [0, 0], [base / 2, 0], [boca / 2, alto],
  [boca / 2 - pared, alto], [base / 2 - pared, pared], [0, pared]
] })
let maceta = extrudeRotate({ segments: lados }, perfil)
if (desague > 0) {
  maceta = subtract(maceta, cylinder({ radius: desague / 2, height: pared * 4, segments: 32 }))
}
return maceta`
};

/* ───── Ejecución del código: en un Worker aislado, con límite de tiempo ───── */

const PRELUDIO = `importScripts(${JSON.stringify(LIBRERIA)});`;
const MOTOR = `
/* Suelda vértices y parte los triángulos donde queda una unión en T, para que la malla cierre. */
function cerrar(poligonos) {
  const TOL = 2e-3, celdas = new Map(), v = [];
  const indice = p => {
    const c = p.map(n => Math.floor(n / TOL));
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
      for (const i of celdas.get((c[0]+x) + ',' + (c[1]+y) + ',' + (c[2]+z)) || []) {
        if (Math.hypot(v[i][0]-p[0], v[i][1]-p[1], v[i][2]-p[2]) < TOL) return i;
      }
    }
    const k = c.join();
    if (!celdas.has(k)) celdas.set(k, []);
    celdas.get(k).push(v.length);
    return v.push(p) - 1;
  };
  let tris = [];
  for (const { vertices } of poligonos) {
    const q = vertices.map(indice);
    for (let i = 1; i < q.length - 1; i++) tris.push([q[0], q[i], q[i + 1]]);
  }
  const valido = t => t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2];
  tris = tris.filter(valido);
  let abiertas;
  for (let pasada = 0; pasada < 300; pasada++) {
    const saldo = new Map();
    for (const t of tris) for (let j = 0; j < 3; j++) {
      const a = t[j], b = t[(j + 1) % 3], k = a < b ? a + ',' + b : b + ',' + a;
      saldo.set(k, (saldo.get(k) || 0) + (a < b ? 1 : -1));
    }
    const sueltos = new Set();
    abiertas = 0;
    for (const [k, n] of saldo) if (n) { abiertas++; for (const i of k.split(',')) sueltos.add(+i); }
    if (!abiertas) break;
    let cambios = 0;
    const siguientes = [];
    for (const t of tris) {
      let corte = null;
      for (let j = 0; j < 3 && !corte; j++) {
        const a = t[j], b = t[(j + 1) % 3], c = t[(j + 2) % 3];
        if (!saldo.get(a < b ? a + ',' + b : b + ',' + a)) continue;
        const A = v[a], d = [v[b][0]-A[0], v[b][1]-A[1], v[b][2]-A[2]], l = d[0]*d[0] + d[1]*d[1] + d[2]*d[2];
        let mejor = 1;
        for (const p of sueltos) {
          if (p === a || p === b || p === c) continue;
          const P = v[p], u = ((P[0]-A[0])*d[0] + (P[1]-A[1])*d[1] + (P[2]-A[2])*d[2]) / l;
          if (u <= 0 || u >= mejor) continue;
          if (Math.hypot(P[0]-A[0]-u*d[0], P[1]-A[1]-u*d[1], P[2]-A[2]-u*d[2]) < TOL) { mejor = u; corte = [a, p, b, c]; }
        }
      }
      if (corte) { const [a, p, b, c] = corte; siguientes.push(...[[a, p, c], [p, b, c]].filter(valido)); cambios++; }
      else siguientes.push(t);
    }
    tris = siguientes;
    if (!cambios) break;
  }
  return { puntos: tris.flatMap(t => t.flatMap(i => v[i])), cerrado: !abiertas };
}

onmessage = ({ data: valores }) => {
  const medidas = [];
  function medida(nombre, inicial, min, max, paso) {
    min = Number.isFinite(min) ? min : 0;
    max = Number.isFinite(max) ? max : inicial * 3;
    paso = paso > 0 ? paso : (Number.isInteger(inicial) && Number.isInteger(min) && Number.isInteger(max) ? 1 : 0.1);
    let v = Object.prototype.hasOwnProperty.call(valores, nombre) ? valores[nombre] : inicial;
    v = Math.min(max, Math.max(min, v));
    medidas.push({ nombre: String(nombre), valor: v, min, max, paso });
    return v;
  }
  try {
    const jscad = jscadModeling;
    const { geom3 } = jscad.geometries;
    const solidos = [__objeto(jscad, medida)].flat(Infinity).filter(Boolean);
    if (!solidos.length) throw new Error('El código no devuelve ningún objeto (falta return).');
    const puntos = [];
    let cerrado = true;
    for (let s of solidos) {
      if (!geom3.isA(s)) throw new Error('El código devuelve una forma plana u otra cosa que no es un sólido.');
      const malla = cerrar(geom3.toPolygons(s));
      for (const n of malla.puntos) puntos.push(n);
      if (!malla.cerrado) cerrado = false;
    }
    if (!puntos.length) throw new Error('El objeto ha quedado vacío.');
    const datos = new Float32Array(puntos);
    if (!datos.every(Number.isFinite)) throw new Error('Hay medidas que no son números.');
    postMessage({ datos, medidas, cerrado }, [datos.buffer]);
  } catch (e) {
    postMessage({ error: String(e && e.message || e) });
  }
};`;

let trabajador = null, anularTrabajo = null;
function construir(codigo, valores) {
  if (anularTrabajo) anularTrabajo();
  const fuente = PRELUDIO + "\nfunction __objeto(jscad, medida) {\n" + codigo + "\n}\n" + MOTOR;
  const url = URL.createObjectURL(new Blob([fuente], { type: "text/javascript" }));
  return new Promise((bien, mal) => {
    const w = trabajador = new Worker(url);
    const fin = () => { clearTimeout(reloj); w.terminate(); URL.revokeObjectURL(url); anularTrabajo = null; };
    const reloj = setTimeout(() => { fin(); mal(new Error("El código tarda demasiado (más de 20 s). Simplifica el objeto.")); }, 20000);
    anularTrabajo = () => { fin(); mal({ anulado: true }); };
    w.onmessage = ({ data }) => { fin(); data.error ? mal(new Error(data.error)) : bien(data); };
    w.onerror = e => {
      e.preventDefault(); fin(); if (/importScripts|NetworkError/.test(e.message || "")) return mal(new Error("no se ha podido cargar la librería de piezas exactas. Comprueba la conexión y vuelve a intentarlo."));
      const linea = e.lineno > 2 ? ` (línea ${e.lineno - 2})` : "";
      mal(new Error((e.message || "No se pudo cargar la librería 3D.") + linea));
    };
    w.postMessage(valores);
  });
}

const GUIA_PIEZA = `Eres el motor de un generador de objetos 3D. Escribes JavaScript que usa JSCAD (@jscad/modeling v2).
El código es el CUERPO de una función que ya recibe \`jscad\` y \`medida\`, y termina con \`return\` de un sólido o un array de sólidos.
No uses import, require, console ni nada del navegador.

medida(nombre, inicial, min, max, paso?) crea un control deslizante y devuelve su valor. Úsalo para las 3 a 7 medidas importantes, con nombres en español. Cualquier combinación dentro de los rangos debe dar un objeto válido (limita valores dependientes con Math.min y Math.max).

API disponible:
jscad.primitives: cuboid({size:[x,y,z],center}), roundedCuboid({size,roundRadius,segments}), cylinder({radius,height,segments,center}), cylinderElliptic({height,startRadius:[r,r],endRadius:[r,r]}), sphere({radius,segments}), ellipsoid({radius:[x,y,z]}), torus({innerRadius,outerRadius}) (innerRadius es el radio del tubo), polygon({points}), circle({radius,segments}), rectangle({size}), roundedRectangle({size,roundRadius}), star({vertices,outerRadius,innerRadius})
jscad.extrusions: extrudeLinear({height,twistAngle,twistSteps}, forma2D), extrudeRotate({segments}, forma2D con x>=0; la y pasa a ser la altura Z)
jscad.booleans: union, subtract, intersect
jscad.transforms: translate([x,y,z],g), rotate([rx,ry,rz],g), rotateX, rotateY, rotateZ (radianes), scale([x,y,z],g), mirror({normal},g)
jscad.hulls: hull, hullChain
jscad.expansions: offset({delta,corners:'round'}, forma2D), expand
jscad.text: vectorText({height}, 'texto') devuelve listas de puntos; para letras con volumen haz hullChain de círculos a lo largo de cada trazo y luego extrudeLinear.

Reglas:
- Milímetros. El eje Z es la altura y el objeto se apoya en z=0. cuboid, cylinder y sphere se crean CENTRADOS en el origen: trasládalos.
- El resultado debe poder imprimirse en 3D: une con union las partes que se tocan, haz que se solapen al menos 0.2 mm, paredes de 1.2 mm como mínimo, nada flotando. Los huecos con subtract deben sobresalir 1 mm de la superficie.
- Usa segments entre 24 y 96 y evita cientos de operaciones booleanas.
Responde solo con un bloque \`\`\`js, sin explicaciones.`;

/* ───── Estado y pantalla ───── */

/** datos: los triángulos en milímetros, con la z hacia arriba y el frente hacia −y. */
const piezaExacta = {
  codigo: EJEMPLOS_PIEZA.engranaje, valores: {}, historial: [], datos: null, corte: null,
  guardable() { return { codigo: this.codigo, valores: this.valores, historial: this.historial, pedido: $("pedido").value }; },
  recuperar(previo) { if (!previo?.codigo) try { previo = JSON.parse(localStorage.getItem("generador3d")); } catch {} if (!previo?.codigo) return; this.codigo = previo.codigo; this.valores = previo.valores || {}; this.historial = previo.historial || []; $("pedido").value = previo.pedido || ""; },
  guardar() { try { localStorage.setItem("generador3d", JSON.stringify({ codigo: this.codigo, valores: this.valores, pedido: $("pedido").value })); } catch {} },
  cambiar(nuevo) { this.historial = [...this.historial.slice(-19), { codigo: this.codigo, valores: this.valores }]; this.codigo = nuevo; this.valores = {}; $("medidasPieza").dataset.firma = ""; }
};
let esperaPieza = 0;
/** Construye la pieza del código actual. Devuelve null si va bien, o el mensaje de error. */
async function actualizarPieza() {
  const P = piezaExacta; $("codigo").value = P.codigo; ocuparPieza(!!P.corte);
  try {
    const r = await construir(P.codigo, P.valores); if (modo !== "pieza") return null; P.datos = r.datos; const n = r.datos.length, pos = new Float32Array(n), min = [1 / 0, 1 / 0, 1 / 0], max = [-1 / 0, -1 / 0, -1 / 0];
    for (let i = 0; i < n; i += 3) { const x = r.datos[i], y = r.datos[i + 1], z = r.datos[i + 2]; pos[i] = x; pos[i + 1] = z; pos[i + 2] = -y; [x, y, z].forEach((v, e) => { min[e] = Math.min(min[e], v); max[e] = Math.max(max[e], v); }); }
    visor.cargar({ pos }); vestir(); pintarMedidas($("medidasPieza"), r.medidas, (nombre, v) => { P.valores = { ...P.valores, [nombre]: v }; clearTimeout(esperaPieza); esperaPieza = setTimeout(actualizarPieza, 90); });
    $("datos").textContent = `${max.map((v, e) => (v - min[e]).toFixed(1)).join(" × ")} mm · ${(n / 9).toLocaleString("es")} triángulos · ${r.cerrado ? "malla cerrada" : "malla abierta: revisar antes de imprimir"}`; $("descargar").disabled = false;
    decir(visor.ok ? "" : "Este navegador no puede mostrar 3D, pero la descarga funciona.", !visor.ok); P.guardar(); return null;
  } catch (e) { if (e.anulado) return null; if (modo === "pieza") { decir("No se ha podido construir: " + e.message, true); $("descargar").disabled = true; $("datos").textContent = "Sin objeto válido"; } P.datos = null; return e.message; }
}
function ocuparPieza(si) { for (const id of ["crear", "modificar", "ejemplo", "ejecutar", "deshacer", "codigo"]) $(id).disabled = si || (!sample && (id === "crear" || id === "modificar")) || (id === "deshacer" && !piezaExacta.historial.length); $("parar").hidden = !si; }

/* ───── IA ───── */

async function generarPieza(cambiar) {
  const P = piezaExacta, pedido = $("pedido").value.trim(); if (!pedido) { decir("Escribe primero qué quieres crear.", true); $("pedido").focus(); return; }
  const base = cambiar ? `\n\nCódigo actual:\n\`\`\`js\n${P.codigo}\n\`\`\`\nValores elegidos en los controles: ${JSON.stringify(P.valores)}\nAplica este cambio, usando esos valores como iniciales, y devuelve el código completo: ${pedido}` : `\n\nCrea este objeto: ${pedido}`, turnos = [{ role: "user", content: GUIA_PIEZA + base }]; const corte = P.corte = new AbortController(); ocuparPieza(true);
  try {
    for (let intento = 0; intento < 2; intento++) {
      decir(intento ? "El primer código falló. La IA lo está corrigiendo…" : "La IA está escribiendo el código… puede tardar un minuto.");
      const { text, truncated } = await sample(turnos, { model: MODELO_IA, modelTier: "complex", signal: corte.signal, cache: false, onText: ({ text }) => { $("codigo").value = extraerCodigo(text); } }); if (truncated) throw { message: "La respuesta se ha cortado. Pide un objeto más sencillo." };
      const nuevo = extraerCodigo(text); if (intento) P.codigo = nuevo; else P.cambiar(nuevo); decir("Construyendo el objeto…"); const error = await actualizarPieza(); if (!error || corte.signal.aborted) return;
      turnos.push({ role: "assistant", content: text }, { role: "user", content: `Ese código da este error: ${error}\nCorrígelo y devuelve el código completo.` });
    }
  } catch (e) { $("codigo").value = P.codigo; if (e.code === "cancelled") decir("Parado."); else decir(e.code === "rate_limited" ? "Has llegado al límite de uso de la IA por ahora. Espera un poco y vuelve a intentarlo." : MENSAJES[e.code] || (e.code ? "La IA no ha respondido. Vuelve a intentarlo." : e.message), true); }
  finally { P.corte = null; ocuparPieza(false); }
}

/* ───── Botones ───── */

$("crear").onclick = () => generarPieza(false); $("modificar").onclick = () => generarPieza(true); $("parar").onclick = () => piezaExacta.corte?.abort();
$("ejecutar").onclick = () => { const nuevo = $("codigo").value; if (nuevo !== piezaExacta.codigo) piezaExacta.cambiar(nuevo); actualizarPieza(); };
$("deshacer").onclick = () => { const v = piezaExacta.historial.pop(); if (!v) return; piezaExacta.codigo = v.codigo; piezaExacta.valores = v.valores; $("medidasPieza").dataset.firma = ""; actualizarPieza(); };
$("ejemplo").onchange = e => { const v = e.target.value; if (!v) return; piezaExacta.cambiar(EJEMPLOS_PIEZA[v]); e.target.value = ""; actualizarPieza(); };
$("copiar").onclick = () => copiar($("codigo")); $("pedido").addEventListener("input", () => piezaExacta.guardar());
