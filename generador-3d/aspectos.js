/**
 * Aspectos: el mismo modelo con otros colores y otro brillo, al momento, sin volver a esculpirlo y sin IA.
 *   1. familias(m, partes): qué colores mandan en el modelo y qué papel hace cada uno (el principal, el de los remates, la madera, lo oscuro…).
 *   2. aplicar(m, partes, aspecto): lleva cada familia al color que le toca y conserva sombras, manchas, desgaste y dibujos.
 * m: el modelo del motor { pos, uv, idx, pz, tex, tw, th, mr, nw, nh }. partes: las piezas del plano, para saber de qué material son.
 * aspecto: { nombre, semilla, familias }. Sin librerías; sirve en la página y en el Worker.
 */
function crearAspectos() {
  "use strict";
  const lim = (v, a, b) => v < a ? a : v > b ? b : v, TAU = 2 * Math.PI, G = Math.PI / 180;

  /* ───── Color como lo ve el ojo (OKLab): L claridad, a y b el tono. Una sombra multiplica los tres por lo mismo. ───── */
  const LINEAL = Float32Array.from({ length: 256 }, (_, i) => i / 255 <= .04045 ? i / 255 / 12.92 : ((i / 255 + .055) / 1.055) ** 2.4), srgb = c => c <= .0031308 ? 3294.6 * c : 269.025 * Math.pow(c, 1 / 2.4) - 14.025;
  function aLab(r, g, b) {
    r = LINEAL[r | 0]; g = LINEAL[g | 0]; b = LINEAL[b | 0]; const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
  }
  /** De vuelta a la pantalla. Lo que no cabe pierde color, no tono, hasta que cabe. */
  function deLab(L, a, b) {
    for (let k = 1; ; k -= .06) {
      const l = (L + (.3963377774 * a + .2158037573 * b) * k) ** 3, m = (L - (.1055613458 * a + .0638541728 * b) * k) ** 3, s = (L - (.0894841775 * a + 1.291485548 * b) * k) ** 3, R = 4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, V = -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, A = -.0041960863 * l - .7034186147 * m + 1.707614701 * s;
      if (k < .06 || (Math.min(R, V, A) > -.004 && Math.max(R, V, A) < 1.004)) return [R, V, A].map(c => lim(srgb(Math.max(0, c)), 0, 255));
    }
  }
  const deHex = h => aLab(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), aHex = c => "#" + c.map(x => Math.round(x).toString(16).padStart(2, "0")).join("");
  const azarDe = s => { s = (s >>> 0) || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  /* ───── De qué es cada pieza ───── */
  const CLASES = ["", "metal", "madera", "planta", "roca", "piel", "pelo", "goma", "fija"], DE_QUE = [[/^(metal|cromo|acero|hierro|oro|plata|cobre|bronce|laton|aluminio)/, 1], [/^(madera|corcho|mimbre|corteza|tronco)/, 2], [/^(hoja|hierba|cesped|musgo|pasto|planta|arbusto|petalo|flor|fruta)/, 3], [/^(piedra|roca|ladrillo|hormigon|teja|tierra|barro|arena|hueso|marfil|cuerno|diente|una$|nieve)/, 4], [/^(piel|carne)/, 5], [/^(pelo|lana)/, 6], [/^(goma|caucho|neumatico)/, 7]];
  const VERDE = /\b(musgo|hojas?|hojitas?|hierbas?|cesped|lianas?|hiedra|enredaderas?|helechos?|arbustos?|follaje|plantas?|treboles|trebol|setos?|cactus|pinos?|copas? del? arbol|matas?|matojos?|petalos?|flor|flores)\b/;
  const limpio = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim(), claseDe = p => { if (p && p.aMano) return 8; const t = limpio(p && p.material), r = DE_QUE.find(([e]) => e.test(t)); return (!r || r[1] === 2) && VERDE.test(limpio(p && p.nombre)) ? 3 : r ? r[1] : 0; };

  /* ───── Los aspectos ─────
     Para cada papel: [color, brillo (0 espejo, 1 mate), metal]. Lo que no se nombra se queda como está. */
  const ASPECTOS = {
    noche:    { nombre: "Noche", principal: ["#25356b"], segundo: ["#5b6fae"], acento: ["#33dcff"], tercero: ["#8a6cff"], metal: ["#7f8eac"], claro: ["#c9d6f2"], medio: ["#4d587a"], oscuro: ["#0e1224"], madera: ["#43395a"], planta: ["#1f6a66"], roca: ["#566083"], pelo: ["#2b2f4f"] },
    lava:     { nombre: "Lava", principal: ["#3a2a2a", .7], segundo: ["#ff6a1a"], acento: ["#ffc02e"], tercero: ["#b3200e"], metal: ["#5a4a48"], claro: ["#f3c39a"], medio: ["#54433f"], oscuro: ["#150c0b"], madera: ["#46291c"], planta: ["#8a2f12"], roca: ["#453a38"], pelo: ["#c23a10"] },
    hielo:    { nombre: "Hielo", principal: ["#8ccbec", .16], segundo: ["#eef9ff", .2], acento: ["#2b7be0"], tercero: ["#b3c2ff"], metal: ["#cfe3ee", .18], claro: ["#ffffff"], medio: ["#a3bccd"], oscuro: ["#25425f"], madera: ["#8c9fb5"], planta: ["#86d3cb"], roca: ["#b9cedb"], pelo: ["#e3f1fa"] },
    selva:    { nombre: "Selva", principal: ["#4b7a2c"], segundo: ["#8f5f2c"], acento: ["#efc13a"], tercero: ["#b54c26"], metal: ["#9a8a4d"], claro: ["#e9e2c2"], medio: ["#74734f"], oscuro: ["#1e2616"], madera: ["#6d4727"], planta: ["#3f8a2c"], roca: ["#7f8468"], pelo: ["#3c2a1a"] },
    desierto: { nombre: "Desierto", principal: ["#dba75f"], segundo: ["#b8562c"], acento: ["#1aa59d"], tercero: ["#7b4a2a"], metal: ["#b98f50"], claro: ["#f7ead0"], medio: ["#a98f6c"], oscuro: ["#392a20"], madera: ["#a06e3f"], planta: ["#97a04f"], roca: ["#cda97a"], pelo: ["#4a2f1f"] },
    realeza:  { nombre: "Realeza", principal: ["#54249c"], segundo: ["#e6b53a", .24, 1], acento: ["#d6243f"], tercero: ["#f2e8d2"], metal: ["#e3b54a", .24], claro: ["#f8f1e2"], medio: ["#8f82ad"], oscuro: ["#1b1133"], madera: ["#5d3024"], planta: ["#2f7d58"], roca: ["#d2cadb"], pelo: ["#3a1f55"] },
    caramelo: { nombre: "Caramelo", principal: ["#ff8cb6", .32], segundo: ["#86dfcf", .32], acento: ["#ffd45f"], tercero: ["#b698ff"], metal: ["#ffc6da"], claro: ["#fff7ef"], medio: ["#e8c8d6"], oscuro: ["#6e4152"], madera: ["#dba67d"], planta: ["#8bdc86"], roca: ["#e8d9e8"], pelo: ["#ff9ec7"] },
    neon:     { nombre: "Neón", principal: ["#33196b"], segundo: ["#ff2f9e"], acento: ["#35ffd0"], tercero: ["#ffe23a"], metal: ["#6b55b8"], claro: ["#efe3ff"], medio: ["#5d4c90"], oscuro: ["#0e0820"], madera: ["#472862"], planta: ["#1fce92"], roca: ["#4b3d78"], pelo: ["#ff4fb0"] },
    militar:  { nombre: "Militar", principal: ["#616a38", .72], segundo: ["#434a2b", .72], acento: ["#e0932c"], tercero: ["#93855a", .72], metal: ["#5a5d52", .5], claro: ["#d2ceb4"], medio: ["#70705c"], oscuro: ["#1d2019"], madera: ["#6f5232"], planta: ["#55702f"], roca: ["#87856f"], pelo: ["#33291e"] },
    otono:    { nombre: "Otoño", principal: ["#c4551c"], segundo: ["#e3a52f"], acento: ["#93201f"], tercero: ["#6f7a2c"], metal: ["#a97c46"], claro: ["#f7e8cf"], medio: ["#a4886c"], oscuro: ["#33201a"], madera: ["#6d4329"], planta: ["#dd8425"], roca: ["#98897b"], pelo: ["#7a3517"] },
    oro:      { nombre: "Oro", todo: true, principal: ["#e2ab33", .24, 1], segundo: ["#f3cf6c", .2, 1], acento: ["#c98a1e", .26, 1], tercero: ["#f0c65a", .22, 1], metal: ["#e8b540", .2, 1], claro: ["#fbe29a", .22, 1], medio: ["#d5a23a", .26, 1], oscuro: ["#6d4a16", .34, 1], madera: ["#cf9630", .3, 1], planta: ["#d9a838", .3, 1], roca: ["#cda044", .4, 1], piel: ["#edc04e", .24, 1], pelo: ["#c48a24", .32, 1], goma: ["#8a621d", .36, 1] },
    piedra:   { nombre: "Estatua", todo: true, principal: ["#b7b2a7", .86, 0], segundo: ["#a19c90", .86, 0], acento: ["#8d887c", .86, 0], tercero: ["#c4bfb4", .86, 0], metal: ["#a8a498", .82, 0], claro: ["#d6d2c8", .86, 0], medio: ["#a29d92", .86, 0], oscuro: ["#5e5a53", .88, 0], madera: ["#968f82", .88, 0], planta: ["#98988a", .88, 0], roca: ["#a39e93", .88, 0], piel: ["#c6c1b6", .86, 0], pelo: ["#8f8a7f", .88, 0], goma: ["#6d6860", .88, 0] }
  };

  /* ───── 1. Las familias de color del modelo ───── */

  /** Puntos repartidos por igual por toda la superficie, con el color que tienen: lo que más se ve pesa más. */
  function muestras(m, partes, cuantas = 60000) {
    const { pos: P, uv: U, idx: I, pz, tex: T, tw, th } = m, S = CLASES.map(() => []), areas = new Float32Array(I.length / 3), clase = partes.map(claseDe); let total = 0;
    for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; total += areas[t / 3] = Math.sqrt((uy * vz - uz * vy) ** 2 + (uz * vx - ux * vz) ** 2 + (ux * vy - uy * vx) ** 2) || 0; }
    let debe = .5, n = 0;
    for (let t = 0; t < I.length; t += 3) for (debe += areas[t / 3] / total * cuantas; debe >= 1; debe--) {
      n++; let r = n * .7548776662 % 1, s = n * .569840291 % 1; if (r + s > 1) { r = 1 - r; s = 1 - s; } const [a, b, c] = [I[t], I[t + 1], I[t + 2]], u = U[a * 2] + (U[b * 2] - U[a * 2]) * r + (U[c * 2] - U[a * 2]) * s, v = U[a * 2 + 1] + (U[b * 2 + 1] - U[a * 2 + 1]) * r + (U[c * 2 + 1] - U[a * 2 + 1]) * s;
      const o = (lim(v * th | 0, 0, th - 1) * tw + lim(u * tw | 0, 0, tw - 1)) * 4; S[clase[pz[a]] || 0].push(aLab(T[o], T[o + 1], T[o + 2]));
    }
    return { S, n };
  }
  const color = q => Math.hypot(q[1], q[2]) / (q[0] + .04), tono = q => (Math.atan2(q[2], q[1]) + TAU) % TAU, lejos = (a, b) => { const d = Math.abs(a - b) % TAU; return Math.min(d, TAU - d); };
  const media = Q => { const s = [0, 0, 0]; for (const q of Q) for (let e = 0; e < 3; e++) s[e] += q[e]; return s.map(x => x / Q.length); };
  /** Una familia con tonos muy claros y muy oscuros del mismo color (naranja y marrón) son dos. */
  function partir(Q, minimo) {
    let a = Infinity, b = -Infinity; for (const q of Q) { if (q[0] < a) a = q[0]; if (q[0] > b) b = q[0]; } if (b - a < .24) return [Q]; a += (b - a) * .2; b -= (b - a) * .2;
    let X = [], Y = []; for (let v = 0; v < 8; v++) { X = []; Y = []; const c = (a + b) / 2; for (const q of Q) (q[0] < c ? X : Y).push(q); if (!X.length || !Y.length) return [Q]; a = media(X)[0]; b = media(Y)[0]; } return b - a > .25 && Math.min(X.length, Y.length) > Math.max(minimo, Q.length * .14) ? [Y, X] : [Q];
  }
  /** Los colores que mandan, con su material y el papel que hace cada uno. */
  function familias(m, partes) {
    const { S, n } = muestras(m, partes), F = [];
    S.forEach((Q, g) => {
      if (!Q.length || CLASES[g] === "fija") return; const vivos = [], grises = [[], [], []]; for (const q of Q) color(q) > .12 && q[0] > .13 ? vivos.push(q) : grises[q[0] < .4 ? 0 : q[0] < .8 ? 1 : 2].push(q);
      // los tonos con más peso, de uno en uno; lo pequeño pero muy vivo (un ojo, una luz) también cuenta
      const K = 72, H = new Float64Array(K), en = vivos.map(q => { const k = Math.floor(tono(q) / TAU * K) % K; H[k] += Math.min(.5, color(q)); return k; }), W = H.map((_, k) => [1, 2, 3, 2, 1].reduce((s, w, j) => s + w * H[(k + j - 2 + K) % K], 0) / 9), suma = W.reduce((a, b) => a + b, 0), de = new Int8Array(K).fill(-1);
      for (let f = 0; f < 6; f++) { let p = -1; W.forEach((w, k) => { if (de[k] < 0 && (p < 0 || w > W[p])) p = k; }); if (p < 0 || W[p] < Math.max(suma * .004, n * .00006)) break; de[p] = f; for (const s of [1, -1]) for (let j = 1, antes = W[p]; j < 8; j++) { const k = (p + s * j + K) % K; if (de[k] >= 0 || W[k] > antes * 1.15) break; de[k] = f; antes = W[k]; } }
      for (let f = 0; f < 6; f++) { const L = vivos.filter((_, i) => de[en[i]] === f); if (L.length > n * .0004) for (const q of partir(L, n * .004)) F.push({ g, viva: true, lab: media(q), area: q.length / n }); }
      grises.forEach((L, i) => { if (L.length > n * .002) F.push({ g, gris: i, lab: media(L), area: L.length / n }); });
    });
    // lo que es de la naturaleza sigue siéndolo; lo demás se reparte los papeles por tamaño
    const libres = []; for (const f of F) {
      const h = tono(f.lab) / G, c = color(f.lab), que = CLASES[f.g];
      f.rol = que === "piel" && (!f.viva || (h > 15 && h < 95)) ? "piel" : que === "pelo" ? "pelo" : que === "goma" && !f.viva ? "goma" : que === "madera" && (!f.viva || (h > 30 && h < 100 && c < .32)) ? "madera" : que === "planta" && f.viva && h > 98 && h < 178 ? "planta" : que === "roca" && (!f.viva || (c < .2 && h > 20 && h < 120)) ? "roca" : !f.viva ? (que === "metal" && f.gris ? "metal" : ["oscuro", "medio", "claro"][f.gris]) : null;
      if (!f.rol) libres.push(f);
    }
    const grupos = []; for (const f of libres.sort((a, b) => b.area - a.area)) { const g = grupos.find(g => lejos(tono(g.lab), tono(f.lab)) < 20 * G && Math.abs(g.lab[0] - f.lab[0]) < .2); if (g) { g.L.push(f); g.area += f.area; } else grupos.push({ lab: f.lab, area: f.area, L: [f] }); }
    grupos.sort((a, b) => b.area - a.area); const da = (g, rol) => { for (const f of g.L) f.rol = rol; };
    // casi todo gris: el gris más grande hace de principal, y lo de color, de remate
    const grises = F.filter(f => !f.viva && /^(claro|medio|metal)$/.test(f.rol)).sort((a, b) => b.area - a.area)[0]; let i = 0; if (grises && grises.area > .3 && (!grupos[0] || grupos[0].area < .1)) { grises.rol = "principal"; i = 1; }
    const orden = ["principal", "segundo", "acento", "tercero"]; grupos.forEach((g, k) => { k += i; da(g, orden[k] || (g.lab[0] > .62 ? "acento" : "tercero")); });
    return F.map(({ g, lab, area, rol }) => ({ g, rol, area: Math.round(area * 1e4) / 1e4, lab: lab.map(x => Math.round(x * 1e4) / 1e4) }));
  }

  /* ───── 2. A dónde va cada familia ───── */

  /** Un aspecto inventado: tonos que combinan, con la misma claridad que tenía cada cosa. */
  function alAzar(semilla) {
    const r = azarDe(semilla), h = r() * 360, plan = [[180, 40], [150, 210], [120, 240], [32, 190], [200, 60], [90, 270]][Math.floor(r() * 6)], C = .1 + r() * .09, oscura = r(), pon = (L, c, h) => aHex(deLab(L, c * Math.cos(h * G), c * Math.sin(h * G))), dM = r(), hm = [75, 75, 50, 250, h][Math.floor(r() * 5)];
    const L = oscura < .25 ? .3 + r() * .08 : oscura < .5 ? .72 + r() * .1 : .5 + r() * .12;
    return { nombre: "Al azar", principal: [pon(L, C * (L > .7 ? .8 : 1), h)], segundo: [pon(L > .6 ? .42 + r() * .12 : .66 + r() * .16, C * .95, h + plan[0])], acento: [pon(.74 + r() * .1, .17, h + plan[1])], tercero: [pon(.5 + r() * .2, .12, h + (plan[0] + plan[1]) / 2)], metal: dM < .35 ? null : [pon(.62 + r() * .2, dM < .55 ? .1 : .025, hm)], claro: [pon(.95, .018, h + plan[0])], medio: [pon(.58, .02, h)], oscuro: [pon(.2, .022, h)], madera: [pon(.34 + r() * .3, .05 + r() * .03, 48 + r() * 24)], planta: [pon(.42 + r() * .26, .11, r() < .75 ? 118 + r() * 46 : 40 + r() * 60)], roca: [pon(.45 + r() * .3, .02, r() * 360)], pelo: [pon(.25 + r() * .5, .04 + r() * .08, r() < .6 ? 50 + r() * 30 : r() * 360)] };
  }
  const aspectoDe = a => a && (a.nombre === "azar" ? alAzar(a.semilla) : ASPECTOS[a.nombre]) || null;
  /** Tres colores para enseñar el aspecto en un botón. */
  const muestra = a => { const t = aspectoDe(a); return t ? ["principal", "segundo", "acento"].map(k => t[k][0]) : []; };

  /** Lo que pasa con cada color de la pantalla en un material: una tabla de n×n×n con el color nuevo y cuánto cambian el brillo y el metal. */
  function tabla(F, T, n) {
    const D = F.map(f => { const t = T[f.rol], [L0, a0, b0] = f.lab, base = { L0, u0: a0 / (L0 + .04), v0: b0 / (L0 + .04), gris: Math.hypot(a0, b0) / (L0 + .04) < .1 }; base.peso = base.gris ? .35 : .05; if (!t) return { ...base, igual: true }; const [L, a, b] = deHex(t[0]); return { ...base, L, u: a / (L + .04), v: b / (L + .04), baja: Math.min(1, L / (L0 || 1)), sube: Math.min(1, (1 - L) / (1.001 - L0)), rug: t[1], met: t[2] }; });
    const N = n * n * n, X = new Float32Array(N * 7), w = new Float64Array(D.length); let o = 0;
    for (let ib = 0; ib < n; ib++) for (let ig = 0; ig < n; ig++) for (let ir = 0; ir < n; ir++, o += 7) {
      const q = aLab(ir / (n - 1) * 255, ig / (n - 1) * 255, ib / (n - 1) * 255), [L] = q, u = q[1] / (L + .04), v = q[2] / (L + .04); let s = 0; D.forEach((d, i) => { const e = (u - d.u0) ** 2 + (v - d.v0) ** 2 + d.peso * (L - d.L0) ** 2 + 4e-4; s += w[i] = 1 / (e * e * e); });
      let nL = 0, na = 0, nb = 0, kr = 0, tr = 0, km = 0, tm = 0;
      D.forEach((d, i) => {
        const p = w[i] / s; if (d.igual) { nL += p * L; na += p * q[1]; nb += p * q[2]; return; } const l = lim(d.L + (L - d.L0) * (L < d.L0 ? d.baja : d.sube), 0, 1); let x, y;
        if (d.gris) { x = d.u + (u - d.u0) * .45; y = d.v + (v - d.v0) * .45; }      // sobre lo gris, un poco del color que ya hubiera
        else { const m0 = d.u0 * d.u0 + d.v0 * d.v0, re = (u * d.u0 + v * d.v0) / m0, im = (v * d.u0 - u * d.v0) / m0, r = Math.min(1.35, Math.hypot(re, im)), g = Math.atan2(im, re) * .5; x = r * (d.u * Math.cos(g) - d.v * Math.sin(g)); y = r * (d.u * Math.sin(g) + d.v * Math.cos(g)); }      // el mismo cambio de viveza y la mitad del de tono
        nL += p * l; na += p * x * (l + .04); nb += p * y * (l + .04); if (d.rug !== undefined) { kr += p; tr += p * d.rug; } if (d.met !== undefined) { km += p; tm += p * d.met; }
      });
      const c = deLab(nL, na, nb); X[o] = c[0]; X[o + 1] = c[1]; X[o + 2] = c[2]; X[o + 3] = kr; X[o + 4] = tr * 255; X[o + 5] = km; X[o + 6] = tm * 255;
    }
    return X;
  }

  /** De qué material es cada punto de la textura, con un margen alrededor de cada trozo. 0: nadie lo usa. */
  function mapaDeClases(m, partes) {
    const { uv: U, idx: I, pz, tw, th } = m, e = Math.max(1, Math.ceil(Math.max(tw, th) / 2048)), w = Math.ceil(tw / e), h = Math.ceil(th / e), K = new Uint8Array(w * h), clase = partes.map(claseDe);
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 2, b = I[t + 1] * 2, c = I[t + 2] * 2, k = (clase[pz[I[t]]] || 0) + 1, ax = U[a] * w, ay = U[a + 1] * h, bx = U[b] * w, by = U[b + 1] * h, cx = U[c] * w, cy = U[c + 1] * h; if (K[lim((ay + by + cy) / 3 | 0, 0, h - 1) * w + lim((ax + bx + cx) / 3 | 0, 0, w - 1)] === k) continue;      // las copias comparten trozo
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax), s = area < 0 ? -1 : 1, x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) - 1)), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx) + 1)), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy) - 1)), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by, cy) + 1));
      const L = [[ax, ay, bx, by], [bx, by, cx, cy], [cx, cy, ax, ay]].map(([px, py, qx, qy]) => { const ex = qx - px, ey = qy - py, g = Math.hypot(ex, ey) || 1; return [-ey * s / g, ex * s / g, (ey * px - ex * py) * s / g + .8]; });
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + .5, Y = y + .5; if (L[0][0] * X + L[0][1] * Y + L[0][2] >= 0 && L[1][0] * X + L[1][1] * Y + L[1][2] >= 0 && L[2][0] * X + L[2][1] * Y + L[2][2] >= 0) K[y * w + x] = k; }
    }
    for (let v = 0; v < 3; v++) { const B = K.slice(); for (let y = 0; y < h; y++) for (let x = 0, q = y * w; x < w; x++, q++) if (!B[q]) K[q] = (x && B[q - 1]) || (x < w - 1 && B[q + 1]) || (y && B[q - w]) || (y < h - 1 && B[q + w]) || 0; }
    return { K, w, h, e };
  }

  /** Devuelve { tex, mr } con el aspecto puesto. No toca los del modelo. */
  function aplicar(m, partes, aspecto) {
    const T = aspectoDe(aspecto), F = aspecto.familias || (aspecto.familias = familias(m, partes)); if (!T || !F.length) return { tex: m.tex, mr: m.mr };
    const n = 25, k = (n - 1) / 255, { K, w, h, e } = mapaDeClases(m, partes), tablas = CLASES.map((_, g) => { const L = F.filter(f => f.g === g); return L.length ? tabla(L, T, n) : null; }), tex = m.tex.slice(), mr = m.mr.slice(), { tw, th } = m, mw = m.nw || tw, mh = m.nh || th;
    const n7 = n * 7, nn7 = n * n * 7;
    for (let y = 0, o = 0; y < th; y++) { const fila = (y / e | 0) * w; for (let x = 0; x < tw; x++, o += 4) {
      const c = K[fila + (x / e | 0)]; if (!c) continue; const X = tablas[c - 1]; if (!X) continue; const r = tex[o] * k, g = tex[o + 1] * k, b = tex[o + 2] * k, ir = Math.min(n - 2, r | 0), ig = Math.min(n - 2, g | 0), ib = Math.min(n - 2, b | 0), fr = r - ir, fg = g - ig, fb = b - ib;
      // entre las ocho casillas de alrededor, solo hacen falta cuatro
      const p = ib * nn7 + ig * n7 + ir * 7, u = p + nn7 + n7 + 7; let q1, q2, f1, f2, f3; if (fr >= fg) { if (fg >= fb) { q1 = p + 7; q2 = p + 7 + n7; f1 = fr; f2 = fg; f3 = fb; } else if (fr >= fb) { q1 = p + 7; q2 = p + 7 + nn7; f1 = fr; f2 = fb; f3 = fg; } else { q1 = p + nn7; q2 = p + nn7 + 7; f1 = fb; f2 = fr; f3 = fg; } } else if (fb >= fg) { q1 = p + nn7; q2 = p + nn7 + n7; f1 = fb; f2 = fg; f3 = fr; } else if (fb >= fr) { q1 = p + n7; q2 = p + n7 + nn7; f1 = fg; f2 = fb; f3 = fr; } else { q1 = p + n7; q2 = p + n7 + 7; f1 = fg; f2 = fr; f3 = fb; }
      const A = 1 - f1, B = f1 - f2, C = f2 - f3; tex[o] = X[p] * A + X[q1] * B + X[q2] * C + X[u] * f3; tex[o + 1] = X[p + 1] * A + X[q1 + 1] * B + X[q2 + 1] * C + X[u + 1] * f3; tex[o + 2] = X[p + 2] * A + X[q1 + 2] * B + X[q2 + 2] * C + X[u + 2] * f3;
    } }
    // el brillo y el metal van en su propia textura, que puede ser más pequeña
    if (Object.values(T).some(t => Array.isArray(t) && t.length > 1)) for (let y = 0, o = 0; y < mh; y++) { const ty = Math.min(th - 1, (y + .5) / mh * th | 0); for (let x = 0; x < mw; x++, o += 4) {
      const tx = Math.min(tw - 1, (x + .5) / mw * tw | 0), c = K[(ty / e | 0) * w + (tx / e | 0)], X = c && tablas[c - 1]; if (!X) continue; const s = (ty * tw + tx) * 4, d = m.tex, p = (Math.round(d[s + 2] * k) * n * n + Math.round(d[s + 1] * k) * n + Math.round(d[s] * k)) * 7;
      if (X[p + 3]) mr[o + 1] = mr[o + 1] * (1 - X[p + 3]) + X[p + 4] + (mr[o + 1] - 110) * .12 * X[p + 3]; if (X[p + 5]) mr[o + 2] = mr[o + 2] * (1 - X[p + 5]) + X[p + 6];
    } }
    return { tex, mr };
  }
  return { ASPECTOS, familias, aplicar, muestra };
}
if (typeof module !== "undefined") module.exports = crearAspectos;
