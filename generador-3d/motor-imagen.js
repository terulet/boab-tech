/*
 * Motor de imagen a 3D. Todo el cálculo es propio y corre en el navegador (dentro de un Worker).
 *
 * Entrada:  píxeles de la imagen de frente (y opcionales: espalda y lado) + un «plano» con las
 *           partes del objeto (elipsoides, cápsulas, cajas, tornos, siluetas…).
 * Salida:   malla cerrada con normales, UV y un atlas de textura.
 *
 * Unidades: la caja del objeto mide 1000 en su lado mayor. x a la derecha, y hacia ABAJO (como la
 * imagen), z hacia quien mira. Al final se pasa a y hacia arriba.
 *
 * Va todo dentro de una función para poder convertirla en texto y arrancarla en un Worker.
 */
function crearMotor() {
  "use strict";
  const INF = 1e20;
  const lim = (v, a, b) => v < a ? a : v > b ? b : v;
  const num = (v, d) => Number.isFinite(+v) && v !== null && v !== "" ? +v : d;

  /* ───── 1. Recorte del fondo ───── */

  function colorFondo(px, w, h) {
    const cubos = new Map();
    let total = 0;
    const mira = i => {
      const k = (px[i] >> 4) << 8 | (px[i + 1] >> 4) << 4 | px[i + 2] >> 4;
      const c = cubos.get(k) || [0, 0, 0, 0];
      c[0] += px[i]; c[1] += px[i + 1]; c[2] += px[i + 2]; c[3]++; cubos.set(k, c); total++;
    };
    for (let x = 0; x < w; x++) { mira(x * 4); mira(((h - 1) * w + x) * 4); }
    for (let y = 0; y < h; y++) { mira(y * w * 4); mira((y * w + w - 1) * 4); }
    const orden = [...cubos.values()].sort((a, b) => b[3] - a[3]);
    const paleta = orden.filter(c => c[3] > total * 0.03).slice(0, 8).map(c => [c[0] / c[3], c[1] / c[3], c[2] / c[3]]);
    const cubierto = orden.slice(0, 8).filter(c => c[3] > total * 0.03).reduce((s, c) => s + c[3], 0) / total;
    return { paleta, liso: cubierto > 0.7 };
  }

  /** Máscara 0/1 del objeto. `huecos`: puntos [x,y] en píxeles donde se ve el fondo a través del objeto. */
  function recortar(px, w, h, tolerancia, huecos) {
    const n = w * h, m = new Uint8Array(n).fill(1);
    let transp = 0;
    for (let i = 0; i < n; i++) if (px[i * 4 + 3] < 128) transp++;
    let liso = true;
    if (transp > n * 0.02) {
      for (let i = 0; i < n; i++) m[i] = px[i * 4 + 3] >= 128 ? 1 : 0;
    } else {
      const f = colorFondo(px, w, h);
      liso = f.liso;
      const t2 = tolerancia * tolerancia;
      const esFondo = i => f.paleta.some(c => (px[i * 4] - c[0]) ** 2 + (px[i * 4 + 1] - c[1]) ** 2 + (px[i * 4 + 2] - c[2]) ** 2 < t2);
      const pila = [];
      const echa = i => { if (m[i] && esFondo(i)) { m[i] = 0; pila.push(i); } };
      for (let x = 0; x < w; x++) { echa(x); echa((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { echa(y * w); echa(y * w + w - 1); }
      for (const p of huecos || []) {
        const x = Math.round(p[0]), y = Math.round(p[1]);
        if (x >= 0 && y >= 0 && x < w && y < h) echa(y * w + x);
      }
      while (pila.length) {
        const i = pila.pop(), x = i % w;
        if (x > 0) echa(i - 1);
        if (x < w - 1) echa(i + 1);
        if (i >= w) echa(i - w);
        if (i < n - w) echa(i + w);
      }
    }
    // solo la pieza mayor y las que midan al menos un 1,5 % de ella
    const et = new Int32Array(n), areas = [0];
    for (let s = 0; s < n; s++) {
      if (!m[s] || et[s]) continue;
      const id = areas.length, pila = [s];
      let a = 0; et[s] = id;
      while (pila.length) {
        const i = pila.pop(), x = i % w; a++;
        for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < n && m[j] && !et[j]) { et[j] = id; pila.push(j); }
      }
      areas.push(a);
    }
    const mayor = areas.reduce((a, b) => Math.max(a, b), 0);
    let x0 = w, y0 = h, x1 = -1, y1 = -1, area = 0;
    for (let i = 0; i < n; i++) {
      if (m[i] && areas[et[i]] < mayor * 0.015) m[i] = 0;
      if (m[i]) { const x = i % w, y = (i / w) | 0; area++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    return { m, caja: area ? [x0, y0, x1 + 1, y1 + 1] : null, cubre: area / n, liso };
  }

  /** Elige sola la tolerancia: la del tramo donde el recorte menos cambia al moverla. */
  function autoTolerancia(px, w, h) {
    const T = [8, 13, 18, 24, 30, 37, 45, 54, 64, 76, 90], a = T.map(t => recortar(px, w, h, t)), c = a.map(r => r.cubre);
    let mejor = 36, nota = INF;
    for (let i = 1; i < T.length - 1; i++) {
      if (c[i] < .015 || c[i] > .93) continue;
      const v = (Math.abs(c[i + 1] - c[i]) + Math.abs(c[i] - c[i - 1])) / c[i] + Math.abs(T[i] - 32) * .0006;
      if (v < nota) { nota = v; mejor = T[i]; }
    }
    return mejor;
  }

  /** Distancia al cuadrado al píxel «encendido» más cercano, y cuál es (Felzenszwalb). */
  function distancias(enc, w, h) {
    const d = new Float64Array(w * h), cual = new Int32Array(w * h), L = Math.max(w, h);
    const v = new Int32Array(L), z = new Float64Array(L + 1), f = new Float64Array(L), g = new Int32Array(L);
    for (let i = 0; i < w * h; i++) { d[i] = enc(i) ? 0 : INF; cual[i] = i; }
    const pasa = (ini, paso, n) => {
      for (let q = 0; q < n; q++) { f[q] = d[ini + q * paso]; g[q] = cual[ini + q * paso]; }
      let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let q = 1; q < n; q++) {
        let s;
        do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * (q - r)); } while (s <= z[k] && --k > -1);
        k++; v[k] = q; z[k] = s; z[k + 1] = INF;
      }
      k = 0;
      for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[ini + q * paso] = (q - v[k]) ** 2 + f[v[k]]; cual[ini + q * paso] = g[v[k]]; }
    };
    for (let x = 0; x < w; x++) pasa(x, w, h);
    for (let y = 0; y < h; y++) pasa(y * w, 1, w);
    return { d, cual };
  }

  /** Prepara una vista: distancia con signo al contorno (en unidades) y color extendido fuera de él. */
  function prepararVista(img, tolerancia, huecos, contorno) {
    const { px, w, h } = img;
    let r = recortar(px, w, h, tolerancia, huecos);
    if (contorno && contorno.length > 5 && (!r.liso || r.cubre > 0.93)) {
      const m = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[y * w + x] = distPoligono(contorno, x + .5, y + .5) < 0 ? 1 : 0;
      const copia = new Uint8ClampedArray(px);
      for (let i = 0; i < w * h; i++) copia[i * 4 + 3] = m[i] ? 255 : 0;
      r = recortar(copia, w, h, tolerancia);
    }
    if (!r.caja) throw new Error("No encuentro ningún objeto en la imagen. Baja el recorte del fondo o usa una imagen con el fondo liso.");
    const m = r.m, dentro = distancias(i => !m[i], w, h).d, fuera = distancias(i => m[i], w, h).d;
    let sd = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) sd[i] = m[i] ? .5 - Math.sqrt(dentro[i]) : Math.sqrt(fuera[i]) - .5;
    for (let k = 0; k < 2; k++) sd = suavizar(sd, w, h);           // quita el escalón de los píxeles
    // el borde lleva mezcla con el fondo: el color bueno está 2 píxeles más adentro
    let nucleo = i => m[i] && dentro[i] > 6;
    let hay = false;
    for (let i = 0; i < w * h && !hay; i++) hay = nucleo(i);
    if (!hay) nucleo = i => m[i];
    const { cual } = distancias(nucleo, w, h), color = new Uint8ClampedArray(w * h * 3);
    for (let i = 0; i < w * h; i++) for (let c = 0; c < 3; c++) color[i * 3 + c] = px[cual[i] * 4 + c];
    // con fondo irregular el recorte no es de fiar: las coordenadas se refieren a la imagen entera
    const [x0, y0, x1, y1] = r.liso ? r.caja : [0, 0, w, h], esc = 1000 / Math.max(x1 - x0, y1 - y0);
    return { m, sd, color, w, h, x0, y0, esc, W: (x1 - x0) * esc, H: (y1 - y0) * esc, cubre: r.cubre, liso: r.liso };
  }

  function suavizar(a, w, h) {
    const b = new Float32Array(a.length);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0, n = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const X = x + i, Y = y + j;
        if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const p = (2 - Math.abs(i)) * (2 - Math.abs(j)); s += a[Y * w + X] * p; n += p;
      }
      b[y * w + x] = s / n;
    }
    return b;
  }

  function bilineal(a, w, h, x, y, canales, sal) {
    x = lim(x - .5, 0, w - 1); y = lim(y - .5, 0, h - 1);
    const i = Math.min(x | 0, w - 2 < 0 ? 0 : w - 2), j = Math.min(y | 0, h - 2 < 0 ? 0 : h - 2), u = x - i, v = y - j;
    const p = (j * w + i) * canales, dx = w > 1 ? canales : 0, dy = h > 1 ? w * canales : 0;
    if (canales === 1) return (a[p] * (1 - u) + a[p + dx] * u) * (1 - v) + (a[p + dy] * (1 - u) + a[p + dy + dx] * u) * v;
    for (let c = 0; c < canales; c++) sal[c] = (a[p + c] * (1 - u) + a[p + dx + c] * u) * (1 - v) + (a[p + dy + c] * (1 - u) + a[p + dy + dx + c] * u) * v;
    return sal;
  }
  /** Distancia con signo al contorno de una vista, en unidades (fuera de la imagen sigue creciendo). */
  function sdVista(v, x, y) {
    const X = x / v.esc + v.x0, Y = y / v.esc + v.y0;
    const cx = lim(X, 0, v.w), cy = lim(Y, 0, v.h);
    return (bilineal(v.sd, v.w, v.h, X, Y, 1) + Math.hypot(X - cx, Y - cy)) * v.esc;
  }
  const colorVista = (v, x, y, sal) => bilineal(v.color, v.w, v.h, x / v.esc + v.x0, y / v.esc + v.y0, 3, sal);

  /* ───── 2. Formas: distancia con signo de cada parte ───── */

  function distPoligono(pts, x, y) {
    let d = INF, dentro = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j], ex = xj - xi, ey = yj - yi, wx = x - xi, wy = y - yi;
      const t = lim((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
      d = Math.min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) dentro = !dentro;
    }
    return (dentro ? -1 : 1) * Math.sqrt(d);
  }

  function girador(rot) {
    const [a, b, c] = (Array.isArray(rot) ? rot : [0, 0, num(rot, 0)]).map(g => num(g, 0) * Math.PI / 180);
    if (!a && !b && !c) return null;
    const sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), sc = Math.sin(c), cc = Math.cos(c);
    // inversa de: primero rx (z→y), luego ry (z→x), luego rz (x→y)
    return p => {
      let [x, y, z] = p, t;
      t = x * cc + y * sc; y = -x * sc + y * cc; x = t;
      t = x * cb - z * sb; z = x * sb + z * cb; x = t;
      t = y * ca - z * sa; z = y * sa + z * ca; y = t;
      p[0] = x; p[1] = y; p[2] = z;
    };
  }

  /** Devuelve { d(x,y,z), caja } para una parte del plano, o null si le faltan datos. */
  function forma(p) {
    const v3 = (a, d) => [0, 1, 2].map(i => num(a && a[i], d));
    const q = [0, 0, 0];
    const centrada = (c, alcance, f) => {
      const g = girador(p.rot);
      const R = g ? Math.hypot(...alcance) : 0;
      const e = g ? [R, R, R] : alcance;
      return {
        d: (x, y, z) => { q[0] = x - c[0]; q[1] = y - c[1]; q[2] = z - c[2]; if (g) g(q); return f(q[0], q[1], q[2]); },
        caja: [c[0] - e[0], c[1] - e[1], c[2] - e[2], c[0] + e[0], c[1] + e[1], c[2] + e[2]]
      };
    };
    switch (p.tipo) {
      case "esfera": case "elipsoide": {
        const c = v3(p.c, 0), r = (Array.isArray(p.r) ? v3(p.r, 50) : [p.r, p.r, p.r].map(n => num(n, 50))).map(n => Math.max(4, Math.abs(n)));
        return centrada(c, r, (x, y, z) => {
          const a = x / r[0], b = y / r[1], e = z / r[2], k0 = Math.hypot(a, b, e), k1 = Math.hypot(a / r[0], b / r[1], e / r[2]);
          return k1 < 1e-9 ? -Math.min(...r) : k0 * (k0 - 1) / k1;
        });
      }
      case "caja": {
        const c = v3(p.c, 0), r = v3(p.r, 50).map(n => Math.max(4, Math.abs(n))), o = lim(num(p.redondeo, 8), 0, Math.min(...r));
        return centrada(c, r, (x, y, z) => {
          const a = Math.abs(x) - r[0] + o, b = Math.abs(y) - r[1] + o, e = Math.abs(z) - r[2] + o;
          return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(e, 0)) + Math.min(Math.max(a, b, e), 0) - o;
        });
      }
      case "cilindro": {   // eje vertical antes de girar; r = [radio x, media altura, radio z]
        const c = v3(p.c, 0), r = v3(p.r, 50).map(n => Math.max(4, Math.abs(n))), o = lim(num(p.redondeo, 6), 0, Math.min(...r));
        return centrada(c, r, (x, y, z) => {
          const k = Math.hypot(x / r[0], z / r[2]), a = (k - 1) * Math.min(r[0], r[2]) + o, b = Math.abs(y) - r[1] + o;
          return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - o;
        });
      }
      case "toro": {       // anillo tumbado de cara a quien mira antes de girar
        const c = v3(p.c, 0), R = Math.max(5, num(p.R, 60)), r = Math.max(4, num(p.r, 12));
        return centrada(c, [R + r, R + r, r], (x, y, z) => Math.hypot(Math.hypot(x, y) - R, z) - r);
      }
      case "capsula": {
        const a = v3(p.a, 0), b = v3(p.b, 0), ra = Math.max(4, num(p.ra, num(p.r, 20))), rb = Math.max(4, num(p.rb, ra));
        const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = e[0] ** 2 + e[1] ** 2 + e[2] ** 2 || 1, R = Math.max(ra, rb);
        return {
          d: (x, y, z) => {
            const X = x - a[0], Y = y - a[1], Z = z - a[2], t = lim((X * e[0] + Y * e[1] + Z * e[2]) / l, 0, 1);
            return Math.hypot(X - e[0] * t, Y - e[1] * t, Z - e[2] * t) - ra - (rb - ra) * t;
          },
          caja: [0, 1, 2].map(i => Math.min(a[i], b[i]) - R).concat([0, 1, 2].map(i => Math.max(a[i], b[i]) + R))
        };
      }
      case "torno": {      // perfil [[y, radio], …] girado alrededor de un eje vertical en (x, z)
        const perfil = (p.perfil || []).map(k => [num(k && k[0], NaN), Math.max(0, num(k && k[1], NaN))]).filter(k => k[0] === k[0] && k[1] === k[1]).sort((a, b) => a[0] - b[0]);
        if (perfil.length < 2) return null;
        const c = v3(p.c, 0), aplasta = lim(num(p.aplasta, 1), .1, 3);
        const y0 = perfil[0][0], y1 = perfil[perfil.length - 1][0], R = Math.max(...perfil.map(k => k[1]), 4);
        const poli = [[-1, y0], ...perfil.map(k => [k[1], k[0]]), [-1, y1]], ym = (y0 + y1) / 2;
        if (girador(p.rot)) return centrada([c[0], ym, c[2]], [R, (y1 - y0) / 2, R * aplasta], (x, y, z) => distPoligono(poli, Math.hypot(x, z / aplasta), y + ym));
        return {
          d: (x, y, z) => distPoligono(poli, Math.hypot(x - c[0], (z - c[2]) / aplasta), y),
          caja: [c[0] - R, y0, c[2] - R * aplasta, c[0] + R, y1, c[2] + R * aplasta]
        };
      }
      case "silueta": {    // contorno dibujado sobre la imagen, con grosor
        const pts = (p.puntos || []).map(k => [num(k && k[0], NaN), num(k && k[1], NaN)]).filter(k => k[0] === k[0] && k[1] === k[1]);
        if (pts.length < 3) return null;
        const z0 = num(p.z, 0), g = Math.max(5, num(p.grosor, 40) / 2), ab = lim(num(p.abombado, .5), 0, 1), inc = num(p.inclina, 0) / 100;
        const xs = pts.map(k => k[0]), ys = pts.map(k => k[1]), ym = (Math.min(...ys) + Math.max(...ys)) / 2, al = Math.abs(inc) * (Math.max(...ys) - ym);
        let cx = NaN, cy = NaN, cd = 0;
        return {
          d: (x, y, z) => {
            if (x !== cx || y !== cy) { cd = distPoligono(pts, x, y); cx = x; cy = y; }
            const t = lim(-cd / g, 0, 1), gz = g * (1 - ab + ab * Math.sqrt(t * (2 - t)));
            const a = cd, b = Math.abs(z - z0 - (y - ym) * inc) - gz;
            return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b);
          },
          caja: [Math.min(...xs), Math.min(...ys), z0 - g - al, Math.max(...xs), Math.max(...ys), z0 + g + al]
        };
      }
    }
    return null;
  }

  function leerColor(c) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(c || "").trim());
    return m ? [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)) : null;
  }

  function leerPartes(plano) {
    const sal = [];
    for (const p of (plano && Array.isArray(plano.partes) ? plano.partes : []).slice(0, 80)) {
      if (!p || typeof p !== "object") continue;
      const f = forma(p);
      if (!f || !f.caja.every(Number.isFinite)) continue;
      const base = { fusion: lim(num(p.fusion, 12), 0, 80), resta: p.resta === true, color: leerColor(p.color), detras: p.detras === "igual" ? "igual" : leerColor(p.detras) };
      sal.push({ ...base, ...f });
      if (p.espejo === true) {
        const e = 2 * num(plano.ejeX, 500), c = f.caja;
        const g = forma(p);
        sal.push({ ...base, d: (x, y, z) => g.d(e - x, y, z), caja: [e - c[3], c[1], c[2], e - c[0], c[4], c[5]] });
      }
    }
    return sal;
  }

  /* ───── 3. Volumen ───── */

  /** Resuelve ∇²f = -4 dentro de la silueta: √f da un abombado redondo natural. */
  function abombar(dentro, nx, ny, h) {
    const f = new Float32Array(nx * ny), w = 1.9;
    for (let k = 0; k < 260; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const p = j * nx + i;
      if (dentro[p]) f[p] = Math.max(0, f[p] + w * ((f[p - 1] + f[p + 1] + f[p - nx] + f[p + nx] + 4 * h * h) / 4 - f[p]));
    }
    return f.map(Math.sqrt);
  }

  function volumen(vista, lado, partes, N) {
    const h = 1000 / N, borde = 4, nx = Math.ceil(vista.W / h) + borde * 2, ny = Math.ceil(vista.H / h) + borde * 2;
    const ox = -borde * h, oy = -borde * h;
    const sil = new Float32Array(nx * ny), dentro = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const p = j * nx + i;
      sil[p] = sdVista(vista, ox + i * h, oy + j * h);
      dentro[p] = sil[p] < 0 ? 1 : 0;
    }
    const alto = abombar(dentro, nx, ny, h);
    let maxAlto = 0; for (const a of alto) maxAlto = Math.max(maxAlto, a);
    let z0 = INF, z1 = -INF;
    for (const p of partes) if (!p.resta) { z0 = Math.min(z0, p.caja[2]); z1 = Math.max(z1, p.caja[5]); }
    const conPartes = z1 > z0;
    if (!conPartes) { z0 = -maxAlto * .75; z1 = maxAlto * .75; }
    z0 = Math.max(z0, -1500); z1 = Math.min(z1, 1500);
    const margen = conPartes ? 60 : 0;
    const oz = z0 - margen - borde * h, nz = Math.ceil((z1 - z0 + 2 * margen) / h) + borde * 2, capa = nx * ny;
    const d = new Float32Array(capa * nz), duenyo = new Uint8Array(capa * nz);
    // Desplazamiento de cada columna: ajusta el borde de las partes al borde real de la imagen.
    const mx = new Float32Array(capa), my = new Float32Array(capa), TIRA = 45;

    const esculpe = () => {
    d.fill(1e3); duenyo.fill(0);
    partes.forEach((p, id) => {
      const k = Math.max(p.fusion, .01), m = k + 3 * h + TIRA, c = p.caja;
      const a = [lim(Math.floor((c[0] - m - ox) / h), 0, nx), lim(Math.floor((c[1] - m - oy) / h), 0, ny), lim(Math.floor((c[2] - m - oz) / h), 0, nz)];
      const b = [lim(Math.ceil((c[3] + m - ox) / h) + 1, 0, nx), lim(Math.ceil((c[4] + m - oy) / h) + 1, 0, ny), lim(Math.ceil((c[5] + m - oz) / h) + 1, 0, nz)];
      for (let y = a[1]; y < b[1]; y++) for (let x = a[0]; x < b[0]; x++) {
        if (sil[y * nx + x] > 4 * h) continue;
        for (let z = a[2]; z < b[2]; z++) {
          const q = z * capa + y * nx + x, v = p.d(ox + x * h + mx[y * nx + x], oy + y * h + my[y * nx + x], oz + z * h), u = d[q];
          if (p.resta) { d[q] = Math.max(u, -v); if (-v > u) duenyo[q] = id + 1; continue; }
          if (v < u) duenyo[q] = id + 1;
          const e = lim(.5 + .5 * (u - v) / k, 0, 1);
          d[q] = u * (1 - e) + v * e - k * e * (1 - e);
        }
      }
    });
    };
    /** Lo más cerca que pasa el volumen de cada columna: negativo si la atraviesa. */
    const cerca = () => {
      const m = new Float32Array(capa).fill(1e3);
      for (let z = 0; z < nz; z++) for (let p = 0, q = z * capa; p < capa; p++, q++) if (d[q] < m[p]) m[p] = d[q];
      return m;
    };
    esculpe();
    let cm = cerca();
    if (conPartes) {
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const p = j * nx + i, peso = 1 - Math.abs(sil[p]) / 70;
        if (peso <= 0 || cm[p] > TIRA * 1.5) continue;
        const gx = cm[p + 1] - cm[p - 1], gy = cm[p + nx] - cm[p - nx], g = Math.hypot(gx, gy);
        if (g < h * .3 || g > h * 8) continue;
        const t = lim(cm[p] - sil[p], -TIRA, TIRA) * peso * peso * (3 - 2 * peso) / g;
        mx[p] = -gx * t; my[p] = -gy * t;
      }
      for (const a of [mx, my]) for (let k = 0; k < 3; k++) a.set(suavizar(a, nx, ny));
      esculpe();
      cm = cerca();
    }

    // Zonas de la silueta que ninguna parte cubre: se rellenan con un abombado a la profundidad de alrededor.
    const zc = new Float32Array(capa), fijo = new Uint8Array(capa);
    let media = 0, cubiertas = 0, silueta = 0;
    for (let p = 0; p < capa; p++) {
      if (dentro[p]) silueta++;
      if (!conPartes) continue;
      let a = -1, b = -1;
      for (let z = 0; z < nz; z++) if (d[z * capa + p] < 0) { if (a < 0) a = z; b = z; }
      if (a >= 0) { zc[p] = oz + (a + b) / 2 * h; fijo[p] = 1; if (dentro[p]) { cubiertas++; media += zc[p]; } }
    }
    media = cubiertas ? media / cubiertas : 0;
    for (let p = 0; p < capa; p++) if (!fijo[p]) zc[p] = media;
    if (conPartes) for (let k = 0; k < 200; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const p = j * nx + i;
      if (!fijo[p]) zc[p] = (zc[p - 1] + zc[p + 1] + zc[p - nx] + zc[p + nx]) / 4;
    }
    const factor = conPartes ? .6 : .75, tope = conPartes ? 55 : INF;
    for (let p = 0; p < capa; p++) {
      if (!dentro[p] || (conPartes && fijo[p])) continue;
      if (cm[p] < 30) {   // una rendija junto a una parte: se estira esa parte
        const t = cm[p] + Math.min(alto[p] * .5, 8);
        for (let z = 0; z < nz; z++) d[z * capa + p] -= t;
        continue;
      }
      const g = Math.max(h * 1.2, Math.min(alto[p] * factor, tope));
      for (let z = 0; z < nz; z++) {
        const v = Math.abs(oz + z * h - zc[p]) - g, q = z * capa + p;
        if (v < d[q]) d[q] = v;
      }
    }
    // Profundidad real si hay vista lateral
    let zm = (z0 + z1) / 2, escZ = 1, sdLado = null;
    if (lado) {
      let a = nz, b = 0;
      for (let z = 0; z < nz; z++) for (let p = 0; p < capa; p++) if (d[z * capa + p] < 0 && dentro[p]) { a = Math.min(a, z); b = Math.max(b, z); break; }
      zm = oz + (a + b) / 2 * h;
      const k = vista.H / lado.H, fondo = lado.W * k;
      escZ = fondo / Math.max(h, (b - a) * h);
      // el frente mira a la izquierda en la foto lateral
      sdLado = (y, z) => sdVista(lado, (fondo / 2 - (z - zm) * escZ) / k, y / k) * k;
    }
    // La silueta manda: nada sobresale del contorno de la imagen
    const kr = 1.2 * h;
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) {
      const l = sdLado ? sdLado(oy + y * h, oz + z * h) : -INF;
      for (let x = 0; x < nx; x++) {
        const q = z * capa + y * nx + x;
        let v = Math.max(sil[y * nx + x], l);
        const u = d[q], e = lim(.5 - .5 * (u - v) / kr, 0, 1);
        d[q] = Math.min(u * (1 - e) + v * e + kr * e * (1 - e), 1e3);
      }
    }
    return { d, duenyo, mx, my, nx, ny, nz, h, ox, oy, oz, zm, escZ, cobertura: conPartes ? cubiertas / Math.max(1, silueta) : 0 };
  }

  /* ───── 4. Malla (surface nets) ───── */

  /** Rellena los puntos donde el volumen solo se toca por una arista o una esquina: darían aristas con cuatro caras. */
  function soldarContactos(v) {
    const { d, duenyo, nx, ny, nz, h } = v, capa = nx * ny, n = d.length;
    const caras = [[1, nx], [1, capa], [nx, capa]], esq = [[0, 1 + nx + capa], [1, nx + capa], [nx, 1 + capa], [capa, 1 + nx]];
    const todas = [0, 1, nx, nx + 1, capa, capa + 1, capa + nx, capa + nx + 1];
    const llena = (a, b, de) => { const q = d[a] < d[b] ? a : b; d[q] = -.08 * h; if (!duenyo[q]) duenyo[q] = duenyo[de]; };
    for (let vuelta = 0; vuelta < 30; vuelta++) {
      let cambios = 0;
      for (let q = 0; q < n - capa - nx - 1; q++) {
        const sg = d[q] < 0, far = q + capa + nx + 1;
        if (d[q + 1] < 0 === sg && d[q + nx] < 0 === sg && d[q + capa] < 0 === sg && d[far] < 0 === sg && d[far - 1] < 0 === sg && d[far - nx] < 0 === sg && d[far - capa] < 0 === sg) continue;
        for (const [a, b] of caras) {
          const A = d[q] < 0, B = d[q + a] < 0;
          if (A === B || d[q + b] < 0 !== B || d[q + a + b] < 0 !== A) continue;
          if (A) llena(q + a, q + b, q); else llena(q, q + a + b, q + a);
          cambios++;
        }
        let dentro = 0; for (const e of todas) if (d[q + e] < 0) dentro++;
        if (dentro === 2) for (const [a, b] of esq) if (d[q + a] < 0 && d[q + b] < 0) { const c = a === 0 ? 1 : 0; d[q + c] = -.08 * h; if (!duenyo[q + c]) duenyo[q + c] = duenyo[q + a]; cambios++; }
        if (dentro === 6) for (const [a, b] of esq) if (d[q + a] >= 0 && d[q + b] >= 0) { llena(q + a, q + b, q + (a === 0 ? 1 : 0)); cambios++; }
      }
      if (!cambios) break;
    }
  }

  function mallar(v) {
    const { d, duenyo, nx, ny, nz, h } = v, capa = nx * ny;
    const idx = new Int32Array(capa * nz).fill(-1), pos = [], due = [], tri = [];
    const esq = [0, 1, nx, nx + 1, capa, capa + 1, capa + nx, capa + nx + 1];
    const ar = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      const q = z * capa + y * nx + x;
      let bits = 0;
      for (let c = 0; c < 8; c++) if (d[q + esq[c]] < 0) bits |= 1 << c;
      if (bits === 0 || bits === 255) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [a, b] of ar) {
        if (((bits >> a) & 1) === ((bits >> b) & 1)) continue;
        const va = d[q + esq[a]], t = va / (va - d[q + esq[b]]);
        sx += (a & 1) + ((b & 1) - (a & 1)) * t;
        sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t;
        sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++;
      }
      idx[q] = pos.length / 3;
      pos.push(v.ox + (x + sx / n) * h, v.oy + (y + sy / n) * h, v.oz + (z + sz / n) * h);
      let o = 0, mejor = INF;
      for (let c = 0; c < 8; c++) if (duenyo[q + esq[c]] && d[q + esq[c]] < mejor) { mejor = d[q + esq[c]]; o = duenyo[q + esq[c]]; }
      due.push(o);
    }
    const cara = (a, b, c, e, inv) => { if (inv) tri.push(a, c, b, a, e, c); else tri.push(a, b, c, a, c, e); };
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const q = z * capa + y * nx + x, s = d[q] < 0;
      if (s !== d[q + 1] < 0) cara(idx[q - nx - capa], idx[q - capa], idx[q], idx[q - nx], !s);
      if (s !== d[q + nx] < 0) cara(idx[q - 1 - capa], idx[q - 1], idx[q], idx[q - capa], !s);
      if (s !== d[q + capa] < 0) cara(idx[q - 1 - nx], idx[q - nx], idx[q], idx[q - 1], !s);
    }
    return { pos: Float32Array.from(pos), due: Uint8Array.from(due), tri: Uint32Array.from(tri) };
  }

  /** Quita trocitos sueltos: se queda con las piezas de más del 1 % de la mayor. */
  function limpiar(m) {
    const n = m.pos.length / 3, raiz = Int32Array.from({ length: n }, (_, i) => i);
    const busca = i => { while (raiz[i] !== i) { raiz[i] = raiz[raiz[i]]; i = raiz[i]; } return i; };
    for (let t = 0; t < m.tri.length; t += 3) { const a = busca(m.tri[t]); raiz[busca(m.tri[t + 1])] = a; raiz[busca(m.tri[t + 2])] = busca(a); }
    const cuenta = new Int32Array(n);
    let mayor = 0;
    for (let i = 0; i < n; i++) mayor = Math.max(mayor, ++cuenta[busca(i)]);
    const nuevo = new Int32Array(n).fill(-1), pos = [], due = [], tri = [];
    for (let i = 0; i < n; i++) if (cuenta[busca(i)] > mayor * .01) { nuevo[i] = due.length; due.push(m.due[i]); pos.push(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]); }
    for (let t = 0; t < m.tri.length; t += 3) if (nuevo[m.tri[t]] >= 0) tri.push(nuevo[m.tri[t]], nuevo[m.tri[t + 1]], nuevo[m.tri[t + 2]]);
    return { pos: Float32Array.from(pos), due: Uint8Array.from(due), tri: Uint32Array.from(tri) };
  }

  /** Suavizado de Taubin: alisa sin encoger. */
  function alisar(m, vueltas) {
    const n = m.pos.length / 3, p = m.pos;
    for (let k = 0; k < vueltas * 2; k++) {
      const s = new Float32Array(n * 3), c = new Uint16Array(n), f = k % 2 ? -.53 : .5;
      for (let t = 0; t < m.tri.length; t += 3) for (let e = 0; e < 3; e++) {
        const a = m.tri[t + e], b = m.tri[t + (e + 1) % 3];
        for (let i = 0; i < 3; i++) s[a * 3 + i] += p[b * 3 + i];
        c[a]++;
      }
      for (let i = 0; i < n; i++) if (c[i]) for (let j = 0; j < 3; j++) p[i * 3 + j] += f * (s[i * 3 + j] / c[i] - p[i * 3 + j]);
    }
  }

  function normales(pos, tri) {
    const n = new Float32Array(pos.length);
    for (let t = 0; t < tri.length; t += 3) {
      const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3;
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const k of [a, b, c]) { n[k] += x; n[k + 1] += y; n[k + 2] += z; }
    }
    for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
    return n;
  }

  /** Da parte a los vértices de relleno y devuelve, para cada vértice, las partes que tiene cerca. */
  function vecinos(m, nPartes) {
    const { due, tri } = m;
    if (nPartes) for (let k = 0; k < 60; k++) {
      let cambia = false;
      for (let t = 0; t < tri.length; t++) {
        const a = tri[t], b = tri[t % 3 === 2 ? t - 2 : t + 1];
        if (!due[a] && due[b]) { due[a] = due[b]; cambia = true; } else if (!due[b] && due[a]) { due[b] = due[a]; cambia = true; }
      }
      if (!cambia) break;
    }
    const n = due.length, c = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) c[i * 4] = due[i];
    const mete = (a, id) => { for (let j = 0; j < 4; j++) { if (c[a * 4 + j] === id) return; if (!c[a * 4 + j]) { c[a * 4 + j] = id; return; } } };
    for (let k = 0; k < 2; k++) {
      const v = c.slice();
      for (let t = 0; t < tri.length; t++) { const a = tri[t], b = tri[t % 3 === 2 ? t - 2 : t + 1]; for (let j = 0; j < 4; j++) { if (v[b * 4 + j]) mete(a, v[b * 4 + j]); if (v[a * 4 + j]) mete(b, v[a * 4 + j]); } }
    }
    return c;
  }

  /* ───── 5. Textura: seis proyecciones + paleta para lo que queda tapado ───── */

  // Ya con y hacia arriba. u, v: ejes de la imagen de cada cara; n: hacia dónde mira.
  const CARAS = [
    { n: [0, 0, 1],  u: [1, 0, 0],  v: [0, -1, 0], extra: .22 },
    { n: [0, 0, -1], u: [-1, 0, 0], v: [0, -1, 0], extra: .08 },
    { n: [1, 0, 0],  u: [0, 0, -1], v: [0, -1, 0], extra: 0 },
    { n: [-1, 0, 0], u: [0, 0, 1],  v: [0, -1, 0], extra: 0 },
    { n: [0, 1, 0],  u: [1, 0, 0],  v: [0, 0, 1],  extra: 0 },
    { n: [0, -1, 0], u: [1, 0, 0],  v: [0, 0, -1], extra: 0 }
  ];
  const pe = (a, p, i) => a[0] * p[i] + a[1] * p[i + 1] + a[2] * p[i + 2];

  function texturizar(m, vista, espalda, lado, partes, L, cfg) {
    const { pos, tri, due } = m, nor = normales(pos, tri), nv = pos.length / 3, nt = tri.length / 3;
    const ancho = L * 2, S = L / 2, PAL = 32, altoT = L + S + PAL;
    const zonas = [[0, 0, L], [L, 0, L], [0, L, S], [S, L, S], [L, L, S], [L + S, L, S]];
    const min = [INF, INF, INF], max = [-INF, -INF, -INF];
    for (let i = 0; i < pos.length; i++) { const e = i % 3; min[e] = Math.min(min[e], pos[i]); max[e] = Math.max(max[e], pos[i]); }
    const cen = min.map((a, e) => (a + max[e]) / 2), radio = Math.max(...max.map((a, e) => a - min[e])) / 2 || 1, PAD = 6;
    // coordenadas de cada vértice en cada cara
    const proy = CARAS.map((c, k) => {
      const [zx, zy, T] = zonas[k], e = (T / 2 - PAD) / radio, P = new Float32Array(nv * 3);
      for (let i = 0; i < nv; i++) {
        P[i * 3] = zx + T / 2 + (pe(c.u, pos, i * 3) - pe(c.u, cen, 0)) * e;
        P[i * 3 + 1] = zy + T / 2 + (pe(c.v, pos, i * 3) - pe(c.v, cen, 0)) * e;
        P[i * 3 + 2] = pe(c.n, pos, i * 3);
      }
      return P;
    });
    const prof = new Float32Array(ancho * altoT).fill(-INF), quien = new Int32Array(ancho * altoT).fill(-1);
    const b0 = new Float32Array(ancho * altoT), b1 = new Float32Array(ancho * altoT);
    for (let k = 0; k < 6; k++) {
      const P = proy[k], c = CARAS[k].n;
      for (let t = 0; t < nt; t++) {
        const A = tri[t * 3] * 3, B = tri[t * 3 + 1] * 3, C = tri[t * 3 + 2] * 3;
        const ax = P[A], ay = P[A + 1], bx = P[B], by = P[B + 1], cx = P[C], cy = P[C + 1], ar = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
        if (Math.abs(ar) < 1e-7) continue;
        const mira = (nor[A] + nor[B] + nor[C]) * c[0] + (nor[A + 1] + nor[B + 1] + nor[C + 1]) * c[1] + (nor[A + 2] + nor[B + 2] + nor[C + 2]) * c[2];
        if (mira <= 0) continue;
        const x1 = Math.ceil(Math.max(ax, bx, cx)), y1 = Math.ceil(Math.max(ay, by, cy));
        for (let y = Math.floor(Math.min(ay, by, cy)); y <= y1; y++) for (let x = Math.floor(Math.min(ax, bx, cx)); x <= x1; x++) {
          const X = x + .5, Y = y + .5, w1 = ((X - ax) * (cy - ay) - (cx - ax) * (Y - ay)) / ar, w2 = ((bx - ax) * (Y - ay) - (X - ax) * (by - ay)) / ar, w0 = 1 - w1 - w2;
          if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
          const z = P[A + 2] * w0 + P[B + 2] * w1 + P[C + 2] * w2, q = y * ancho + x;
          if (z > prof[q]) { prof[q] = z; quien[q] = t; b0[q] = w0; b1[q] = w1; }
        }
      }
    }
    const tapado = (k, x, y, z, tol) => {
      const X = lim(Math.floor(x), 0, ancho - 1), Y = lim(Math.floor(y), 0, altoT - 1);
      return prof[Y * ancho + X] > z + tol;
    };
    // color de trasera y lateral de cada vértice, según la parte a la que pertenece
    const H = vista.H, W = vista.W, medio = medioColor(vista), cand = cfg.cand;
    const paleta = [null, ...partes].map(p => ({ liso: (p && p.color) || medio, tras: p && Array.isArray(p.detras) ? p.detras : null }));
    const ids = [], pesos = [];
    const tex = new Uint8ClampedArray(ancho * altoT * 4), im = [0, 0, 0], otro = [0, 0, 0];
    const tolZ = cfg.celda * 2.5, suave = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
    const [f0x, f0y, fT] = zonas[0], fe = (fT / 2 - PAD) / radio;
    for (let y = 0; y < L + S; y++) for (let x = 0; x < ancho; x++) {
      const q = y * ancho + x, t = quien[q];
      if (t < 0) continue;
      const w0 = b0[q], w1 = b1[q], w2 = 1 - w0 - w1, A = tri[t * 3], B = tri[t * 3 + 1], C = tri[t * 3 + 2];
      const mez = (a, n, i) => a[A * n + i] * w0 + a[B * n + i] * w1 + a[C * n + i] * w2;
      const X = mez(pos, 3, 0), Y = mez(pos, 3, 1), Z = mez(pos, 3, 2), nzv = mez(nor, 3, 2), nxv = mez(nor, 3, 0);
      const xi = X + W / 2, yi = H - Y;
      colorVista(vista, xi, yi, im);
      const visible = !tapado(0, f0x + fT / 2 + (X - cen[0]) * fe, f0y + fT / 2 - (Y - cen[1]) * fe, Z, tolZ);
      // ¿de qué parte es este punto? Se decide con la fórmula de cada parte, no con la malla, para que el límite salga limpio
      ids.length = pesos.length = 0;
      for (const V of [A, B, C]) for (let j = 0; j < 4; j++) { const id = cand[V * 4 + j]; if (id && !ids.includes(id)) ids.push(id); }
      if (!ids.length) ids.push(due[A]);
      if (ids.length === 1) pesos.push(1);
      else {
        const zp = Z / cfg.gz + cfg.zm, dx = bilineal(cfg.mx, cfg.nx, cfg.ny, (xi - cfg.ox) / cfg.celda + .5, (yi - cfg.oy) / cfg.celda + .5, 1), dy = bilineal(cfg.my, cfg.nx, cfg.ny, (xi - cfg.ox) / cfg.celda + .5, (yi - cfg.oy) / cfg.celda + .5, 1);
        let mejor = INF, suma = 0;
        for (const id of ids) { const q = partes[id - 1]; let v = q.d(xi + dx, yi + dy, zp); if (q.resta) v = Math.abs(v) < 3 ? -1e4 : 1e5; pesos.push(v); mejor = Math.min(mejor, v); }
        for (let j = 0; j < pesos.length; j++) suma += pesos[j] = Math.max(0, 1 - (pesos[j] - mejor) / 1.5);
        for (let j = 0; j < pesos.length; j++) pesos[j] /= suma;
      }
      // de frente y a la vista: la imagen tal cual. Tapado por delante: color liso de su parte.
      const oculto = !visible && nzv > .15;
      const aFrente = visible ? suave(-.05, .3, nzv) : 0;
      for (let c = 0; c < 3; c++) {
        otro[c] = 0;
        for (let j = 0; j < ids.length; j++) { const e = paleta[ids[j]]; otro[c] += pesos[j] * (oculto ? e.liso[c] : e.tras ? e.tras[c] : im[c]); }
      }
      if (espalda && nzv < 0) {
        const k = espalda.H / H, e = colorVista(espalda, espalda.W / 2 - X * (espalda.W / W), yi * k, [0, 0, 0]), a = suave(0, .3, -nzv);
        for (let c = 0; c < 3; c++) otro[c] += (e[c] - otro[c]) * a;
      }
      if (lado && Math.abs(nxv) > .3) {
        const k = lado.H / H, e = colorVista(lado, lado.W / 2 - (Z - cen[2]) * (lado.W / Math.max(1, max[2] - min[2])), yi * k, [0, 0, 0]), a = suave(.45, .8, Math.abs(nxv));
        for (let c = 0; c < 3; c++) otro[c] += (e[c] - otro[c]) * a;
      }
      for (let c = 0; c < 3; c++) tex[q * 4 + c] = im[c] * aFrente + otro[c] * (1 - aFrente);
      tex[q * 4 + 3] = 255;
    }
    // sangrado: rellena alrededor de cada isla para que no se vean costuras
    for (let k = 0; k < PAD; k++) {
      const pon = [];
      for (let y = 1; y < L + S - 1; y++) for (let x = 1; x < ancho - 1; x++) {
        const q = y * ancho + x;
        if (tex[q * 4 + 3]) continue;
        for (const r of [q - 1, q + 1, q - ancho, q + ancho]) if (tex[r * 4 + 3]) { pon.push(q, r); break; }
      }
      for (let i = 0; i < pon.length; i += 2) for (let c = 0; c < 4; c++) tex[pon[i] * 4 + c] = tex[pon[i + 1] * 4 + c];
    }
    // paleta: un cuadrito por parte
    const nPal = partes.length + 1, cel = Math.max(4, Math.floor(ancho / nPal));
    const cuadro = id => [Math.min(ancho - 3, (id % Math.floor(ancho / cel)) * cel + cel / 2), L + S + PAL / 2];
    for (let id = 0; id < nPal; id++) {
      const c = (id && partes[id - 1].color) || medio, x0 = Math.floor(cuadro(id)[0] - cel / 2);
      for (let y = L + S; y < altoT; y++) for (let x = Math.max(0, x0); x < Math.min(ancho, x0 + cel); x++) { const q = (y * ancho + x) * 4; tex[q] = c[0]; tex[q + 1] = c[1]; tex[q + 2] = c[2]; tex[q + 3] = 255; }
    }
    for (let i = 3; i < tex.length; i += 4) { if (!tex[i]) { tex[i - 3] = medio[0]; tex[i - 2] = medio[1]; tex[i - 1] = medio[2]; } tex[i] = 255; }

    // a cada triángulo, la cara que mejor lo ve; los vértices se duplican en las costuras
    const nuevo = new Map(), oP = [], oN = [], oU = [], oI = new Uint32Array(tri.length);
    for (let t = 0; t < nt; t++) {
      const v = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]];
      let mejor = -1, nota = .12;
      const g = [0, 1, 2].map(e => (nor[v[0] * 3 + e] + nor[v[1] * 3 + e] + nor[v[2] * 3 + e]) / 3);
      for (let k = 0; k < 6; k++) {
        const s = pe(CARAS[k].n, g, 0);
        if (s <= .12 || s + CARAS[k].extra <= nota) continue;
        const P = proy[k], x = (P[v[0] * 3] + P[v[1] * 3] + P[v[2] * 3]) / 3, y = (P[v[0] * 3 + 1] + P[v[1] * 3 + 1] + P[v[2] * 3 + 1]) / 3, z = (P[v[0] * 3 + 2] + P[v[1] * 3 + 2] + P[v[2] * 3 + 2]) / 3;
        if (tapado(k, x, y, z, tolZ)) continue;
        mejor = k; nota = s + CARAS[k].extra;
      }
      const pal = mejor < 0 ? cuadro(due[v[0]]) : null;
      for (let e = 0; e < 3; e++) {
        const i = v[e], clave = i * 512 + (mejor < 0 ? 8 + due[v[0]] : mejor);
        let j = nuevo.get(clave);
        if (j === undefined) {
          j = oP.length / 3; nuevo.set(clave, j);
          oP.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); oN.push(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]);
          const [x, y] = pal || [proy[mejor][i * 3], proy[mejor][i * 3 + 1]];
          oU.push(x / ancho, y / altoT);
        }
        oI[t * 3 + e] = j;
      }
    }
    return { pos: Float32Array.from(oP), nor: Float32Array.from(oN), uv: Float32Array.from(oU), idx: oI, tex, tw: ancho, th: altoT };
  }

  function medioColor(v) {
    let s = [0, 0, 0], n = 0;
    for (let i = 0; i < v.m.length; i += 7) if (v.m[i]) { for (let c = 0; c < 3; c++) s[c] += v.color[i * 3 + c]; n++; }
    return s.map(a => a / (n || 1));
  }

  /** ¿Cada arista tiene exactamente dos caras, una en cada sentido? */
  function cerrada(tri) {
    const m = new Map();
    for (let t = 0; t < tri.length; t += 3) for (let e = 0; e < 3; e++) {
      const a = tri[t + e], b = tri[t + (e + 1) % 3], k = a < b ? a * 67108864 + b : b * 67108864 + a;
      m.set(k, (m.get(k) || 0) + (a < b ? 1 : 1000));
    }
    for (const n of m.values()) if (n !== 1001) return false;
    return true;
  }

  /* ───── Entrada ───── */

  function construir(o) {
    const enPx = (v, pts) => (Array.isArray(pts) ? pts : []).filter(p => Array.isArray(p)).map(p => [num(p[0], -1) / v.esc + v.x0, num(p[1], -1) / v.esc + v.y0]);
    let vista = prepararVista(o.frente, o.tolerancia);
    const plano = o.plano || null;
    if (plano && ((plano.huecos || []).length || (plano.contorno || []).length)) {
      const base = vista;   // el plano se escribió sobre este recorte: se conserva su origen y escala
      vista = { ...prepararVista(o.frente, o.tolerancia, enPx(base, plano.huecos), enPx(base, plano.contorno)), x0: base.x0, y0: base.y0, esc: base.esc, W: base.W, H: base.H };
    }
    const espalda = o.espalda && prepararVista(o.espalda, o.tolerancia), lado = o.lado && prepararVista(o.lado, o.tolerancia);
    const partes = leerPartes(plano), vol = volumen(vista, lado, partes, o.detalle);
    soldarContactos(vol);
    const m = limpiar(mallar(vol));
    if (!m.tri.length) throw new Error("El volumen ha salido vacío. Prueba con otro recorte.");
    alisar(m, 3);
    const cand = vecinos(m, partes.length);
    const p = m.pos, gz = vol.escZ * num(o.grosor, 1);
    for (let i = 0; i < p.length; i += 3) { p[i] -= vista.W / 2; p[i + 1] = vista.H - p[i + 1]; p[i + 2] = (p[i + 2] - vol.zm) * gz; }
    // al dar la vuelta a la y cambia el sentido de los triángulos: se comprueba con el volumen
    let vo = 0;
    for (let t = 0; t < m.tri.length; t += 3) {
      const a = m.tri[t] * 3, b = m.tri[t + 1] * 3, c = m.tri[t + 2] * 3;
      vo += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]);
    }
    if (vo < 0) for (let t = 0; t < m.tri.length; t += 3) { const a = m.tri[t]; m.tri[t] = m.tri[t + 1]; m.tri[t + 1] = a; }
    const s = texturizar(m, vista, espalda, lado, partes, o.textura || 1024, { celda: vol.h, cand, gz, zm: vol.zm, mx: vol.mx, my: vol.my, nx: vol.nx, ny: vol.ny, ox: vol.ox, oy: vol.oy });
    // endereza si la imagen está vista de lado o desde arriba
    const inc = lim(num(plano && plano.inclinacion, 0), -85, 85) * Math.PI / 180, ci = Math.cos(inc), si = Math.sin(inc);
    if (inc) for (const a of [s.pos, s.nor]) for (let i = 0; i < a.length; i += 3) { const y = a[i + 1], z = a[i + 2]; a[i + 1] = y * ci + z * si; a[i + 2] = -y * si + z * ci; }
    const giro = lim(num(plano && plano.giro, 0), -80, 80) * Math.PI / 180, cg = Math.cos(-giro), sg = Math.sin(-giro);
    if (giro) for (const a of [s.pos, s.nor]) for (let i = 0; i < a.length; i += 3) { const x = a[i], z = a[i + 2]; a[i] = x * cg + z * sg; a[i + 2] = -x * sg + z * cg; }
    let xa = INF, xb = -INF; for (let i = 0; i < s.pos.length; i += 3) { xa = Math.min(xa, s.pos[i]); xb = Math.max(xb, s.pos[i]); }
    for (let i = 0; i < s.pos.length; i += 3) s.pos[i] -= (xa + xb) / 2;
    let y0 = INF; for (let i = 1; i < s.pos.length; i += 3) y0 = Math.min(y0, s.pos[i]);
    for (let i = 1; i < s.pos.length; i += 3) s.pos[i] -= y0;
    return { ...s, cerrado: cerrada(m.tri), vertices: m.pos.length / 3, partes: partes.length, cobertura: vol.cobertura, liso: vista.liso, cubre: vista.cubre };
  }

  return { construir, prepararVista, recortar, autoTolerancia };
}
if (typeof module !== "undefined") module.exports = crearMotor;
