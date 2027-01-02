/* La cara de una persona de verdad: la IA solo lee medidas en la foto ampliada, y aquí se convierten en las piezas «cabeza» y «peinado».
 * Recibe crearFormas(). La cabeza se coloca con la cámara de la foto, así que vale de frente y algo girada.
 */
const GUIA_CARA = `TU TAREA AHORA: la cara. Un programa esculpe la cabeza humana entera (cráneo, ojos, nariz, labios, orejas, barba y pelo corto) y le pone la foto encima; tú solo lees medidas en la foto, con toda la precisión que puedas. Si caen en su sitio, el parecido es exacto; un error de 2 o 3 unidades ya se nota.
Van la cara ampliada, con su cuadrícula numerada (usa SIEMPRE esos números), y la cabeza del modelo de ahora con el nombre de cada pieza.
Si no es una persona de aspecto real (dibujo, muñeco, animal, robot, casco cerrado) o no se le ve la cara, responde {"humana":false}.
[u,v] es un punto de la foto; u crece a la derecha y v hacia abajo. "derecha" e "izquierda" son las de la imagen.
- "giro": hacia dónde mira la cara respecto a la cámara, en grados: 0 de frente, positivo hacia la derecha de la imagen, negativo hacia la izquierda.
- "edad": los años que aparenta, a ojo. "facciones": de 0 (muy marcadas y angulosas) a 1 (muy suaves y redondeadas).
- "ojoI", "ojoD": el centro del iris del ojo que queda a la izquierda y a la derecha de la imagen. "cejas": v del centro de la franja de la ceja, encima del iris.
- "nariz": el punto donde la base de la nariz se junta con el labio de arriba. "aletas": [u,u] del borde de fuera de cada aleta.
- "boca": el centro de la línea entre los dos labios. "comisuras": [u,u] de las esquinas de la boca. "menton": el borde de abajo de la barbilla en su centro (con barba, donde acaba la barba corta).
- "pomulos": [u,u] de los bordes de la cara a la altura de los pómulos, sin orejas ni pelo. "mandibula": [u,u] de los bordes de la cara a la altura de la boca, con barba si la hay.
- "coronilla": v de lo alto del CRÁNEO, sin contar el grueso del pelo (con gorro o capucha, donde estaría).
- "abiertos": cuánto abre los ojos: 0 cerrados, 0.7 entornados, 1 normal, 1.4 muy abiertos.
- "barba": "no", "corta" (pegada, de días o recortada), "media" o "larga".
- "piel": color medio de la piel a media luz, "#rrggbb".
- "pelo": null si es calvo o no se le ve nada de pelo; si no {"tipo":"corto" (orejas a la vista o casi, recogido) o "largo","alto":v de lo más alto del pelo,"ancho":[u,u] de los bordes del pelo por encima de las orejas,"frente":v donde nace el pelo en el centro de la frente,"entradas":v donde nace a los lados de la frente,"patilla":v donde acaba el pelo delante de la oreja,"rizo":0 liso a 1 muy rizado,"color":"#rrggbb"}.
- "quita": nombres EXACTOS de las piezas de ahora que eran de la cabeza y esta sustituye: cráneo, cara, ojos, párpados, cejas, nariz, labios, mentón, orejas, barba y pelo corto. NO pongas cuello, ropa, sombrero, gafas, pendientes, casco, auriculares, cicatrices con relieve, ni la melena que cae por debajo de la barbilla o la coleta.
Responde SOLO con JSON compacto:
{"humana":true,"edad":35,"facciones":0.4,"giro":0,"ojoI":[0,0],"ojoD":[0,0],"cejas":0,"nariz":[0,0],"aletas":[0,0],"boca":[0,0],"comisuras":[0,0],"menton":[0,0],"pomulos":[0,0],"mandibula":[0,0],"coronilla":0,"abiertos":1,"barba":"no","piel":"#rrggbb","pelo":null,"quita":[]}`;

/* Lo que tiene que saber la IA al hacer el modelo, si en la foto hay una persona de verdad, y en las revisiones, cuando la cabeza ya está esculpida. */
const CARA_DESPUES = `LA CARA ES DE UNA PERSONA DE ASPECTO REAL. Un programa esculpe después la cabeza con medidas propias: cráneo, ojos, cejas, nariz, labios, orejas, barba y pelo corto. No gastes piezas en eso: pon solo un elipsoide «craneo», de su tamaño y del color de la piel, y haz tú lo demás (cuello de piel, que entre en la cabeza, sombrero, gafas, pendientes, melena o coleta). No olvides el esqueleto, con la cabeza y la coronilla en su sitio.`;
const CARA_HECHA = `LA CABEZA YA ESTÁ ESCULPIDA con medidas de la foto en las piezas de tipo "cabeza" y "peinado". No le añadas piezas de ojos, párpados, cejas, nariz, labios, orejas, barba ni pelo corto, ni la quites ni le cambies el tipo. Si algo no casa, cambia sus campos. En "cabeza": "ojoI","ojoD","nariz" (su base),"boca","menton" son [x,y]; "cejas" y "coronilla", y; "ancho" (de pómulo a pómulo),"mandibula","anchoNariz","anchoBoca","barba" (grueso), medidas; "abiertos", de 0 a 1.6; "hueso" y "carne", de 0 a 1: cara más marcada o más llena. En "peinado": "alto","frente","entradas","patilla","nuca", y; "ancho", medida; "rizo", de 0 a 1. Si su pieza lleva "en", esas medidas son las de la cara mirada de frente.`;
/** Cómo se llaman las piezas que la cabeza esculpida sustituye, estén donde estén escritas. */
const DE_LA_CARA = /^(ojos?|parpados?|iris|pupilas?|globos? ocular(es)?|cejas?|pestanas?|nariz|narinas?|aletas? (de la )?nariz|fosas? nasal(es)?|labios?|boca|orejas?|barbilla|menton|mejillas?|pomulos?|cara|rostro|craneo|cabeza|frente|sien(es)?|barba|bigote|perilla|patillas?|mandibula)\b/;

function crearCara(F) {
  "use strict";
  const { num, lim } = F, hay = Number.isFinite, par = k => Array.isArray(k) && k.length === 2 && k.every(hay) ? k : null, I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  // a qué profundidad está cada punto, en milímetros desde los oídos hacia delante
  const HONDO = { ojo: 82, cejas: 84, nariz: 94, boca: 98, menton: 84, coronilla: 8, pomulos: 44, mandibula: 40, aletas: 92, pelo: 0, frente: 74, lados: 50, patilla: 14 };
  const limpio = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase(), color = (c, d) => /^#[0-9a-f]{6}$/i.test(c) ? c : d;
  /** La caja de una pieza del plano, ya en su sitio. */
  function cajaDe(p) {
    const u = p && typeof p.tipo === "string" && F.forma(p); if (!u || !u.caja.every(hay)) return null; const M = p.pon || (Array.isArray(p.en) ? p.en[0] : p.en); if (!M) return u.caja;
    const s = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; for (let i = 0; i < 8; i++) F.lleva(M.A, u.caja[i & 1 ? 3 : 0], u.caja[i & 2 ? 4 : 1], u.caja[i & 4 ? 5 : 2]).forEach((v, e) => { v += M.t[e]; s[e] = Math.min(s[e], v); s[e + 3] = Math.max(s[e + 3], v); }); return s;
  }
  /**
   * r: lo que ha leído la IA. o: { ve: (x, y, z) → [u, v] en los números de la foto, z: eje de los oídos, centro: [x, y] más o menos de la cabeza, camara: hacia dónde mira la cámara, en radianes }.
   * Devuelve { cabeza, peinado } o null si las medidas no son las de una cara.
   */
  function piezas(r, o) {
    const ojoI = par(r.ojoI), ojoD = par(r.ojoD), nariz = par(r.nariz), boca = par(r.boca), menton = par(r.menton), g = num(r.giro, 0); if (!ojoI || !ojoD || !nariz || !boca || !menton || Math.abs(g) > 60) return null;
    const v0 = (ojoI[1] + ojoD[1]) / 2, sep = ojoD[0] - ojoI[0], alto = menton[1] - v0; if (!(sep > 0) || !(alto > 0) || !(nariz[1] > v0 + alto * .2) || !(boca[1] > nariz[1]) || !(menton[1] > boca[1]) || sep / alto > 1.1 || sep / alto < .2) return null;
    // hacia dónde mira en los ejes del objeto; si es casi de frente, de frente del todo, que es como está hecho el cuerpo
    let mira = g * Math.PI / 180 + (o.camara || 0); mira = Math.atan2(Math.sin(mira), Math.cos(mira)); const girada = Math.abs(mira) > (o.camara ? .3 : .21), A = girada ? [Math.cos(mira), 0, Math.sin(mira), 0, 1, 0, -Math.sin(mira), 0, Math.cos(mira)] : I, t = girada ? [o.centro[0], o.centro[1], o.z] : [0, 0, 0], z0 = girada ? 0 : o.z;
    const ve = (x, y, z) => { const q = F.lleva(A, x, y, z); return o.ve(q[0] + t[0], q[1] + t[1], q[2] + t[2]); }, ini = girada ? [0, 0] : o.centro; let mm = 0;
    /** El punto de la cabeza que en la foto cae en [u, v], si está a esa profundidad. Sin u, solo se busca la altura. */
    const punto = (u, v, hondo, x0) => { let x = x0 ?? ini[0], y = ini[1]; const z = z0 + HONDO[hondo] * mm; for (let n = 0; n < 8; n++) { const a = ve(x, y, z), b = ve(x + 1, y, z), c = ve(x, y + 1, z); if (u === null) { y += (v - a[1]) / (c[1] - a[1] || 1e-9); continue; } const p = b[0] - a[0], q = c[0] - a[0], k = b[1] - a[1], s = c[1] - a[1], d = p * s - q * k || 1e-9, du = u - a[0], dv = v - a[1]; x += (du * s - q * dv) / d; y += (p * dv - k * du) / d; } return [x, y]; };
    for (let n = 0; n < 4; n++) { const a = punto(...ojoI, "ojo"), b = punto(...ojoD, "ojo"), c = punto(...menton, "menton"); mm = Math.max(1e-3, (c[1] - (a[1] + b[1]) / 2) / 119); if (!hay(mm)) return null; }
    const red = n => Math.round(n * 100) / 100, P = (k, h) => punto(k[0], k[1], h).map(red), oI = P(ojoI, "ojo"), oD = P(ojoD, "ojo"), ox = (oI[0] + oD[0]) / 2, Y = (v, h) => hay(v) ? red(punto(null, v, h, ox)[1]) : undefined, oy = (oI[1] + oD[1]) / 2; if (!(oD[0] > oI[0])) return null;
    // los anchos solo se leen bien mirando la cara casi de frente; si no, los de una cara media
    const frontal = Math.abs(g) < 15, W = (k, v, h) => { k = frontal && par(k); return k && hay(v) ? Math.abs(punto(k[1], v, h)[0] - punto(k[0], v, h)[0]) : undefined; }, entre = (v, a, b) => v === undefined ? undefined : red(lim(v, a * mm, b * mm));
    const limpia = p => { for (const k in p) if (p[k] === undefined) delete p[k]; if (girada) p.en = { A: A.map(n => Math.round(n * 1e5) / 1e5), t: t.map(red) }; return p; }, piel = color(r.piel, "#c19275"), barba = { corta: 4.2, media: 9, larga: 14 }[r.barba] || 0, coronilla = Y(r.coronilla, "coronilla");
    const cabeza = limpia({ nombre: "cabeza", tipo: "cabeza", ojoI: oI, ojoD: oD, cejas: Y(r.cejas, "cejas"), nariz: P(nariz, "nariz"), boca: P(boca, "boca"), menton: P(menton, "menton"), coronilla: coronilla === undefined ? undefined : red(oy - lim(oy - coronilla, 88 * mm, 135 * mm)), ancho: entre(W(r.pomulos, v0, "pomulos"), 118, 168), anchoNariz: entre(W(r.aletas, nariz[1], "aletas"), 26, 52), anchoBoca: entre(W(r.comisuras, boca[1], "boca"), 36, 70), mandibula: entre(W(r.mandibula, boca[1], "mandibula"), 90, 165), z: red(z0), barba: barba ? red(barba * mm) : undefined, abiertos: lim(num(r.abiertos, 1), 0, 1.6), ...(hay(r.edad) && { nino: red(lim((15 - r.edad) / 10, 0, 1)), mayor: red(lim((r.edad - 40) / 40, 0, 1)) }), suave: hay(r.facciones) ? red(lim(r.facciones, 0, 1)) : undefined, color: piel, detras: piel, material: "piel", dibujo: true });
    const h = r.pelo && typeof r.pelo === "object" ? r.pelo : null, tono = h && color(h.color, "#4a3b30"), arriba = h && Y(h.alto, "pelo"), nace = h && Y(h.frente, "frente");
    const peinado = h && limpia({ nombre: "peinado", tipo: "peinado", sobre: "cabeza", alto: arriba === undefined ? undefined : red(oy - lim(oy - arriba, 100 * mm, 190 * mm)), ancho: entre(W(h.ancho, v0 - alto * .25, "pelo"), 142, 230), frente: nace === undefined ? undefined : red(oy - lim(oy - nace, 32 * mm, 105 * mm)), entradas: Y(h.entradas, "lados"), patilla: Y(h.patilla, "patilla"), nuca: red(oy + (h.tipo === "largo" ? 95 : 62) * mm), rizo: lim(num(h.rizo, .2), 0, 1), color: tono, detras: tono, material: "pelo", dibujo: true });
    return { cabeza, peinado, mm, mira: girada ? mira : 0 };
  }
  /** Las piezas del plano que están en la cabeza: { i, nombre, dentro: cabe entera en ella }. C: la cabeza nueva, con sus milímetros. */
  function enLaCabeza(partes, C) {
    const q = C.cabeza, M = q.en, ojo = [(q.ojoI[0] + q.ojoD[0]) / 2, (q.ojoI[1] + q.ojoD[1]) / 2], pos = M ? F.lleva(M.A, ojo[0], ojo[1], q.z).map((v, e) => v + M.t[e]) : [ojo[0], ojo[1], q.z], m = C.mm, L = [];
    partes.forEach((p, i) => { const b = p && !p.resta && cajaDe(p); if (!b) return; const c = [0, 1, 2].map(e => (b[e] + b[e + 3]) / 2), X = Math.min(Math.abs(c[0] - pos[0]), p.espejo ? 0 : Infinity); if (X > 95 * m || c[1] < pos[1] - 165 * m || c[1] > pos[1] + 125 * m || Math.abs(c[2] - pos[2]) > 130 * m) return; L.push({ i, nombre: p.nombre, dentro: b[4] < pos[1] + 140 * m && b[3] - b[0] < 260 * m }); }); return L;
  }
  /** El plano con la cabeza nueva en el sitio de las piezas viejas. null si las medidas no valen. */
  function poner(plano, r, o) {
    const C = r && r.humana !== false && piezas(r, o); if (!C) return null; const quita = new Set((Array.isArray(r.quita) ? r.quita : []).map(n => limpio(n && n.nombre || n))), largo = r.pelo?.tipo === "largo", fuera = new Set();
    plano.partes.forEach((p, i) => { if (p && (p.tipo === "cabeza" || p.tipo === "peinado")) fuera.add(i); });
    for (const { i, nombre, dentro } of enLaCabeza(plano.partes, C)) { const p = plano.partes[i], n = limpio(nombre); if (quita.has(n) || (dentro && (DE_LA_CARA.test(n) || (p.material === "piel" && !/cuello|garganta|nuez/.test(n)) || (p.material === "pelo" && !largo && !/coleta|trenza|mono\b|melena/.test(n))))) fuera.add(i); }
    // las que se pegaban a la cara sin sitio propio todavía se reconocen por el nombre
    plano.partes.forEach((p, i) => { if (p && !fuera.has(i) && (Array.isArray(p.traza) || Array.isArray(p.calco) || Array.isArray(p.foto)) && quita.has(limpio(p.nombre)) && DE_LA_CARA.test(limpio(p.nombre))) fuera.add(i); });
    const van = new Set([...fuera].map(i => limpio(plano.partes[i].nombre))), nuevas = [C.cabeza, C.peinado].filter(Boolean), cambia = s => van.has(limpio(s)) ? "cabeza" : s, partes = []; let puesta = false; const mete = () => { if (!puesta) { puesta = true; partes.push(...nuevas); } };
    plano.partes.forEach((p, i) => { if (fuera.has(i)) { mete(); return; } if (p && ["cabeza", "peinado"].includes(limpio(p.nombre))) p = { ...p, nombre: p.nombre + " 2" }; partes.push(p && p.sobre ? { ...p, sobre: Array.isArray(p.sobre) ? [...new Set(p.sobre.map(cambia))] : cambia(p.sobre) } : p); }); mete();
    const { ajustado, ...resto } = plano; return { plano: { ...resto, partes }, quitadas: [...van], ...C };
  }
  return { piezas, poner, enLaCabeza };
}
if (typeof module !== "undefined") module.exports = { crearCara, GUIA_CARA, CARA_DESPUES, CARA_HECHA, DE_LA_CARA };
