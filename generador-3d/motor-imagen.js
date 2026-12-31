/*
 * Motor de imagen a 3D. Todo el cálculo es propio y corre en el navegador (dentro de un Worker).
 *
 * Entrada:  píxeles de la imagen principal, otras tomas del mismo objeto (opuesta, derecha,
 *           izquierda, arriba, abajo: dónde está la cámara respecto a la principal) + un «plano» con las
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
  let MINIMO = 4;      // grosor mínimo de una parte, para que la malla no la pierda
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

  /**
   * Afina un contorno aproximado: aprende los colores de dentro y de fuera y decide la franja dudosa,
   * respetando los bordes de la foto. Devuelve la probabilidad de objeto en pequeño.
   */
  function afinar(px, w, h, poli) {
    const k = Math.min(1, 360 / Math.max(w, h)), W = Math.max(8, Math.round(w * k)), H = Math.max(8, Math.round(h * k)), n = W * H;
    const col = new Float32Array(n * 3), sd = new Float32Array(n), cubo = new Uint16Array(n), pts = poli.map(p => [p[0] * k, p[1] * k]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, q = (Math.min(h - 1, Math.floor((y + .5) / k)) * w + Math.min(w - 1, Math.floor((x + .5) / k))) * 4;
      for (let c = 0; c < 3; c++) col[i * 3 + c] = px[q + c];
      cubo[i] = (px[q] >> 5) << 6 | (px[q + 1] >> 5) << 3 | px[q + 2] >> 5;
      sd[i] = distPoligono(pts, x + .5, y + .5);
    }
    const franja = .03 * Math.max(W, H), hf = new Float32Array(512).fill(.5), hb = new Float32Array(512).fill(.5);
    let nf = 256, nb = 256;
    for (let i = 0; i < n; i++) { if (sd[i] < -franja) { hf[cubo[i]]++; nf++; } else if (sd[i] > franja && sd[i] < franja * 9) { hb[cubo[i]]++; nb++; } }
    const dato = new Float32Array(n), p = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      dato[i] = lim(Math.log(hf[cubo[i]] / nf * nb / hb[cubo[i]]), -2.5, 2.5) * .55 - lim(sd[i] / franja, -4, 4) * 1.1;
      p[i] = 1 / (1 + Math.exp(-dato[i]));
    }
    const peso = (a, b) => Math.exp(-((col[a * 3] - col[b * 3]) ** 2 + (col[a * 3 + 1] - col[b * 3 + 1]) ** 2 + (col[a * 3 + 2] - col[b * 3 + 2]) ** 2) / 900) + .04;
    for (let v = 0; v < 40; v++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (Math.abs(sd[i]) > franja * 3) { p[i] = sd[i] < 0 ? 1 : 0; continue; }
      let s = 0;
      if (x) s += peso(i, i - 1) * (2 * p[i - 1] - 1);
      if (x < W - 1) s += peso(i, i + 1) * (2 * p[i + 1] - 1);
      if (y) s += peso(i, i - W) * (2 * p[i - W] - 1);
      if (y < H - 1) s += peso(i, i + W) * (2 * p[i + W] - 1);
      p[i] = 1 / (1 + Math.exp(-dato[i] - 2.2 * s));
    }
    return { p, W, H };
  }

  /** Prepara una vista: distancia con signo al contorno (en unidades) y color extendido fuera de él. */
  function prepararVista(img, tolerancia, huecos, contorno) {
    const { px, w, h } = img;
    let r = recortar(px, w, h, tolerancia, huecos);
    if (contorno && contorno.length > 5 && (!r.liso || r.cubre > 0.93)) {
      const m = new Uint8Array(w * h), a = afinar(px, w, h, contorno);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[y * w + x] = bilineal(a.p, a.W, a.H, (x + .5) * a.W / w, (y + .5) * a.H / h, 1) > .5 ? 1 : 0;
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
    return { m, sd, color, w, h, x0, y0, esc, W: (x1 - x0) * esc, H: (y1 - y0) * esc, caja: r.caja, cubre: r.cubre, liso: r.liso, hd: img.hd };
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
  const colorVista = (v, x, y, sal) => {
    const X = x / v.esc + v.x0, Y = y / v.esc + v.y0;
    // lejos del borde, la foto a toda resolución
    return v.hd && X > 0 && Y > 0 && X < v.w && Y < v.h && bilineal(v.sd, v.w, v.h, X, Y, 1) < -4 ? bilineal(v.hd.px, v.hd.w, v.hd.h, X * v.hd.w / v.w, Y * v.hd.h / v.h, 4, sal) : bilineal(v.color, v.w, v.h, X, Y, 3, sal);
  };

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

  /** Lo mismo, recordando lo ya medido en una rejilla de 2 unidades: se pregunta millones de veces. */
  function contornoRapido(pts) {
    const P = 2, M = 60, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs) - M, y0 = Math.min(...ys) - M, w = Math.ceil((Math.max(...xs) + M - x0) / P) + 2, h = Math.ceil((Math.max(...ys) + M - y0) / P) + 2;
    if (!(w * h < 4e6)) return (x, y) => distPoligono(pts, x, y);
    const g = new Float32Array(w * h).fill(NaN), en = (i, j) => { const q = j * w + i; let v = g[q]; if (v !== v) v = g[q] = distPoligono(pts, x0 + i * P, y0 + j * P); return v; };
    return (x, y) => {
      // más allá de la rejilla basta con saber que está lejos
      const X = lim((x - x0) / P, 0, w - 1.001), Y = lim((y - y0) / P, 0, h - 1.001), i = X | 0, j = Y | 0, u = X - i, v = Y - j;
      return Math.hypot(x - x0 - X * P, y - y0 - Y * P) + (en(i, j) * (1 - u) + en(i + 1, j) * u) * (1 - v) + (en(i, j + 1) * (1 - u) + en(i + 1, j + 1) * u) * v;
    };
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
      case "tubo": {       // cápsulas encadenadas con curva suave; rz: medio ancho en z (cinta, guardabarros)
        let pts = (p.puntos || []).filter(Array.isArray).map(k => [num(k[0], 0), num(k[1], 0), num(k[2], 0), Math.max(MINIMO, num(k[3], num(p.r, 10)))]);
        if (pts.length < 2) return null;
        if (p.curvo !== false && pts.length > 2) {   // Catmull-Rom
          const q = [], P = i => pts[lim(i, 0, pts.length - 1)];
          for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 4; k++) {
            const t = k / 4, a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2);
            q.push([0, 1, 2, 3].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t * t * t)));
          }
          q.push(pts[pts.length - 1]); pts = q;
        }
        const comba = Array.isArray(p.centro) ? num(p.comba, 0) : 0, C = [num(p.centro && p.centro[0], 0), num(p.centro && p.centro[1], 0)], rz2 = Math.max(1, num(p.rz, 0)) ** 2, zc = num(pts[0][2], 0);
        const mx = Math.max(...pts.map(k => k[3])), ancho = Math.max(0, num(p.rz, 0) - mx), n = pts.length - 1;
        const L = pts.slice(0, n).map((a, i) => { const b = pts[i + 1], e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; return [...a, ...e, b[3] - a[3], e[0] ** 2 + e[1] ** 2 + e[2] ** 2 || 1]; });
        return {
          d: (x, y, z) => {
            let m = INF;
            if (comba && ancho) { const l = Math.hypot(x - C[0], y - C[1]) || 1, k = 1 + comba * Math.min(1.3, (z - zc) ** 2 / rz2) / l; x = C[0] + (x - C[0]) * k; y = C[1] + (y - C[1]) * k; }      // los bordes caen hacia la rueda
            for (const s of L) {
              const X = x - s[0], Y = y - s[1]; let Z = z - s[2];
              const t = lim((X * s[4] + Y * s[5] + (ancho ? 0 : Z * s[6])) / s[8], 0, 1); Z -= s[6] * t;
              if (ancho) Z = Math.max(0, Math.abs(Z) - ancho);
              const v = Math.hypot(X - s[4] * t, Y - s[5] * t, Z) - s[3] - s[7] * t;
              if (v < m) m = v;
            }
            return m;
          },
          caja: [0, 1, 2].map(i => Math.min(...pts.map(k => k[i])) - mx - (i === 2 ? ancho : Math.abs(comba))).concat([0, 1, 2].map(i => Math.max(...pts.map(k => k[i])) + mx + (i === 2 ? ancho : Math.abs(comba))))
        };
      }
      case "cuerpo": {     // secciones [x, y, z, medio alto, medio fondo] a lo largo de x (o de y, con eje:"y": [y, x, z, medio ancho, medio fondo])
        const S = (p.secciones || []).filter(k => Array.isArray(k) && k.length > 4).map(k => k.slice(0, 5).map(v => num(v, 0))).sort((a, b) => a[0] - b[0]);
        if (S.length < 2) return null;
        const vert = p.eje === "y", e = 2 + 6 * lim(num(p.cuadrado, 0), 0, 1), n = S.length, val = [0, 0, 0, 0, 0];
        const pend = (i, j) => i <= 0 || i >= n - 1 ? (S[Math.min(n - 1, i + 1)][j] - S[Math.max(0, i - 1)][j]) / (S[Math.min(n - 1, i + 1)][0] - S[Math.max(0, i - 1)][0] || 1) : (S[i + 1][j] - S[i - 1][j]) / (S[i + 1][0] - S[i - 1][0] || 1);
        const M = S.map((_, i) => [0, 1, 2, 3, 4].map(j => pend(i, j))), a0 = S[0][0], a1 = S[n - 1][0];
        const d = (x, y, z) => {
          const u = lim(x, a0, a1); let i = 0; while (i < n - 2 && u > S[i + 1][0]) i++;
          const A = S[i], B = S[i + 1], w = B[0] - A[0] || 1, t = (u - A[0]) / w, t2 = t * t, t3 = t2 * t;
          for (let j = 1; j < 5; j++) val[j] = (2 * t3 - 3 * t2 + 1) * A[j] + (t3 - 2 * t2 + t) * w * M[i][j] + (3 * t2 - 2 * t3) * B[j] + (t3 - t2) * w * M[i + 1][j];
          const ry = Math.max(MINIMO, val[3]), rz = Math.max(MINIMO, val[4]), Y = Math.abs(y - val[1]) / ry, Z = Math.abs(z - val[2]) / rz;
          const k = e === 2 ? Math.hypot(Y, Z) : Math.pow(Math.pow(Y, e) + Math.pow(Z, e), 1 / e), v = (k - 1) * Math.min(ry, rz), c = Math.max(a0 - x, x - a1);
          return v > 0 && c > 0 ? Math.hypot(v, c) : Math.max(v, c);
        };
        const ex = j => [Math.min(...S.map(k => k[j] - k[j + 2])), Math.max(...S.map(k => k[j] + k[j + 2]))], y = ex(1), z = ex(2);
        return vert ? { d: (X, Y, Z) => d(Y, X, Z), caja: [y[0], a0, z[0], y[1], a1, z[1]] } : { d, caja: [a0, y[0], z[0], a1, y[1], z[1]] };
      }
      case "esfera": case "elipsoide": {
        const c = v3(p.c, 0), r = (Array.isArray(p.r) ? v3(p.r, 50) : [p.r, p.r, p.r].map(n => num(n, 50))).map(n => Math.max(MINIMO, Math.abs(n)));
        return centrada(c, r, (x, y, z) => {
          const a = x / r[0], b = y / r[1], e = z / r[2], k0 = Math.hypot(a, b, e), k1 = Math.hypot(a / r[0], b / r[1], e / r[2]);
          return k1 < 1e-9 ? -Math.min(...r) : k0 * (k0 - 1) / k1;
        });
      }
      case "caja": {
        const c = v3(p.c, 0), r = v3(p.r, 50).map(n => Math.max(MINIMO, Math.abs(n))), o = lim(num(p.redondeo, 8), 0, Math.min(...r));
        return centrada(c, r, (x, y, z) => {
          const a = Math.abs(x) - r[0] + o, b = Math.abs(y) - r[1] + o, e = Math.abs(z) - r[2] + o;
          return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(e, 0)) + Math.min(Math.max(a, b, e), 0) - o;
        });
      }
      case "cilindro": {   // eje vertical antes de girar; r = [radio x, media altura, radio z]
        const c = v3(p.c, 0), r = v3(p.r, 50).map(n => Math.max(MINIMO, Math.abs(n))), o = lim(num(p.redondeo, 6), 0, Math.min(...r));
        return centrada(c, r, (x, y, z) => {
          const k = Math.hypot(x / r[0], z / r[2]), a = (k - 1) * Math.min(r[0], r[2]) + o, b = Math.abs(y) - r[1] + o;
          return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - o;
        });
      }
      case "toro": {       // anillo tumbado de cara a quien mira antes de girar
        const c = v3(p.c, 0), R = Math.max(5, num(p.R, 60)), r = Math.max(MINIMO, num(p.r, 12));
        return centrada(c, [R + r, R + r, r], (x, y, z) => Math.hypot(Math.hypot(x, y) - R, z) - r);
      }
      case "aro": {        // anillo plano, como un disco de freno: R por fuera, r por dentro, grosor en z
        const c = v3(p.c, 0), R = Math.max(8, num(p.R, 60)), r = lim(num(p.r, R * .7), 0, R - 2 * MINIMO), g = Math.max(MINIMO, num(p.grosor, 8) / 2), m = (R + r) / 2, a = (R - r) / 2;
        return centrada(c, [R, R, g], (x, y, z) => { const u = Math.abs(Math.hypot(x, y) - m) - a, v = Math.abs(z) - g; return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0); });
      }
      case "capsula": {
        const a = v3(p.a, 0), b = v3(p.b, 0), ra = Math.max(MINIMO, num(p.ra, num(p.r, 20))), rb = Math.max(MINIMO, num(p.rb, ra));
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
        const perfil = (p.perfil || []).map(k => [num(k && k[0], NaN), Math.max(0, num(k && k[1], NaN))]).filter(k => k[0] === k[0] && k[1] === k[1]), hueco = p.hueco === true && perfil.length > 3;      // hueco: el perfil va por fuera y vuelve por dentro
        if (!hueco) perfil.sort((a, b) => a[0] - b[0]);
        if (perfil.length < 2) return null;
        const c = v3(p.c, 0), aplasta = lim(num(p.aplasta, 1), .1, 3);
        const y0 = Math.min(...perfil.map(k => k[0])), y1 = Math.max(...perfil.map(k => k[0])), R = Math.max(...perfil.map(k => k[1]), 4);
        const lados = perfil.map(k => [k[1] || -1, k[0]]), poli = hueco ? lados : [[-1, y0], ...lados, [-1, y1]], ym = (y0 + y1) / 2, medida = contornoRapido(poli);
        if (girador(p.rot)) return centrada([c[0], ym, c[2]], [R, (y1 - y0) / 2, R * aplasta], (x, y, z) => medida(Math.hypot(x, z / aplasta), y + ym));
        return {
          d: (x, y, z) => medida(Math.hypot(x - c[0], (z - c[2]) / aplasta), y),
          caja: [c[0] - R, y0, c[2] - R * aplasta, c[0] + R, y1, c[2] + R * aplasta]
        };
      }
      case "silueta": {    // contorno dibujado sobre la imagen, con grosor
        const pts = (p.puntos || []).map(k => [num(k && k[0], NaN), num(k && k[1], NaN)]).filter(k => k[0] === k[0] && k[1] === k[1]);
        if (pts.length < 3) return null;
        const z0 = num(p.z, 0), g = Math.max(5, num(p.grosor, 40) / 2), ab = lim(num(p.abombado, .5), 0, 1), inc = num(p.inclina, 0) / 100;
        const xs = pts.map(k => k[0]), ys = pts.map(k => k[1]), ym = (Math.min(...ys) + Math.max(...ys)) / 2, al = Math.abs(inc) * (Math.max(...ys) - ym);
        const medida = contornoRapido(pts);
        let cx = NaN, cy = NaN, cd = 0;
        return {
          d: (x, y, z) => {
            if (x !== cx || y !== cy) { cd = medida(x, y); cx = x; cy = y; }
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
    for (const p of (plano && Array.isArray(plano.partes) ? plano.partes : []).slice(0, 140)) {
      if (!p || typeof p !== "object") continue;
      const una = forma(p);
      if (!una || !una.caja.every(Number.isFinite)) continue;
      const base = { nombre: String(p.nombre || p.tipo).slice(0, 40), material: p.material, movil: typeof p.movil === "string" ? p.movil.trim().slice(0, 40) : "", de: sal.length, unico: p.unico === true, fusion: lim(num(p.fusion, 12), 0, 80), resta: p.resta === true, color: leerColor(p.color), detras: p.detras === "igual" ? "igual" : leerColor(p.detras) };
      // copias: en fila (repite: {n, paso}) o alrededor de un eje paralelo a z (radial: {n, c:[x, y]}) y luego los espejos
      let L = [{ ...una, caja: una.caja }];
      const nr = p.repite ? lim(num(p.repite.n, 1) | 0, 1, 24) : 1, na = p.radial ? lim(num(p.radial.n, 1) | 0, 1, 24) : 1;
      if (nr > 1) L = Array.from({ length: nr }, (_, i) => { const g = forma(p), t = [0, 1, 2].map(e => num(p.repite.paso && p.repite.paso[e], 0) * i); return { d: (x, y, z) => g.d(x - t[0], y - t[1], z - t[2]), caja: una.caja.map((v, e) => v + t[e % 3]) }; });
      else if (na > 1) L = Array.from({ length: na }, (_, i) => {
        const g = forma(p), cx = num(p.radial.c && p.radial.c[0], 0), cy = num(p.radial.c && p.radial.c[1], 0), w = i * 2 * Math.PI / na, c = Math.cos(w), s = Math.sin(w), k = una.caja;
        const E = [[k[0], k[1]], [k[3], k[1]], [k[0], k[4]], [k[3], k[4]]].map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]), X = E.map(e => e[0]), Y = E.map(e => e[1]);
        return { d: (x, y, z) => g.d(cx + (x - cx) * c + (y - cy) * s, cy - (x - cx) * s + (y - cy) * c, z), caja: [Math.min(...X), Math.min(...Y), k[2], Math.max(...X), Math.max(...Y), k[5]] };
      });
      const ex = 2 * num(plano.ejeX, 500), ez = 2 * num(plano.ejeZ, 0), X = p.espejo === true, Z = p.espejoZ === true;
      const enX = k => [ex - k[3], k[1], k[2], ex - k[0], k[4], k[5]], enZ = k => [k[0], k[1], ez - k[5], k[3], k[4], ez - k[2]];
      for (const f of L) {
        if (sal.length > 240) break;
        const copia = (d, caja, espejo = false) => sal.push({ ...base, par: X || Z, espejo, d, caja });
        copia(f.d, f.caja);
        if (X) copia((x, y, z) => f.d(ex - x, y, z), enX(f.caja), true);
        if (Z) copia((x, y, z) => f.d(x, y, ez - z), enZ(f.caja), true);
        if (X && Z) copia((x, y, z) => f.d(ex - x, y, ez - z), enZ(enX(f.caja)));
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

  function volumen(vista, partes, N) {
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
    const zm = (z0 + z1) / 2;
    // La silueta manda: nada sobresale del contorno de la imagen
    const kr = 1.2 * h;
    for (let z = 0; z < nz; z++) {
      for (let p = 0; p < capa; p++) {
        const q = z * capa + p, v = sil[p], u = d[q], e = lim(.5 - .5 * (u - v) / kr, 0, 1);
        d[q] = Math.min(u * (1 - e) + v * e + kr * e * (1 - e), 1e3);
      }
    }
    return { d, duenyo, mx, my, nx, ny, nz, h, ox, oy, oz, zm, cobertura: conPartes ? cubiertas / Math.max(1, silueta) : 0 };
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
  function limpiar(m, parte = .01) {
    const n = m.pos.length / 3, raiz = Int32Array.from({ length: n }, (_, i) => i);
    const busca = i => { while (raiz[i] !== i) { raiz[i] = raiz[raiz[i]]; i = raiz[i]; } return i; };
    for (let t = 0; t < m.tri.length; t += 3) { const a = busca(m.tri[t]); raiz[busca(m.tri[t + 1])] = a; raiz[busca(m.tri[t + 2])] = busca(a); }
    const cuenta = new Int32Array(n);
    let mayor = 0;
    for (let i = 0; i < n; i++) mayor = Math.max(mayor, ++cuenta[busca(i)]);
    const nuevo = new Int32Array(n).fill(-1), pos = [], due = [], tri = [];
    for (let i = 0; i < n; i++) if (cuenta[busca(i)] > mayor * parte) { nuevo[i] = due.length; due.push(m.due[i]); pos.push(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]); }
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

  /** Pinta la malla en las seis caras: qué triángulo se ve en cada píxel y a qué profundidad. */
  function rasterCaras(pos, nor, tri, L, PAL) {
    const nv = pos.length / 3, nt = tri.length / 3;
    const ancho = L * 2, S = L / 2, altoT = L + S + PAL;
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
    return { ancho, S, PAL, altoT, zonas, min, max, cen, radio, PAD, proy, quien, b0, b1, tapado };
  }
  /** Extiende el color alrededor de cada isla para que no se vean costuras. */
  function sangrar(tex, ancho, alto, PAD) {
    for (let k = 0; k < PAD; k++) {
      const pon = [];
      for (let y = 1; y < alto - 1; y++) for (let x = 1; x < ancho - 1; x++) {
        const q = y * ancho + x;
        if (tex[q * 4 + 3]) continue;
        for (const r of [q - 1, q + 1, q - ancho, q + ancho]) if (tex[r * 4 + 3]) { pon.push(q, r); break; }
      }
      for (let i = 0; i < pon.length; i += 2) for (let c = 0; c < 4; c++) tex[pon[i] * 4 + c] = tex[pon[i + 1] * 4 + c];
    }
  }

  function texturizar(m, vista, partes, L, cfg) {
    const { pos, tri, due } = m, nor = normales(pos, tri), nv = pos.length / 3, nt = tri.length / 3;
    const { ancho, S, zonas, min, max, cen, radio, PAD, proy, quien, b0, b1, tapado } = rasterCaras(pos, nor, tri, L, 0);
    // color de trasera y lateral de cada vértice, según la parte a la que pertenece
    const H = vista.H, W = vista.W, medio = medioColor(vista), cand = cfg.cand;
    const paleta = [null, ...partes].map(p => ({ liso: (p && p.color) || medio, tras: p && Array.isArray(p.detras) ? p.detras : null }));
    const ids = [], pesos = [];
    const im = [0, 0, 0], otro = [0, 0, 0];
    const tolZ = cfg.celda * 2.5, suave = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
    const [f0x, f0y, fT] = zonas[0], fe = (fT / 2 - PAD) / radio;
    const pinta = (t, w0, w1, tex, o) => {
      const w2 = 1 - w0 - w1, A = tri[t * 3], B = tri[t * 3 + 1], C = tri[t * 3 + 2];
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
      for (let c = 0; c < 3; c++) tex[o + c] = im[c] * aFrente + otro[c] * (1 - aFrente);
      tex[o + 3] = 255;
    };
    return atlas({ pos, nor, tri }, { ancho, zonas, proy, quien, b0, b1, tapado, PAD }, L, cfg.celda, medio, pinta);
  }

  /** Atlas: seis caras, y los triángulos que ninguna ve bien, cada uno en su media celda. pinta(triángulo, w0, w1, textura, sitio) da el color. */
  function atlas({ pos, nor, tri }, { ancho, proy, quien, b0, b1, tapado, PAD }, L, h, medio, pinta) {
    const nt = tri.length / 3, S = L / 2, cara = new Int8Array(nt).fill(-1);
    let sueltos = 0;
    for (let T = 0; T < nt; T++) {
      const v = [tri[T * 3], tri[T * 3 + 1], tri[T * 3 + 2]], g = [0, 1, 2].map(e => (nor[v[0] * 3 + e] + nor[v[1] * 3 + e] + nor[v[2] * 3 + e]) / 3); let nota = .3;
      for (let k = 0; k < 6; k++) {
        const s = pe(CARAS[k].n, g, 0); if (s <= .3 || s + CARAS[k].extra * .5 <= nota) continue;
        const P = proy[k], me = e => (P[v[0] * 3 + e] + P[v[1] * 3 + e] + P[v[2] * 3 + e]) / 3;
        if (tapado(k, me(0), me(1), me(2), h * .8) || v.some(i => tapado(k, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], h * 1.5))) continue;
        cara[T] = k; nota = s + CARAS[k].extra * .5;
      }
      if (cara[T] < 0) sueltos++;
    }
    const CEL = 10, cols = Math.floor(ancho / CEL), y0 = L + S, alto = y0 + Math.ceil(sueltos / 2 / cols) * CEL + 2, tex = new Uint8ClampedArray(ancho * alto * 4);
    for (let q = 0; q < ancho * y0; q++) if (quien[q] >= 0) pinta(quien[q], b0[q], b1[q], tex, q * 4);
    sangrar(tex, ancho, y0, PAD);
    const nuevo = new Map(), oP = [], oN = [], oU = [], oI = new Uint32Array(tri.length);
    const mete = (i, x, y) => { oP.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); oN.push(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); oU.push(x / ancho, y / alto); return oP.length / 3 - 1; };
    for (let T = 0, n = 0; T < nt; T++) {
      if (cara[T] < 0) {
        const c = n >> 1, dos = n & 1, X = (c % cols) * CEL, Y = y0 + Math.floor(c / cols) * CEL, E = dos ? [[9, 9], [3, 9], [9, 3]] : [[1, 1], [7, 1], [1, 7]]; n++;
        for (let y = 0; y < CEL; y++) for (let x = 0; x < CEL; x++) {
          if ((x + y >= CEL - 1) !== !!dos) continue;
          let u = dos ? (9 - x - .5) / 6 : (x - .5) / 6, w = dos ? (9 - y - .5) / 6 : (y - .5) / 6; u = Math.max(0, u); w = Math.max(0, w); if (u + w > 1) { const s = u + w; u /= s; w /= s; }
          pinta(T, 1 - u - w, u, tex, ((Y + y) * ancho + X + x) * 4);
        }
        for (let e = 0; e < 3; e++) oI[T * 3 + e] = mete(tri[T * 3 + e], X + E[e][0], Y + E[e][1]);
      } else for (let e = 0; e < 3; e++) {
        const i = tri[T * 3 + e], k = cara[T], clave = i * 8 + k; let j = nuevo.get(clave);
        if (j === undefined) nuevo.set(clave, j = mete(i, proy[k][i * 3], proy[k][i * 3 + 1]));
        oI[T * 3 + e] = j;
      }
    }
    for (let i = 3; i < tex.length; i += 4) { if (!tex[i]) for (let c = 0; c < 3; c++) tex[i - 3 + c] = medio[c]; tex[i] = 255; }
    return { pos: Float32Array.from(oP), nor: Float32Array.from(oN), uv: Float32Array.from(oU), idx: oI, tex, tw: ancho, th: alto };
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

  /* ───── Malla ligera y mapas para juegos ───── */

  /** Reduce triángulos (error cuadrático) sin abrir la malla ni mezclar piezas de distinto material. */
  function simplificar(m, objetivo) {
    const nv = m.pos.length / 3, nt = m.tri.length / 3; if (!(objetivo > 0) || nt <= objetivo) return m;
    const P = Float64Array.from(m.pos), T = Int32Array.from(m.tri), vivo = new Uint8Array(nt).fill(1), Q = new Float64Array(nv * 10), ver = new Int32Array(nv), de = Array.from({ length: nv }, () => []);
    const suma = (v, a, b, c, d, w) => { const q = v * 10; Q[q] += a * a * w; Q[q + 1] += a * b * w; Q[q + 2] += a * c * w; Q[q + 3] += a * d * w; Q[q + 4] += b * b * w; Q[q + 5] += b * c * w; Q[q + 6] += b * d * w; Q[q + 7] += c * c * w; Q[q + 8] += c * d * w; Q[q + 9] += d * d * w; };
    const N = [0, 0, 0], norma = (a, b, c) => {
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      N[0] = uy * vz - uz * vy; N[1] = uz * vx - ux * vz; N[2] = ux * vy - uy * vx; return Math.hypot(N[0], N[1], N[2]);
    };
    for (let t = 0; t < nt; t++) {
      const v = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]], l = norma(v[0] * 3, v[1] * 3, v[2] * 3);
      for (const i of v) de[i].push(t);
      if (l < 1e-12) continue;
      const a = N[0] / l, b = N[1] / l, c = N[2] / l, d = -(a * P[v[0] * 3] + b * P[v[0] * 3 + 1] + c * P[v[0] * 3 + 2]);
      for (const i of v) suma(i, a, b, c, d, l);
      // borde entre dos piezas: un plano perpendicular que lo sujeta en su sitio
      for (let e = 0; e < 3; e++) { const i = v[e], j = v[(e + 1) % 3]; if (m.due[i] === m.due[j]) continue; const k = m.due[i] === m.due[v[(e + 2) % 3]] ? j : i; Q[k * 10 + 0] += l * .02; Q[k * 10 + 4] += l * .02; Q[k * 10 + 7] += l * .02; Q[k * 10 + 3] -= l * .02 * P[k * 3]; Q[k * 10 + 6] -= l * .02 * P[k * 3 + 1]; Q[k * 10 + 8] -= l * .02 * P[k * 3 + 2]; Q[k * 10 + 9] += l * .02 * (P[k * 3] ** 2 + P[k * 3 + 1] ** 2 + P[k * 3 + 2] ** 2); }
    }
    // montículo de aristas
    let H = [];
    const sube = i => { const x = H[i]; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= x[0]) break; H[i] = H[p]; i = p; } H[i] = x; };
    const baja = i => { const x = H[i], n = H.length; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= x[0]) break; H[i] = H[c]; i = c; } H[i] = x; };
    const q = new Float64Array(10), sitio = [0, 0, 0];
    const err = (x, y, z) => q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9];
    const optimo = (a, b) => {
      for (let i = 0; i < 10; i++) q[i] = Q[a * 10 + i] + Q[b * 10 + i];
      const A = a * 3, B = b * 3, mx = (P[A] + P[B]) / 2, my = (P[A + 1] + P[B + 1]) / 2, mz = (P[A + 2] + P[B + 2]) / 2, L = Math.hypot(P[A] - P[B], P[A + 1] - P[B + 1], P[A + 2] - P[B + 2]);
      const c0 = q[4] * q[7] - q[5] * q[5], c1 = q[2] * q[5] - q[1] * q[7], c2 = q[1] * q[5] - q[2] * q[4], D = q[0] * c0 + q[1] * c1 + q[2] * c2, S = q[0] + q[4] + q[7];
      if (Math.abs(D) > 1e-4 * S * S * S) {
        const x = -(c0 * q[3] + c1 * q[6] + c2 * q[8]) / D, y = -(c1 * q[3] + (q[0] * q[7] - q[2] * q[2]) * q[6] + (q[1] * q[2] - q[0] * q[5]) * q[8]) / D, z = -(c2 * q[3] + (q[1] * q[2] - q[0] * q[5]) * q[6] + (q[0] * q[4] - q[1] * q[1]) * q[8]) / D;
        if (Math.hypot(x - mx, y - my, z - mz) < L * 1.5) { sitio[0] = x; sitio[1] = y; sitio[2] = z; return Math.max(0, err(x, y, z)) + L * L * 1e-3; }
      }
      let mejor = INF;
      for (const [x, y, z] of [[mx, my, mz], [P[A], P[A + 1], P[A + 2]], [P[B], P[B + 1], P[B + 2]]]) { const e = err(x, y, z); if (e < mejor) { mejor = e; sitio[0] = x; sitio[1] = y; sitio[2] = z; } }
      return Math.max(0, mejor) + L * L * 1e-3;
    };
    const mete = (a, b) => { H.push([optimo(a, b), a, b, ver[a], ver[b]]); sube(H.length - 1); };
    for (let t = 0; t < nt; t++) for (let e = 0; e < 3; e++) { const a = T[t * 3 + e], b = T[t * 3 + (e + 1) % 3]; if (a < b) mete(a, b); }
    const vecinosDe = v => { const s = new Set(); for (const t of de[v]) if (vivo[t]) for (let e = 0; e < 3; e++) if (T[t * 3 + e] !== v) s.add(T[t * 3 + e]); return s; };
    let quedan = nt;
    while (quedan > objetivo && H.length) {
      const [, a, b, va, vb] = H[0], fin = H.pop(); if (H.length) { H[0] = fin; baja(0); }
      if (ver[a] !== va || ver[b] !== vb) continue;
      const na = vecinosDe(a), nb = vecinosDe(b); let comunes = 0; for (const x of na) if (nb.has(x)) comunes++;
      if (comunes !== 2 || na.size + nb.size > 40) continue;      // así la malla sigue cerrada
      optimo(a, b); const [x, y, z] = sitio, viejoA = [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]], viejoB = [P[b * 3], P[b * 3 + 1], P[b * 3 + 2]];
      // ningún triángulo puede darse la vuelta
      let mal = false; const antes = [], T2 = [];
      for (const v of [a, b]) for (const t of de[v]) { if (!vivo[t]) continue; const k = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]]; if (k.includes(a) && k.includes(b)) continue; const l = norma(k[0] * 3, k[1] * 3, k[2] * 3); antes.push([N[0] / (l || 1), N[1] / (l || 1), N[2] / (l || 1), l]); T2.push(k); }
      for (const v of [a, b]) { P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z; }
      for (let i = 0; i < T2.length && !mal; i++) { const k = T2[i], l = norma(k[0] * 3, k[1] * 3, k[2] * 3), o = antes[i]; if (l < 1e-9 || (o[3] > 1e-9 && (N[0] * o[0] + N[1] * o[1] + N[2] * o[2]) / l < .25)) mal = true; }
      if (mal) { for (let e = 0; e < 3; e++) { P[a * 3 + e] = viejoA[e]; P[b * 3 + e] = viejoB[e]; } continue; }
      for (const t of de[b]) { if (!vivo[t]) continue; if (T[t * 3] === a || T[t * 3 + 1] === a || T[t * 3 + 2] === a) { vivo[t] = 0; quedan--; continue; } for (let e = 0; e < 3; e++) if (T[t * 3 + e] === b) T[t * 3 + e] = a; de[a].push(t); }
      de[a] = de[a].filter(t => vivo[t]); de[b] = [];
      for (let i = 0; i < 10; i++) Q[a * 10 + i] += Q[b * 10 + i];
      ver[a]++; ver[b]++;
      for (const n of vecinosDe(a)) mete(a, n);
    }
    const nuevo = new Int32Array(nv).fill(-1), pos = [], due = [], tri = [];
    for (let t = 0; t < nt; t++) if (vivo[t]) for (let e = 0; e < 3; e++) { const v = T[t * 3 + e]; if (nuevo[v] < 0) { nuevo[v] = due.length; due.push(m.due[v]); pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); } tri.push(nuevo[v]); }
    return { pos: Float32Array.from(pos), due: Uint8Array.from(due), tri: Uint32Array.from(tri) };
  }

  // material → [metal, rugosidad]
  const MATERIALES = { pintura: [0, .28], metal: [1, .32], cromo: [1, .12], goma: [0, .9], plastico: [0, .5], cristal: [0, .06], cuero: [0, .6], tela: [0, .95], madera: [0, .7], piedra: [0, .92], piel: [0, .6], ceramica: [0, .2], pelo: [0, .8] };
  const materialDe = p => MATERIALES[String(p && p.material || "").normalize("NFD").replace(/[^a-z]/gi, "").toLowerCase()] || [0, .65];

  /** Pasa a texturas lo que la malla ligera ya no tiene (relieve) y el material de cada pieza. */
  function hornear(s, alta, partes, h) {
    const { tw, th } = s, nn = normales(alta.pos, alta.tri), min = [INF, INF, INF], max = [-INF, -INF, -INF];
    for (let i = 0; i < alta.pos.length; i++) { min[i % 3] = Math.min(min[i % 3], alta.pos[i]); max[i % 3] = Math.max(max[i % 3], alta.pos[i]); }
    const g = [0, 1, 2].map(e => Math.ceil((max[e] - min[e]) / h) + 3), donde = new Int32Array(g[0] * g[1] * g[2]).fill(-1), nx = [], quien = [];
    for (let i = 0; i < alta.pos.length; i += 3) {
      const c = [0, 1, 2].map(e => Math.floor((alta.pos[i + e] - min[e]) / h) + 1), q = (c[2] * g[1] + c[1]) * g[0] + c[0]; let k = donde[q];
      if (k < 0) { k = donde[q] = quien.length; quien.push(alta.due[i / 3]); nx.push(0, 0, 0); }
      nx[k * 3] += nn[i]; nx[k * 3 + 1] += nn[i + 1]; nx[k * 3 + 2] += nn[i + 2];
    }
    const nrm = new Uint8ClampedArray(tw * th * 4), mr = new Uint8ClampedArray(tw * th * 4), n = s.pos.length / 3, tan = new Float32Array(n * 4), bit = new Float32Array(n * 3), mat = [[0, .65], ...partes.map(materialDe)];
    const cu = i => [s.uv[i * 2] * tw, s.uv[i * 2 + 1] * th], pp = (i, e) => s.pos[i * 3 + e];
    for (let t = 0; t < s.idx.length; t += 3) {
      const [a, b, c] = [s.idx[t], s.idx[t + 1], s.idx[t + 2]], A = cu(a), B = cu(b), C = cu(c), x1 = B[0] - A[0], y1 = B[1] - A[1], x2 = C[0] - A[0], y2 = C[1] - A[1], D = x1 * y2 - x2 * y1; if (Math.abs(D) < 1e-6) continue;
      for (let e = 0; e < 3; e++) { const u = pp(b, e) - pp(a, e), v = pp(c, e) - pp(a, e), T = (u * y2 - v * y1) / D, W = -(v * x1 - u * x2) / D; for (const i of [a, b, c]) { tan[i * 4 + e] += T; bit[i * 3 + e] += W; } }
    }
    for (let i = 0; i < n; i++) {
      const N = [s.nor[i * 3], s.nor[i * 3 + 1], s.nor[i * 3 + 2]]; let T = [tan[i * 4], tan[i * 4 + 1], tan[i * 4 + 2]]; const d = N[0] * T[0] + N[1] * T[1] + N[2] * T[2]; T = T.map((x, e) => x - N[e] * d);
      let l = Math.hypot(...T); if (l < 1e-6) { T = Math.abs(N[0]) < .8 ? [1 - N[0] * N[0], -N[0] * N[1], -N[0] * N[2]] : [-N[1] * N[0], 1 - N[1] * N[1], -N[1] * N[2]]; l = Math.hypot(...T) || 1; }
      T = T.map(x => x / l); const X = [N[1] * T[2] - N[2] * T[1], N[2] * T[0] - N[0] * T[2], N[0] * T[1] - N[1] * T[0]];
      tan.set(T, i * 4); tan[i * 4 + 3] = X[0] * bit[i * 3] + X[1] * bit[i * 3 + 1] + X[2] * bit[i * 3 + 2] < 0 ? -1 : 1;
    }
    for (let t = 0; t < s.idx.length; t += 3) {
      const v = [s.idx[t], s.idx[t + 1], s.idx[t + 2]], [A, B, C] = v.map(cu), D = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (Math.abs(D) < 1e-6) continue;
      const suelto = Math.abs(D) < 40.01 && Math.abs(Math.abs(D) - 36) < .01, E = suelto ? .34 : .02;      // las celdas sueltas llevan su propio margen
      for (let y = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1])) - 1); y <= Math.min(th - 1, Math.ceil(Math.max(A[1], B[1], C[1]))); y++) for (let x = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0])) - 1); x <= Math.min(tw - 1, Math.ceil(Math.max(A[0], B[0], C[0]))); x++) {
        const X = x + .5 - A[0], Y = y + .5 - A[1]; let w1 = (X * (C[1] - A[1]) - (C[0] - A[0]) * Y) / D, w2 = ((B[0] - A[0]) * Y - X * (B[1] - A[1])) / D, w0 = 1 - w1 - w2; if (w0 < -E || w1 < -E || w2 < -E) continue;
        const o = (y * tw + x) * 4; if (suelto && nrm[o + 3] && Math.min(w0, w1, w2) < 0) continue;
        const me = (a, k, e) => a[v[0] * k + e] * w0 + a[v[1] * k + e] * w1 + a[v[2] * k + e] * w2, N = [me(s.nor, 3, 0), me(s.nor, 3, 1), me(s.nor, 3, 2)], l = Math.hypot(...N) || 1; N[0] /= l; N[1] /= l; N[2] /= l;
        // media de las normales finas de alrededor
        const f = [0, 1, 2].map(e => (me(s.pos, 3, e) - min[e]) / h + .5), k = f.map(Math.floor), u = f.map((q, e) => q - k[e]); let sx = 0, sy = 0, sz = 0, mw = 0, id = 0;
        for (let q = 0; q < 8; q++) {
          const i = k[0] + (q & 1), j = k[1] + (q >> 1 & 1), z = k[2] + (q >> 2); if (i < 0 || j < 0 || z < 0 || i >= g[0] || j >= g[1] || z >= g[2]) continue;
          const c = donde[(z * g[1] + j) * g[0] + i]; if (c < 0) continue; const p = (q & 1 ? u[0] : 1 - u[0]) * (q & 2 ? u[1] : 1 - u[1]) * (q & 4 ? u[2] : 1 - u[2]);
          const cx = nx[c * 3], cy = nx[c * 3 + 1], cz = nx[c * 3 + 2]; if (cx * N[0] + cy * N[1] + cz * N[2] <= 0) continue; sx += cx * p; sy += cy * p; sz += cz * p; if (p > mw) { mw = p; id = quien[c]; }
        }
        let L = Math.hypot(sx, sy, sz); if (L < 1e-6) { sx = N[0]; sy = N[1]; sz = N[2]; L = 1; }
        const T = [me(tan, 4, 0), me(tan, 4, 1), me(tan, 4, 2)], w = tan[v[0] * 4 + 3], Bx = (N[1] * T[2] - N[2] * T[1]) * w, By = (N[2] * T[0] - N[0] * T[2]) * w, Bz = (N[0] * T[1] - N[1] * T[0]) * w, tl = Math.hypot(...T) || 1;
        nrm[o] = 127.5 + 127.5 * (sx * T[0] + sy * T[1] + sz * T[2]) / L / tl; nrm[o + 1] = 127.5 + 127.5 * (sx * Bx + sy * By + sz * Bz) / L / tl; nrm[o + 2] = 127.5 + 127.5 * Math.max(.1, (sx * N[0] + sy * N[1] + sz * N[2]) / L); nrm[o + 3] = 255;
        const M = mat[id] || mat[0]; mr[o] = 255; mr[o + 1] = M[1] * 255; mr[o + 2] = M[0] * 255; mr[o + 3] = 255;
      }
    }
    sangrar(nrm, tw, th, 4); sangrar(mr, tw, th, 4);
    for (let i = 0; i < nrm.length; i += 4) { if (!nrm[i + 3]) { nrm[i] = nrm[i + 1] = 128; nrm[i + 2] = nrm[i + 3] = 255; } if (!mr[i + 3]) { mr[i] = mr[i + 3] = 255; mr[i + 1] = 166; mr[i + 2] = 0; } }
    return Object.assign(s, { nrm, mr, tan });
  }

  /* ───── 6. Varias fotos desde cualquier sitio: el objeto en sus propios ejes y una cámara por foto ───── */

  /** Cámara: giro, alza, ladeo, escala, posición y perspectiva. Proyecta un punto [x, y hacia abajo, z] del objeto. */
  function proyector(q, C, cu, cv) {
    const [a, b, c, s, tx, ty, k] = q, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    const R = [cc * ca - sc * sb * sa, -sc * cb, cc * sa + sc * sb * ca, sc * ca + cc * sb * sa, cc * cb, sc * sa - cc * sb * ca, -cb * sa, sb, cb * ca];
    const f = (x, y, z, sal) => {
      const X = x - C[0], Y = C[1] - y, Z = z - C[2], p = R[0] * X + R[1] * Y + R[2] * Z, r = R[3] * X + R[4] * Y + R[5] * Z, w = R[6] * X + R[7] * Y + R[8] * Z, e = s / Math.max(.15, 1 - k * w);
      sal[0] = cu + (p + tx) * e; sal[1] = cv - (r + ty) * e; sal[2] = w; sal[3] = p + tx; sal[4] = r + ty;
      return sal;
    };
    return { f, R, s, k, q };
  }
  function resolver(A, b) {      // Gauss con pivote
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
      [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
      const d = A[i][i] || 1e-12;
      for (let j = i + 1; j < n; j++) { const m = A[j][i] / d; if (m) { for (let k = i; k < n; k++) A[j][k] -= m * A[i][k]; b[j] -= m * b[i]; } }
    }
    for (let i = n - 1; i >= 0; i--) { for (let k = i + 1; k < n; k++) b[i] -= A[i][k] * b[k]; b[i] /= A[i][i] || 1e-12; }
    return b;
  }
  /** Mínimos cuadrados robustos. pares: [[x, y, z, u, v], …] */
  function buscarCamara(pares, C, cu, cv, inicio) {
    const paso = [1e-4, 1e-4, 1e-4, 1e-4, .05, .05, 1e-7], t = [0, 0, 0, 0, 0], sig = 14;
    const err = q => {
      const P = proyector(q, C, cu, cv), e = []; let c = 0;
      for (const p of pares) { P.f(p[0], p[1], p[2], t); const a = t[0] - p[3], b = t[1] - p[4], d = Math.hypot(a, b), w = d > sig ? Math.sqrt(sig / d) : 1; e.push(a * w, b * w); c += d > sig ? sig * (2 * d - sig) : d * d; }
      e.push(q[2] * 60, (q[6] - 3e-4) * 2e4); return [e, c + (q[2] * 60) ** 2 + ((q[6] - 3e-4) * 2e4) ** 2];
    };
    const ajusta = (q, vueltas) => {
      let [e, c] = err(q), l = 1e-2;
      for (let v = 0; v < vueltas; v++) {
        const J = q.map((_, i) => { const r = q.slice(); r[i] += paso[i]; const [f] = err(r); return f.map((x, j) => (x - e[j]) / paso[i]); });
        const A = J.map(a => J.map(b => a.reduce((s, x, j) => s + x * b[j], 0))), g = J.map(a => -a.reduce((s, x, j) => s + x * e[j], 0));
        A.forEach((f, i) => { f[i] *= 1 + l; f[i] += 1e-12; });
        const d = resolver(A, g), r = q.map((x, i) => x + d[i]);
        r[3] = lim(r[3], .02, 10); r[6] = lim(r[6], 0, 1.1e-3); r[1] = lim(r[1], -1.5, 1.5);
        const [e2, c2] = err(r);
        if (c2 < c) { const poco = c - c2 < 1e-6 * c; q = r; e = e2; c = c2; l = Math.max(1e-7, l / 4); if (poco) break; } else { l *= 5; if (l > 1e7) break; }
      }
      return [q, c];
    };
    if (inicio) return ajusta(inicio, 40);
    let mejor = null;
    const m = pares.reduce((a, p) => a.map((x, i) => x + p[i] / pares.length), [0, 0, 0, 0, 0]), va = (i, j) => pares.reduce((a, p) => a + (p[i] - m[i]) ** 2 + (p[j] - m[j]) ** 2, 0);
    const s0 = Math.sqrt(va(3, 4) / (va(0, 1) + 1));
    for (let g = 0; g < 12; g++) for (const b of [-1.2, -.4, .15, .8, 1.35]) {
      const r = ajusta([g * Math.PI / 6, b, 0, s0, (m[3] - cu) / s0, (cv - m[4]) / s0, 3e-4], 14);
      if (!mejor || r[1] < mejor[1]) mejor = r;
    }
    return ajusta(mejor[0], 60);
  }

  /**
   * Sitúa todas las fotos y corrige los puntos de referencia hasta que caen donde están en ellas.
   * puntos: { nombre: [x,y,z] }; fotos: [{ puntos: { nombre: [u,v] } }]. Devuelve cámaras y desplazamientos.
   */
  function situar(puntos, fotos, tam) {
    const nombres = Object.keys(puntos), P = nombres.map(n => puntos[n].map(Number)), D = P.map(() => [0, 0, 0]);
    const C = [0, 1, 2].map(i => P.reduce((a, p) => a + p[i], 0) / (P.length || 1)), cam = [];
    const obs = fotos.map(f => nombres.map(n => { const o = f && f.puntos && f.puntos[n]; return Array.isArray(o) && o.length > 1 && o.every(Number.isFinite) ? o : null; }));
    for (let v = 0; v < 6; v++) {
      fotos.forEach((_, i) => {
        const pares = []; P.forEach((p, j) => { if (obs[i][j]) pares.push([p[0] + D[j][0], p[1] + D[j][1], p[2] + D[j][2], ...obs[i][j]]); });
        if (pares.length < 6) { cam[i] = null; return; }
        const [q, c] = buscarCamara(pares, C, tam[i][0] / 2, tam[i][1] / 2, cam[i] && cam[i].q);
        cam[i] = { ...proyector(q, C, tam[i][0] / 2, tam[i][1] / 2), error: Math.sqrt(c / pares.length) };
      });
      const t = [0, 0, 0, 0, 0], b = [0, 0, 0, 0, 0];
      P.forEach((p, j) => {       // corrección de cada punto: la mínima que lo lleva a su sitio en las fotos
        const A = [[.02, 0, 0], [0, .02, 0], [0, 0, .02]], g = [-.02 * D[j][0] * 0, 0, 0]; let hay = false;
        cam.forEach((c, i) => {
          const o = c && c.error < 45 && obs[i][j]; if (!o) return;
          const X = p.map((x, e) => x + D[j][e]); c.f(...X, t);
          const J = [0, 1, 2].map(e => { const Y = X.slice(); Y[e] += 1; c.f(...Y, b); return [(b[0] - t[0]) / c.s, (b[1] - t[1]) / c.s]; });
          const r = [(o[0] - t[0]) / c.s, (o[1] - t[1]) / c.s]; if (Math.hypot(...r) > 90) return;     // punto mal puesto
          hay = true;
          for (let a = 0; a < 3; a++) { g[a] += J[a][0] * r[0] + J[a][1] * r[1]; for (let e = 0; e < 3; e++) A[a][e] += J[a][0] * J[e][0] + J[a][1] * J[e][1]; }
        });
        if (hay) { const d = resolver(A, g); for (let e = 0; e < 3; e++) D[j][e] = lim(D[j][e] + d[e] * .8, -80, 80); }
      });
    }
    return { cam, P, D, nombres };
  }

  function volumenEspacio(partes, vistas, sit, eje, plano0, N, grupos = [""], cada = null) {
    const caja = [INF, INF, INF, -INF, -INF, -INF];
    for (const p of partes) if (!p.resta) for (let e = 0; e < 3; e++) { caja[e] = Math.min(caja[e], p.caja[e]); caja[e + 3] = Math.max(caja[e + 3], p.caja[e + 3]); }
    if (!(caja[3] > caja[0])) throw new Error("El modelo ha salido vacío.");
    if (eje >= 0) { const m = Math.max(plano0 - caja[eje], caja[eje + 3] - plano0); caja[eje] = plano0 - m; caja[eje + 3] = plano0 + m; }
    const extra = 45, lados = [0, 1, 2].map(e => lim(caja[e + 3] - caja[e], 10, 2500) + extra * 2), mayor = Math.max(...lados) - extra * 2;
    const h = Math.max(mayor / N, Math.cbrt(lados[0] * lados[1] * lados[2] / 6e6)), [nx, ny, nz] = lados.map(l => Math.ceil(l / h) + 5), capa = nx * ny;
    const [ox, oy, oz] = [0, 1, 2].map(e => (caja[e] + caja[e + 3]) / 2 - ([nx, ny, nz][e] - 1) * h / 2);
    const d = new Float32Array(capa * nz).fill(1e3), duenyo = new Uint8Array(capa * nz);
    const refleja = (x, y, z) => eje === 2 ? (nz - 1 - z) * capa + y * nx + x : eje === 0 ? z * capa + y * nx + nx - 1 - x : z * capa + y * nx + x;
    // campo que lleva el modelo a los puntos de las fotos, en una rejilla gruesa
    const G = 6, gx = Math.ceil(nx / G) + 2, gy = Math.ceil(ny / G) + 2, gz = Math.ceil(nz / G) + 2, campo = new Float32Array(gx * gy * gz * 3), nudos = [];
    sit.P.forEach((p, i) => {
      if (!sit.D[i].some(v => v)) return;
      nudos.push([...p, ...sit.D[i]]);
      if (eje >= 0 && Math.abs(p[eje] - plano0) > 12) { const q = p.slice(), e = sit.D[i].slice(); q[eje] = 2 * plano0 - q[eje]; e[eje] *= -1; if (!sit.P.some((o, j) => j !== i && Math.hypot(o[0] - q[0], o[1] - q[1], o[2] - q[2]) < 25)) nudos.push([...q, ...e]); }
    });
    for (let z = 0, o = 0; z < gz; z++) for (let y = 0; y < gy; y++) for (let x = 0; x < gx; x++, o += 3) {
      const X = ox + x * G * h, Y = oy + y * G * h, Z = oz + z * G * h; let s = .12, a = 0, b = 0, c = 0;
      for (const n of nudos) { const w = Math.exp(-((X - n[0]) ** 2 + (Y - n[1]) ** 2 + (Z - n[2]) ** 2) / 9000); s += w; a += w * n[3]; b += w * n[4]; c += w * n[5]; }
      campo[o] = a / s; campo[o + 1] = b / s; campo[o + 2] = c / s;
    }
    const mover = (X, Y, Z, sal) => {      // del punto en el espacio al punto en el plano de la IA
      const x = lim((X - ox) / h / G, 0, gx - 1.001), y = lim((Y - oy) / h / G, 0, gy - 1.001), z = lim((Z - oz) / h / G, 0, gz - 1.001), i = x | 0, j = y | 0, k = z | 0, u = x - i, v = y - j, w = z - k, o = ((k * gy + j) * gx + i) * 3, A = gx * 3, B = gx * gy * 3;
      for (let c = 0; c < 3; c++) {
        const p = o + c, l0 = (campo[p] * (1 - u) + campo[p + 3] * u) * (1 - v) + (campo[p + A] * (1 - u) + campo[p + A + 3] * u) * v, q = p + B, l1 = (campo[q] * (1 - u) + campo[q + 3] * u) * (1 - v) + (campo[q + A] * (1 - u) + campo[q + A + 3] * u) * v;
        sal[c] = (c === 0 ? X : c === 1 ? Y : Z) - (l0 * (1 - w) + l1 * w);
      }
      return sal;
    };
    // siluetas: lo que en alguna foto cae fuera del objeto, sobra
    const S = new Float32Array(capa * nz).fill(-1e3), t = [0, 0, 0, 0, 0], q3 = [0, 0, 0];
    for (const v of vistas) for (let z = 0, q = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, q++) {
      v.cam.f(ox + x * h, oy + y * h, oz + z * h, t);
      const X = t[0] * v.L, Y = t[1] * v.L, cx = lim(X, 0, v.w), cy = lim(Y, 0, v.h), sd = (bilineal(v.sd, v.w, v.h, X, Y, 1) + Math.hypot(X - cx, Y - cy)) / v.L / v.cam.s;
      if (sd > S[q]) S[q] = sd;
    }
    const tmp = new Float32Array(capa * nz), tmp2 = new Float32Array(capa * nz);
    const avisos = [], vol = { d, duenyo, nx, ny, nz, h, ox, oy, oz, mover, avisos };
    for (const grupo of grupos) {
    d.fill(1e3); duenyo.fill(0);
    partes.forEach((p, id) => {
      if (cada && (grupos.includes(p.movil) ? p.movil : "") !== grupo) return;
      const k = Math.max(p.fusion, .01), m = k + 3 * h + extra, c = p.caja, n = [nx, ny, nz], o = [ox, oy, oz];
      const a = [0, 1, 2].map(e => lim(Math.floor((c[e] - m - o[e]) / h), 0, n[e])), b = [0, 1, 2].map(e => lim(Math.ceil((c[e + 3] + m - o[e]) / h) + 1, 0, n[e]));
      let dentro = 0, fuera = 0, peor = 0, hondo = 0; const hacia = [0, 0, 0];
      const gemela = eje >= 0 && (p.par || Math.abs(c[eje] + c[eje + 3] - 2 * plano0) < 6);
      for (let z = a[2]; z < b[2]; z++) for (let y = a[1]; y < b[1]; y++) for (let x = a[0]; x < b[0]; x++) {
        const q = z * capa + y * nx + x; mover(ox + x * h, oy + y * h, oz + z * h, q3);
        const v = tmp[q] = p.d(q3[0], q3[1], q3[2]);
        if (v < hondo) hondo = v;
        if (v < 0) { dentro++; const q2 = gemela ? refleja(x, y, z) : q, k = S[q2] > S[q] ? q2 : q;
          if (S[k] > 5) { fuera++; peor = Math.max(peor, S[k]); if (k === q || eje < 0) [1, nx, capa].forEach((e, i) => { const c = [x, y, z][i]; if (c > 0 && c < n[i] - 1) hacia[i] += S[k + e] - S[k - e]; }); else [1, nx, capa].forEach((e, i) => { const c = [x, y, z][i]; if (c > 0 && c < n[i] - 1) hacia[i] += (S[k + e] - S[k - e]) * (i === eje ? -1 : 1); }); } }
      }
      if (!p.resta && fuera > dentro * .08) {
        const l = Math.hypot(...hacia) || 1, lado = [["x menor", "x mayor"], ["arriba (y menor)", "abajo (y mayor)"], ["z menor", "z mayor"]].map((n, i) => Math.abs(hacia[i]) > l * .4 ? n[hacia[i] > 0 ? 1 : 0] : "").filter(Boolean);
        avisos.push(`${p.nombre}${p.espejo ? " (la copia del otro lado)" : ""}: ${Math.round(fuera / dentro * 100)} % fuera, hasta ${Math.round(peor)} unidades${lado.length ? ", hacia " + lado.join(" y ") : ""}`);
      }
      // una pieza fina (disco, maneta, brazo) recortada queda mordida: mejor entera aunque asome un poco
      if (!p.resta && fuera > 0 && fuera < dentro * .3 && hondo < -10) {
        // recorta la parte con las siluetas, comprobando que no la rompe en trozos
        const ax = b[0] - a[0], ay = b[1] - a[1], tot = ax * ay * (b[2] - a[2]), marca = new Int32Array(tot), pila = new Int32Array(tot), cuenta = [0], paso = [1, -1, ax, -ax, ax * ay, -ax * ay];
        const cadaUna = f => { for (let z = a[2], i = 0; z < b[2]; z++) for (let y = a[1]; y < b[1]; y++) for (let x = a[0]; x < b[0]; x++, i++) f(z * capa + y * nx + x, i, x, y, z); };
        let quedan = 0;
        cadaUna((q, i, x, y, z) => { let v = Math.max(tmp[q], S[q] - 3); if (gemela) v = Math.max(v, S[refleja(x, y, z)] - 3); tmp2[q] = v; if (v < 0) { marca[i] = -1; quedan++; } });
        for (let i = 0; i < tot; i++) if (marca[i] === -1) {
          const c = cuenta.length; let n = 1; cuenta.push(0); pila[0] = i; marca[i] = c;
          while (n) { const j = pila[--n]; cuenta[c]++; for (const e of paso) { const k = j + e; if (k >= 0 && k < tot && marca[k] === -1) { marca[k] = c; pila[n++] = k; } } }
        }
        const mayor = Math.max(...cuenta);
        // una pieza fina que quedaría rota se deja entera; de una gruesa, se tiran las esquirlas
        if (quedan > dentro * .6 && (mayor > quedan * .8 || dentro > 4000)) cadaUna((q, i) => { tmp[q] = marca[i] && cuenta[marca[i]] < mayor * .35 ? 2 * h : tmp2[q]; });
      }
      for (let z = a[2]; z < b[2]; z++) for (let y = a[1]; y < b[1]; y++) for (let x = a[0]; x < b[0]; x++) {
        const q = z * capa + y * nx + x, u = d[q], v = tmp[q];
        if (p.resta) { d[q] = Math.max(u, -v); if (-v > u) duenyo[q] = id + 1; continue; }
        if (v < u) duenyo[q] = id + 1;
        const e = lim(.5 + .5 * (u - v) / k, 0, 1);
        d[q] = u * (1 - e) + v * e - k * e * (1 - e);
      }
    });
    if (cada) cada(vol, grupo);
    }
    return vol;
  }

  /** Qué parte se ve en cada píxel desde cada cámara, y a qué profundidad. */
  function verDesde(vistas, { pos, tri, due }) {
    const nv = pos.length / 3;
    // profundidad desde cada cámara
    for (const v of vistas) {
      const W = v.zw = 1000, H = v.zh = Math.ceil(1000 * v.h / Math.max(v.w, v.h)) + 1, Z = v.z = new Float32Array(W * H).fill(-INF), I = v.id = new Uint8Array(W * H), Q = new Float32Array(nv * 3), t = [0, 0, 0, 0, 0];
      for (let i = 0; i < nv; i++) { v.cam.f(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], t); Q[i * 3] = t[0]; Q[i * 3 + 1] = t[1]; Q[i * 3 + 2] = t[2]; }
      for (let i = 0; i < tri.length; i += 3) {
        const a = tri[i] * 3, b = tri[i + 1] * 3, c = tri[i + 2] * 3, ar = (Q[b] - Q[a]) * (Q[c + 1] - Q[a + 1]) - (Q[c] - Q[a]) * (Q[b + 1] - Q[a + 1]);
        if (Math.abs(ar) < 1e-7) continue;
        const x0 = Math.max(0, Math.floor(Math.min(Q[a], Q[b], Q[c]))), x1 = Math.min(W - 1, Math.ceil(Math.max(Q[a], Q[b], Q[c]))), y0 = Math.max(0, Math.floor(Math.min(Q[a + 1], Q[b + 1], Q[c + 1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(Q[a + 1], Q[b + 1], Q[c + 1])));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const X = x + .5 - Q[a], Y = y + .5 - Q[a + 1], w1 = (X * (Q[c + 1] - Q[a + 1]) - (Q[c] - Q[a]) * Y) / ar, w2 = ((Q[b] - Q[a]) * Y - X * (Q[b + 1] - Q[a + 1])) / ar;
          if (w1 < -.01 || w2 < -.01 || w1 + w2 > 1.01) continue;
          const z = Q[a + 2] + (Q[b + 2] - Q[a + 2]) * w1 + (Q[c + 2] - Q[a + 2]) * w2; if (z > Z[y * W + x]) { Z[y * W + x] = z; I[y * W + x] = due[tri[i]]; }
        }
      }
    }
  }

  /**
   * Alinea cada pieza con la foto: la desliza en el plano de la imagen hasta que su color cae sobre el suyo.
   * Solo mueve las que tienen color propio y ganan claramente; sus copias simétricas se mueven en espejo.
   */
  function alinear(partes, vistas, eje) {
    const v = vistas[0], n = partes.length, vistos = Array.from({ length: n + 1 }, () => []), col = [0, 0, 0], P = 4;
    for (let y = 2; y < v.zh; y += P) for (let x = 2; x < v.zw; x += P) { const o = v.id[y * v.zw + x]; if (o) vistos[o].push(x, y); }
    const mejorCopia = new Map();
    partes.forEach((p, i) => { const k = mejorCopia.get(p.de); if (k === undefined || vistos[i + 1].length > vistos[k + 1].length) mejorCopia.set(p.de, i); });
    const c = Math.floor, mover = new Map();
    for (const [de, i] of mejorCopia) {
      const pix = vistos[i + 1], b = partes[i].color; if (pix.length < 30 || !b || partes[i].resta || Math.max(...b) - Math.min(...b) < 45) continue;   // grises y negros se confunden entre sí
      const salto = Math.max(2, 2 * c(pix.length / 600)), nota = (du, dv) => {
        let s = 0, k = 0;
        for (let j = 0; j < pix.length; j += salto) {
          const X = (pix[j] + du) * v.L, Y = (pix[j + 1] + dv) * v.L; k++;
          if (X < 0 || Y < 0 || X >= v.w || Y >= v.h || !v.m[c(Y) * v.w + c(X)]) { s += 1; continue; }
          bilineal(v.color, v.w, v.h, X, Y, 3, col);
          // el tono pesa más que la luz
          const l = (col[0] + col[1] + col[2] - b[0] - b[1] - b[2]) / 3; s += Math.min(1, Math.hypot(col[0] - b[0] - l, col[1] - b[1] - l, col[2] - b[2] - l, l * .5) / 90);
        }
        return s / k;
      };
      const n0 = nota(0, 0); let m = [n0, 0, 0];
      for (let paso = 5, q = 0; q < 2; q++, paso = 2) { const [, u0, v0] = m, a = q ? 2 : 3; for (let i = -a; i <= a; i++) for (let j = -a; j <= a; j++) { const du = u0 + i * paso, dv = v0 + j * paso, t = nota(du, dv) + Math.hypot(du, dv) * .0045; if (t < m[0] - 1e-6) m = [t, du, dv]; } }
      if (n0 - m[0] < Math.max(.05, n0 * .2)) continue;
      const R = v.cam.R, x = m[1] / v.cam.s, y = -m[2] / v.cam.s, d = [R[0] * x + R[3] * y, -(R[1] * x + R[4] * y), R[2] * x + R[5] * y];
      mover.set(de, { d, espejo: partes[i].espejo });
    }
    return partes.map(p => {
      const g = mover.get(p.de); if (!g) return p;
      const t = g.d.slice(); if (eje >= 0 && g.espejo !== p.espejo) t[eje] *= -1;
      return { ...p, d: (x, y, z) => p.d(x - t[0], y - t[1], z - t[2]), caja: p.caja.map((k, e) => k + t[e % 3]) };
    });
  }

  /** Color de cada punto: la foto que mejor lo ve; si ninguna, su simétrico; si tampoco, el tono de su parte. */
  function texturizarEspacio(m, partes, vistas, vol, eje, plano0, L) {
    const { pos, tri, due } = m, nor = normales(pos, tri), nv = pos.length / 3, nt = tri.length / 3, h = vol.h;
    verDesde(vistas, m);
    const suave = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, t = [0, 0, 0, 0, 0], col = [0, 0, 0], sal = [0, 0, 0, 0, 0], tol = h * 2.2;
    /** suma en sal lo que ven las fotos: r, g, b, peso, nitidez */
    const ajeno = (v, id, base) => {      // ¿este color es de la pieza de al lado? La foto y la malla nunca casan al milímetro
      const X = t[0] | 0, Y = t[1] | 0, mio = partes[id - 1].de, dm = (col[0] - base[0]) ** 2 + (col[1] - base[1]) ** 2 + (col[2] - base[2]) ** 2;
      if (dm < 1500) return 0;
      let peor = INF;
      for (const R of [5, 11, 18, 28]) for (let k = 0; k < 8; k++) {
        const x = X + Math.round(R * COS[k]), y = Y + Math.round(R * COS[(k + 6) & 7]); if (x < 0 || y < 0 || x >= v.zw || y >= v.zh) continue;
        const o = v.id[y * v.zw + x]; if (!o || partes[o - 1].de === mio) continue;
        // no cuenta la luz: un brillo o una sombra no son de otra pieza; un cambio de tono, sí
        const c = tono[o], claro = Math.min(c[0] + c[1] + c[2], col[0] + col[1] + col[2]) / 3 - (base[0] + base[1] + base[2]) / 3;
        if (Math.hypot(c[0] - c[1] - base[0] + base[1], c[1] - c[2] - base[1] + base[2]) < 40 && !(claro > 75 && dm > 9000)) continue;      // salvo plata pintada sobre negro; al revés suele ser detalle bueno
        peor = Math.min(peor, (col[0] - c[0]) ** 2 + (col[1] - c[1]) ** 2 + (col[2] - c[2]) ** 2);
      }
      return suave(1.5, 5, dm / (peor + 100)) * (1 - suave(3500, 9000, peor));
    };
    let fino = false;
    /** 0 a 1: cuánto se ve el punto desde la foto. Mira también los píxeles de al lado para que el borde de una sombra no salga dentado. */
    const visto = v => {
      const X = t[0] | 0, Y = t[1] | 0, W = v.zw, lejos = t[2] + tol; let n = 0;
      for (let j = -2; j <= 2; j += 2) for (let i = -2; i <= 2; i += 2) if (v.z[lim(Y + j, 0, v.zh - 1) * W + lim(X + i, 0, W - 1)] <= lejos) n++;
      return v.z[Y * W + X] <= lejos ? suave(.2, .8, n / 9) : 0;
    };
    /** Lo mismo que ajeno, pero calculado para toda la foto y alisado dentro de cada pieza: sin motas. */
    const mapaAjeno = v => {
      const W = v.aw = v.zw >> 1, H = v.zh >> 1, A = new Float32Array(W * H), D = v.ad = new Uint8Array(W * H), pasa = f => { const B = new Float32Array(A.length); for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const q = y * W + x; if (D[q]) B[q] = f(q, D[q]); } A.set(B); };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const id = v.id[y * 2 * v.zw + x * 2]; if (!id) continue; t[0] = x * 2 + .5; t[1] = y * 2 + .5; if (t[0] * v.L >= v.w || t[1] * v.L >= v.h) continue;
        bilineal(v.color, v.w, v.h, t[0] * v.L, t[1] * v.L, 3, col); D[y * W + x] = partes[id - 1].de + 1; A[y * W + x] = ajeno(v, id, tono[id]);
      }
      const junto = [0, 1, -1, W, -W, W + 1, W - 1, 1 - W, -1 - W];
      pasa((q, d) => { let m = 0; for (const e of junto) if (D[q + e] === d) m = Math.max(m, A[q + e]); return m; });
      for (let k = 0; k < 2; k++) pasa((q, d) => { let s = 0, n = 0; for (const e of junto) if (D[q + e] === d) { s += A[q + e]; n++; } return s / n; });
      v.aj = A;
    };
    const ajenoSuave = (v, id, base) => {
      const x = lim((t[0] - .5) / 2, 0, v.aw - 1.001), y = lim((t[1] - .5) / 2, 0, (v.zh >> 1) - 1.001), i = x | 0, j = y | 0, d = partes[id - 1].de + 1; let s = 0, n = 0;
      for (let q = 0; q < 4; q++) { const o = (j + (q >> 1)) * v.aw + i + (q & 1); if (v.ad[o] !== d) continue; const p = (q & 1 ? x - i : 1 - x + i) * (q & 2 ? y - j : 1 - y + j) + 1e-6; s += v.aj[o] * p; n += p; }
      return n ? s / n : ajeno(v, id, base);
    };
    const mirar = (x, y, z, a, b, c, base, id) => {
      sal[0] = sal[1] = sal[2] = sal[3] = sal[4] = 0;
      for (const v of vistas) {
        const R = v.cam.R; v.cam.f(x, y, z, t);
        // hacia la cámara, en sus ejes
        const D = v.cam.k > 1e-6 ? 1 / v.cam.k - t[2] : 1e6, l = Math.hypot(t[3], t[4], D), g = ((R[0] * a - R[1] * b + R[2] * c) * -t[3] + (R[3] * a - R[4] * b + R[5] * c) * -t[4] + (R[6] * a - R[7] * b + R[8] * c) * D) / l;
        if (g < .08 || t[0] < 0 || t[1] < 0 || t[0] >= v.zw || t[1] >= v.zh - 1) continue;
        const claro = visto(v); if (!claro) continue;
        const X = t[0] * v.L, Y = t[1] * v.L, borde = bilineal(v.sd, v.w, v.h, X, Y, 1); if (borde / v.L > 9) continue;
        bilineal(v.color, v.w, v.h, X, Y, 3, col);
        // fondo que se ve a través de un hueco: no es del objeto
        const alFondo = Math.hypot(col[0] - v.fondo[0], col[1] - v.fondo[1], col[2] - v.fondo[2]);
        if (alFondo < 110 && Math.hypot(base[0] - v.fondo[0], base[1] - v.fondo[1], base[2] - v.fondo[2]) > alFondo + 110) continue;
        const w = claro * suave(.08, .45, g) * (id ? 1 - (fino ? ajenoSuave : ajeno)(v, id, base) : 1); if (w < .01) continue;
        const p = w * g * g * g * g;
        if (fino && v.hd && borde < -4) bilineal(v.hd.px, v.hd.w, v.hd.h, X * v.hd.w / v.w, Y * v.hd.h / v.h, 4, col);      // lejos del borde, la foto a toda resolución
        sal[0] += col[0] * p; sal[1] += col[1] * p; sal[2] += col[2] * p; sal[3] += p; sal[4] = Math.max(sal[4], w);
      }
      if (sal[3]) { sal[0] /= sal[3]; sal[1] /= sal[3]; sal[2] /= sal[3]; }
      return sal;
    };
    const cand = vecinos(m, partes.length), q3 = [0, 0, 0], medio = vistas.length ? medioColor(vistas[0]) : [150, 150, 150], COS = [1, .7, 0, -.7, -1, -.7, 0, .7];
    const base = [medio, ...partes.map(p => p.color || medio)];
    let tono = base;
    // tono real de cada parte, medido en las fotos; las copias de una misma parte comparten la medida
    for (let vuelta = 0; vuelta < 2; vuelta++) {
      const grupo = new Map();
      for (let i = 0; i < nv; i++) {
        const id = due[i]; if (!id) continue;
        const s = mirar(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2], tono[id], id); if (s[4] < .7) continue;
        let g = grupo.get(partes[id - 1].de); if (!g) grupo.set(partes[id - 1].de, g = [0, 0, 0, 0]);
        g[0] += s[0]; g[1] += s[1]; g[2] += s[2]; g[3]++;
      }
      tono = base.map((b, i) => { const g = i && grupo.get(partes[i - 1].de); if (!g || g[3] < 25) return b; const f = Math.min(.75, g[3] / 200); return b.map((v, c) => v * (1 - f) + g[c] / g[3] * f); });
    }
    for (const v of vistas) mapaAjeno(v);
    fino = true;
    const ids = [], pesos = [], bc = [0, 0, 0], N3 = [0, 0, 0], P3 = [0, 0, 0];
    const pinta = (T, w0, w1, tex, o) => {
      const A = tri[T * 3], B = tri[T * 3 + 1], C = tri[T * 3 + 2], w2 = 1 - w0 - w1;
      for (let e = 0; e < 3; e++) { P3[e] = pos[A * 3 + e] * w0 + pos[B * 3 + e] * w1 + pos[C * 3 + e] * w2; N3[e] = nor[A * 3 + e] * w0 + nor[B * 3 + e] * w1 + nor[C * 3 + e] * w2; }
      const nl = Math.hypot(...N3) || 1; N3[0] /= nl; N3[1] /= nl; N3[2] /= nl;
      ids.length = pesos.length = 0;
      for (const V of [A, B, C]) for (let j = 0; j < 4; j++) { const id = cand[V * 4 + j]; if (id && !ids.includes(id)) ids.push(id); }
      if (!ids.length) ids.push(due[A]);
      if (ids.length === 1) pesos.push(1);
      else {
        vol.mover(P3[0], P3[1], P3[2], q3); let mejor = INF, s = 0;
        for (const id of ids) { const q = partes[id - 1]; let v = q.d(q3[0], q3[1], q3[2]); if (q.resta) v = Math.abs(v) < 3 ? -1e4 : 1e5; pesos.push(v); mejor = Math.min(mejor, v); }
        for (let j = 0; j < pesos.length; j++) s += pesos[j] = Math.max(0, 1 - (pesos[j] - mejor) / 1.5);
        for (let j = 0; j < pesos.length; j++) pesos[j] /= s;
      }
      let par = false, yo = 0;
      for (let c = 0; c < 3; c++) { bc[c] = 0; for (let j = 0; j < ids.length; j++) bc[c] += pesos[j] * tono[ids[j]][c]; }
      for (let j = 0; j < ids.length; j++) if (pesos[j] > .5) { yo = ids[j]; par = yo ? !partes[yo - 1].unico : true; }
      let [r, g, b, , a] = mirar(P3[0], P3[1], P3[2], N3[0], N3[1], N3[2], bc, yo);
      if (a < 1 && eje >= 0 && par) {
        const s = eje === 2 ? mirar(P3[0], P3[1], 2 * plano0 - P3[2], N3[0], N3[1], -N3[2], bc, yo) : mirar(2 * plano0 - P3[0], P3[1], P3[2], -N3[0], N3[1], N3[2], bc, yo);
        const k = s[4] * (1 - a), T2 = a + k;
        if (T2 > 0) { r = (r * a + s[0] * k) / T2; g = (g * a + s[1] * k) / T2; b = (b * a + s[2] * k) / T2; a = T2; }
      }
      tex[o] = r * a + bc[0] * (1 - a); tex[o + 1] = g * a + bc[1] * (1 - a); tex[o + 2] = b * a + bc[2] * (1 - a); tex[o + 3] = 255;
    };

    const arriba = new Float32Array(pos.length), nArr = new Float32Array(pos.length);
    for (let i = 0; i < pos.length; i += 3) { arriba[i] = pos[i]; arriba[i + 1] = -pos[i + 1]; arriba[i + 2] = pos[i + 2]; nArr[i] = nor[i]; nArr[i + 1] = -nor[i + 1]; nArr[i + 2] = nor[i + 2]; }
    return atlas({ pos: arriba, nor: nArr, tri }, rasterCaras(arriba, nArr, tri, L, 0), L, h, medio, pinta);
  }

  /** Cuánto coincide lo construido con la silueta de cada foto (0 a 1). */
  function parecido(v) {
    let a = 0, b = 0;
    for (let y = 0; y < v.zh; y += 2) for (let x = 0; x < v.zw; x += 2) { const X = x * v.L, Y = y * v.L; if (X >= v.w || Y >= v.h) continue; const s = v.m[(Y | 0) * v.w + (X | 0)] === 1, t = v.z[y * v.zw + x] > -1e9; if (s && t) a++; if (s || t) b++; }
    return a / Math.max(1, b);
  }

  function construirEspacio(o) {
    const plano = o.plano, eje = plano.simetria === "z" ? 2 : plano.simetria === "x" ? 0 : -1, plano0 = eje === 2 ? num(plano.ejeZ, 0) : num(plano.ejeX, 500);
    const imagenes = [o.frente, ...(o.otras || [])], fotos = plano.fotos.slice(0, imagenes.length);
    const sit = situar(plano.puntos || {}, fotos, imagenes.map(i => { const L = Math.max(i.w, i.h) / 1000; return [i.w / L, i.h / L]; }));
    const vistas = [], errores = sit.cam.map(c => c ? Math.round(c.error * 10) / 10 : null);
    imagenes.forEach((im, i) => {
      const c = sit.cam[i]; if (!c || c.error > 45) return;
      const L = Math.max(im.w, im.h) / 1000, px = p => (Array.isArray(p) ? p : []).filter(Array.isArray).map(k => [k[0] * L, k[1] * L]), f = fotos[i];
      const v = prepararVista(im, i ? im.tolerancia : o.tolerancia, px(f.huecos), px(f.contorno));
      vistas.push({ ...v, L, cam: c, fondo: colorFondo(im.px, im.w, im.h).paleta[0] || [-999, 0, 0], foto: i });
    });
    if (!vistas.length) throw new Error("No he podido situar la foto respecto al modelo.");
    MINIMO = 700 / o.detalle;
    try {
      let partes = leerPartes(plano);
      const buenas = vistas.filter(v => v.liso);
      if (vistas.length === 1) {      // con varias fotos ya mandan los puntos de todas; moverla por una sola la sacaría de las demás
        verDesde(vistas, mallar(volumenEspacio(partes, buenas, sit, eje, plano0, 90)));
        partes = alinear(partes, vistas, eje);
      }
      // las piezas móviles (ruedas, puertas…) se esculpen aparte para poder girarlas
      const cuenta = new Map(); for (const p of partes) if (p.movil && !p.resta) cuenta.set(p.movil, (cuenta.get(p.movil) || 0) + 1);
      const grupos = ["", ...[...cuenta.keys()].slice(0, 8)], trozos = [];
      const vol = volumenEspacio(partes, buenas, sit, eje, plano0, o.detalle, grupos, (v, grupo) => {
        soldarContactos(v);
        const m = limpiar(mallar(v), .0012); if (!m.tri.length) return;
        alisar(m, 2);
        const p = m.pos; let vo = 0;
        for (let t = 0; t < m.tri.length; t += 3) { const a = m.tri[t] * 3, b = m.tri[t + 1] * 3, c = m.tri[t + 2] * 3; vo += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); }
        // en los ejes del plano (y hacia abajo) las normales deben apuntar hacia fuera; al final se da la vuelta
        if (vo < 0) for (let t = 0; t < m.tri.length; t += 3) { const a = m.tri[t]; m.tri[t] = m.tri[t + 1]; m.tri[t + 1] = a; }
        trozos.push({ grupo, m });
      });
      if (!trozos.length) throw new Error("El volumen ha salido vacío.");
      const junta = L => { let nv = 0; const pos = [], due = [], tri = [], rangos = []; for (const { grupo, m } of L) { rangos.push({ nombre: grupo, desde: tri.reduce((a, x) => a + x.length, 0), n: m.tri.length }); pos.push(m.pos); due.push(m.due); tri.push(m.tri.map(i => i + nv)); nv += m.pos.length / 3; } const une = (A, L) => { const r = new A(L.reduce((a, x) => a + x.length, 0)); let o = 0; for (const x of L) { r.set(x, o); o += x.length; } return r; }; return { pos: une(Float32Array, pos), due: une(Uint8Array, due), tri: une(Uint32Array, tri), rangos }; };
      const alta = junta(trozos), arriba = m => ({ pos: m.pos.map((v, i) => i % 3 === 1 ? -v : v), due: m.due, tri: m.tri.map((_, i) => m.tri[i % 3 === 0 ? i + 1 : i % 3 === 1 ? i - 1 : i]) });
      const total = alta.tri.length / 3, nivel = (quiero, L) => {
        const m = quiero && quiero < total ? junta(trozos.map(({ grupo, m }) => ({ grupo, m: simplificar(m, Math.max(300, Math.round(quiero * m.tri.length / 3 / total))) }))) : alta;
        const s = texturizarEspacio(m, partes, vistas, vol, eje, plano0, L);
        for (let t = 0; t < s.idx.length; t += 3) { const a = s.idx[t]; s.idx[t] = s.idx[t + 1]; s.idx[t + 1] = a; }
        hornear(s, arriba(alta), partes, vol.h);
        return Object.assign(s, { grupos: m.rangos, cerrado: cerrada(m.tri) });
      };
      const m = alta, s = nivel(o.triangulos, o.textura || 1024), extra = (o.niveles || []).map(([t, L]) => nivel(t, L));
      const min = [INF, INF, INF], max = [-INF, -INF, -INF], g = num(o.grosor, 1);
      for (let i = 0; i < alta.pos.length; i++) { const v = i % 3 === 1 ? -alta.pos[i] : alta.pos[i]; min[i % 3] = Math.min(min[i % 3], v); max[i % 3] = Math.max(max[i % 3], v); }
      const mete = p => { for (let i = 0; i < p.length; i += 3) { p[i] -= (min[0] + max[0]) / 2; p[i + 1] -= min[1]; p[i + 2] = (p[i + 2] - (min[2] + max[2]) / 2) * g; } return p; };
      for (const x of [s, ...extra]) {
        mete(x.pos);
        for (const k of x.grupos) {      // eje de giro: el que diga la IA o el centro de la pieza
          const mv = plano.moviles && plano.moviles[k.nombre] || {}, q = mv.pivote, a = [INF, INF, INF], b = [-INF, -INF, -INF];
          for (let i = k.desde; i < k.desde + k.n; i++) for (let e = 0; e < 3; e++) { const v = x.pos[x.idx[i] * 3 + e]; a[e] = Math.min(a[e], v); b[e] = Math.max(b[e], v); }
          k.eje = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[mv.eje] || [0, 0, 1]; k.giro = lim(num(mv.giro, 360), 5, 360);
          k.pivote = !k.nombre ? [0, 0, 0] : Array.isArray(q) && q.length === 3 && q.every(Number.isFinite) ? [...mete([q[0], -q[1], q[2]])] : a.map((v, e) => (v + b[e]) / 2);
        }
      }
      s.entera = o.niveles ? { ...arriba(alta), cerrado: cerrada(alta.tri) } : null; if (s.entera) { mete(s.entera.pos); s.niveles = extra; }
      const origen = [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2];      // del modelo final a los ejes del plano
      verDesde(vistas, alta);      // medir y dibujar con la malla entera, no con la reducida
      const camaras = vistas.map(v => ({ foto: v.foto, giro: Math.atan2(v.cam.R[6], v.cam.R[8]), alza: Math.asin(lim(v.cam.R[7], -1, 1)), error: v.cam.error, parecido: parecido(v) }));
      // para la revisión: dónde cae cada punto de referencia, y qué pieza hay en cada píxel de la foto
      const fallos = [], tt = [0, 0, 0, 0, 0], desvio = vistas.map(() => []);
      vistas.forEach((v, i) => sit.nombres.forEach((n, j) => {
        const o = fotos[v.foto].puntos && fotos[v.foto].puntos[n]; if (!Array.isArray(o) || !o.every(Number.isFinite)) return;
        v.cam.f(...sit.P[j], tt); const x = Math.round(tt[0] - o[0]), y = Math.round(tt[1] - o[1]); desvio[i].push(Math.hypot(x, y)); if (Math.hypot(x, y) < 6) return;
        fallos.push([Math.hypot(x, y), `${n}${vistas.length > 1 ? ` (foto ${v.foto + 1})` : ""}: tu [x,y,z] cae en [${Math.round(tt[0])},${Math.round(tt[1])}] y lo marcaste en [${o.map(Math.round)}]`]);
      }));
      const mapas = vistas.map(v => {
        const W = v.zw, H = v.zh, px = new Uint8ClampedArray(W * H * 4), de = new Uint8Array(W * H);
        for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
          const q = y * W + x, id = v.id[q]; if (!id) continue; const z = i => v.z[i] > -1e9 ? v.z[i] : v.z[q], gx = lim((z(q + 1) - z(q - 1)) * v.cam.s, -8, 8), gy = lim((z(q + W) - z(q - W)) * v.cam.s, -8, 8), l = Math.hypot(gx, gy, 2), luz = .5 + .55 * Math.max(0, (.5 * gx * -1 + .6 * gy + 1.3) / l / 1.0), c = partes[id - 1].color || [150, 150, 150];
          for (let e = 0; e < 3; e++) px[q * 4 + e] = Math.min(255, (c[e] + 40) * luz); px[q * 4 + 3] = 255; de[q] = partes[id - 1].de + 1;
        }
        return { foto: v.foto, w: W, h: H, px, de };
      });
      camaras.forEach((c, i) => {
        const v = vistas[i], P = [0, 1, 2].map(e => (alta.pos.reduce((a, x, j) => j % 3 === e ? a + x : a, 0)) / (alta.pos.length / 3)), a = v.cam.f(...P, [0, 0, 0, 0, 0]).slice();
        c.escala = [0, 1, 2].map(e => { const Q = P.slice(); Q[e] += 10; const b = v.cam.f(...Q, [0, 0, 0, 0, 0]); return [Math.round(b[0] - a[0]), Math.round(b[1] - a[1])]; });      // cuánto se mueve en la foto lo que se mueve 10 en cada eje
        c.desvio = desvio[i].reduce((a, b) => a + b, 0) / (desvio[i].length || 1); });
      return { ...s, mapas, fallos: fallos.sort((a, b) => b[0] - a[0]).slice(0, 14).map(f => f[1]), triAlta: total, vertices: m.pos.length / 3, partes: partes.length, camaras, origen, errores, avisos: [...new Map(vol.avisos.map(a => [a.split(":")[0], a])).values()].slice(0, 25), corregidos: sit.nombres.map((n, i) => [n, Math.round(Math.hypot(...sit.D[i]))]).filter(k => k[1] > 25), cobertura: camaras.reduce((a, c) => a + c.parecido, 0) / camaras.length, tomas: vistas.map(v => v.foto), liso: vistas[0].liso, cubre: vistas[0].cubre };
    } finally { MINIMO = 4; }
  }

  /* ───── Entrada ───── */

  function construir(o) {
    if (o.plano && Array.isArray(o.plano.fotos) && o.plano.puntos) return construirEspacio(o);
    const enPx = (v, pts) => (Array.isArray(pts) ? pts : []).filter(p => Array.isArray(p)).map(p => [num(p[0], -1) / v.esc + v.x0, num(p[1], -1) / v.esc + v.y0]);
    let vista = prepararVista(o.frente, o.tolerancia);
    const plano = o.plano || null;
    if (plano && ((plano.huecos || []).length || (plano.contorno || []).length)) {
      const base = vista;   // el plano se escribió sobre este recorte: se conserva su origen y escala
      vista = { ...prepararVista(o.frente, o.tolerancia, enPx(base, plano.huecos), enPx(base, plano.contorno)), x0: base.x0, y0: base.y0, esc: base.esc, W: base.W, H: base.H };
    }
    const partes = leerPartes(plano), vol = volumen(vista, partes, o.detalle);
    soldarContactos(vol);
    const m = limpiar(mallar(vol));
    if (!m.tri.length) throw new Error("El volumen ha salido vacío. Prueba con otro recorte.");
    alisar(m, 3);
    const fina = o.triangulos && o.triangulos < m.tri.length / 3 ? { pos: m.pos.slice(), tri: m.tri.slice(), due: m.due.slice() } : null, cuantos = m.tri.length / 3;
    if (fina) Object.assign(m, simplificar(m, o.triangulos));
    const cand = vecinos(m, partes.length);
    const p = m.pos, gz = num(o.grosor, 1);
    for (let i = 0; i < p.length; i += 3) { p[i] -= vista.W / 2; p[i + 1] = vista.H - p[i + 1]; p[i + 2] = (p[i + 2] - vol.zm) * gz; }
    // al dar la vuelta a la y cambia el sentido de los triángulos: se comprueba con el volumen
    if (fina) for (let i = 0; i < fina.pos.length; i += 3) { fina.pos[i] -= vista.W / 2; fina.pos[i + 1] = vista.H - fina.pos[i + 1]; fina.pos[i + 2] = (fina.pos[i + 2] - vol.zm) * gz; }
    let vo = 0;
    for (let t = 0; t < m.tri.length; t += 3) {
      const a = m.tri[t] * 3, b = m.tri[t + 1] * 3, c = m.tri[t + 2] * 3;
      vo += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]);
    }
    if (vo < 0) for (const x of fina ? [m, fina] : [m]) for (let t = 0; t < x.tri.length; t += 3) { const a = x.tri[t]; x.tri[t] = x.tri[t + 1]; x.tri[t + 1] = a; }
    const s = texturizar(m, vista, partes, o.textura || 1024, { celda: vol.h, cand, gz, zm: vol.zm, mx: vol.mx, my: vol.my, nx: vol.nx, ny: vol.ny, ox: vol.ox, oy: vol.oy });
    hornear(s, fina || m, partes, vol.h);
    if (o.niveles) { s.niveles = o.niveles.map(([t, l]) => construir({ ...o, detalle: Math.min(o.detalle, 130), triangulos: t, textura: l, niveles: null })); s.entera = { pos: (fina || m).pos.slice(), tri: (fina || m).tri }; s.entera.cerrado = cerrada(s.entera.tri); }
    const todos = s.entera ? [s.entera.pos] : [], giranJuntos = [s.pos, s.nor, s.tan, ...todos], salto = a => a === s.tan ? 4 : 3;
    // endereza si la imagen está vista de lado o desde arriba
    const inc = lim(num(plano && plano.inclinacion, 0), -85, 85) * Math.PI / 180, ci = Math.cos(inc), si = Math.sin(inc);
    if (inc) for (const a of giranJuntos) for (let i = 0; i < a.length; i += salto(a)) { const y = a[i + 1], z = a[i + 2]; a[i + 1] = y * ci + z * si; a[i + 2] = -y * si + z * ci; }
    const giro = lim(num(plano && plano.giro, 0), -80, 80) * Math.PI / 180, cg = Math.cos(-giro), sg = Math.sin(-giro);
    if (giro) for (const a of giranJuntos) for (let i = 0; i < a.length; i += salto(a)) { const x = a[i], z = a[i + 2]; a[i] = x * cg + z * sg; a[i + 2] = -x * sg + z * cg; }
    let xa = INF, xb = -INF; for (let i = 0; i < s.pos.length; i += 3) { xa = Math.min(xa, s.pos[i]); xb = Math.max(xb, s.pos[i]); }
    for (const a of [s.pos, ...todos]) for (let i = 0; i < a.length; i += 3) a[i] -= (xa + xb) / 2;
    let y0 = INF; for (let i = 1; i < s.pos.length; i += 3) y0 = Math.min(y0, s.pos[i]);
    for (const a of [s.pos, ...todos]) for (let i = 1; i < a.length; i += 3) a[i] -= y0;
    return { ...s, triAlta: cuantos, cerrado: cerrada(m.tri), vertices: m.pos.length / 3, partes: partes.length, cobertura: vol.cobertura, liso: vista.liso, cubre: vista.cubre };
  }

  return { construir, prepararVista, recortar, autoTolerancia, situar };
}
if (typeof module !== "undefined") module.exports = crearMotor;
