/**
 * La página: la cola de modelos, el visor, los ajustes, los archivos y lo que se guarda.
 *
 * Cada modelo es un elemento de la cola:
 *   { id, tipo: "imagen" | "texto", nombre, estado, detalle, hecho: { paso: true }, ia, alto (cm), plano, modelo, versiones, mini,
 *     fotos: { frente }, tomas: [{ lienzo, url, vista, tolerancia, contorno }], tolerancia, metodo      (desde fotos)
 *     pedido, codigo, valores, medidas, retoques: { pieza: { color, material, quita } },                 (desde palabras)
 *     estilo: null | "lowpoly" | "voxel" | "ladrillos", tallas: { estilo: cuánto detalle }, aspecto: null | { nombre, semilla, familias },
 *     conjunto, puesto                                                                                 (si es parte de un conjunto a juego: ver conjunto.js) }
 *   Lo que enseña «Ver juntos» también es uno, de tipo "juntos", y solo está mientras se mira.
 *   estado: espera · trabajando · listo · pausa · error · ejemplo
 */
"use strict";

const $ = id => document.getElementById(id);
const F3D = crearFormas(crearCabeza(CABEZA_DATOS)), esqueleto = crearEsqueleto(), motor = crearMotor(F3D, crearAcabado(F3D), esqueleto), archivos = crearArchivos(), rostro = crearCara(F3D);
const MODELO_IA = "claude-opus-5-6", NOMBRES_IA = { "claude-opus-5-6": "Claude Opus 5.6" };   // el que pidió la persona; si no está, responde el nivel más alto
const MAX_COLA = 30, MAX_TOMAS = 8, MAX_FOTO = 2560;
let modo = "imagen", cola = [], actual = null, enMarcha = null, corte3d = null, sample = null, descargas = null, puedeVer = false, maxImagenes = 1, conexion = null, elegida = null, viendo = null;
const marcha = { desde: 0, n: 0, de: 0, piezas: 0 };

function decir(texto, error) { $("estado").textContent = texto; $("estado").classList.toggle("error", !!error); }

/* ───── Lienzos y fotos ───── */

const aLienzo = (img, w, h, x = 0, y = 0, sw = w, sh = h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(img, x, y, sw, sh, 0, 0, w, h); return c; };
const pixeles = c => ({ px: c.getContext("2d").getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height });
const reducir = (o, L) => { const k = Math.min(1, L / Math.max(o.width, o.height)); return aLienzo(o, Math.max(1, Math.round(o.width * k)), Math.max(1, Math.round(o.height * k)), 0, 0, o.width, o.height); };
async function abrirImagen(url) { const img = new Image(); img.src = url; try { await img.decode(); } catch { throw new Error("Este archivo no se puede abrir como imagen. Prueba con JPG o PNG."); } return img; }
const lienzoDe = async url => { const i = await abrirImagen(url); return aLienzo(i, i.naturalWidth, i.naturalHeight); };
/** PNG si tiene transparencia; si no, JPEG casi sin pérdida, que ocupa mucho menos. */
function comoURL(c) { const { px } = pixeles(reducir(c, 200)); for (let i = 3; i < px.length; i += 4) if (px[i] < 250) return c.toDataURL("image/png"); return c.toDataURL("image/jpeg", .96); }
/** Encuadra el objeto y elige el recorte. Devuelve { lienzo, url, tolerancia }. */
async function prepararFoto(url) {
  const img = await abrirImagen(url), W = img.naturalWidth || 900, H = img.naturalHeight || 900, e = Math.min(1, 384 / Math.max(W, H));
  const mini = pixeles(aLienzo(img, Math.max(1, Math.round(W * e)), Math.max(1, Math.round(H * e)), 0, 0, W, H)), tolerancia = motor.autoTolerancia(mini.px, mini.w, mini.h), r = motor.recortar(mini.px, mini.w, mini.h, tolerancia); let c = [0, 0, W, H];
  if (r.caja && r.liso && r.cubre < .9) { const m = Math.max(r.caja[2] - r.caja[0], r.caja[3] - r.caja[1]) * .06 + 3; c = [Math.max(0, (r.caja[0] - m) / e), Math.max(0, (r.caja[1] - m) / e), Math.min(W, (r.caja[2] + m) / e), Math.min(H, (r.caja[3] + m) / e)]; }
  // se guarda grande para la textura; para medir y esculpir basta con 1280
  const w = c[2] - c[0], h = c[3] - c[1], k = Math.min(1, MAX_FOTO / Math.max(w, h)), grande = aLienzo(img, Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), c[0], c[1], w, h); return { lienzo: reducir(grande, 1280), url: comoURL(grande), tolerancia };
}
/** La foto principal sin su fondo, en pequeño. */
function recortado(it, L) { const p = pixeles(reducir(it.fotos.frente.lienzo, L)), r = motor.recortar(p.px, p.w, p.h, it.tolerancia), d = new ImageData(p.px, p.w, p.h); for (let i = 0; i < r.m.length; i++) if (!r.m[i]) d.data[i * 4 + 3] = 0; return dePixeles(d.data, p.w, p.h); }
/** Gira un lienzo 0, 90, 180 o 270 grados en el sentido del reloj. */
function girado(o, g) { if (!g) return o; const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true }); [c.width, c.height] = g % 180 ? [o.height, o.width] : [o.width, o.height]; x.translate(c.width / 2, c.height / 2); x.rotate(g * Math.PI / 180); x.drawImage(o, -o.width / 2, -o.height / 2); return c; }

/* ───── El visor ───── */

const lienzo = $("lienzo"), visor = crearVisor(lienzo), vista = { giro: .6, alza: .22, zoom: 1, dx: 0, dy: 0 }; let pintado = 0, movimientos = [], grabando = null;
const color3 = n => { const h = getComputedStyle(document.documentElement).getPropertyValue("--" + n).trim(); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255 || 0); };
const vestir = () => { visor.colores({ mesa: color3("mesa"), pieza: modo === "pieza" ? color3("pieza") : [.8, .78, .75], rejilla: color3("rejilla"), elegida: color3("acento") }); pintar(); };
function pintar() { pintado ||= requestAnimationFrame(dibujar); }
/** La pieza tocada se ilumina un momento y luego se apaga, para que se vea su color de verdad. */
function tinte() { if (!elegida || elegida.vista) return 0; const t = (performance.now() - elegida.desde) / 1000; return t < .7 ? .6 : Math.max(0, .6 * (1 - (t - .7) / .6)); }
/** Lo que se le pide al visor para lo que hay en pantalla. */
function encuadre(t = 0) { const an = modo === "pieza" ? null : movimientos.find(a => a.nombre === $("animacion").value), m = visor.malla?.g; return { ...vista, modo: $("verComo").value, suelo: true, margen: .8, mover: modo !== "pieza" && $("moverPiezas").checked, tiempo: t / 1000, ...(an && m?.huesos && { pose: esqueleto.matrices(m.huesos, an.f(an.queda ? Math.min(.999, t / 1000 / an.dura % 1.8) : t / 1000 / an.dura % 1)) }), elegida: elegida && modo !== "pieza" ? elegida.i : -1, tinte: tinte(), ...(modo === "pieza" && { cuadro: 10 }) }; }
function dibujar(t) {
  pintado = 0; if (!visor.malla || grabando) return; const e = Math.min(2, devicePixelRatio || 1), w = Math.round(lienzo.clientWidth * e), h = Math.round(lienzo.clientHeight * e); if (!w || !h) return;
  if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; } const v = encuadre(t); visor.pintar(v); if (v.mover || v.pose || v.tinte > 0) pintar();
}
function mover(dg, da, z, dx = 0, dy = 0) { vista.giro += dg; vista.alza = Math.max(-1.5, Math.min(1.5, vista.alza + da)); vista.zoom = Math.max(.3, Math.min(9, vista.zoom * z)); const tope = 1.2 * Math.max(1, vista.zoom); vista.dx = Math.max(-tope, Math.min(tope, vista.dx + dx)); vista.dy = Math.max(-tope, Math.min(tope, vista.dy + dy)); pintar(); }
{
  const dedos = new Map(); let toque = null;
  lienzo.addEventListener("pointerdown", e => { lienzo.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); toque = dedos.size === 1 && e.button === 0 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; });
  lienzo.addEventListener("pointerup", e => { dedos.delete(e.pointerId); if (toque && performance.now() - toque.t < 450) tocarPieza(e); toque = null; });
  lienzo.addEventListener("pointercancel", e => { dedos.delete(e.pointerId); toque = null; });
  lienzo.addEventListener("pointermove", e => {
    const antes = dedos.get(e.pointerId); if (!antes) return; if (toque && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) < 7) return; toque = null; const W = lienzo.clientWidth / 2, H = lienzo.clientHeight / 2, medio = () => { const L = [...dedos.values()]; return [Math.hypot(L[0][0] - L[1][0], L[0][1] - L[1][1]), (L[0][0] + L[1][0]) / 2, (L[0][1] + L[1][1]) / 2]; };
    if (dedos.size === 2) { const a = medio(); dedos.set(e.pointerId, [e.clientX, e.clientY]); const b = medio(); mover(0, 0, b[0] / (a[0] || 1), (b[1] - a[1]) / W, (a[2] - b[2]) / H); return; }
    dedos.set(e.pointerId, [e.clientX, e.clientY]); const x = e.clientX - antes[0], y = e.clientY - antes[1]; if (e.shiftKey || e.buttons & 6) mover(0, 0, 1, x / W, -y / H); else mover(-x * .01, y * .01, 1);
  });
  lienzo.addEventListener("contextmenu", e => e.preventDefault());
  lienzo.addEventListener("wheel", e => { e.preventDefault(); mover(0, 0, Math.exp(-e.deltaY * .0012)); }, { passive: false });
  lienzo.addEventListener("keydown", e => { const m = { ArrowLeft: [.15, 0, 1], ArrowRight: [-.15, 0, 1], ArrowUp: [0, .15, 1], ArrowDown: [0, -.15, 1], "+": [0, 0, 1.15], "-": [0, 0, 1 / 1.15] }[e.key]; if (m) { e.preventDefault(); mover(...m); } });
}
const mirarDesde = (giro, alza) => { Object.assign(vista, { giro, alza, zoom: 1, dx: 0, dy: 0 }); pintar(); };
for (const b of document.querySelectorAll("#vistas [data-v]")) b.onclick = () => mirarDesde(...b.dataset.v.split(",").map(Number));
for (const i of ["verComo", "animacion", "moverPiezas"]) $(i).onchange = pintar;
new ResizeObserver(pintar).observe(lienzo); matchMedia("(prefers-color-scheme: dark)").addEventListener("change", vestir); new MutationObserver(vestir).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
visor.alVolver(pintar);
$("ampliar").onclick = () => { const g = document.body.classList.toggle("grande"); $("ampliar").setAttribute("aria-label", g ? "Salir de pantalla completa" : "Pantalla completa"); $("ampliar").setAttribute("aria-pressed", g); };
addEventListener("keydown", e => { if (e.key === "Escape") { if (elegida) elegir(-1); else if (document.body.classList.contains("grande")) $("ampliar").click(); } });

/** El móvil puede haberle quitado la gráfica a la página: antes de fotografiar se espera a que vuelva. */
async function graficaLista() { for (let i = 0; i < 60 && visor.ok && visor.perdido(); i++) await new Promise(r => setTimeout(r, 500)); }
const SEIS = { fotos: [[0, .06], [.75, .3], [Math.PI / 2, .06], [Math.PI, .06], [0, 1.35], [Math.PI + .75, .3]], texto: [[0, .06], [.7, .28], [Math.PI / 2, .06], [Math.PI, .06], [.5, 1.1], [.7, .2, 1.9]] };
/**
 * Fotografía un modelo desde varios sitios, aunque en pantalla haya otro. vistas: [giro, alza, zoom, dx, dy, zona]. El modelo, o la caja zona, llena cada
 * recuadro, que es más ancho o más alto según lo que se vea. Devuelve un lienzo.
 */
function fotografiar(m, vistas, extra = {}, L = vistas.length > 1 ? 560 : 512, columnas = 3) {
  const c0 = lienzoNuevo(2, 2, "#fff"); if (!visor.ok) return c0; const antes = visor.malla?.g; if (antes !== m) visor.cargar(m); const t = visor.malla.tam, ancho = Math.max(t[0], t[2]), k = vistas.length > 1 ? Math.max(.62, Math.min(1.5, ancho / Math.max(t[1], ancho * .3))) : 1;
  const w = Math.round(L * Math.sqrt(k)), h = Math.round(L / Math.sqrt(k)), n = Math.min(columnas, vistas.length), c = lienzoNuevo(w * n, h * Math.ceil(vistas.length / n), "#fff"), g = c.getContext("2d"); lienzo.width = w; lienzo.height = h;
  vistas.forEach(([giro, alza, zoom = 1, dx = 0, dy = 0, zona], i) => { visor.pintar({ modo: "final", suelo: true, fondo: [.925, .93, .93], ...extra, ...visor.encajar({ giro, alza, zoom, dx, dy, w, h, zona }) }); g.drawImage(lienzo, i % n * w, Math.floor(i / n) * h); });
  if (!antes) visor.vaciar(); else if (antes !== m) visor.cargar(antes); dibujar(performance.now()); return c;
}
const retratar = m => { try { return visor.ok ? fotografiar(m, [[.6, .22]], {}, 160).toDataURL("image/jpeg", .85) : null; } catch { return null; } };

/* ───── Motor y taller, cada uno en su Worker ───── */

let urlMotor = null;
const FUENTE_MOTOR = () => `const F = (${crearFormas})((${crearCabeza})(${JSON.stringify(CABEZA_DATOS)})), A = (${crearAcabado})(F), E = (${crearEsqueleto})(), motor = (${crearMotor})(F, A, E, (${crearEstilos})(F, A), (${crearAspectos})(), (${crearPelo})(F));
onmessage = e => { try {
  const r = motor.construir(e.data), B = new Set(), mete = (o, L) => { for (const k of L) if (o && o[k] && o[k].buffer) B.add(o[k].buffer); };
  for (const m of [r, ...(r.niveles || [])]) mete(m, ["pos", "nor", "uv", "tan", "idx", "tex", "nrm", "mr", "pz", "hj", "hw"]); for (const m of [...(r.mapas || []), ...(r.miradas || [])]) mete(m, ["px", "de"]); mete(r.entera, ["pos", "tri"]); mete(r.original, ["tex", "mr"]);
  postMessage(r, [...B]);
} catch (x) { postMessage({ fallo: String(x && x.message || x) }); } };`;
/** Desde dónde se ve cada foto cuando son de frente, de lado y de espaldas (en radianes, alrededor del objeto). */
const GIRO_DE = { derecha: Math.PI / 2, izquierda: -Math.PI / 2, espalda: Math.PI };
const ANULADO = { anulado: true }, altoDe = p => { let a = 0; for (let i = 1; i < p.length; i += 3) a = Math.max(a, p[i]); return a; };
/**
 * Lanza el motor en segundo plano. rapido: 1 para los pasos que solo mira la IA, 2 para los adelantos. archivos: prepara además la versión
 * de móvil y la malla entera. aparte: no cancela ni se cuenta como el trabajo principal del modelo. junto: más ligero, para verlo con los demás de su conjunto.
 */
async function esculpir(it, plano, { rapido = 0, miradas, archivos, aparte, sinFoto, junto } = {}) {
  if (!aparte) it.anular?.(); const orden = {}, foto = it.tipo !== "texto" && !sinFoto, tx = rapido > 1 ? 512 : rapido || junto ? 1024 : +$("textura").value; if (!aparte) it.anular = () => { orden.no = true; it.anular = null; };
  const tope = foto && Math.max(1280, Math.round(MAX_FOTO / Math.sqrt(Math.max(1, (it.tomas.length + 1) / 2))));      // con muchas fotos, más pequeñas: el móvil tiene poca memoria
  const entrada = async f => { const p = { ...pixeles(f.lienzo), tolerancia: f.tolerancia }; if (tx > 1024 && f.url) try { const g = reducir(await lienzoDe(f.url), tope); if (g.width > p.w * 1.1) p.hd = pixeles(g); } catch {} return p; };      // si no se puede, vale la normal
  const datos = { plano, miradas, tolerancia: it.tolerancia, calidad: rapido > 1 ? .32 : rapido ? .45 : junto ? Math.min(.6, +$("detalle").value) : +$("detalle").value, triangulos: rapido > 1 ? 14000 : rapido ? 24000 : junto ? 20000 : +$("triangulos").value, avance: rapido === 1, textura: plano ? tx : tx / 2, detalle: rapido ? 110 : 160, tope: rapido ? 5 - rapido : 0, luces: $("luces").value, grosor: foto ? +$("grosor").value : 1, niveles: archivos ? [[5000, 1024]] : null, impresion: +$("impresion").value || 100, ...(!rapido && plano && it.estilo && { estilo: it.estilo, talla: it.tallas?.[it.estilo] }) };      // la IA siempre mira el modelo normal
  if (!rapido && !junto && plano?.partes?.some(p => p?.tipo === "cabeza")) { const t = datos.triangulos, n = t > 0 ? Math.round(t * .3 / 36) : 2600; if (n >= 150) { datos.hebras = Math.min(n, 3600); if (t > 0) datos.triangulos = Math.round(t * .7); } }      // pelo y barba de verdad, hebra a hebra, sin pasarse de los triángulos pedidos
  if (rapido !== 1 && plano && it.aspecto) datos.aspecto = it.aspecto;
  if (foto) { datos.frente = await entrada(it.fotos.frente); datos.otras = []; for (const t of it.tomas) datos.otras.push({ ...await entrada(t), contorno: t.contorno, ...(it.metodo === "recto" && { giro: GIRO_DE[t.mira] }) }); } if (orden.no) throw ANULADO;
  urlMotor ||= URL.createObjectURL(new Blob([FUENTE_MOTOR()], { type: "text/javascript" }));
  return new Promise((bien, mal) => {
    const w = new Worker(urlMotor), fin = () => { clearTimeout(reloj); w.terminate(); if (!aparte) it.anular = null; }, reloj = setTimeout(() => { fin(); mal(new Error("Este modelo pesa demasiado para este aparato. Baja el acabado o los triángulos.")); }, 300000); if (!aparte) it.anular = () => { fin(); mal(ANULADO); };
    w.onmessage = ({ data }) => { fin(); if (data.fallo) return mal(new Error(data.fallo)); data.alto = altoDe(data.pos); data.rapido = rapido; data.previo = !plano; bien(data); };
    w.onerror = e => { e.preventDefault(); fin(); mal(new Error(e.message || "El motor 3D no ha arrancado.")); };
    w.postMessage(datos, foto ? [datos.frente, ...datos.otras].flatMap(f => [f.px.buffer, ...(f.hd ? [f.hd.px.buffer] : [])]) : []);
  });
}
/** Construye el modelo y lo deja puesto. El motor devuelve el plano ya encajado con las fotos. */
async function rehacer(it, { plano = it.plano, rapido = false, miradas } = {}) { const r = await esculpir(it, plano, { rapido: +rapido, miradas }); it.modelo = r; if (r.plano) it.plano = r.plano; if (r.aspecto && mismoAspecto(it.aspecto, r.aspecto)) it.aspecto = r.aspecto; if (it === actual) mostrar(); return r; }

/** Ejecuta el código de un modelo, aislado y con límite de tiempo. Devuelve { plano, medidas, avisos }. */
function ejecutarCodigo(codigo, valores = {}) {
  const L = codigo.split("\n"), donde = n => n > 1 && n <= L.length + 1 ? ` (línea ${n - 1}: ${L[n - 2].trim().slice(0, 140)})` : "", url = URL.createObjectURL(new Blob([`const __correr = taller => { const { pieza, medida, grupo, movil, esqueleto, modelo, azar, radioEn, enPiel, enModelo } = taller; {\n${codigo}\n} };
const F = (${crearFormas})(), T = (${crearTaller})(F);
onmessage = e => { try { postMessage(T.ejecutar(__correr, e.data)); } catch (x) { postMessage({ fallo: String(x && x.message || x), pila: String(x && x.stack || "") }); } };`], { type: "text/javascript" }));
  return new Promise((bien, mal) => {
    const w = new Worker(url), fin = () => { clearTimeout(reloj); w.terminate(); URL.revokeObjectURL(url); }, reloj = setTimeout(() => { fin(); mal(new Error("El código no termina nunca. Revisa los bucles.")); }, 12000);
    w.onmessage = ({ data }) => { fin(); if (!data.fallo) return bien(data); mal(new Error(data.fallo + donde([...data.pila.matchAll(/:(\d+):\d+/g)].map(m => +m[1]).find(n => n > 1 && n <= L.length + 1)))); };
    w.onerror = e => { e.preventDefault(); fin(); mal(new Error((e.message || "El código no es válido.").replace(/^Uncaught /, "") + donde(e.lineno))); };
    w.postMessage(valores);
  });
}
/** Una pieza con lo que se le ha cambiado a mano: el color elegido manda sobre sus tonos al azar, también en lo que se reparte. */
const retocada = (p, q) => ({ ...p, ...q, ...(q.color && { tonos: undefined, ...(p.esparce && { esparce: { ...p.esparce, tonos: undefined } }) }), ...(p.siembra?.de && { siembra: { ...p.siembra, de: retocada(p.siembra.de, q) } }) });
/** Del código, los controles y los retoques a mano al plano que entiende el motor. */
async function prepararPlano(it, r) {
  r ||= await ejecutarCodigo(it.codigo, it.valores); it.medidas = r.medidas; it.avisos = r.avisos; if (r.plano.alto_cm && !it.altoFijo) it.alto = r.plano.alto_cm;
  const R = it.retoques || {}; it.plano = Object.keys(R).length ? { ...r.plano, partes: r.plano.partes.map(p => { const q = R[p.nombre || p.tipo]; return !q ? p : q.quita ? null : retocada(p, q); }) } : r.plano; if (it === actual) pintarPanel();
}
/** Mientras la IA escribe, enseña lo que ya se puede construir. hacer: devuelve el plano que haya hasta ahora, o nada. */
let adelantando = false;
async function adelantar(it, hacer) {
  if (adelantando || it !== actual || (it.modelo && !it.modelo.previo)) return; adelantando = true; const corte = corte3d;
  try { const plano = await hacer(), n = plano?.partes?.length || 0; if (n > (it.adelanto || 0) + 2) { const r = await esculpir(it, plano, { rapido: 2, aparte: true, sinFoto: true }); if (it === actual && enMarcha === it && corte === corte3d && (!it.modelo || it.modelo.previo)) { r.previo = true; it.adelanto = n; it.modelo = r; mostrar(); } } } catch {} finally { setTimeout(() => { adelantando = false; }, 600); }
}

/* ───── Lo que se enseña del modelo ───── */

const cifra = v => v.toLocaleString("es", { maximumFractionDigits: v < 10 ? 1 : 0 }), mayus = t => t[0].toUpperCase() + t.slice(1), ANIMA = { quieto: "En reposo", agachado: "Andar agachado", recibir: "Recibir un golpe" };
function mostrar() {
  if (modo === "pieza") return; const it = actual, m = it?.modelo; $("descargar").disabled = !m || it === enMarcha; $("video").disabled = !m || !!enMarcha; $("referencia").hidden = !m || it.tipo === "texto" || !it.plano; if (!m) { $("datos").textContent = it ? "Construyendo…" : ""; return; }
  if (visor.malla?.g !== m) visor.cargar(m); if (elegida) { const P = it.plano?.partes || [], i = P[elegida.i]?.nombre === elegida.nombre ? elegida.i : P.findIndex(p => p?.nombre === elegida.nombre); i < 0 || m.previo ? elegir(-1) : elegida.i = i; }
  const mueve = m.grupos?.some(g => g.nombre && g.giro) && !m.huesos; $("cajaMover").hidden = !mueve; if (!mueve) $("moverPiezas").checked = false;
  movimientos = m.huesos ? esqueleto.animaciones(m.huesos) : []; const s = $("animacion"), nombres = ["", ...movimientos.map(a => a.nombre)]; s.hidden = !movimientos.length; if (s.dataset.hay !== nombres.join()) { const v = s.value; s.dataset.hay = nombres.join(); s.replaceChildren(...nombres.map(n => new Option(n ? ANIMA[n] || mayus(n) : "Sin animación", n))); s.value = nombres.includes(v) ? v : ""; }
  if (it.fotos) $("referencia").firstElementChild.src = it.fotos.frente.mini ||= reducir(it.fotos.frente.lienzo, 200).toDataURL();
  pintarDatos(); pintarEstilo(); pintarColores(); pintar();
}
function pintarDatos() {
  const it = actual, m = it?.modelo, c = m?.cuenta || {}, n = v => v.toLocaleString("es"); if (!m || modo === "pieza") return; const k = it.alto / m.alto, t = visor.malla?.tam.map(v => v * k) || [], metros = Math.max(...t) >= 300, piezas = (m.grupos || []).filter(g => g.nombre && g.giro).length, avance = m.rapido && it !== enMarcha;      // un avance de pocas caras: que nadie lo tome por el modelo terminado
  $("datos").textContent = [avance && "Vista rápida, afinando el acabado…", m.objetos ? it.nombre + " · " + m.objetos + " objetos" : it.estado === "ejemplo" && "Ejemplo", t.length && t.map(v => cifra(metros ? v / 100 : v)).join(" × ") + (metros ? " m" : " cm"), c.cubos && n(c.cubos) + " cubos", c.ladrillos && n(c.ladrillos) + " ladrillos", !avance && n(m.idx.length / 3) + " triángulos", piezas && !m.huesos && `${piezas} ${piezas === 1 ? "pieza móvil" : "piezas móviles"}`, m.huesos && "con esqueleto", it.ia?.length && "hecho con " + it.ia.join(" y ")].filter(Boolean).join(" · ");
}

/* Una pieza, tocándola */
const MATERIALES = { "": "Material", pintura: "Pintura", metal: "Metal", cromo: "Cromo", plastico: "Plástico", goma: "Goma", cristal: "Cristal", ceramica: "Cerámica", madera: "Madera", cuero: "Cuero", tela: "Tela", piel: "Piel", pelo: "Pelo", piedra: "Piedra", hierba: "Hierba", hoja: "Hoja", tierra: "Tierra", hueso: "Hueso", papel: "Papel" };
$("materialPieza").replaceChildren(...Object.entries(MATERIALES).map(([v, t]) => new Option(t, v)));
const libre = it => !!it && it !== enMarcha && it.estado !== "espera" && it.tipo !== "juntos";
function tocarPieza(e) { if (modo === "pieza" || !actual?.plano || !actual.modelo?.pz) return; const c = lienzo.getBoundingClientRect(), r = visor.tocar(encuadre(performance.now()), (e.clientX - c.left) / c.width * 2 - 1, 1 - (e.clientY - c.top) / c.height * 2); elegir(r && r.pieza >= 0 && r.pieza !== elegida?.i ? r.pieza : -1); }
function elegir(i) {
  const p = i >= 0 ? actual?.plano?.partes?.[i] : null; elegida = p ? { i, nombre: p.nombre, desde: performance.now() } : null; $("tarjeta").hidden = !p; pintar(); if (!p) return; $("nombrePieza").textContent = mayus(p.nombre || p.tipo);
  const m = claveDe(p.material), h = String(p.color || ""), s = $("materialPieza"); s.value = m in MATERIALES ? m : ""; $("colorPieza").value = /^#[\da-f]{6}$/i.test(h) ? h : /^#[\da-f]{3}$/i.test(h) ? "#" + [...h.slice(1)].map(x => x + x).join("") : "#999999"; for (const x of ["materialPieza", "colorPieza", "quitarPieza", "pedirPieza"]) $(x).disabled = !libre(actual) || (x === "pedirPieza" && !sample);
}
async function retocar(cambio) {
  const it = actual, e = elegida; if (!libre(it) || !e) return; guardarVersion(it); if (cambio.color && it.aspecto) cambio.aMano = true; e.vista = true; const p = it.plano.partes[e.i]; if (cambio.quita) elegir(-1);
  if (it.tipo === "texto") { const n = p.nombre || p.tipo; it.retoques = { ...it.retoques, [n]: cambio.quita ? cambio : { ...it.retoques?.[n], ...cambio } }; await prepararPlano(it); }
  else { const P = it.plano.partes, raiz = p.deEsparce ? P.findIndex(q => q && !q.deEsparce && (q.siembra || q.sobre) && q.nombre === p.nombre) : e.i; it.plano = { ...it.plano, partes: P.map((q, i) => i !== (raiz < 0 ? e.i : raiz) ? q : cambio.quita ? null : retocada(q, { ...cambio, ...(cambio.color && { pintar: true }) })) }; }      // tocar un mechón cambia todos los suyos
  pintarCola(); guardarCola(); await rehacerAviso();
}
$("colorPieza").onchange = () => retocar({ color: $("colorPieza").value }); $("materialPieza").onchange = () => { if ($("materialPieza").value) retocar({ material: $("materialPieza").value }); };
$("quitarPieza").onclick = () => retocar({ quita: true }); $("cerrarTarjeta").onclick = () => elegir(-1);
$("pedirPieza").onclick = () => { const c = $("correccion"), t = `En «${elegida.nombre}»: `; if (!c.value.includes(t)) c.value = (c.value.trim() ? c.value.trim() + "\n" : "") + t; document.body.classList.remove("grande"); c.scrollIntoView({ block: "center" }); c.focus(); };
$("referencia").onclick = () => { const c = actual?.modelo?.camaras?.[0]; mirarDesde(c?.giro || 0, c?.alza || 0); };

/* Controles deslizantes, para los modelos con palabras y para las piezas exactas */
function pintarMedidas(caja, medidas, alCambiar) {
  const firma = JSON.stringify(medidas.map(m => [m.nombre, m.min, m.max, m.paso])); if (caja.dataset.firma === firma) { medidas.forEach((m, i) => { const f = caja.children[i], [b, n] = f ? f.querySelectorAll("input") : []; if (b && document.activeElement !== b && document.activeElement !== n) b.value = n.value = m.valor; }); return; }   // no recrear mientras se arrastra
  caja.dataset.firma = firma; caja.replaceChildren(...medidas.map((m, i) => {
    const fila = document.createElement("div"), nombre = document.createElement("label"), barra = document.createElement("input"), num = document.createElement("input"); fila.className = "medida"; nombre.textContent = m.nombre; nombre.htmlFor = caja.id + i; barra.id = caja.id + i; barra.type = "range"; num.type = "number"; num.setAttribute("aria-label", m.nombre);
    for (const c of [barra, num]) Object.assign(c, { min: m.min, max: m.max, step: m.paso, value: m.valor }); const cambia = (a, b) => { const v = Number(a.value); if (a.value === "" || !Number.isFinite(v)) return; b.value = v; alCambiar(m.nombre, v); };
    barra.addEventListener("input", () => cambia(barra, num)); num.addEventListener("change", () => cambia(num, barra)); fila.append(nombre, barra, num); return fila;
  })); if (!medidas.length) { const p = document.createElement("p"); p.className = "nota"; p.textContent = "Este objeto no tiene medidas ajustables."; caja.append(p); }
}
/* Estilo: el mismo modelo con pocas caras, con cubos o con ladrillos */
const GAMA = { lowpoly: [1000, 20000, 500, 5000], voxel: [16, 96, 1, 44], ladrillos: [12, 60, 1, 30] };      // de, a, paso y lo normal
function pintarEstilo() {
  const it = actual, e = it?.estilo || "", G = GAMA[e], t = $("talla"), suelto = libre(it); $("cajaEstilo").hidden = !it || !(it.plano || it.codigo); for (const b of $("estilos").children) { b.setAttribute("aria-pressed", b.dataset.e === e); b.disabled = !suelto; }
  $("cajaTalla").hidden = !G; t.disabled = !suelto; if (G) { [t.min, t.max, t.step] = G; t.value = it.tallas?.[e] || (it.modelo?.estilo === e && it.modelo.cuenta.talla) || G[3]; } $("estiloTodos").hidden = !suelto || it.estado === "ejemplo" || !cola.some(x => x !== it && x !== enMarcha && x.estado !== "ejemplo" && (x.estilo || "") !== e);
}
for (const b of $("estilos").children) b.onclick = () => { const it = actual, e = b.dataset.e; if (!libre(it) || (it.estilo || "") === e) return; it.estilo = e || null; pintarEstilo(); guardarCola(); rehacerAviso(); };
$("talla").onchange = () => { const it = actual; if (!libre(it) || !it.estilo) return; it.tallas = { ...it.tallas, [it.estilo]: +$("talla").value }; guardarCola(); pronto(); };
$("estiloTodos").onclick = () => { for (const x of cola) if (x !== actual && x !== enMarcha) { x.estilo = actual.estilo; if (actual.estilo) x.tallas = { ...x.tallas, [actual.estilo]: actual.tallas?.[actual.estilo] }; } guardarCola(); pintarEstilo(); decir("Hecho. Los demás se rehacen así al abrirlos o al descargarlos."); };

/* Colores: el mismo modelo con otro aspecto, al momento */
const aspectos = crearAspectos(), mismoAspecto = (a, b) => (a?.nombre || "") === (b?.nombre || "") && (a?.semilla || 0) === (b?.semilla || 0), unAzar = () => ({ nombre: "azar", semilla: 1 + Math.floor(Math.random() * 1e9) });
$("colores").replaceChildren(...["", ...Object.keys(aspectos.ASPECTOS), "azar"].map(n => {
  const b = document.createElement("button"), i = document.createElement("i"); b.dataset.a = n; b.append(...(n ? [i] : []), n ? n === "azar" ? "Al azar" : aspectos.ASPECTOS[n].nombre : "Originales"); b.onclick = () => ponerAspecto(n === "azar" ? unAzar() : n ? { nombre: n } : null); return b;
}));
function pintarColores() {
  const it = actual, a = it?.aspecto, suelto = libre(it); $("cajaColores").hidden = $("cajaMas").hidden = !it || !(it.plano || it.codigo); $("coloresTodos").hidden = !suelto || it.estado === "ejemplo" || !cola.some(x => x !== it && x !== enMarcha && x.estado !== "ejemplo" && !mismoAspecto(x.aspecto, a));
  for (const b of $("colores").children) { const n = b.dataset.a, [x, y, z] = !n ? [] : aspectos.muestra(n === "azar" ? a?.nombre === "azar" ? a : { nombre: "azar", semilla: 7 } : { nombre: n }); b.setAttribute("aria-pressed", (a?.nombre || "") === n); b.disabled = !suelto; if (n) b.firstElementChild.style.background = `conic-gradient(${x} 0 50%, ${y} 50% 80%, ${z} 80%)`; }
  $("otrasFormas").hidden = it?.tipo !== "texto"; for (const b of ["otrasFormas", "otrosColores", "duplicar", "formaAzar", "formaNormal"]) $(b).disabled = !suelto; $("formaNormal").hidden = !it?.valores || !Object.keys(it.valores).length;
}
/** Pone el aspecto en el modelo ya hecho, sin esculpir. */
function vestirModelo(m, partes, a) { const o = m.original || { tex: m.tex, mr: m.mr }; return a ? { ...aspectos.aplicar({ ...m, ...o }, partes, a), original: o } : { ...o, original: null }; }
function ponerAspecto(a) {
  const it = actual, m = it?.modelo; if (!libre(it) || (!a && !it.aspecto)) return; if (a) a.familias = it.aspecto?.familias || null; it.aspecto = a; pintarColores(); if (!m || it.anular || m.estilo || m.previo) { guardarCola(); return void rehacerAviso(); }
  decir("Pintando…"); setTimeout(() => { if (it.modelo !== m || it.aspecto !== a) return; Object.assign(m, vestirModelo(m, it.plano.partes, a)); if (visor.malla?.g === m) visor.repintar(m); pintar(); if (it.estado !== "ejemplo") { it.mini = retratar(m) || it.mini; pintarCola(); } guardarCola(); decir(""); }, 30);
}
$("coloresTodos").onclick = () => { for (const x of cola) if (x !== actual && x !== enMarcha) x.aspecto = actual.aspecto ? { nombre: actual.aspecto.nombre, semilla: actual.aspecto.semilla } : null; guardarCola(); pintarColores(); decir("Hecho. Los demás salen así al abrirlos o al descargarlos."); };

/* Más como este: otras formas y otros colores del mismo modelo, sin IA */
/** Valores nuevos para los controles, más cerca de lo normal que de los extremos, y otra suerte para lo que el código deja al azar. */
const formaAlAzar = medidas => Object.fromEntries([...(medidas || []).map(m => { const r = Math.random() * 2 - 1, v = m.inicial + r * Math.abs(r) ** .3 * .9 * (r > 0 ? m.max - m.inicial : m.inicial - m.min); return [m.nombre, Math.round(Math.min(m.max, Math.max(m.min, v)) / m.paso) * m.paso]; }), ["·semilla", 1 + Math.floor(Math.random() * 1e9)]]);
$("formaAzar").onclick = () => ponerForma(formaAlAzar(actual.medidas)); $("formaNormal").onclick = () => ponerForma({});
async function ponerForma(valores) { const it = actual; if (!libre(it)) return; it.valores = valores; try { await prepararPlano(it); if (it !== actual) return; guardarCola(); await rehacerAviso(); } catch (e) { if (!e.anulado) decir(e.message, true); } }
function copiaDe(it, nombre, cambios) { return { ...base(), ...Object.fromEntries(SE_GUARDA.map(k => [k, it[k]])), ...(it.fotos && { fotos: it.fotos, tomas: [...it.tomas], plano: it.plano }), id: Date.now() + Math.random(), nombre, estado: "listo", detalle: "Terminado", versiones: [], correccion: null, conjunto: null, ...cambios }; }
function nombreLibre(raiz) { const hay = new Set(cola.map(x => x.nombre)); raiz = raiz.replace(/ \d+$/, ""); for (let n = 2; ; n++) if (!hay.has(`${raiz} ${n}`)) return `${raiz} ${n}`; }
function anadir(cambios) { const it = actual, fallos = []; let n = 0; if (!libre(it)) return; for (const c of cambios) { if (!cabe(fallos)) break; cola.push(copiaDe(it, nombreLibre(it.nombre), c)); n++; } pintarCola(); guardarCola(); retratarNuevos(); decir(fallos.length ? fallos[0] : n === 1 ? "Copia añadida a «Tus modelos»." : `Añadidos ${n} modelos a «Tus modelos».`, !!fallos.length); }
$("duplicar").onclick = () => anadir([{}]);
$("otrasFormas").onclick = () => anadir(Array.from({ length: 5 }, () => ({ valores: formaAlAzar(actual.medidas), mini: null, sinRetrato: true })));
$("otrosColores").onclick = () => { const hay = Object.keys(aspectos.ASPECTOS).filter(n => n !== actual.aspecto?.nombre).sort(() => Math.random() - .5); anadir([0, 1, 2, 3, 4].map(i => ({ aspecto: i < 3 ? { nombre: hay[i] } : unAzar(), mini: null, sinRetrato: true }))); };
/** Hace la foto pequeña de los modelos recién añadidos, de uno en uno, mientras la persona sigue a lo suyo. */
let retratando = false;
async function retratarNuevos() {
  if (retratando) return; retratando = true;
  for (let it; (it = cola.find(x => x.sinRetrato && x !== actual && x !== enMarcha));) { it.sinRetrato = false; try { if (it.tipo === "texto" && !it.plano) await prepararPlano(it); const r = await esculpir(it, it.plano, { rapido: 2, aparte: true }); await graficaLista(); it.mini = retratar(r) || it.mini; pintarCola(); guardarCola(); } catch {} }
  retratando = false;
}

let esperaM = 0, esperaR = 0;
function cambiarMedida(n, v) { const it = actual; if (!libre(it)) return; it.valores = { ...it.valores, [n]: v }; clearTimeout(esperaM); clearTimeout(esperaR); esperaM = setTimeout(async () => { try { await prepararPlano(it); if (it !== actual) return; await rehacer(it, { rapido: 2 }); guardarCola(); esperaR = setTimeout(() => { if (it === actual && libre(it)) rehacerAviso(); }, 900); } catch (e) { if (!e.anulado) decir(e.message, true); } }, 120); }

/* ───── Cola ───── */

const MENSAJES = { rate_limited: "Has llegado al límite de uso de la IA por ahora. Lo hecho está guardado: espera un poco y pulsa Continuar.", not_granted: "No se ha dado permiso para usar la IA en esta página.", refused: "La IA no ha querido crear eso. Prueba a describirlo de otra forma.", session_expired: "La sesión ha caducado. Vuelve a iniciar sesión.", sampling_disabled: "La IA no está disponible en esta cuenta.", invalid_json: "La IA no ha devuelto un modelo válido. Vuelve a intentarlo.", image_rejected: "La IA no ha podido abrir la foto. Prueba con otra." };
const textoError = e => MENSAJES[e.code] || (e.code ? "La IA no ha respondido. Lo hecho está guardado: pulsa Continuar." : e.message || "Algo ha fallado. Vuelve a intentarlo.");
function dice(it, t) { it.detalle = t; pintarCola(); pintarMarcha(); }
function pintarMarcha() {
  const it = enMarcha; $("progreso").hidden = !it || modo === "pieza"; if (!it) return; const s = Math.round((Date.now() - marcha.desde) / 1000), w = $("pasoBarra");
  $("paso").textContent = (it === actual ? "" : it.nombre + ": ") + (it.detalle || ""); $("pasoDatos").textContent = [marcha.de && marcha.n && `Paso ${marcha.n} de ${marcha.de}`, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, marcha.piezas && `${marcha.piezas} ${marcha.piezas === 1 ? "pieza escrita" : "piezas escritas"}`].filter(Boolean).join(" · "); w.style.setProperty("--va", Math.round(Math.max(.03, (marcha.n - .5) / (marcha.de || 1)) * 100) + "%");
}
setInterval(() => { if (enMarcha) pintarMarcha(); }, 1000);
const versionDe = it => ({ plano: it.tipo === "texto" ? null : it.plano, codigo: it.codigo, valores: { ...it.valores }, retoques: { ...it.retoques }, nombre: it.nombre });
function guardarVersion(it, v) { if (it.aspecto) it.aspecto = { ...it.aspecto, familias: null }; it.versiones = [...(it.versiones || []).slice(-9), { ...versionDe(it), ...v }]; }

/** Va sacando trabajo de la cola, de uno en uno, hasta vaciarla. */
async function trabajar() {
  if (enMarcha) return; let it, vigilia = null; try { vigilia = await navigator.wakeLock?.request("screen"); } catch {}      // que no se apague la pantalla a medias, si se puede
  while (!enMarcha && (it = cola.find(x => x.estado === "espera"))) {
    enMarcha = it; corte3d = new AbortController(); marcha.desde = Date.now(); marcha.n = marcha.de = marcha.piezas = 0; it.adelanto = 0; const cambio = it.correccion; it.correccion = null; if (!actual || actual.estado === "ejemplo") verModelo(it); if (it === actual) elegir(-1);
    try { await procesar(it, cambio); if (cambio && $("correccion").value.trim() === cambio) $("correccion").value = ""; }
    catch (e) {
      const parada = e.anulado || e.code === "cancelled", sinUso = ["rate_limited", "not_granted", "session_expired", "sampling_disabled"].includes(e.code); if (!e.code && !e.anulado) console.warn(e);
      if (cola.includes(it)) { it.correccion = cambio; it.estado = parada || sinUso ? "pausa" : "error"; it.detalle = parada ? (it.plano || it.codigo ? "Parado; se guarda lo hecho" : "Parado") : textoError(e); }
      if ((parada && cola.includes(it)) || sinUso) for (const x of cola) if (x.estado === "espera") { x.estado = "pausa"; x.detalle = "En pausa"; } if (!parada && it === actual || sinUso) decir(textoError(e), true);
    }
    enMarcha = null; if (it === actual && (it.modelo?.rapido || it.modelo?.previo) && (it.plano || it.codigo)) rehacerAviso(); if (it !== actual) it.modelo = null;   // se rehace al abrirlo; así no llena la memoria
    guardarCola(); pintarCola(); pintarMarcha(); if (it.estado === "listo" || it.estado === "error") dispatchEvent(new CustomEvent("modelo-acabado", { detail: it }));
  }
  try { vigilia?.release(); } catch {}
}
function encolar(it, cambio) { if (it.estado === "ejemplo") { it.id = Date.now() + Math.random(); it.detalle = ""; } it.correccion = cambio || null; it.estado = "espera"; it.detalle = "En cola"; decir(""); pintarCola(); trabajar(); }
function meter(it) { if (actual?.estado === "ejemplo") soltarEjemplo(); cola.push(it); if (!actual || !enMarcha) verModelo(it); pintarCola(); guardarCola(); trabajar(); }
function soltarEjemplo() { const e = actual; e.anular?.(); cola = cola.filter(x => x !== e); actual = null; }

function pintarCola() {
  const mios = cola.filter(x => x.estado !== "ejemplo"); $("cajaCola").hidden = !mios.length;
  $("cola").replaceChildren(...mios.flatMap((it, i) => {
    const antes = it.conjunto?.piezas && mios[i - 1]?.conjunto?.id !== it.conjunto.id ? [cabezaDe(it.conjunto)] : [], li = document.createElement("li"), ver = document.createElement("button"), img = document.createElement("img"), nom = document.createElement("span"), est = document.createElement("span"), x = document.createElement("button");
    li.className = it === actual ? "actual" : ""; ver.className = "ver"; nom.className = "nom"; x.className = "quitar"; est.className = "est" + (it.estado === "error" ? " error" : ""); it.mini ||= it.fotos ? recortado(it, 104).toDataURL() : null; if (it.mini) img.src = it.mini; else img.style.visibility = "hidden"; img.alt = "";
    nom.textContent = it.nombre; est.textContent = it.detalle || ""; x.textContent = "✕"; x.setAttribute("aria-label", "Quitar " + it.nombre); if (it === actual) ver.setAttribute("aria-current", "true"); ver.onclick = () => verModelo(it); x.onclick = () => quitar(it); ver.append(img, nom, est); li.append(ver, x); return [...antes, li];
  }));
  $("continuar").hidden = !!enMarcha || !mios.some(x => x.estado === "pausa" || x.estado === "error"); $("descargarTodo").hidden = !!enMarcha || mios.filter(x => x.estado === "listo").length < 2; $("descargarTodo").disabled = juntando; pintarPanel();
}
/** La línea que encabeza un conjunto en la lista, con lo que se puede hacer con todas sus piezas. */
const juegoDe = c => cola.filter(x => x.conjunto?.id === c.id && x.tipo !== "juntos"), listosDe = c => juegoDe(c).filter(x => x.estado === "listo");
function cabezaDe(c) {
  const li = document.createElement("li"), b = document.createElement("b"), n = listosDe(c).length, boton = (t, f) => { const x = document.createElement("button"); x.textContent = t; x.disabled = juntando || !!enMarcha; x.onclick = f; return x; }; li.className = "grupo-juego"; b.textContent = c.nombre; li.append(b);
  if (n > 1) li.append(boton("Ver juntos", () => verJuntos(c)), boton("Descargar", () => descargarVarios(listosDe(c), c.nombre, c))); return li;
}
/** Todas las piezas terminadas de un conjunto en un solo modelo, a su tamaño real. Con menos triángulos que sueltas, para que el móvil pueda con ellas. */
let juntando = false;
async function juntas(c) {
  const L = listosDe(c), hechas = []; for (const [i, x] of L.entries()) { decir(`Juntando ${i + 1} de ${L.length}: ${x.nombre}`); if (!x.plano) await prepararPlano(x); hechas.push({ m: await esculpir(x, x.plano, { junto: true, aparte: true }), alto: x.alto, nombre: x.nombre }); }
  return juntarModelos(hechas);
}
async function verJuntos(c) {
  if (juntando || enMarcha) return; juntando = true; pintarCola(); try { const r = await juntas(c); if (actual?.estado === "ejemplo") soltarEjemplo(); const it = { ...base(), id: 0, tipo: "juntos", nombre: c.nombre, conjunto: c, estado: "ejemplo", detalle: "", alto: r.alto, modelo: r.modelo }; juntando = false; cola.push(it); decir(""); verModelo(it); Object.assign(vista, { giro: .45, alza: .3, zoom: 1.35 }); }
  catch (e) { decir(e.anulado ? "" : e.message, !e.anulado); } juntando = false; pintarCola();
}
/** Enseña solo lo que sirve para el modelo que hay en pantalla. */
function pintarPanel() {
  const it = actual, suelto = libre(it), texto = it?.tipo === "texto", ejemplo = it?.estado === "ejemplo", junto = it?.tipo === "juntos"; $("cajaCambiar").hidden = !it || junto; $("corregir").disabled = !suelto || !sample || !(texto ? it.codigo : puedeVer && it.plano); $("arreglaCara").hidden = !it?.fotos || ejemplo || !it.plano?.esqueleto; $("arreglaCara").disabled = $("corregir").disabled; $("anterior3d").disabled = !suelto || !it.versiones?.length; $("crear3d").hidden = ejemplo; $("crear3d").disabled = !suelto || !sample || (texto ? !it.pedido : !puedeVer);
  $("cajaMedidas").hidden = !texto || !it.medidas?.length; if (texto && it.medidas?.length) pintarMedidas($("medidas"), it.medidas, cambiarMedida); $("cajaCodigo").hidden = !texto; const p = $("programa"); if (texto && it.codigo && it !== enMarcha && document.activeElement !== p) p.value = it.codigo; p.disabled = $("ejecutarPrograma").disabled = !suelto; for (const i of $("medidas").querySelectorAll("input")) i.disabled = !suelto;
  for (const c of ["cajaLuces", "cajaTolerancia", "cajaGrosor"]) $(c).hidden = texto || junto; $("tolerancia").disabled = !suelto; if (it && !texto && !junto) $("tolerancia").value = it.tolerancia; if (it && document.activeElement !== $("altura")) $("altura").value = Math.round(it.alto * 10) / 10; if (elegida && !suelto) elegir(-1); if (modo !== "pieza") $("descargar").disabled = !it?.modelo || !(suelto || junto); $("video").disabled = !!enMarcha || !visor.malla; pintarTomas(suelto); pintarEstilo(); pintarColores();
}
const LADOS = { frente: "De frente", lado: "De lado", espalda: "De espaldas" };
function pintarTomas(suelto) {
  const it = actual?.estado === "ejemplo" || actual?.tipo === "texto" ? null : actual; $("cajaTomas").hidden = !it; if (!it) return; $("fotoMas").disabled = !suelto; const situadas = it.modelo?.camaras?.map(c => c.foto);
  $("tomas").replaceChildren(...tomasDe(it).map((f, i) => {
    const li = document.createElement("li"), img = document.createElement("img"), t = document.createElement("span"); img.src = f.mini ||= reducir(f.lienzo, 200).toDataURL(); img.alt = "Toma " + (i + 1); t.textContent = situadas && !it.modelo.previo && !situadas.includes(i) ? "No ha encajado" : LADOS[i && f.lado] || f.vista || (i ? "Toma " + (i + 1) : "Principal"); li.append(img, t);
    if (i) { const x = document.createElement("button"); x.textContent = "✕"; x.setAttribute("aria-label", "Quitar toma " + (i + 1)); x.disabled = !suelto; x.onclick = () => { const sin = p => p && { ...p, ...(p.fotos && { fotos: p.fotos.filter((_, j) => j !== i) }), ...(p.corre && { corre: p.corre.filter((_, j) => j !== i) }) }; it.tomas = it.tomas.filter(o => o !== f); it.plano = sin(it.plano); it.versiones = (it.versiones || []).map(v => ({ ...v, plano: sin(v.plano) })); pintarCola(); guardarCola(); rehacerAviso(); }; li.append(x); } return li;
  }), ...["lado", "espalda"].filter(l => it.tomas.length < MAX_TOMAS - 1 && !it.tomas.some(f => f.lado === l || (l === "espalda" ? f.mira === l : f.mira && f.mira !== "espalda"))).map(l => {
    const li = document.createElement("li"), b = document.createElement("label"), e = document.createElement("input"); b.className = "archivo"; b.append("+ " + LADOS[l], e); e.type = "file"; e.accept = "image/*"; e.disabled = !suelto; e.dataset.lado = l; e.onchange = () => { const f = [...e.files]; e.value = ""; if (f.length) masTomas(f, l); }; li.append(b); return li;
  }));
  $("notaTomas").textContent = it.tomas.length > 2 ? "Puedes añadir más tomas; el modelo se rehace solo con la IA." : "Con la de lado y la de espaldas sale fiel alrededor. Al añadir una, el modelo se rehace solo con la IA.";
}
function verModelo(it) { if (actual && actual !== it && actual !== enMarcha) { actual.anular?.(); actual.modelo = null; if (actual.estado === "ejemplo") { const e = actual; cola = cola.filter(x => x !== e); } } const otro = actual !== it; actual = it; if (otro) { elegir(-1); clearTimeout(esperaM); clearTimeout(esperaR); Object.assign(vista, { giro: .6, alza: .22, zoom: 1, dx: 0, dy: 0 }); $("animacion").value = ""; if (!it.modelo) visor.vaciar(); } pintarCola(); pintarMarcha(); if (it.modelo) mostrar(); else { mostrar(); if (it !== enMarcha && it.estado !== "espera") rehacerAviso(); } }
function quitar(it, deLejos) { if (!deLejos) nube.borra(it); if (it === enMarcha) corte3d.abort(); it.anular?.(); cola = cola.filter(x => x !== it); if (it === actual) { actual = null; elegir(-1); if (cola.length) verModelo(cola[cola.length - 1]); else ponerEjemplo(); } guardarCola(); pintarCola(); }
let turnoAviso = 0;
/** Rehace el modelo en pantalla con los ajustes de ahora, contando cómo va. */
async function rehacerAviso() {
  const it = actual; if (!it || it === enMarcha) return; const turno = ++turnoAviso; clearTimeout(esperaR);
  try { decir("Esculpiendo…"); if (it.tipo === "texto" && !it.plano) await prepararPlano(it); if (it !== actual) { if (turno === turnoAviso) decir(""); return; }
    if (!it.modelo && it.plano?.partes?.length > 60 && !it.estilo) { await rehacer(it, { rapido: 2 }); if (it !== actual || turno !== turnoAviso) return; decir("Esculpiendo el detalle…"); }      // lo grande tarda: mientras, se ve un avance
    await rehacer(it); if (it.estado !== "ejemplo") { it.mini = retratar(it.modelo) || it.mini; pintarCola(); guardarCola(); } if (turno === turnoAviso) decir(visor.ok ? "" : "Este navegador no puede mostrar 3D, pero la descarga funciona.", !visor.ok); }
  catch (e) { if (turno !== turnoAviso) return; decir(e.anulado ? "" : e.message, !e.anulado); if (!e.anulado) $("datos").textContent = it.modelo ? "Vista rápida, sin afinar" : "Sin modelo"; }
}

/* ───── Entrada de fotos y de ideas ───── */

const base = () => ({ id: Date.now() + Math.random(), alto: 20, versiones: [], hecho: {}, estado: "espera", detalle: "En cola", motor: 2, habla: 2 });
/** Abre los archivos que se puedan; los que no, se apuntan en fallos. */
async function abrirTodas(lista, fallos) { const sal = []; for (const a of lista) { const url = URL.createObjectURL(a); try { sal.push({ ...await prepararFoto(url), nombre: a.name.replace(/\.\w+$/, "") || "Imagen" }); } catch (e) { fallos.push(`${a.name}: ${e.message}`); } finally { URL.revokeObjectURL(url); } } return sal; }
function topeTomas(lista, sitio, fallos) { const n = Math.max(0, MAX_TOMAS - sitio); if (lista.length > n) fallos.push(`Se usan hasta ${sitio + n} tomas por objeto; las demás no se han añadido.`); return lista.slice(0, n); }
/** ¿Hay sitio en la lista para n más? Cuenta también las piezas de los conjuntos que aún están por pensar. */
const cabe = (fallos, n = 1) => { if (cola.filter(x => x.estado !== "ejemplo").reduce((s, x) => s + (x.conjunto && !x.conjunto.piezas ? x.conjunto.n : 1), 0) + n <= MAX_COLA) return true; fallos.push(`Caben ${MAX_COLA} modelos. Quita alguno para añadir más.`); return false; };
/** juntas: todas las fotos son del mismo objeto. Si no, cada foto es un objeto. */
async function recibir(lista, juntas) {
  const fallos = [], nuevo = ([f, ...tomas]) => meter({ ...base(), tipo: "imagen", nombre: f.nombre, fotos: { frente: f }, tomas, tolerancia: f.tolerancia, plano: null }); decir("Abriendo las fotos…");
  if (juntas) { if (cabe(fallos)) { const f = await abrirTodas(topeTomas(lista, 0, fallos), fallos); if (f.length) nuevo(f); } } else for (const a of lista) { if (!cabe(fallos)) break; const f = await abrirTodas([a], fallos); if (f.length) nuevo(f); }
  if (fallos.length) decir(fallos.join("\n"), true); else if ($("estado").textContent === "Abriendo las fotos…") decir("");
}
const alElegir = (id, f) => { $(id).onchange = e => { const l = [...e.target.files]; e.target.value = ""; if (l.length) f(l); }; };
alElegir("fotoFrente", l => recibir(l, true)); alElegir("fotoVarios", l => recibir(l, false));
alElegir("fotoMas", l => masTomas(l));
/** Más fotos del modelo en pantalla. lado: "lado" o "espalda", si la persona lo ha dicho. */
async function masTomas(l, lado) { const it = actual, fallos = []; if (!it?.fotos) return; const nuevas = (await abrirTodas(topeTomas(l, it.tomas.length + 1, fallos), fallos)).map(f => ({ ...f, lado })); if (nuevas.length && cola.includes(it) && it !== enMarcha) { it.tomas.push(...nuevas); desdeCero(it); } if (fallos.length) decir(fallos.join("\n"), true); }   // con más información, se rehace solo
function desdeCero(it) { if (it.plano || it.codigo) guardarVersion(it); Object.assign(it, { hecho: {}, metodo: null, plano: null, ia: null, modelo: it.tipo === "texto" ? null : it.modelo, motor: 2, habla: 2, codigo: null, retoques: {}, valores: {} }); if (it.modelo) it.modelo.previo = true; encolar(it); guardarCola(); }
/* Los tres huecos: frente, lado y espalda. Nada empieza hasta pulsar Crear. */
const puestas = {};
function pintarHuecos(foco) {
  $("huecos").replaceChildren(...Object.entries({ frente: "Frente", lado: "Lado", espalda: "Espalda" }).map(([l, titulo]) => {
    const caja = document.createElement("div"), b = document.createElement("label"), e = document.createElement("input"), t = document.createElement("b"), f = puestas[l]; caja.className = "hueco"; b.className = "archivo"; t.textContent = titulo; e.type = "file"; e.accept = "image/*"; e.id = "foto-" + l; e.setAttribute("aria-label", "Foto " + LADOS[l].toLowerCase());
    if (f) { const im = document.createElement("img"); im.src = f.mini ||= reducir(f.lienzo, 200).toDataURL(); im.alt = ""; b.append(im, t, e); } else { const s = document.createElement("span"); s.textContent = l === "frente" ? "hace falta" : "opcional"; b.append(t, s, e); }
    e.onchange = () => { const a = e.files[0]; e.value = ""; if (a) ponerHueco(l, a); }; caja.append(b); if (f) { const x = document.createElement("button"); x.textContent = "✕"; x.setAttribute("aria-label", "Quitar la foto " + LADOS[l].toLowerCase()); x.onclick = () => { delete puestas[l]; pintarHuecos(l); }; caja.append(x); }
    caja.ondragover = e => { e.preventDefault(); e.stopPropagation(); caja.classList.add("encima"); }; caja.ondragleave = () => caja.classList.remove("encima"); caja.ondrop = e => { const L = soloImagenes(e.dataTransfer.files); caja.classList.remove("encima"); if (L.length !== 1) return; e.preventDefault(); e.stopPropagation(); $("zona").classList.remove("encima"); ponerHueco(l, L[0]); }; return caja;
  })); $("crearFotos").disabled = !puestas.frente; if (foco) $("foto-" + foco).focus();
}
async function ponerHueco(l, archivo) { const fallos = []; decir("Abriendo la foto…"); const [f] = await abrirTodas([archivo], fallos); if (f) { puestas[l] = { ...f, lado: l === "frente" ? undefined : l }; pintarHuecos(l); } decir(fallos.join("\n"), !!fallos.length); }
$("crearFotos").onclick = () => { const fallos = [], f = puestas.frente; if (!f) return; if (!cabe(fallos)) return decir(fallos[0], true); const tomas = [puestas.lado, puestas.espalda].filter(Boolean); for (const k in puestas) delete puestas[k]; pintarHuecos(); meter({ ...base(), tipo: "imagen", nombre: f.nombre, fotos: { frente: f }, tomas, tolerancia: f.tolerancia, plano: null }); };
const zona = $("zona"), soloImagenes = l => [...(l || [])].filter(f => f.type.startsWith("image/"));
zona.ondragover = e => { e.preventDefault(); zona.classList.add("encima"); }; zona.ondragleave = () => zona.classList.remove("encima"); zona.ondrop = e => { e.preventDefault(); zona.classList.remove("encima"); const f = soloImagenes(e.dataTransfer.files); if (f.length) recibir(f, true); };
pintarHuecos();
addEventListener("paste", e => { const f = soloImagenes(e.clipboardData?.files); if (f.length && modo === "imagen") recibir(f, true); });

/** Un objeto suelto o un conjunto de varios a juego. */
let cuantos = 1;
function elegirCuantos(n) {
  cuantos = n = [1, 3, 5, 8].includes(+n) ? +n : 1; for (const b of $("cuantos").children) b.setAttribute("aria-pressed", +b.dataset.n === n); $("crearIdea").textContent = n > 1 ? `Crear los ${n}` : "Crear en 3D"; $("notaConjunto").hidden = n < 2;
  $("idea").placeholder = n > 1 ? "Ej.: una taberna pirata: mesa, barril, farol y cofre" : "Ej.: un dragón pequeño sentado sobre un montón de monedas"; $("notaConjunto").textContent = `Piezas distintas con el mismo estilo y los mismos colores. Di cuáles quieres o deja que las elija la IA. Se hacen una detrás de otra y gastan IA como ${n} objetos sueltos.`;
}
for (const b of $("cuantos").children) b.onclick = () => elegirCuantos(b.dataset.n); elegirCuantos(1);
$("crearIdea").onclick = () => {
  const t = $("idea").value.trim(), fallos = [], n = cuantos; if (!t) { decir("Escribe primero qué quieres crear.", true); $("idea").focus(); return; } if (!cabe(fallos, n)) return decir(fallos[0], true); $("idea").value = ""; const it = { ...base(), tipo: "texto", nombre: mayus(t).slice(0, 48), pedido: t.slice(0, 4000), codigo: null, valores: {}, retoques: {} };
  if (n > 1) it.conjunto = { id: it.id, pedido: it.pedido, n }; meter(it);
};
$("ejemplos").replaceChildren(...EJEMPLOS_TEXTO.map((e, i) => { const b = document.createElement("button"); b.textContent = e.nombre; b.onclick = () => ponerEjemploTexto(i); return b; }));
function ponerEjemploTexto(i = 0) { const e = EJEMPLOS_TEXTO[i]; if (actual?.estado === "ejemplo") soltarEjemplo(); const it = { ...base(), id: 0, tipo: "texto", nombre: e.nombre, pedido: e.pedido || e.nombre, codigo: e.codigo, valores: {}, retoques: {}, estado: "ejemplo", detalle: "" }; cola.push(it); verModelo(it); }
async function ponerEjemplo() {
  if (modo === "texto") return ponerEjemploTexto(); const f = await prepararFoto("data:image/svg+xml;charset=utf-8," + encodeURIComponent(EJEMPLO_IMAGEN.svg)); if (cola.length) return;
  const it = { ...base(), id: 0, tipo: "imagen", nombre: EJEMPLO_IMAGEN.plano.nombre || "Ejemplo", fotos: { frente: f }, tomas: [], tolerancia: f.tolerancia, plano: { ...EJEMPLO_IMAGEN.plano, partes: nombrar(EJEMPLO_IMAGEN.plano.partes) }, metodo: "recto", estado: "ejemplo", detalle: "", alto: 22 }; cola = [it]; verModelo(it);
}

/* ───── Botones y ajustes ───── */

const AJUSTES = ["esfuerzo", "detalle", "triangulos", "textura", "luces", "grosor", "impresion"], leerAjustes = () => ({ v: 3, ...Object.fromEntries(AJUSTES.map(i => [i, $(i).value])) });
function ponerAjustes(a) { if (a && !(a.v >= 3) && a.triangulos === "40000") a = { ...a, triangulos: "-1" };      // era lo de fábrica: ahora se eligen solos
  for (const i of AJUSTES) { const c = $(i), v = a?.[i]; if (v != null && (!c.options || [...c.options].some(o => o.value === String(v)))) c.value = v; } }
const pronto = () => { clearTimeout(esperaR); esperaR = setTimeout(() => { if (libre(actual)) rehacerAviso(); }, 350); };
for (const i of AJUSTES) $(i).addEventListener("change", () => { try { localStorage.setItem("generador3d-ajustes", JSON.stringify(leerAjustes())); } catch {} }); for (const i of ["detalle", "triangulos", "textura", "luces", "grosor"]) $(i).addEventListener("change", pronto);
$("tolerancia").addEventListener("change", () => { if (!libre(actual) || !actual.fotos) return; actual.tolerancia = +$("tolerancia").value; actual.fotos.frente.tolerancia = actual.tolerancia; actual.mini = null; pintarCola(); pronto(); });
$("altura").onchange = () => { const v = +$("altura").value; if (actual && v > 0) { actual.alto = v; actual.altoFijo = true; pintarDatos(); guardarCola(); } };
$("crear3d").onclick = () => desdeCero(actual);
$("corregir").onclick = () => { const t = $("correccion").value.trim(); if (!t) { decir("Escribe qué quieres cambiar.", true); $("correccion").focus(); return; } encolar(actual, t); };
$("arreglaCara").onclick = () => encolar(actual, ARREGLA_CARA);
$("parar3d").onclick = () => { corte3d?.abort(); enMarcha?.anular?.(); };
$("continuar").onclick = () => { for (const x of cola) if (x.estado === "pausa" || x.estado === "error") { x.estado = "espera"; x.detalle = "En cola"; } decir(""); pintarCola(); trabajar(); };
$("anterior3d").onclick = async () => { const it = actual, v = it.versiones?.pop(); if (!v) return; elegir(-1); if (it.aspecto) it.aspecto = { ...it.aspecto, familias: null }; Object.assign(it, { nombre: v.nombre || it.nombre }, it.tipo === "texto" ? { codigo: v.codigo, valores: v.valores || {}, retoques: v.retoques || {}, plano: null } : { plano: v.plano }); $("medidas").dataset.firma = ""; pintarCola(); await rehacerAviso(); guardarCola(); };
$("ejecutarPrograma").onclick = async () => { const it = actual, c = $("programa").value; if (!libre(it) || !c.trim()) return; try { const r = await ejecutarCodigo(c, it.valores); guardarVersion(it); it.codigo = c; it.retoques = {}; await prepararPlano(it, r); pintarCola(); await rehacerAviso(); } catch (e) { decir(e.message, true); } };
$("copiarPrograma").onclick = () => copiar($("programa"));
async function copiar(caja) { try { await navigator.clipboard.writeText(caja.value); decir("Código copiado."); } catch { caja.focus(); caja.select(); decir("Selecciona el texto y cópialo a mano."); } }

function cambiarModo(m) {
  modo = m; for (const [tab, caja, v] of [["tabImagen", "modoImagen", "imagen"], ["tabTexto", "modoTexto", "texto"], ["tabPieza", "modoPieza", "pieza"]]) { $(tab).setAttribute("aria-selected", v === m); $(tab).tabIndex = v === m ? 0 : -1; $(caja).hidden = v !== m; }
  const pieza = m === "pieza"; $("taller").hidden = pieza; for (const i of ["cajaMover", "animacion", "referencia"]) if (pieza) $(i).hidden = true; $("verComo").hidden = pieza; if (pieza) { $("verComo").value = "final"; elegir(-1); } decir(""); vestir(); pintarMarcha();
  if (actual?.tipo === "juntos") soltarEjemplo(); if (pieza) { visor.vaciar(); return actualizarPieza(); } if (!actual) { const u = cola.find(x => x.id === viendo) || cola[cola.length - 1]; return u ? verModelo(u) : ponerEjemplo(); } if (actual.estado === "ejemplo" && actual.tipo !== m) { soltarEjemplo(); return ponerEjemplo(); } mostrar(); if (!actual.modelo && libre(actual)) rehacerAviso();
}
{ const tabs = [["tabImagen", "imagen"], ["tabTexto", "texto"], ["tabPieza", "pieza"]]; tabs.forEach(([id, m], i) => { $(id).onclick = () => { if (modo !== m) cambiarModo(m); }; $(id).onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const [q] = tabs[(i + d + 3) % 3]; $(q).focus(); $(q).click(); } }; }); }

/* ───── Descargar ───── */

const LEEME = {
  "modelo.glb": "Para juegos y programas (Blender, Unity, Godot, Roblox, Three.js). Lleva color, relieve, materiales, piezas móviles y animaciones.",
  "modelo-movil.glb": "El mismo, ligero: menos triángulos y texturas de 1024.",
  "modelo.usdz": "Para el iPhone: ábrelo en Archivos y míralo en tu habitación con realidad aumentada. Los personajes se mueven (con la animación que tengas elegida al descargar o, si no hay, con una rutina) y las tapas y puertas se abren.",
  "modelo-impresion.stl": "Para imprimir en 3D, en milímetros y de una sola pieza.",
  "cubos.vox": "Los cubos, para cambiarlos uno a uno en MagicaVoxel (gratis).",
  "ladrillos.ldr": "Para montarlo de verdad paso a paso: ábrelo en un programa de ladrillos como LeoCAD (gratis). Lo que quede volando puede necesitar un apoyo.",
  "ladrillos-lista.txt": "Cuántos ladrillos hacen falta de cada medida y color.",
  "conjunto.glb": "Todas las piezas juntas, a su tamaño real y cada una como objeto aparte. Más ligeras que las de sus carpetas.",
  "conjunto.usdz": "Las mismas, para verlas juntas en tu habitación con el iPhone.",
  "conjunto.png": "Una foto de todas.",
  "imagen.png": "Una foto del modelo.",
  "otros": "FBX con sus texturas: arrastra la carpeta entera a Unity o a Unreal y sale puesto, con el esqueleto y las animaciones. También OBJ, y las texturas sueltas valen para un SurfaceAppearance de Roblox."
};
const leeme = hay => new TextEncoder().encode("Tu modelo 3D\n\n" + Object.entries(LEEME).filter(([n]) => n === "otros" ? hay["otros/modelo.obj"] : hay[n]).map(([n, t]) => n.padEnd(24) + t + "\n").join(""));
const enBytes = async (px, w, h, t) => ({ d: new Uint8Array(await (await aBlob(dePixeles(px, w, h), t)).arrayBuffer()), t });
const imagenesDe = async (m, t = "image/png") => ({ color: await enBytes(m.tex, m.tw, m.th, "image/jpeg"), relieve: await enBytes(m.nrm, m.nw || m.tw, m.nh || m.th, t), material: await enBytes(m.mr, m.nw || m.tw, m.nh || m.th, t) });
/** Un canal del material (1 rugosidad, 2 metal) como imagen en gris: es como lo piden el OBJ y Roblox. */
const enGris = (m, canal) => { const w = m.nw || m.tw, h = m.nh || m.th, p = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < p.length; i += 4) { p[i] = p[i + 1] = p[i + 2] = m.mr[i + canal]; p[i + 3] = 255; } return enBytes(p, w, h, "image/jpeg"); };
const fotoPNG = async (m, vistas, L) => { await graficaLista(); return new Uint8Array(await (await aBlob(fotografiar(m, vistas, {}, L), "image/png")).arrayBuffer()); };
/** Los archivos de un conjunto entero en una sola escena. */
async function escena({ modelo: m, alto }, nombre) {
  const k = alto / 100 / m.alto, im = await imagenesDe(m, "image/jpeg"), sal = { "conjunto.glb": archivos.glb(m, im, k, nombre), "conjunto.usdz": archivos.usdz(m, im, k) }; if (visor.ok) sal["conjunto.png"] = await fotoPNG(m, [[.45, .3]], 1600); return { "LEEME.txt": leeme(sal), ...sal };
}
/** Todos los archivos de un modelo: juego, móvil, iPhone, impresión y otros programas. */
async function paquete(it) {
  if (it.tipo === "juntos") return escena(it, it.nombre);
  if (it.tipo === "texto" && !it.plano) await prepararPlano(it); let m; try { m = await esculpir(it, it.plano, { archivos: true, aparte: true }); } catch (e) { if (!it.modelo || it.modelo.previo) throw e; m = it.modelo; }      // sin memoria para lo demás, salen al menos los archivos principales
  const k = it.alto / 100 / m.alto, im = await imagenesDe(m), nombre = it.nombre || "modelo", an = m.huesos ? esqueleto.fotogramas(m.huesos) : [], b = m.bloques, sal = { "modelo.glb": archivos.glb(m, im, k, nombre, an) };
  for (const n of m.niveles || []) sal["modelo-movil.glb"] = archivos.glb(n, await imagenesDe(n), k, nombre, an); sal["modelo.usdz"] = archivos.usdz(m, im, k, m.huesos ? esqueleto.rutina(m.huesos, it === actual ? $("animacion").value : "") : { ruedas: it === actual && $("moverPiezas").checked });
  const e = m.entera, mm = +$("impresion").value || 100; sal["modelo-impresion.stl"] = e ? archivos.stl(e.pos, e.tri, mm / altoDe(e.pos)) : archivos.stl(m.pos, m.idx, mm / m.alto);
  if (b?.tipo === "cubos") sal["cubos.vox"] = archivos.vox(b); else if (b) { sal["ladrillos.ldr"] = archivos.ldr(b, nombre); sal["ladrillos-lista.txt"] = archivos.listaDeLadrillos(b, nombre); }
  if (visor.ok) sal["imagen.png"] = await fotoPNG(m, [[vista.giro, vista.alza]], 1200);
  Object.assign(sal, { "otros/modelo.fbx": archivos.fbx(m, k, nombre, an), "otros/modelo.obj": archivos.obj(m, k), "otros/modelo.mtl": archivos.mtl(), "otros/textura.jpg": im.color.d, "otros/relieve.png": im.relieve.d, "otros/rugosidad.jpg": (await enGris(m, 1)).d, "otros/metal.jpg": (await enGris(m, 2)).d }, it.codigo && { "otros/codigo.js": new TextEncoder().encode(it.codigo) }); return { "LEEME.txt": leeme(sal), ...sal };
}
async function guardarArchivo(filename, data) { if (descargas) return descargas.save({ filename, data }); const a = document.createElement("a"); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
const comprimir = async d => { try { return new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()); } catch { return null; } };      // si el navegador no sabe, van sin comprimir
/** Mete archivos en el ZIP. Las imágenes ya vienen comprimidas; lo demás se comprime aquí. Lo que ya está dentro deja de ocupar memoria de la página. */
async function llenar(Z, todo, carpeta = "") { for (const [n, d] of Object.entries(todo)) { Z.mete(carpeta + n, d, !/\.(png|jpe?g)$/.test(n) && await comprimir(d)); todo[n] = null; } Z.partes.splice(0, Z.partes.length, new Blob(Z.partes)); }
const cerrarZip = Z => new Blob(Z.fin(), { type: "application/zip" }), falloDescarga = e => e.code === "host_unavailable" ? "Esta aplicación no puede guardar archivos. Abre la página en un navegador para descargarlo." : e.code === "rate_limited" ? "Ya hay una descarga pendiente. Espera un momento y vuelve a intentarlo." : e.code ? "No se ha podido descargar. Inténtalo de nuevo." : "No se han podido preparar los archivos: " + e.message;
$("descargar").onclick = async () => {
  const b = $("descargar"), it = actual; b.disabled = true; b.textContent = "Preparando…";
  try { if (modo === "pieza") await guardarArchivo("objeto.stl", new Blob([archivos.stl(piezaExacta.datos)], { type: "model/stl" })); else { const Z = archivos.nuevoZip(); await llenar(Z, await paquete(it)); await guardarArchivo(archivos.limpio(it.nombre) + ".zip", cerrarZip(Z)); } } catch (e) { if (e.code !== "declined") { console.warn(e); decir(falloDescarga(e), true); } } finally { b.textContent = "Descargar"; b.disabled = modo === "pieza" ? !piezaExacta.datos : !actual?.modelo; }
};

/* ───── Vídeo ───── */

const TIPO_VIDEO = typeof MediaRecorder === "function" && lienzo.captureStream ? ["video/mp4;codecs=avc1.640028", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find(t => MediaRecorder.isTypeSupported(t)) : "";
/** Graba lo que hay en pantalla mientras da una vuelta entera, con la animación elegida: seis segundos en 1080 × 1080, y el final casa con el principio. */
async function grabar() {
  const L = 1080, DURA = 6, c = lienzoNuevo(L, L, "#fff"), g = c.getContext("2d"), datos = $("datos"), antes = datos.textContent, yo = grabando = { corta: false }, trozos = [], b = $("video"), an = modo === "pieza" ? null : movimientos.find(a => a.nombre === $("animacion").value), veces = an ? Math.max(1, Math.round(DURA / an.dura)) * an.dura : DURA; elegir(-1); await graficaLista();
  const cuadro = p => { const v = encuadre(p * veces * 1000); visor.pintar({ ...v, margen: 1, giro: vista.giro + p * 2 * Math.PI, elegida: -1, tinte: 0 }); g.drawImage(lienzo, 0, 0); };
  b.classList.add("graba"); b.setAttribute("aria-label", "Parar el vídeo"); lienzo.style.objectFit = "contain"; lienzo.width = lienzo.height = L;
  try {
    cuadro(0); const rec = new MediaRecorder(c.captureStream(30), { mimeType: TIPO_VIDEO, videoBitsPerSecond: 12e6 }), fin = new Promise((bien, mal) => { rec.onstop = bien; rec.onerror = e => mal(e.error || new Error("No se ha podido grabar el vídeo.")); }); rec.ondataavailable = e => { if (e.data.size) trozos.push(e.data); };
    rec.start(); const t0 = performance.now(); let p = 0; while (p < 1 && !yo.corta) { await new Promise(requestAnimationFrame); p = Math.min(1, (performance.now() - t0) / 1000 / DURA); cuadro(p); const t = `Grabando el vídeo: ${Math.ceil(DURA * (1 - p))} s`; if (datos.textContent !== t) datos.textContent = t; }
    await new Promise(r => setTimeout(r, 60)); rec.stop(); await fin;
  } finally { grabando = null; lienzo.style.objectFit = ""; b.classList.remove("graba"); b.setAttribute("aria-label", "Grabar un vídeo del modelo girando"); datos.textContent = antes; pintar(); }
  if (yo.corta) return; const tipo = TIPO_VIDEO.split(";")[0]; await guardarArchivo(archivos.limpio(modo === "pieza" ? "objeto" : actual?.nombre) + (tipo.endsWith("mp4") ? ".mp4" : ".webm"), new Blob(trozos, { type: tipo }));
}
$("video").onclick = async () => { if (grabando) { grabando.corta = true; return; } if (!visor.malla) return; try { await grabar(); } catch (e) { if (e.code !== "declined") { console.warn(e); decir(falloDescarga(e), true); } } };
$("video").hidden = !TIPO_VIDEO || !visor.ok;

/** Varios modelos en un ZIP, cada uno en su carpeta. c: el conjunto, si lo son; entonces va también una escena con todos. */
async function descargarVarios(listos, nombre, c) {
  if (juntando) return; const Z = archivos.nuevoZip(); juntando = true; pintarCola();
  try { if (c) await llenar(Z, await escena(await juntas(c), nombre)); for (const [i, it] of listos.entries()) { decir(`Preparando ${i + 1} de ${listos.length}: ${it.nombre}`); await llenar(Z, await paquete(it), `${String(i + 1).padStart(2, "0")}-${archivos.limpio(it.nombre)}/`); if (it !== actual) it.modelo = null; } await guardarArchivo(archivos.limpio(nombre) + ".zip", cerrarZip(Z)); decir(""); }
  catch (e) { if (e.code !== "declined") console.warn(e); decir(e.code === "declined" ? "" : falloDescarga(e), e.code !== "declined"); } juntando = false; pintarCola();
}
$("descargarTodo").onclick = () => descargarVarios(cola.filter(x => x.estado === "listo"), "modelos 3d");

/* ───── La cola se guarda en este navegador y, desde aquí, en la cuenta de la persona (nube.js) ───── */

const almacen = (modoTx, f) => new Promise((bien, mal) => { const a = indexedDB.open("generador3d", 1); a.onupgradeneeded = () => a.result.createObjectStore("datos"); a.onerror = () => mal(a.error); a.onsuccess = () => { const q = f(a.result.transaction("datos", modoTx).objectStore("datos")); q.onsuccess = () => { a.result.close(); bien(q.result); }; q.onerror = () => { a.result.close(); mal(q.error); }; }; });
const SE_GUARDA = ["id", "tipo", "nombre", "estado", "detalle", "hecho", "ia", "alto", "altoFijo", "versiones", "mini", "motor", "correccion", "tolerancia", "metodo", "pedido", "codigo", "valores", "retoques", "estilo", "tallas", "aspecto", "habla", "conjunto", "puesto"];
/** Antes, el «hacia» de lo repartido apuntaba al revés de lo que decía la guía. El código de entonces se pasa al sentido de ahora: el modelo sale igual. */
function alDia(c) {
  const cierra = (i, a, b) => { let n = 0; for (; i < c.length; i++) { if (c[i] === a) n++; else if (c[i] === b && !--n) return i; } return -1; }; let sale = "", i = 0;
  for (const m of c.matchAll(/\besparce\s*:\s*\{/g)) {
    const a = m.index + m[0].length - 1, b = cierra(a, "{", "}"), h = b > 0 && c.slice(a, b).search(/\bhacia\s*:\s*\[/); if (!(h > 0)) continue;
    const p = c.indexOf("[", a + h), q = cierra(p, "[", "]"); if (q < 0 || q > b || p < i) continue; const v = c.slice(p + 1, q).split(",").map(Number); sale += c.slice(i, p) + (v.length === 3 && v.every(Number.isFinite) ? "[" + v.map(x => x ? -x : 0).join(", ") + "]" : c.slice(p, q + 1) + ".map(v => -v)"); i = q + 1;
  }
  return sale + c.slice(i);
}
const paraGuardar = it => ({ ...Object.fromEntries(SE_GUARDA.map(k => [k, it[k]])), ...(it.fotos ? { plano: it.plano, tomas: it.tomas.map(({ url, vista, contorno, tolerancia, cara, lado, mira }) => ({ url, vista, contorno, tolerancia, cara, lado, mira })), fotos: { frente: it.fotos.frente.url }, principal: { vista: it.fotos.frente.vista, contorno: it.fotos.frente.contorno, cara: it.fotos.frente.cara } } : {}) });
function guardarCola() { const datos = cola.filter(x => x.estado !== "ejemplo").map(paraGuardar); try { almacen("readwrite", s => s.put(datos, "cola")).catch(() => {}); } catch {} nube.anota(); }
async function recuperarCola() { let datos; try { datos = await almacen("readonly", s => s.get("cola")); } catch {} for (const d of datos || []) try { const it = await revivir(d); if (it) cola.push(it); } catch {} }
/** De lo guardado a un modelo de la cola. Devuelve null si no hay con qué. */
async function revivir(d) {
  const it = { ...base(), ...d, tipo: d.tipo || "imagen", habla: 2 }; if (d.habla !== 2) { if (d.codigo) it.codigo = alDia(d.codigo); it.versiones = (it.versiones || []).map(v => v.codigo ? { ...v, codigo: alDia(v.codigo) } : v); }
  if (d.fotos) {
    const abre = async (url, m) => ({ ...m, url, lienzo: reducir(await lienzoDe(url), 1280) }); it.fotos = { frente: await abre(d.fotos.frente, { ...d.principal, tolerancia: d.tolerancia }) }; it.tomas = []; for (const t of d.tomas || []) it.tomas.push(await abre(t.url, t));
    if (d.motor !== 2) {      // hecho con el motor anterior: se conserva, y con «Hacer de nuevo» sale mejor
      if (d.plano && !d.metodo) it.metodo = "recto"; for (const k of ["espalda", "lado"]) if (d.fotos[k]) { it.tomas.push(await abre(d.fotos[k], { tolerancia: 36 })); it.metodo = null; it.plano = null; } if (it.plano?.partes) it.plano = { ...it.plano, partes: nombrar(it.plano.partes.filter(Boolean)) };
      it.versiones = []; it.hecho = d.creado && it.plano ? { mirar: true, crear: true, comparar1: true, comparar2: true } : {}; if (d.estado === "listo") it.detalle = "Pulsa «Hacer de nuevo» para sacarlo con el motor nuevo";
    }
  } else if (!d.codigo && !d.pedido) return null;
  // lo que quedó a medias espera a que la persona pulse Continuar: así no gasta sin permiso
  if (d.estado === "espera" || d.estado === "trabajando") { it.estado = "pausa"; it.detalle = "Se quedó a medias: pulsa Continuar"; } return it;
}

/* ───── Arranque ───── */

async function conectar() {
  if (!window.claude?.use) { $("sinIA").hidden = false; pintarPanel(); return; } claude.use("downloads").then(d => { descargas = d; $("descargar").hidden = !d; if (!d) $("video").hidden = true; });
  sample = await claude.use("sample"); if (!sample) $("sinIA").hidden = false; else { const l = (await sample.limits().catch(() => null))?.images; puedeVer = !!l; maxImagenes = l?.maxCount || 1; } $("crearIdea").disabled = !sample; pintarPanel(); ocuparPieza(false);
}
const instantanea = () => ({ ...piezaExacta.guardable(), modo, correccion: $("correccion").value, idea: $("idea").value, cuantos, ajustes2: leerAjustes(), viendo: actual?.estado === "ejemplo" ? null : actual?.id });
async function arrancar(previo) {
  let ajustes = previo?.ajustes2; if (!ajustes) try { ajustes = JSON.parse(localStorage.getItem("generador3d-ajustes")); } catch {} ponerAjustes(ajustes); piezaExacta.recuperar(previo); $("correccion").value = previo?.correccion || ""; $("idea").value = previo?.idea || ""; elegirCuantos(previo?.cuantos); vestir(); conexion = conectar();
  viendo = previo?.viendo; try { await recuperarCola(); cambiarModo(["texto", "pieza"].includes(previo?.modo) ? previo.modo : "imagen"); pintarCola(); } catch (e) { decir(e.message, true); } nube.empezar();
}
