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
function crearMotor(F, A, E, S, X) {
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
    return { f, R, s, k, q, C, cu, cv };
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

  /** Campo que lleva los puntos de referencia del plano a donde caen de verdad en las fotos. */
  function corrimiento(sit, eje, plano0) {
    const nudos = [];
    sit.P.forEach((p, i) => {
      const d = sit.D[i].slice(); if (!d.some(v => v)) return; const centro = eje >= 0 && Math.abs(p[eje] - plano0) <= 12; if (centro) d[eje] = 0; nudos.push([...p, ...d]);
      if (eje >= 0 && !centro) { const q = p.slice(), e = d.slice(); q[eje] = 2 * plano0 - q[eje]; e[eje] *= -1; if (!sit.P.some((o, j) => j !== i && Math.hypot(o[0] - q[0], o[1] - q[1], o[2] - q[2]) < 25)) nudos.push([...q, ...e]); }
    });
    return (x, y, z) => { let s = .12, a = 0, b = 0, c = 0; for (const n of nudos) { const w = Math.exp(-((x - n[0]) ** 2 + (y - n[1]) ** 2 + (z - n[2]) ** 2) / 9000); s += w; a += w * n[3]; b += w * n[4]; c += w * n[5]; } return [a / s, b / s, c / s]; };
  }

  /**
   * Cambia los números del plano según un corrimiento f(x, y, z, de) → [dx, dy, dz]. Las piezas duras se mueven enteras;
   * los tubos, contornos y cuerpos, punto a punto; lo que gira junto, junto.
   */
  function moverPlano(plano, f, eje = -1, plano0 = 0) {
    const r = x => Math.round(x * 100) / 100, v3 = a => [0, 1, 2].map(i => num(a && a[i], 0)), mas = (p, d) => p.map((x, i) => i < 3 && Number.isFinite(+x) ? r(+x + (d[i] || 0)) : x);
    const centro = p => { const u = F.forma(p); if (!u || !u.caja.every(Number.isFinite)) return null; let m = [0, 1, 2].map(e => (u.caja[e] + u.caja[e + 3]) / 2); if (p.pon) m = F.lleva(p.pon.A, ...m).map((x, e) => x + p.pon.t[e]); const M = Array.isArray(p.en) ? p.en[0] : p.en; return M ? F.lleva(M.A, ...m).map((x, e) => x + M.t[e]) : m; };
    const juntos = new Map(); (plano.partes || []).forEach((p, i) => { if (!p || typeof p.movil !== "string" || !p.movil || p.resta) return; const c = centro(p); if (!c) return; const d = f(...c, i), g = juntos.get(p.movil) || [0, 0, 0, 0]; for (let e = 0; e < 3; e++) g[e] += d[e]; g[3]++; juntos.set(p.movil, g); });
    const deGrupo = n => { const g = juntos.get(n); return g && g.slice(0, 3).map(x => x / g[3]); };
    const partes = (plano.partes || []).map((p, i) => {
      if (!p || typeof p !== "object") return p; const q = { ...p }, c = centro(p); if (!c) return p;
      if (p.en || p.pon) { const k = p.movil && deGrupo(p.movil) || f(...c, i), va = M => ({ A: M.A, t: M.t.map((x, e) => r(x + k[e])) }); if (Array.isArray(p.en)) q.en = p.en.map(va); else if (p.en) q.en = va(p.en); else q.pon = va(p.pon); return q; }
      if (p.repite && Array.isArray(p.repite.camino)) { q.repite = { ...p.repite, camino: p.repite.camino.map(k => mas(v3(k), f(...v3(k), i))) }; return q; }
      let fijo = p.movil && deGrupo(p.movil) || null;
      if (!fijo && p.radial) { const e = { x: 0, y: 1, z: 2 }[p.radial.eje] ?? 2, [u, v] = [[1, 2], [0, 2], [0, 1]][e], a = c.slice(); a[u] = num(p.radial.c && p.radial.c[0], 0); a[v] = num(p.radial.c && p.radial.c[1], 0); fijo = f(...a, i); }
      if (!fijo && p.repite) { const n = num(p.repite.n, 1), s = v3(p.repite.paso); fijo = f(...c.map((x, e) => x + s[e] * (n - 1) / 2), i); }
      if (!fijo && (p.tipo === "tubo" && (p.rz || p.rx || p.ry))) fijo = f(...c, i);
      const quieta = eje >= 0 && !p.espejo && !p.espejoZ && Math.abs(c[eje] - plano0) < 2, d = (x, y, z) => { const k = (fijo || f(x, y, z, i)).slice(); if (quieta) k[eje] = 0; return k; }, D = d(...c);
      if (p.radial) { const e = { x: 0, y: 1, z: 2 }[p.radial.eje] ?? 2, [u, v] = [[1, 2], [0, 2], [0, 1]][e]; q.radial = { ...p.radial, c: [r(num(p.radial.c && p.radial.c[0], 0) + D[u]), r(num(p.radial.c && p.radial.c[1], 0) + D[v])] }; }
      if (Array.isArray(p.centro)) q.centro = [r(num(p.centro[0], 0) + D[0]), r(num(p.centro[1], 0) + D[1])];
      if (p.tipo === "tubo") q.puntos = (p.puntos || []).map(k => Array.isArray(k) ? mas(k.length < 3 ? [...k, 0] : k, d(num(k[0], 0), num(k[1], 0), num(k[2], 0))) : k);
      else if (p.tipo === "capsula" || p.tipo === "muelle") { q.a = mas(v3(p.a), d(...v3(p.a))); q.b = mas(v3(p.b), d(...v3(p.b))); }
      else if (p.tipo === "cuerpo") { const o = p.eje === "y" ? [1, 0, 2] : p.eje === "z" ? [2, 0, 1] : [0, 1, 2]; q.secciones = (p.secciones || []).map(k => { if (!Array.isArray(k)) return k; const P = [0, 0, 0]; o.forEach((e, j) => { P[e] = num(k[j], 0); }); const m = d(...P); return k.map((x, j) => j < 3 ? r(num(x, 0) + m[o[j]]) : x); }); }
      else if (p.tipo === "torno") { q.c = mas(v3(p.c), [D[0], 0, D[2]]); q.perfil = (p.perfil || []).map(k => Array.isArray(k) ? [r(num(k[0], 0) + D[1]), k[1]] : k); }
      else if (p.tipo === "silueta" && !Array.isArray(p.c)) { const z = num(p.z, 0), m = k => Array.isArray(k) && Number.isFinite(+k[0]) && Number.isFinite(+k[1]) ? mas(k.slice(0, 2), d(+k[0], +k[1], z)).concat(k.slice(2)) : k; q.puntos = (p.puntos || []).map(m); if (Array.isArray(p.agujeros)) q.agujeros = p.agujeros.map(h => Array.isArray(h) && Array.isArray(h[0]) ? h.map(m) : m(h)); q.z = r(z + D[2]); }
      else q.c = mas(v3(p.c), D);
      return q;
    });
    const moviles = plano.moviles && Object.fromEntries(Object.entries(plano.moviles).map(([n, m]) => { const g = deGrupo(n); return [n, g && m && Array.isArray(m.pivote) ? { ...m, pivote: mas(m.pivote, g) } : m]; }));
    return { ...plano, partes, ...(moviles && { moviles }) };
  }

  /**
   * Alinea cada pieza con la foto: la desliza en el plano de la imagen hasta que su color cae sobre el suyo.
   * Solo las que tienen color propio y ganan claramente. Devuelve cuánto se mueve cada pieza del plano.
   */
  function alinear(partes, v) {
    const n = partes.length, vistos = Array.from({ length: n + 1 }, () => []), col = [0, 0, 0], P = 4, W = v.zw;
    for (let y = 2; y < v.zh; y += P) for (let x = 2; x < W; x += P) { const o = v.id[y * W + x]; if (o) vistos[o].push(x / v.ex, y / v.ey); }
    const mejorCopia = new Map(), mover = new Map(), c = Math.floor;
    partes.forEach((p, i) => { const k = mejorCopia.get(p.de); if (k === undefined || vistos[i + 1].length > vistos[k + 1].length) mejorCopia.set(p.de, i); });
    for (const [de, i] of mejorCopia) {
      const pix = vistos[i + 1], p = partes[i], b = p.color; if (pix.length < 30 || !b || p.pintar || p.resta || p.def.radial || p.movil || Math.max(...b) - Math.min(...b) < 45) continue;   // grises y negros se confunden entre sí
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
      const R = v.cam.R, x = m[1] / v.cam.s, y = -m[2] / v.cam.s, d = [R[0] * x + R[3] * y, -(R[1] * x + R[4] * y), R[2] * x + R[5] * y], A = p.A;
      mover.set(de, p.copia ? [A[0] * d[0] + A[3] * d[1] + A[6] * d[2], A[1] * d[0] + A[4] * d[1] + A[7] * d[2], A[2] * d[0] + A[5] * d[1] + A[8] * d[2]] : d);
    }
    return mover;
  }

  /** Cuánto coincide lo construido con la silueta de una foto (0 a 1), qué piezas se salen y qué zonas de la foto no tienen pieza. */
  function comparaSilueta(v, partes) {
    const W = v.zw, H = v.zh, n = partes.length + 1, tot = new Float64Array(n), fuera = new Float64Array(n), peor = new Float64Array(n), cx = new Float64Array(n), cy = new Float64Array(n), fx = new Float64Array(n), fy = new Float64Array(n); let a = 0, b = 0;
    const c = 12, gw = Math.ceil(W / c), gh = Math.ceil(H / c), falta = new Float64Array(gw * gh);
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
      const o = y * W + x, s = v.sdw[o] < 0, id = v.id[o]; if (s && id) a++; if (s || id) b++;
      if (id) { const k = v.sdw[o] / v.ex; tot[id]++; cx[id] += x; cy[id] += y; if (k > 5) { fuera[id]++; fx[id] += x; fy[id] += y; if (k > peor[id]) peor[id] = k; } } else if (s && v.sdw[o] < -4 * v.ex) falta[(y / c | 0) * gw + (x / c | 0)]++;
    }
    const avisos = [], R = v.cam.R;
    for (let i = 1; i < n; i++) if (fuera[i] > tot[i] * .08 && fuera[i] * 4 / v.ex / v.ey > 60) {
      const p = partes[i - 1], X = cx[i] / tot[i] - fx[i] / fuera[i], Y = -(cy[i] / tot[i] - fy[i] / fuera[i]), d = [R[0] * X + R[3] * Y, -(R[1] * X + R[4] * Y), R[2] * X + R[5] * Y], l = Math.hypot(...d) || 1, lado = [["x mayor", "x menor"], ["abajo (y mayor)", "arriba (y menor)"], ["z mayor", "z menor"]].map((n, e) => Math.abs(d[e]) > l * .4 ? n[d[e] > 0 ? 1 : 0] : "").filter(Boolean);
      avisos.push([fuera[i], `${p.nombre}${p.espejo ? " (la copia del otro lado)" : ""}: ${Math.round(fuera[i] / tot[i] * 100)} % fuera, hasta ${Math.round(peor[i])} unidades${lado.length ? ", por " + lado.join(" y ") : ""}`]);
    }
    // zonas del objeto sin ninguna pieza encima
    const visto = new Uint8Array(gw * gh), huecos = [];
    for (let i = 0; i < falta.length; i++) if (!visto[i] && falta[i] > 12) { const pila = [i]; let k = 0, x0 = gw, y0 = gh, x1 = 0, y1 = 0; visto[i] = 1; while (pila.length) { const q = pila.pop(), x = q % gw, y = q / gw | 0; k++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + e, Y = y + f, r = Y * gw + X; if (X >= 0 && Y >= 0 && X < gw && Y < gh && !visto[r] && falta[r] > 12) { visto[r] = 1; pila.push(r); } } } if (k > 5) huecos.push([k, [x0 * c / v.ex, y0 * c / v.ey, (x1 + 1) * c / v.ex, (y1 + 1) * c / v.ey].map(Math.round)]); }
    return { parecido: a / Math.max(1, b), avisos, huecos: huecos.sort((a, b) => b[0] - a[0]).slice(0, 8).map(h => h[1]) };
  }

  /** Superficie de la foto cuyo color no es el de la pieza que el modelo tiene ahí, en unidades cuadradas. */
  function malColor(v, partes) {
    const paso = Math.max(2, Math.round(3 * v.ex)), col = [0, 0, 0]; let s = 0;
    for (let y = paso; y < v.zh; y += paso) for (let x = paso; x < v.zw; x += paso) {
      const q = y * v.zw + x; if (v.sdw[q] > -2 * v.ex) continue; const p = v.id[q] && partes[v.id[q] - 1]; if (!p) { s++; continue; } if (!p.color || p.pintar) continue;
      bilineal(v.color, v.w, v.h, x / v.ex * v.L, y / v.ey * v.L, 3, col); const c = p.color, l = (col[0] + col[1] + col[2] - c[0] - c[1] - c[2]) / 3; s += Math.min(1, (Math.hypot(col[0] - c[0] - l, col[1] - c[1] - l, col[2] - c[2] - l) + Math.abs(l) * .5) / 80);
    }
    return s * paso * paso / v.ex / v.ey;
  }
  /**
   * Piezas que la foto enseña (por su color) pero que en el modelo quedan tapadas por otra: [{ a, b, area, falta, x, y }].
   * a: la que se ve en la foto; b: la que la tapa; falta: cuántas unidades tendría que salir.
   */
  function tapadas(v, partes) {
    const { R, s, k, C, cu, cv } = v.cam, [, , , , tx, ty] = v.cam.q, W = v.zw, paso = Math.max(3, Math.round(4 * v.ex)), col = [0, 0, 0], pares = new Map();
    const lejos = (a, b) => { const l = (a[0] + a[1] + a[2] - b[0] - b[1] - b[2]) / 3; return Math.hypot(a[0] - b[0] - l, a[1] - b[1] - l, a[2] - b[2] - l) + Math.abs(l) * .35; }, vale = partes.map((p, i) => i).filter(i => partes[i].color && !partes[i].resta && !partes[i].pintar), restan = partes.filter(p => p.resta), vaciado = (A, x, y, z) => restan.some(h => h.orden > A.orden && h.d(x, y, z) < .7);
    for (let y = paso; y < v.zh; y += paso) for (let x = paso; x < W; x += paso) {
      const q = y * W + x, id = v.id[q]; if (!id || v.sdw[q] > -3 * v.ex) continue; const B = partes[id - 1]; if (!B.color || B.resta || B.pintar) continue;
      bilineal(v.color, v.w, v.h, x / v.ex * v.L, y / v.ey * v.L, 3, col); const db = lejos(col, B.color); if (db < 45) continue;
      const w0 = v.z[q] / (1 + k * v.z[q]), e0 = 1 / s, X = x / v.ex, Y = y / v.ey; let mejor = null;
      for (const i of vale) {
        const A = partes[i]; if (A.de === B.de || lejos(col, A.color) > db * .4) continue; let w = w0 + 1;
        for (let n = 0; n < 60 && w > w0 - 90; n++) { const e = e0 * Math.max(.15, 1 - k * w), p = (X - cu) * e - tx, r = (cv - Y) * e - ty, d = A.d(C[0] + R[0] * p + R[3] * r + R[6] * w, C[1] - R[1] * p - R[4] * r - R[7] * w, C[2] + R[2] * p + R[5] * r + R[8] * w); if (d < .7) { if (vaciado(A, C[0] + R[0] * p + R[3] * r + R[6] * w, C[1] - R[1] * p - R[4] * r - R[7] * w, C[2] + R[2] * p + R[5] * r + R[8] * w)) { w -= 3; continue; } if (!mejor || w0 - w < mejor[1]) mejor = [i, Math.max(0, w0 - w)]; break; } w -= Math.max(.7, d * .9); }
      }
      if (!mejor) continue; const c = mejor[0] * 4096 + id, P = pares.get(c) || { a: mejor[0], b: id - 1, f: [], x: 0, y: 0 }; P.f.push(mejor[1]); P.x += X; P.y += Y; pares.set(c, P);
    }
    const celda = paso / v.ex * paso / v.ey; return [...pares.values()].map(P => ({ a: P.a, b: P.b, area: P.f.length * celda, falta: P.f.sort((a, b) => a - b)[Math.floor(P.f.length * .9)], x: Math.round(P.x / P.f.length), y: Math.round(P.y / P.f.length) })).filter(P => P.area > 220).sort((a, b) => b.area - a.area);
  }

  /**
   * Piezas que no tocan a nada: si les falta poco se arriman solas; si no, se avisa. Mira grupos enteros: un farol de tres
   * piezas se mueve junto. Devuelve { mueve: Map(pieza del plano → [dx, dy, dz]), sueltas: [textos] }.
   */
  function arrimar(partes, donde = () => "", k = 1, cerca = 30) {
    const ids = partes.map((_, i) => i).filter(i => !partes[i].resta), n = ids.length, mueve = new Map(), sueltas = [], cache = new Map(), pts = new Map(); if (n < 2) return { mueve, sueltas };
    const puntos = i => {
      let P = pts.get(i); if (P) return P; const p = partes[i], g = F.mallaDe(p, 3, cache), k = p.caja; P = [];
      if (g) { const m = g.pos.length / 3, s = Math.max(1, Math.floor(m / 160)); for (let q = 0; q < m; q += s) P.push([g.pos[q * 3], g.pos[q * 3 + 1], g.pos[q * 3 + 2]]); }
      else for (let a = 0; a <= 7; a++) for (let b = 0; b <= 7; b++) for (let c = 0; c <= 5; c++) { const q = [k[0] + (k[3] - k[0]) * a / 7, k[1] + (k[4] - k[1]) * b / 7, k[2] + (k[5] - k[2]) * c / 5]; if (p.d(...q) < 3) P.push(q); }
      // una placa fina que atraviesa a otra tiene todos sus vértices fuera de ella: se prueban también sitios de su interior
      for (let a = 1; a < 6; a++) for (let b = 1; b < 6; b++) for (let c = 1; c < 6; c++) { const q = [k[0] + (k[3] - k[0]) * a / 6, k[1] + (k[4] - k[1]) * b / 6, k[2] + (k[5] - k[2]) * c / 6]; if (p.d(...q) < 0) P.push(q); }
      if (!P.length) P.push([(k[0] + k[3]) / 2, (k[1] + k[4]) / 2, (k[2] + k[5]) / 2]); pts.set(i, P); return P;
    };
    const lejos = (a, b) => Math.max(a[0] - b[3], b[0] - a[3], a[1] - b[4], b[1] - a[4], a[2] - b[5], b[2] - a[5]), raiz = new Map(ids.map(i => [i, i])), busca = i => { while (raiz.get(i) !== i) i = raiz.get(i); return i; };
    const roza = (a, b) => { const f = partes[b].d, K = partes[b].caja; for (const q of puntos(a)) if (q[0] > K[0] - 1.5 && q[1] > K[1] - 1.5 && q[2] > K[2] - 1.5 && q[0] < K[3] + 1.5 && q[1] < K[4] + 1.5 && q[2] < K[5] + 1.5 && f(...q) < 1.2) return true; return false; };
    const orden = ids.slice().sort((a, b) => { const v = i => { const k = partes[i].caja; return (k[3] - k[0]) * (k[4] - k[1]) * (k[5] - k[2]); }; return v(b) - v(a); });
    for (let x = 0; x < n; x++) for (let y = 0; y < x; y++) { const i = orden[x], j = orden[y], a = busca(i), b = busca(j); if (a !== b && lejos(partes[i].caja, partes[j].caja) < 1.2 && (roza(i, j) || roza(j, i))) raiz.set(a, b); }
    const grupos = new Map(); for (const i of orden) { const r = busca(i); if (!grupos.has(r)) grupos.set(r, []); grupos.get(r).push(i); } if (grupos.size < 2) return { mueve, sueltas };
    const L = [...grupos.values()].sort((a, b) => puntosDe(b) - puntosDe(a)), cuerpo = L[0].slice();
    function puntosDe(g) { const k = [INF, INF, INF, -INF, -INF, -INF]; for (const i of g) for (let e = 0; e < 3; e++) { k[e] = Math.min(k[e], partes[i].caja[e]); k[e + 3] = Math.max(k[e + 3], partes[i].caja[e + 3]); } return (k[3] - k[0] + 1) * (k[4] - k[1] + 1) * (k[5] - k[2] + 1); }
    for (const g of L.slice(1)) {
      if (g.some(i => partes[i].def.suelta === true)) continue; let m = INF, de = -1, a = -1, q0 = null;
      for (const i of g) for (const j of cuerpo) { if (lejos(partes[i].caja, partes[j].caja) > Math.min(m, 200)) continue; for (const q of puntos(i)) { const d = partes[j].d(...q); if (d < m) { m = d; de = i; a = j; q0 = q; } } for (const q of puntos(j)) { const d = partes[i].d(...q); if (d < m) { m = d; de = i; a = j; q0 = null; } } }
      if (de < 0) { sueltas.push(`«${partes[g[0]].nombre}»${donde(partes[g[0]])} está suelta, lejos de todo`); continue; }
      const p = partes[de], fija = g.some(i => partes[i].def.repite || partes[i].def.radial || partes[i].movil !== p.movil);
      if (m <= cerca && !fija && g.some(i => partes[i].copia === 0)) {
        const f = q0 ? partes[a].d : p.d, q = q0 || puntos(a).reduce((x, y) => p.d(...y) < p.d(...x) ? y : x), h = .5, G = [f(q[0] + h, q[1], q[2]) - f(q[0] - h, q[1], q[2]), f(q[0], q[1] + h, q[2]) - f(q[0], q[1] - h, q[2]), f(q[0], q[1], q[2] + h) - f(q[0], q[1], q[2] - h)], l = Math.hypot(...G) || 1, s = q0 ? -1 : 1, D = G.map(x => x / l * s * (m + 1.5));
        if (g.every(i => partes[i].copia !== 0 || !mueve.has(partes[i].orden))) for (const i of g) if (partes[i].copia === 0) mueve.set(partes[i].orden, D);
      } else if (partes[g[0]].copia === 0 || fija) sueltas.push(`«${p.nombre}»${donde(p)} no toca a nada: está a ${Math.round(m / k)} unidades de «${partes[a].nombre}»`);
      cuerpo.push(...g);
    }
    return { mueve, sueltas: [...new Set(sueltas)].slice(0, 12) };
  }

  /* ───── Piezas pegadas a una superficie ───── */

  const cenida = p => p.tipo === "cinta" && !Array.isArray(p.desde) && !(p.esparce && typeof p.esparce === "object") && (!!p.sobre || p.rodea !== undefined || Array.isArray(p.traza));
  const pegada = p => !!p && typeof p === "object" && (cenida(p) || Array.isArray(p.foto) || Array.isArray(p.traza) || Array.isArray(p.calco) || Array.isArray(p.desde) || (!!p.esparce && typeof p.esparce === "object"));
  /**
   * Coloca las piezas señaladas en una foto o lanzadas contra otra pieza, tocando su superficie y orientadas con ella.
   *   foto: [u, v]          la pieza, escrita alrededor de su origen (z hacia fuera), va donde ese punto de la foto toca el modelo
   *   traza: [[u, v], …]    un tubo que sigue la superficie por debajo de esos puntos de la foto: costuras, juntas, correas
   *   calco: [[u, v], …]    un contorno calcado de la foto, hecho placa sobre la superficie: rejillas, chapas, logotipos
   *   desde: [x, y, z]      cae en línea recta desde ese punto, por el eje en que está fuera, hasta tocar
   *   esparce: { sobre, n, … } muchas copias repartidas por la superficie de otra pieza: escamas, hojas, remaches, pelo
   *   cinta con sobre       una correa que se ciñe a una o varias piezas: por sus puntos, por su traza en la foto o dándoles la vuelta (rodea)
   * sobre: la pieza donde se pega (si no, la primera que encuentre). n: número de la foto. Devuelve { plano, fallos }.
   */
  function pegar(plano, partes, vistas, recto) {
    const clave = n => String(n || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase(), fallos = [], porNombre = new Map(), moviles = {}, base = partes.slice(), g = v => Math.round(v * 100) / 100, espejoEn = [num(plano.ejeX, 500), 0, num(plano.ejeZ, 0)]; let todo = null, sale = (plano.partes || []).slice();
    const apunta = p => { const k = clave(p.nombre); if (!p.resta) { if (!porNombre.has(k)) porNombre.set(k, []); porNombre.get(k).push(p); } }; partes.forEach(apunta);
    /** Las piezas con ese nombre; «escalón» vale por «escalón 1», «escalón 2»… */
    const llamadas = n => { if (!n) return null; const L = porNombre.get(clave(n)); if (L) return L; const M = [...porNombre].filter(([k]) => F.seLlama(k, clave(n))).flatMap(([, v]) => v); return M.length ? M : null; };
    const campoDe = (p, cerca) => { const L = llamadas(p.sobre); if (L) { let q = L; if (cerca && L.length > 1) q = [L.reduce((a, b) => b.d(...cerca) < a.d(...cerca) ? b : a)]; return (x, y, z) => { let m = INF; for (const h of q) m = Math.min(m, h.d(x, y, z)); return m; }; } if (!todo) { const ids = base.map((_, i) => i); todo = A.campo(base, ids); } return todo; };
    const cae = (f, linea, w1, w0) => { let w = w1, m = INF, mw = w1; for (let n = 0; n < 220 && w > w0; n++) { const p = linea(w), d = f(...p); if (d < .2) return p; if (d < m) { m = d; mw = w; } w -= Math.max(.35, d * .8); } return m < 16 ? linea(mw) : null; };
    const normal = (f, p) => { const h = .8, a = f(p[0] + h, p[1], p[2]) - f(p[0] - h, p[1], p[2]), b = f(p[0], p[1] + h, p[2]) - f(p[0], p[1] - h, p[2]), c = f(p[0], p[1], p[2] + h) - f(p[0], p[1], p[2] - h); return F.unit([a, b, c]); };
    const enSitio = (N, der, P) => { const k = der[0] * N[0] + der[1] * N[1] + der[2] * N[2]; let X = der.map((v, e) => v - N[e] * k); if (Math.hypot(...X) < .1) { X = Math.abs(N[0]) < .9 ? [1, 0, 0] : [0, 0, 1]; const q = X[0] * N[0] + X[1] * N[1] + X[2] * N[2]; X = X.map((v, e) => v - N[e] * q); } X = F.unit(X); const Y = F.cruz(N, X); return { A: [X[0], Y[0], N[0], X[1], Y[1], N[1], X[2], Y[2], N[2]].map(v => Math.round(v * 1e5) / 1e5), t: P.map(g) }; };
    /** Recta que sale de la cámara por un punto de la foto, según la profundidad w. */
    const rayo = (v, a, b) => { const { R, s, k, C, cu, cv, q } = v.cam, U = recto ? (a + q[4]) * s : a, V = recto ? (b - q[5]) * s : b; return w => { const e = s / Math.max(.15, 1 - k * w), p = (U - cu) / e - q[4], r = (cv - V) / e - q[5]; return [C[0] + R[0] * p + R[3] * r + R[6] * w, C[1] - R[1] * p - R[4] * r - R[7] * w, C[2] + R[2] * p + R[5] * r + R[8] * w]; }; };
    const hondura = v => { const t = [0, 0, 0, 0, 0]; let a = INF, b = -INF; for (const p of base) for (let i = 0; i < 8; i++) { v.cam.f(p.caja[i & 1 ? 3 : 0], p.caja[i & 2 ? 4 : 1], p.caja[i & 4 ? 5 : 2], t); a = Math.min(a, t[2]); b = Math.max(b, t[2]); } return [b + 2, a - 2]; }, honduras = vistas.map(hondura);
    const ok = p => Array.isArray(p) && p.length > 1 && p.slice(0, 2).every(Number.isFinite);
    const pieles = new Map(), pielDe = h => { let m = pieles.get(h); if (!m) { const g = F.mallaDe(h, 2.5); m = g && g.tri.length ? g : A.contornear([h], [0], lim(Math.min(...[0, 1, 2].map(e => h.caja[e + 3] - h.caja[e])) / 8, 1.5, 9)); pieles.set(h, m); } return m; };
    const enSuyo = (h, P) => { const { A, t } = h, x = P[0] - t[0], y = P[1] - t[1], z = P[2] - t[2]; return [A[0] * x + A[3] * y + A[6] * z, A[1] * x + A[4] * y + A[7] * z, A[2] * x + A[5] * y + A[8] * z]; };
    /** Hacia dónde sigue una pieza en ese punto, del principio al final, en sus propios ejes. */
    const rumbo = (h, P) => h.una.guia ? h.una.guia(...enSuyo(h, P)) : h.una.punto(.5)[1];
    /** Las cintas ceñidas que pide una pieza: una por cada sitio donde está escrita, o por cada pieza a la que da la vuelta. */
    const cintas = (p, v, nv) => {
      const H = !p.sobre && Array.isArray(p.traza) ? base.filter(h => !h.resta) : (Array.isArray(p.sobre) ? p.sobre : [p.sobre]).flatMap(n => typeof n === "string" && llamadas(n) || []).filter(h => !h.resta); if (!H.length) return []; const mide = L => { const q = [...new Set(L)].map(h => ({ ...h, resta: false })); return q.length > 1 ? A.campo(q, q.map((_, i) => i)) : q[0].d; };
      const ancho = Math.max(2, num(p.ancho, 20)), o = { cierra: p.cerrado === true, grosor: Math.max(1, num(p.grosor, 5)), alza: num(p.alza, 0), tensa: p.tensa !== false, curvo: p.curvo !== false }, caja = L => [0, 1, 2].map(e => Math.min(...L.map(h => h.caja[e]))).concat([0, 1, 2].map(e => Math.max(...L.map(h => h.caja[e + 3])))), lejos = K => Math.hypot(K[3] - K[0], K[4] - K[1], K[5] - K[2]) * .75 + 4;
      if (p.rodea !== undefined) {
        const r = p.rodea && typeof p.rodea === "object" ? p.rodea : { en: num(p.rodea, .5) }, plano = "xyz".includes(r.eje || "?"), aros = [];
        if (plano) {      // un plano, en los ejes de donde está escrita, que corta las piezas: una vuelta por cada bulto separado
          const e = "xyz".indexOf(r.eje), eje = [0, 1, 2].map(a => a === e ? 1 : 0), I9 = [1, 0, 0, 0, 1, 0, 0, 0, 1], giraI = F.matriz(Array.isArray(r.inclina) ? r.inclina : [0, 0, 0]) || I9, hechos = []; let S = Array.isArray(p.en) ? p.en : p.en ? [p.en] : [{ A: I9, t: [0, 0, 0] }];
          for (const [si, a] of [[p.espejo, 0], [p.espejoZ, 2]]) if (si === true) S = S.flatMap(M => [M, { A: M.A.map((v, q) => (q / 3 | 0) === a ? -v : v), t: M.t.map((v, q) => q === a ? 2 * espejoEn[a] - v : v) }]);
          for (const M of S) {
            const W0 = F.lleva(M.A, ...eje), W = F.unit(F.lleva(M.A, ...F.lleva(giraI, ...eje))), C = F.lleva(M.A, ...eje.map(v => v * num(r.en, 0))).map((v, a) => v + M.t[a]), X = F.unit(F.cruz(Math.abs(W0[1]) < .9 ? [0, 1, 0] : [1, 0, 0], W0)), Y = F.cruz(W0, X), punto = (a, b) => [0, 1, 2].map(k => C[k] + X[k] * a + Y[k] * b), B = [];
            for (const h of H) {      // el corte de cada pieza, con su propia rejilla: lo fino también se ve
              const k = h.caja, q = [INF, INF, -INF, -INF]; for (let i = 0; i < 8; i++) { const v = [k[i & 1 ? 3 : 0] - C[0], k[i & 2 ? 4 : 1] - C[1], k[i & 4 ? 5 : 2] - C[2]], a = v[0] * X[0] + v[1] * X[1] + v[2] * X[2], b = v[0] * Y[0] + v[1] * Y[1] + v[2] * Y[2]; q[0] = Math.min(q[0], a); q[1] = Math.min(q[1], b); q[2] = Math.max(q[2], a); q[3] = Math.max(q[3], b); }
              const o = { P: [], h: [h], a: (q[2] - q[0]) * (q[3] - q[1]) / 576, z: [INF, INF, -INF, -INF] }; for (let a = 0; a <= 24; a++) for (let b = 0; b <= 24; b++) { const x = q[0] + (q[2] - q[0]) * a / 24, y = q[1] + (q[3] - q[1]) * b / 24; if (h.d(...punto(x, y)) < 0) { o.P.push([x, y, o.a]); o.z = [Math.min(o.z[0], x), Math.min(o.z[1], y), Math.max(o.z[2], x), Math.max(o.z[3], y)]; } } if (o.P.length) B.push(o);
            }
            for (let hay = true; hay;) { hay = false; for (let i = 0; i < B.length && !hay; i++) for (let j = i + 1; j < B.length; j++) if (B[i].z[0] - 3 < B[j].z[2] && B[j].z[0] - 3 < B[i].z[2] && B[i].z[1] - 3 < B[j].z[3] && B[j].z[1] - 3 < B[i].z[3]) { const [b] = B.splice(j, 1), a = B[i]; a.P.push(...b.P); a.h.push(...b.h); a.z = [Math.min(a.z[0], b.z[0]), Math.min(a.z[1], b.z[1]), Math.max(a.z[2], b.z[2]), Math.max(a.z[3], b.z[3])]; hay = true; break; } }
            for (const o of B) {
              const s = o.P.reduce((s, k) => [s[0] + k[0] * k[2], s[1] + k[1] * k[2], s[2] + k[2]], [0, 0, 0]), c = punto(s[0] / s[2], s[1] / s[2]), R = Math.hypot(o.z[2] - o.z[0], o.z[3] - o.z[1]) * .5 / Math.max(.3, Math.abs(W[0] * W0[0] + W[1] * W0[1] + W[2] * W0[2])) + Math.hypot(s[0] / s[2] - (o.z[0] + o.z[2]) / 2, s[1] / s[2] - (o.z[1] + o.z[3]) / 2) + 6;
              if (hechos.some(q => Math.hypot(...q.c.map((v, a) => v - c[a])) < 1 && Math.abs(q.W[0] * W[0] + q.W[1] * W[1] + q.W[2] * W[2]) > .999)) continue; hechos.push({ c, W }); aros.push([mide(o.h), c, W, R, true]);
            }
          }
        } else for (const h of H.filter(q => Array.isArray(p.sobre) ? q.de === H[0].de : true).slice(0, 40)) { const [c, W] = h.una.punto(lim(num(r.en, .5), 0, 1)); aros.push([mide(Array.isArray(p.sobre) ? [h, ...H] : [h]), F.lleva(h.A, ...c).map((x, e) => x + h.t[e]), F.lleva(h.A, ...W), lejos(caja([h]))]); }
        const g = F.matriz(Array.isArray(r.inclina) ? r.inclina : [0, 0, 0]) || [1, 0, 0, 0, 1, 0, 0, 0, 1];
        return aros.map(([f, c, W, R, ya]) => { const L = F.lazo(f, c, ya ? W : F.lleva(g, ...W), R, ancho, o.tensa); return L && F.cenir(f, L, { ...o, cierra: true, aro: true }); }).filter(Boolean).map(M => ({ marcos: M, cerrado: true }));
      }
      const f = mide(H); if (Array.isArray(p.traza) && v) { const L = p.traza.filter(ok).map(k => { const P = cae(f, rayo(v, k[0], k[1]), ...honduras[nv]); return P && [...P, Math.max(1, num(k[2], ancho / 2))]; }).filter(Boolean); return L.length > 1 ? [{ marcos: F.cenir(f, L, o) }] : []; }
      const L = (Array.isArray(p.puntos) ? p.puntos : []).filter(Array.isArray).map(k => [num(k[0], 0), num(k[1], 0), num(k[2], 0), Math.max(1, num(k[3], ancho / 2))]); if (L.length < 2) return [];
      return (Array.isArray(p.en) ? p.en : p.en ? [p.en] : [{ A: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] }]).slice(0, 60).map(M => ({ marcos: F.cenir(f, L.map(k => [...F.lleva(M.A, k[0], k[1], k[2]).map((x, e) => x + M.t[e]), k[3]]), o) }));
    };
    /** Sitios repartidos por igual sobre una o varias piezas, sin caer donde otra las tapa. */
    const repartir = (e, H, p) => {
      let s = 2246822519 ^ num(e.semilla, 1) * 7919; const az = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      const n = lim(num(e.n, 40) | 0, 1, 800), T = [], recto = e.recto === true ? 1 : lim(num(e.recto, 0), 0, 1), lado = Array.isArray(e.lado) ? F.unit(e.lado.map(v => num(v, 0))) : recto ? [0, -1, 0] : null, abre = Math.cos(lim(num(e.abre, 80), 5, 180) * Math.PI / 180), Z = Array.isArray(e.zona) && e.zona.length === 6 ? e.zona.map(v => num(v, 0)) : null, libres = (Array.isArray(e.sin) ? e.sin : [e.sin]).flatMap(n => typeof n === "string" && llamadas(n) || []), margen = num(e.margen, 12); let S = 0;
      for (const h of H) { const m = pielDe(h), P = m.pos; for (let t = 0; t < m.tri.length; t += 3) { const [a, b, c] = [m.tri[t] * 3, m.tri[t + 1] * 3, m.tri[t + 2] * 3], N = F.cruz([P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]]), l = Math.hypot(...N); if (l < 1e-6) continue; T.push([h, a, b, c, S += l / 2]); } }
      if (!T.length) return []; const M = lim(n * 14, 600, 9000), C = [], tapa = base.filter(q => !H.includes(q) && !q.resta && H.some(h => A.pisan(h.caja, q.caja, 4))), huecos = base.filter(q => q.resta && H.some(h => A.pisan(h.caja, q.caja, 2))); let vale = 0;
      for (let i = 0; i < M; i++) {
        const u = az() * S; let a = 0, b = T.length - 1; while (a < b) { const c = a + b >> 1; if (T[c][4] < u) a = c + 1; else b = c; } const [h, i0, i1, i2] = T[a], P = pielDe(h).pos, r = Math.sqrt(az()), k = az(), w = [1 - r, r * (1 - k), r * k], Q = [0, 1, 2].map(j => P[i0 + j] * w[0] + P[i1 + j] * w[1] + P[i2 + j] * w[2]);
        const N = normal(h.d, Q); if (lado && N[0] * lado[0] + N[1] * lado[1] + N[2] * lado[2] < abre) continue; if (Z && Q.some((v, j) => v < Z[j] || v > Z[j + 3])) continue; const O = Q.map((v, j) => v + N[j] * 2); if (libres.some(q => q.d(...Q) < margen) || tapa.some(q => q.d(...O) < 0) || huecos.some(q => q.d(...O) < 0) || H.some(q => q !== h && q.d(...O) < 0)) continue; vale++; C.push([Q, N, h]);
      }
      // el primero que llega se queda el sitio; si no caben todos, se juntan un poco más
      const area = S * vale / M, sale = []; let R = num(e.separa, 0) > 0 ? num(e.separa, 0) : Math.sqrt(area / n) * .92;
      for (let v = 0; v < 9 && sale.length < n; v++) { const c = Math.max(R, .5), G = new Map(), clave = Q => Q.map(x => Math.floor(x / c)), mete = q => { const k = clave(q[0]).join(); if (!G.has(k)) G.set(k, []); G.get(k).push(q[0]); }; sale.forEach(mete); for (const q of C) { if (sale.length >= n) break; if (q.usada) continue; const [x, y, z] = clave(q[0]); let libre = true; for (let i = -1; i < 2 && libre; i++) for (let j = -1; j < 2 && libre; j++) for (let k = -1; k < 2 && libre; k++) for (const w of G.get([x + i, y + j, z + k].join()) || []) if (Math.hypot(w[0] - q[0][0], w[1] - q[0][1], w[2] - q[0][2]) < R) { libre = false; break; } if (libre) { q.usada = true; sale.push(q); mete(q); } } if (num(e.separa, 0) > 0) break; R *= .82; }
      const fija = F.unit(Array.isArray(e.hacia) ? e.hacia.map(v => num(v, 0)) : [0, 1, 0]), sigue = /^(final|punta)$/.test(e.hacia) ? 1 : /^(principio|raiz)$/.test(e.hacia) ? -1 : 0, vuelta = lim(num(e.giro, 0), 0, 180) * Math.PI / 180;
      if (sigue && largoDe(p)) sale.splice(0, sale.length, ...sale.filter(([Q, N, h]) => { const D = F.lleva(h.A, ...rumbo(h, Q)); return Math.abs(D[0] * N[0] + D[1] * N[1] + D[2] * N[2]) < .8; }));      // en los dos extremos no hay hacia dónde peinar
      return sale.map(([Q, N0, h]) => { const hacia = sigue ? F.lleva(h.A, ...rumbo(h, Q)).map(v => v * sigue * (e.alReves ? -1 : 1)) : fija, N = recto ? F.unit(N0.map((v, j) => v * (1 - recto) - (j === 1 ? recto : 0))) : N0, k = hacia[0] * N[0] + hacia[1] * N[1] + hacia[2] * N[2]; let Y = hacia.map((v, j) => v - N[j] * k); if (Math.hypot(...Y) < .08) { Y = [0, 0, 1].map((v, j) => v - N[j] * N[2]); if (Math.hypot(...Y) < .08) Y = [1, 0, 0]; } Y = F.unit(Y); let X = F.cruz(Y, N); if (vuelta) { const g = (az() * 2 - 1) * vuelta, c = Math.cos(g), s = Math.sin(g), X2 = X.map((v, j) => v * c + Y[j] * s); Y = Y.map((v, j) => v * c - X[j] * s); X = X2; } return { A: [X[0], Y[0], N[0], X[1], Y[1], N[1], X[2], Y[2], N[2]].map(v => Math.round(v * 1e5) / 1e5), t: Q.map(g), N0, h }; });
    };
    /** Lo que mide un mechón, o nada si la pieza no lo es. */
    const largoDe = p => p.mechon || (p.tipo === "mechon" && num(p.largo, 60));
    /**
     * Las copias de lo que se amolda a donde nace: los mechones encogen donde la pieza es fina, y lo que no trae color toma el de debajo.
     * Se juntan por tamaño y por color, para que salgan pocas piezas distintas.
     */
    const amoldar = (q, L, va, tonos) => {
      const l = largoDe(q), G = new Map(), C = []; let s = 77; const az = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
      for (const E of L) {
        let f = va ? va[0] + (va[1] - va[0]) * az() : 1; if (l) { let r = 0; for (let i = 1; i < 11; i++) r = Math.max(r, -E.h.d(...E.t.map((x, e) => x - E.N0[e] * l * i * .11))); f *= lim(r / (l * .42), .3, 1); } const n = Math.round(Math.log(f) / .2); let c = tonos.length ? F.leerColor(tonos[az() * tonos.length | 0]) : A.colorEn(E.h, ...E.t, E.N0), k = -1;
        if (c) { if (!tonos.length) { const v = [.93, 1, 1.05][az() * 3 | 0]; c = c.map(x => Math.min(255, x * v)); } let m = C.length > 15 ? 1e9 : 13; C.forEach((o, i) => { const d = Math.hypot(o[0] - c[0], o[1] - c[1], o[2] - c[2]); if (d < m) { m = d; k = i; } }); if (k < 0) k = C.push(c) - 1; } const w = n + "·" + k; if (!G.has(w)) G.set(w, { f: Math.exp(n * .2), k, S: [] }); G.get(w).S.push(E);
      }
      return [...G.values()].map(v => ({ ...v, color: v.k < 0 ? null : "#" + C[v.k].map(x => Math.round(x).toString(16).padStart(2, "0")).join("") }));
    };
    sale = sale.map(p => p && p.deEsparce ? null : p);      // las variantes de otra vez se vuelven a hacer
    (plano.partes || []).forEach((p, i) => {
      if (!pegada(p) || p.deEsparce) return; const q = { ...p }, nombre = p.nombre || p.tipo, nv = Math.max(0, vistas.findIndex(v => v.foto === num(p.n, 1) - 1)), v = vistas[nv], der = v && [v.cam.R[0], -v.cam.R[1], v.cam.R[2]]; let bien = false;
      if (p.esparce) {
        const e = p.esparce, H = llamadas(e.sobre || p.sobre) || (e.sobre || p.sobre ? [] : base.filter(h => !h.resta)), L = H.length ? repartir(e, H, p) : [], va = Array.isArray(e.varia) ? [num(e.varia[0], .8), num(e.varia[1], 1.2)] : null, lista = Array.isArray(p.tonos) ? p.tonos : p.local ? null : e.tonos, tonos = Array.isArray(lista) ? lista.filter(c => F.leerColor(c)) : [], tallas = va ? p.local ? 3 : 5 : 1, k = Math.min(L.length, Math.ceil(Math.max(tallas, tonos.length) / tallas) * tallas);
        if (L.length) {      // las variantes de tamaño y de tono son piezas aparte, cada una con sus copias
          delete q.espejo; delete q.espejoZ; const enSitios = (w, S) => Array.isArray(w.local) ? S.flatMap(E => w.local.map(M => ({ A: F.por(E.A, M.A), t: F.lleva(E.A, ...M.t).map((x, i) => g(x + E.t[i])) }))) : S.map(E => ({ A: E.A, t: E.t }));
          if (largoDe(p) || (!p.color && !tonos.length && L.some(E => E.h.color))) {
            const V = amoldar(p, L, va, tonos).map((v, j, T) => { const w = Math.abs(v.f - 1) < .01 ? { ...q } : { ...F.escalar({ partes: [{ ...q, esparce: undefined }] }, v.f).partes[0], esparce: e, fusion: q.fusion }; return { ...w, siembra: { j, k: T.length, n: L.length, t: v.S.map(E => E.t), ...(!j && { de: p }) }, ...(v.color && { color: v.color }), en: enSitios(w, v.S) }; });
            sale[i] = V[0]; for (const w of V.slice(1)) sale.push({ ...w, deEsparce: true }); for (const w of V) F.leerPartes({ ...plano, partes: [w] }).forEach(apunta); return;
          }
          const V = Array.from({ length: k }, (_, j) => { const f = va ? va[0] + (va[1] - va[0]) * (j % tallas) / (tallas - 1) : 1, w = f === 1 ? { ...q } : { ...F.escalar({ partes: [{ ...q, esparce: undefined }] }, f).partes[0], esparce: e }, S = L.filter((_, m) => m % k === j); return { ...w, siembra: { j, k, n: L.length, t: S.map(E => E.t), ...(!j && { de: p }) }, ...(tonos.length && { color: tonos[j % tonos.length] }), en: enSitios(w, S) }; });
          sale[i] = V[0]; for (const w of V.slice(1)) sale.push({ ...w, deEsparce: true }); for (const w of V) F.leerPartes({ ...plano, partes: [w] }).forEach(apunta); return;
        }
        fallos.push(`«${nombre}» no encuentra «${e.sobre || p.sobre || "dónde"}» para repartirse`); sale[i] = null; return;
      }
      if (cenida(p)) {
        const L = cintas(p, v, nv); delete q.en; if (!L.length) { fallos.push(`«${nombre}» no encuentra por dónde ceñirse a «${[].concat(p.sobre || "ninguna pieza").join("», «")}»`); sale[i] = null; return; }
        sale[i] = { ...q, ...L[0], ...(p.rodea !== undefined && (L.length > 1 || (p.rodea && /^[xyz]$/.test(p.rodea.eje))) && { espejo: false, espejoZ: false }) }; for (const w of L.slice(1)) sale.push({ ...sale[i], ...w, deEsparce: true }); for (const w of [sale[i], ...sale.slice(sale.length - L.length + 1)]) F.leerPartes({ ...plano, partes: [w] }).forEach(apunta); return;
      }
      if (Array.isArray(p.desde)) {
        // ejes: los del grupo donde está escrita, porque cae por ellos; arriba: los que dicen dónde queda su y
        const apoya = (D0, B = null, U = B) => {
          const L = llamadas(p.sobre) || base, K = [INF, INF, INF, -INF, -INF, -INF], T = B && [B[0], B[3], B[6], B[1], B[4], B[7], B[2], B[5], B[8]], campo = campoDe(p, D0), f = B ? (x, y, z) => campo(...F.lleva(B, x, y, z)) : campo, D = B ? F.lleva(T, ...D0) : D0; let P;
          for (const h of L) { if (!B) for (let e = 0; e < 3; e++) { K[e] = Math.min(K[e], h.caja[e]); K[e + 3] = Math.max(K[e + 3], h.caja[e + 3]); } else for (let i = 0; i < 8; i++) { const k = h.una.caja, q = F.lleva(h.A, k[i & 1 ? 3 : 0], k[i & 2 ? 4 : 1], k[i & 4 ? 5 : 2]); F.lleva(T, q[0] + h.t[0], q[1] + h.t[1], q[2] + h.t[2]).forEach((v, e) => { K[e] = Math.min(K[e], v); K[e + 3] = Math.max(K[e + 3], v); }); } }
          const fuera = [0, 1, 2].map(e => Math.max(K[e] - D[e], D[e] - K[e + 3])), alto = D[1] > K[1] && D[1] < K[4], C = [0, 1, 2].map(e => e === 1 && alto ? D[1] : (K[e] + K[e + 3]) / 2), l = Math.hypot(C[0] - D[0], C[1] - D[1], C[2] - D[2]);
          if (Array.isArray(p.hacia)) { const d = F.unit(p.hacia.map(v => num(v, 0))), R = l + Math.hypot(K[3] - K[0], K[4] - K[1], K[5] - K[2]); P = cae(f, w => D.map((x, e) => x + d[e] * (R - w)), R, 0); }      // lanzada en la dirección que se diga
          else if (p.hacia === "centro" && l > 1) P = cae(f, w => D.map((x, e) => C[e] + (x - C[e]) * w / l), l + 1, 0);      // en línea recta hacia el eje de la pieza, sin subir ni bajar
          else { const e = "xyz".includes(p.hacia) && p.hacia ? "xyz".indexOf(p.hacia) : fuera.indexOf(Math.max(...fuera)), sg = D[e] > (K[e] + K[e + 3]) / 2 ? 1 : -1; P = cae(f, w => D.map((x, j) => j === e ? sg * w : x), sg * D[e] + 1, sg * (sg > 0 ? K[e] : K[e + 3]) - 2); }
          if (!P) return null; if (B) P = F.lleva(B, ...P); const N = normal(campo, P); if (!U) return enSitio(N, Math.abs(N[1]) > .95 ? [1, 0, 0] : [N[2], 0, -N[0]], P);
          const W = F.lleva(U, 0, 1, 0), k = W[0] * N[0] + W[1] * N[1] + W[2] * N[2]; return enSitio(N, Math.abs(k) > .95 ? F.lleva(U, F.determinante(U) < 0 ? -1 : 1, 0, 0) : F.cruz(W, N), P);
        };
        if (!Array.isArray(p.desde[0])) { const E = apoya([0, 1, 2].map(e => num(p.desde[e], 0)), p.ejes); if (E) { q.en = E; bien = true; } }
        else {      // un conjunto entero, en uno o varios sitios
          const junta = (E, M) => ({ A: F.por(E.A, M.A), t: F.lleva(E.A, ...M.t).map((x, e) => g(x + E.t[e])) }), S = p.desde.map((D, j) => apoya([0, 1, 2].map(e => num(D[e], 0)), p.ejes?.[j], p.arriba?.[j])); q.en = S.flatMap((E, j) => E ? (p.local || [{ A: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] }]).map(M => junta(E, p.voltea && p.voltea[j] ? junta({ A: [-1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] }, M) : M)) : []); bien = q.en.length > 0;
          const mv = p.movil && plano.moviles && plano.moviles[p.movil], E = S.find(Boolean); if (mv && mv.apoyado && E) { const a = F.lleva(E.A, mv.eje[0], -mv.eje[1], mv.eje[2]); moviles[p.movil] = { ...mv, apoyado: false, eje: [a[0], -a[1], a[2]], ...(Array.isArray(mv.pivote) && { pivote: F.lleva(E.A, ...mv.pivote).map((x, e) => g(x + E.t[e])) }) }; }
        }
      } else if (!v) { q.en ||= null; if (!q.en) delete q.en; bien = !!q.en; }
      else if (Array.isArray(p.foto) && ok(p.foto)) { const f = campoDe(p), P = cae(f, rayo(v, ...p.foto), ...honduras[nv]); if (P) { q.en = enSitio(normal(f, P), der, P); bien = true; } }
      else if (Array.isArray(p.traza)) { const f = campoDe(p), r = num(p.r, 4), L = p.traza.filter(ok).map(k => { const P = cae(f, rayo(v, k[0], k[1]), ...honduras[nv]); if (!P) return null; const N = normal(f, P), s = num(p.alza, r * .35); return [...P.map((x, e) => g(x + N[e] * s)), num(k[2], r)]; }).filter(Boolean); if (L.length > 1) { q.tipo = "tubo"; q.puntos = L; bien = true; } }
      else if (Array.isArray(p.calco)) {
        const K = p.calco.filter(ok), c = [0, 1].map(e => (Math.min(...K.map(k => k[e])) + Math.max(...K.map(k => k[e]))) / 2), f = campoDe(p), P = K.length > 2 && cae(f, rayo(v, ...c), ...honduras[nv]);
        if (P) {      // el plano de la placa: el que mejor sigue la superficie bajo todo el contorno
          const S = K.map(k => cae(f, rayo(v, ...k), ...honduras[nv])).filter(Boolean), N0 = normal(f, P), N = F.unit(S.reduce((a, s) => normal(f, s).map((x, e) => a[e] + x), N0.map(x => x * 2))), E = enSitio(N, der, P), dentro = k => { const l = rayo(v, ...k), a = l(0), b = l(1), d = b.map((x, e) => x - a[e]), w = N.reduce((s, x, e) => s + x * (P[e] - a[e]), 0) / (N.reduce((s, x, e) => s + x * d[e], 0) || 1e-6), H = a.map((x, e) => x + d[e] * w - P[e]); return [g(E.A[0] * H[0] + E.A[3] * H[1] + E.A[6] * H[2]), g(E.A[1] * H[0] + E.A[4] * H[1] + E.A[7] * H[2])]; };
          q.puntos = K.map(dentro);
          q.tipo = "silueta"; q.en = E; bien = q.puntos.every(k => k.every(Number.isFinite) && Math.hypot(...k) < 1200);
        }
      }
      if (!bien) { fallos.push(`«${nombre}» no cae sobre ${p.sobre ? `«${p.sobre}»` : "ninguna pieza"}`); sale[i] = null; return; }
      sale[i] = q; F.leerPartes({ ...plano, partes: [q] }).forEach(apunta);
    });
    return { plano: { ...plano, partes: sale, ...(plano.moviles && { moviles: { ...plano.moviles, ...moviles } }) }, fallos };
  }

  /** Vista de una dirección, sin perspectiva y con las unidades del plano: para que la IA vea y mida lo que la foto no enseña. */
  function mirada(partes, lista, giro, alza, vistas, lado = 720) {
    const c = [0, 1, 2].map(e => { let a = INF, b = -INF; for (const p of partes) if (!p.resta) { a = Math.min(a, p.caja[e]); b = Math.max(b, p.caja[e + 3]); } return [a, b]; }), C = c.map(k => (k[0] + k[1]) / 2), prueba = proyector([giro, alza, 0, 1, 0, 0, 0], C, 0, 0), t = [0, 0, 0, 0, 0]; let U = 0, V = 0;
    for (let i = 0; i < 8; i++) { prueba.f(c[0][i & 1], c[1][i >> 1 & 1], c[2][i >> 2 & 1], t); U = Math.max(U, Math.abs(t[0])); V = Math.max(V, Math.abs(t[1])); } U += 12; V += 12;
    const e = lado / Math.max(U, V) / 2, v = { zw: Math.round(U * 2 * e), zh: Math.round(V * 2 * e), ex: e, ey: e, cam: proyector([giro, alza, 0, 1, 0, 0, 0], C, U, V) }; A.mirarDesde(v, partes, lista);
    // qué eje del objeto va a lo ancho y cuál a lo alto, y dónde cae su cero
    const R = v.cam.R, visto = vistas && loQueSeVe(v, C, U, V, vistas), eje = (a, s) => { const k = a.map(Math.abs), i = k.indexOf(Math.max(...k)); return { eje: "xyz"[i], signo: a[i] * s > 0 ? 1 : -1, centro: C[i] }; }, m = mapaDe(v, partes, visto);
    return { ...m, U, V, ancho: eje([R[0], -R[1], R[2]], 1), alto: eje([R[3], -R[4], R[5]], -1) };
  }
  /** Qué píxeles de una vista sin perspectiva enseñan algo que ya sale en alguna foto. */
  function loQueSeVe(v, C, U, V, vistas) {
    const W = v.zw, H = v.zh, R = v.cam.R, sal = new Uint8Array(W * H), t = [0, 0, 0, 0, 0];
    for (let q = 0; q < W * H; q++) {
      if (!v.id[q]) continue; const p = (q % W + .5) / v.ex - U, r = V - ((q / W | 0) + .5) / v.ey, w = v.z[q], x = R[0] * p + R[3] * r + R[6] * w + C[0], y = C[1] - R[1] * p - R[4] * r - R[7] * w, z = R[2] * p + R[5] * r + R[8] * w + C[2];
      for (const f of vistas) { f.cam.f(x, y, z, t); const a = Math.floor(t[0] * f.ex), b = Math.floor(t[1] * f.ey); if (a < 0 || b < 0 || a >= f.zw || b >= f.zh) continue; const o = b * f.zw + a; if (f.z[o] - t[2] / Math.max(.15, 1 - f.cam.k * t[2]) < 5) { sal[q] = 1; break; } }
    }
    return sal;
  }
  /** Un color inventado para cada pieza, muy distinto del de las demás: con el suyo, lo negro sobre negro no se distingue. */
  function colorDeMapa(n) { const h = n * .381966 % 1 * 6, l = [.62, .78, .5][n % 3], c = (1 - Math.abs(2 * l - 1)) * (.62 + n % 2 * .3), x = c * (1 - Math.abs(h % 2 - 1)), m = l - c / 2; return [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h) % 6].map(v => (v + m) * 255); }
  /** Las piezas vistas desde una cámara, cada una de un color y con algo de sombra (pálido donde diga "visto"), y de quién es cada píxel (orden + 1). */
  function mapaDe(v, partes, visto) {
    const W = v.zw, H = v.zh, px = new Uint8ClampedArray(W * H * 4), de = new Uint16Array(W * H), colores = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const q = y * W + x, id = v.id[q]; if (!id) continue; const z = i => v.z[i] > -1e9 ? v.z[i] : v.z[q], gx = lim((z(q + 1) - z(q - 1)) * v.ex, -8, 8), gy = lim((z(q + W) - z(q - W)) * v.ey, -8, 8), l = Math.hypot(gx, gy, 2), luz = .62 + .42 * Math.max(0, (.5 * gx * -1 + .6 * gy + 1.3) / l), c = colores[partes[id - 1].orden] ||= colorDeMapa(partes[id - 1].orden);
      const k = visto && visto[q] ? .2 : 1; for (let e = 0; e < 3; e++) px[q * 4 + e] = Math.min(255, (c[e] * k + 205 * (1 - k)) * luz); px[q * 4 + 3] = 255; de[q] = partes[id - 1].orden + 1;
    }
    return { foto: v.foto, w: W, h: H, px, de, ex: v.ex, ey: v.ey };
  }

  /** Pone el centro en el origen, apoya el modelo en el suelo y le da el grosor pedido. */
  function asentar(modelos, puntos, g, eje = []) {
    const min = [INF, INF, INF], max = [-INF, -INF, -INF]; for (let i = 0; i < puntos.length; i++) { const e = i % 3, v = puntos[i]; if (v < min[e]) min[e] = v; if (v > max[e]) max[e] = v; }
    const c = [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2]; for (const e of [0, 2]) if (Number.isFinite(eje[e]) && Math.abs(eje[e] - c[e]) < (max[e] - min[e]) * .2) c[e] = eje[e];
    const mete = p => { for (let i = 0; i < p.length; i += 3) { p[i] -= c[0]; p[i + 1] -= c[1]; p[i + 2] = (p[i + 2] - c[2]) * g; } return p; };
    for (const m of modelos) { mete(m.pos); if (g !== 1 && m.nor) for (let i = 0; i < m.nor.length; i += 3) { const z = m.nor[i + 2] / g, l = Math.hypot(m.nor[i], m.nor[i + 1], z) || 1; m.nor[i] /= l; m.nor[i + 1] /= l; m.nor[i + 2] = z / l; } }
    return { origen: c, mete };
  }
  /** Alrededor de qué gira el modelo: un personaje, de su cadera; lo simétrico, de su plano; lo escrito en código, de su [0,0]. */
  function ejeDe(plano, eje, plano0, codigo) {
    const J = plano.esqueleto || {}, c = Array.isArray(J.cadera) && J.cadera.length === 3 && !(Array.isArray(J.cuello) && Math.hypot(J.cuello[0] - J.cadera[0], J.cuello[2] - J.cadera[2]) > Math.abs(J.cuello[1] - J.cadera[1])) ? J.cadera : null;
    return [eje === 0 ? plano0 : c ? c[0] : codigo ? 0 : NaN, 0, eje === 2 ? plano0 : c ? c[2] : codigo ? 0 : NaN];
  }
  /** Una foto de frente pero ladeada o desde arriba: el giro que endereza el modelo ya hecho (y hacia arriba). null si está recto. */
  function enderezar(plano) {
    const inc = lim(num(plano.inclinacion, 0), -85, 85) * Math.PI / 180, w = -lim(num(plano.giro, 0), -80, 80) * Math.PI / 180; if (!inc && !w) return null;
    const ci = Math.cos(inc), si = Math.sin(inc), c = Math.cos(w), s = Math.sin(w); return [c, -s * si, s * ci, 0, ci, si, -s, -c * si, c * ci];
  }
  /** Eje y centro de giro de cada pieza móvil: los que diga la IA o el centro de la pieza. */
  function ponerEjes(modelos, plano, lleva, choca, M) {
    const signo = {};
    for (const x of modelos) for (const k of x.grupos) {
      const mv = plano.moviles && plano.moviles[k.nombre] || {}, q = mv.pivote, a = [INF, INF, INF], b = [-INF, -INF, -INF];
      for (const h of x.grupos) if (h.nombre === k.nombre) for (let i = h.desde; i < h.desde + h.n; i++) for (let e = 0; e < 3; e++) { const v = x.pos[x.idx[i] * 3 + e]; a[e] = Math.min(a[e], v); b[e] = Math.max(b[e], v); }
      k.eje = Array.isArray(mv.eje) && mv.eje.length === 3 && mv.eje.every(Number.isFinite) ? F.unit(mv.eje) : { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[mv.eje] || [0, 0, 1]; if (M) k.eje = F.lleva(M, ...k.eje); k.giro = k.nombre ? lim(Math.abs(num(mv.giro, 360)), 5, 360) * (num(mv.giro, 1) < 0 ? -1 : 1) : 0;
      k.pivote = !k.nombre ? [0, 0, 0] : Array.isArray(q) && q.length === 3 && q.every(Number.isFinite) ? lleva(...q) : a.map((v, e) => (v + b[e]) / 2);
      // una tapa abre hacia donde no atraviesa el resto; si da igual, hacia donde diga el plano
      if (k.nombre && Math.abs(k.giro) < 360) k.giro *= signo[k.nombre] ??= choca(x, k, 1) > choca(x, k, -1) ? -1 : 1;
    }
  }
  /** Cuántos puntos de una pieza móvil acaban dentro del resto al girar en un sentido. */
  const chocar = (partes, alPlano) => (x, k, s) => {
    const otras = partes.filter(p => p.movil !== k.nombre && !p.resta), P = x.pos, paso = Math.max(3, Math.floor(k.n / 400)), [ex, ey, ez] = k.eje; let n = 0;
    for (const parte of [.15, .4, .7, 1]) {
      const w = k.giro * s * parte * Math.PI / 180, c = Math.cos(w), q = Math.sin(w);
      for (let i = k.desde; i < k.desde + k.n; i += paso) {
        const o = x.idx[i] * 3, a = P[o] - k.pivote[0], b = P[o + 1] - k.pivote[1], d = P[o + 2] - k.pivote[2], h = (ex * a + ey * b + ez * d) * (1 - c), v = alPlano(k.pivote[0] + a * c + (ey * d - ez * b) * q + ex * h, k.pivote[1] + b * c + (ez * a - ex * d) * q + ey * h, k.pivote[2] + d * c + (ex * b - ey * a) * q + ez * h);
        for (const p of otras) { const K = p.caja; if (v[0] < K[0] || v[1] < K[1] || v[2] < K[2] || v[0] > K[3] || v[1] > K[4] || v[2] > K[5]) continue; if (p.d(...v) < -3) { n++; break; } }
      }
    }
    return n;
  };
  /** Articulaciones del plano en los ejes finales; las del otro lado que falten salen por simetría. */
  function huesosDe(plano, lleva) {
    const E = plano.esqueleto; if (!E || typeof E !== "object") return null; const s = {}, eje = plano.simetria === "z" ? 2 : 0, c = eje === 2 ? num(plano.ejeZ, 0) : num(plano.ejeX, 500), ok = p => Array.isArray(p) && p.length >= 2 && p.slice(0, 3).every(Number.isFinite);
    for (const [n, p] of Object.entries(E)) if (ok(p)) s[n] = [p[0], p[1], num(p[2], 0)];
    if (plano.simetria !== "no") for (const n of Object.keys(s)) { const o = n.endsWith("D") ? n.slice(0, -1) + "I" : n.endsWith("I") ? n.slice(0, -1) + "D" : null; if (o && !s[o]) { const q = s[n].slice(); q[eje] = 2 * c - q[eje]; s[o] = q; } }
    for (const n in s) s[n] = [...lleva(...s[n])]; return Object.keys(s).length > 5 ? s : null;
  }
  /** ¿Toca cada arista a dos triángulos justos, mirando solo dónde están los puntos, como hace un programa de impresión? */
  function limpia({ pos, tri }) {
    const V = new Map(), P = Int32Array.from({ length: pos.length / 3 }, (_, i) => { const k = [0, 1, 2].map(e => Math.fround(pos[i * 3 + e] * .1)).join(); let n = V.get(k); if (n === undefined) V.set(k, n = V.size); return n; }), E = new Map();
    for (let t = 0; t < tri.length; t += 3) for (let e = 0; e < 3; e++) { const a = P[tri[t + e]], b = P[tri[t + (e + 1) % 3]]; if (a === b) return false; const k = a < b ? a * 67108864 + b : b * 67108864 + a; E.set(k, (E.get(k) || 0) + 1); } for (const n of E.values()) if (n !== 2) return false; return true;
  }
  /** Trozos sueltos de una malla: [{ vol, t: triángulos }], el mayor primero. Un volumen negativo es una burbuja de dentro. */
  function trozos({ pos: P, tri }) {
    const n = P.length / 3, r = Int32Array.from({ length: n }, (_, i) => i), b = i => { while (r[i] !== i) i = r[i] = r[r[i]]; return i; }, S = new Map(); for (let t = 0; t < tri.length; t += 3) { r[b(tri[t + 1])] = b(tri[t]); r[b(tri[t + 2])] = b(tri[t]); }
    for (let t = 0; t < tri.length; t += 3) { const q = b(tri[t]), [a, c, d] = [tri[t] * 3, tri[t + 1] * 3, tri[t + 2] * 3]; let s = S.get(q); if (!s) S.set(q, s = { vol: 0, t: [] }); s.t.push(t); s.vol += (P[a] * (P[c + 1] * P[d + 2] - P[c + 2] * P[d + 1]) - P[a + 1] * (P[c] * P[d + 2] - P[c + 2] * P[d]) + P[a + 2] * (P[c] * P[d + 1] - P[c + 1] * P[d])) / 6; }
    return [...S.values()].sort((a, b) => Math.abs(b.vol) - Math.abs(a.vol));
  }
  /**
   * Una sola malla cerrada con todo unido, para imprimir. conchas: las piezas que van juntas, con los huecos que solo las vacían a ellas.
   * mm: lo que medirá de alto. Lo muy fino (hojas, cables, placas) se engorda hasta lo que una impresora puede sacar, lo que casi se toca
   * se une, y se quitan las migas y las burbujas de dentro.
   */
  function unirTodo(partes, conchas, tosca, mm = 100) {
    const K = [INF, -INF]; for (const p of partes) if (!p.resta) { K[0] = Math.min(K[0], p.caja[1]); K[1] = Math.max(K[1], p.caja[4]); } const medio = lim(.42 * (K[1] - K[0]) / mm, 1, 7);
    const gorda = partes.map(p => { if (p.resta) return p; const g = Math.max(.9, medio - (p.una.fino || 4)), d = p.d, K = p.caja.map((v, i) => i < 3 ? v - g : v + g); return { ...p, d: (x, y, z) => Math.max(d(x, y, z) - g, K[0] - x, x - K[3], K[1] - y, y - K[4], K[2] - z, z - K[5]), caja: K, una: { ...p.una, fino: Math.max(p.una.fino || 4, medio), salto_: A.saltoDe(p) } }; });
    const h = 2.4 * medio, pasos = A.pasosDe(gorda.map(p => ({ ...p, detalle: 1 })), conchas.flat(), h, 260000), P = conchas.map(ids => {
      const llenas = ids.map(i => gorda[i]).filter(p => !p.resta), caja = [0, 1, 2, 3, 4, 5].map(e => (e < 3 ? Math.min : Math.max)(...llenas.map(p => p.caja[e])));
      return { ...llenas[0], caja, fusion: 0, cerca: (c, m) => { const L = A.cercanas(gorda, ids, c, m); return { d: A.campo(gorda, L), salto: Math.max(1.15, ...L.map(i => A.saltoDe(gorda[i]))), paso: Math.min(h, ...L.map(i => pasos.get(i))) }; } };
    });
    let m = A.contornear(P, P.map((_, i) => i), h, pasos), s; const deja = (m, T) => ({ pos: m.pos, tri: Uint32Array.from(T.flatMap(({ t }) => t.flatMap(i => [m.tri[i], m.tri[i + 1], m.tri[i + 2]]))) }), poco = 12 * medio ** 3, sirven = m => { const T = trozos(m); return T.filter((t, i) => !i || t.vol > poco); };
    m = deja(m, sirven(m));
    // al simplificar, dos partes pueden acabar tocándose por una arista: entonces se simplifica un poco menos
    for (const e of tosca ? [5, 4, 3, 2, 1, .3] : [.3, .2, .1]) { s = A.separar(A.simplificar({ pos: m.pos.slice(), tri: m.tri.slice() }, e)); s = deja(s, sirven(s)); if (limpia(s)) break; } const { pos, tri } = s;
    for (let i = 1; i < pos.length; i += 3) pos[i] *= -1; for (let i = 0; i < tri.length; i += 3) { const a = tri[i]; tri[i] = tri[i + 1]; tri[i + 1] = a; }
    return { pos, tri, cerrado: cerrada(tri) };
  }
  const gruposDe = partes => { const c = new Set(); for (const p of partes) if (p.movil && !p.resta) c.add(p.movil); return ["", ...[...c].slice(0, 12)]; };

  function construirEspacio(o) {
    let plano = { ...o.plano }; const recto = !!o.frente && !(Array.isArray(plano.fotos) && plano.puntos), hecho = plano.ajustado === true; const eje = recto ? -1 : plano.simetria === "z" ? 2 : plano.simetria === "x" ? 0 : -1, plano0 = eje === 2 ? num(plano.ejeZ, 0) : num(plano.ejeX, 500);
    const imagenes = !o.frente ? [] : recto ? [o.frente] : [o.frente, ...(o.otras || [])], fotos = recto ? [{}] : (plano.fotos || []).slice(0, imagenes.length);
    const sit = !imagenes.length || recto ? { cam: [], nombres: [], P: [], D: [] } : situar(plano.puntos || {}, fotos, imagenes.map(i => { const L = Math.max(i.w, i.h) / 1000; return [i.w / L, i.h / L]; }));
    const vistas = [], errores = sit.cam.map(c => c ? Math.round(c.error * 10) / 10 : null);
    if (recto) {      // vista de frente: el plano está dibujado sobre la propia imagen y la cámara mira recta
      const im = o.frente, L = Math.max(im.w, im.h) / 1000, b = prepararVista(im, o.tolerancia), px = p => (Array.isArray(p) ? p : []).filter(Array.isArray).map(k => [num(k[0], -1) / b.esc + b.x0, num(k[1], -1) / b.esc + b.y0]), v = (plano.huecos || []).length || (plano.contorno || []).length ? prepararVista(im, o.tolerancia, px(plano.huecos), px(plano.contorno)) : b;
      const cam = proyector([0, 0, 0, 1 / (b.esc * L), b.x0 * b.esc, -b.y0 * b.esc, 0], [0, 0, 0], 0, 0); cam.error = 0; sit.cam = [cam]; errores.push(0);
      vistas.push(A.fotoDeTrabajo({ ...v, L, cam, fondo: colorFondo(im.px, im.w, im.h).paleta[0] || [-999, 0, 0], foto: 0 }, bilineal, o.calidad < 1 ? .9 : 1.15));
    } else imagenes.forEach((im, i) => {
      const c = sit.cam[i]; if (!c || c.error > 45) return;
      const L = Math.max(im.w, im.h) / 1000, px = p => (Array.isArray(p) ? p : []).filter(Array.isArray).map(k => [k[0] * L, k[1] * L]), f = fotos[i];
      const v = prepararVista(im, i ? im.tolerancia : o.tolerancia, px(f.huecos), px(f.contorno));
      vistas.push(A.fotoDeTrabajo({ ...v, L, cam: c, fondo: colorFondo(im.px, im.w, im.h).paleta[0] || [-999, 0, 0], foto: i }, bilineal, o.calidad < 1 ? .9 : 1.15));
    });
    if (!vistas.length && imagenes.length) throw new Error("No he podido situar la foto respecto al modelo.");
    // los números del plano se corrigen con las fotos: así la IA sigue trabajando sobre lo que de verdad se ve
    if (imagenes.length && !recto && !hecho) { plano = moverPlano(plano, corrimiento(sit, eje, plano0), eje, plano0); plano.puntos = Object.fromEntries(sit.nombres.map((n, i) => [n, sit.P[i].map((x, e) => Math.round((x + sit.D[i][e]) * 100) / 100)])); }
    const conPegadas = !hecho && (plano.partes || []).some(pegada) ? plano.partes : null; if (conPegadas) plano = { ...plano, partes: plano.partes.map(p => pegada(p) ? null : p) };
    let partes = F.leerPartes(plano); if (!partes.some(p => !p.resta)) throw new Error("El modelo ha salido vacío.");
    if (vistas.length === 1 && !hecho) {      // con varias fotos ya mandan los puntos de todas; moverla por una sola la sacaría de las demás
      const C = A.crearConchas(partes, gruposDe(partes)); A.mallar(C, 1.5, .3); A.mirarDesde(vistas[0], partes, C.lista);
      const m = new Map([...alinear(partes, vistas[0])].map(([de, d]) => [partes[de].orden, d])); if (m.size) { plano = moverPlano(plano, (x, y, z, i) => m.get(i) || [0, 0, 0], eje, plano0); partes = F.leerPartes(plano); }
      if (recto) {      // de frente, lo que la foto enseña tiene que estar delante: se saca lo que falte, si con eso casa mejor
        const mira = partes => { const C = A.crearConchas(partes, gruposDe(partes)); A.mallar(C, 1.5, .3); A.mirarDesde(vistas[0], partes, C.lista); return { L: tapadas(vistas[0], partes), mal: malColor(vistas[0], partes) }; }; let hoy = mira(partes); const hechas = new Set();
        for (let n = 0; n < 6; n++) {
          const t = hoy.L.find(t => t.area > 400 && t.falta < 60 && !hechas.has(partes[t.a].orden + "·" + partes[t.b].orden)); if (!t) break; const i = partes[t.a].orden, p = plano.partes[i], k = t.falta + 2.5; hechas.add(i + "·" + partes[t.b].orden);
          const otro = p.tipo === "silueta" && !Array.isArray(p.c) ? { ...plano, partes: plano.partes.map((q, j) => j === i ? { ...q, grosor: Math.round(num(q.grosor, 40) + 2 * k) } : q) } : moverPlano(plano, (x, y, z, j) => j === i ? [0, 0, k] : [0, 0, 0], eje, plano0), P = F.leerPartes(otro), r = mira(P);
          if (r.mal < hoy.mal - t.area * .3) { hoy = r; plano = otro; partes = P; }
        }
      }
    }
    const escala = num(plano.escala, 1), donde = p => ` (con centro en [${[0, 1, 2].map(e => Math.round((p.caja[e] + p.caja[e + 3]) / 2 / escala * (e === 1 && !o.frente ? -1 : 1)) || 0)}])`;
    const junta = hecho ? { mueve: new Map(), sueltas: [] } : arrimar(partes, donde, escala); if (junta.mueve.size) { plano = moverPlano(plano, (x, y, z, i) => junta.mueve.get(i) || [0, 0, 0], eje, plano0); partes = F.leerPartes(plano); }
    let sinSitio = []; if (conPegadas) { const r = pegar({ ...plano, partes: plano.partes.map((p, i) => p || conPegadas[i]) }, partes, vistas, recto); plano = r.plano; sinSitio = r.fallos; partes = F.leerPartes(plano); }
    const conTodas = (plano.partes || []).filter(p => p && !p.deEsparce).length, estilo = S && S.ESTILOS[o.estilo] ? o.estilo : null;
    if (estilo) {      // el modelo del que sale el estilo no necesita mucho detalle; en pocas caras, lo diminuto solo haría ruido
      const talla = o.talla || S.tallaDe(estilo, partes); o = { ...o, talla, triangulos: S.ESTILOS[estilo].triangulos(talla), textura: 1024, calidad: .45, niveles: o.niveles && [] };
      // la roña y los bordes gastados, a este tamaño, solo serían ruido
      partes = partes.map(p => { const C = p.def && p.def.capas; return !Array.isArray(C) ? p : { ...p, capas: undefined, def: { ...p.def, capas: C.filter(c => c && c.tipo !== "suciedad" && c.tipo !== "desgaste") } }; });
      if (estilo === "lowpoly") { partes = S.preparar(partes, talla); o.tope = lim(1400 / Math.sqrt(talla), 12, 34); }
    }
    const grupos = gruposDe(partes), s = A.acabar({ partes, grupos, vistas, bilineal, eje, plano0, triangulos: o.avance ? Math.max(o.triangulos, Math.min(60000, partes.length * 55)) : o.triangulos, tope: o.tope, textura: o.textura || 1024, relieve: o.relieve, luces: o.luces, fiel: recto, holgura: plano.esqueleto ? 40 : 0, calidad: o.calidad || 1, niveles: o.niveles });
    const { C, manchas, ...listo } = s, entera = o.niveles && (!estilo || estilo === "lowpoly") ? unirTodo(partes, C.lista.map(c => c.ids), estilo, num(o.impresion, 100)) : null, salen = [listo, ...s.niveles], todo = [...salen, ...(entera ? [entera] : [])], grueso = num(o.grosor, 1);
    const M = recto ? enderezar(plano) : null; if (M) for (const m of todo) for (const [a, n] of [[m.pos, 3], [m.nor, 3], [m.tan, 4]]) if (a) for (let i = 0; i < a.length; i += n) { const v = F.lleva(M, a[i], a[i + 1], a[i + 2]); a[i] = v[0]; a[i + 1] = v[1]; a[i + 2] = v[2]; }
    const { origen, mete } = asentar(todo, s.pos.slice(), grueso, M ? [] : ejeDe(plano, eje, plano0, !o.frente)), lleva = (x, y, z) => [...mete(M ? F.lleva(M, x, -y, z) : [x, -y, z])], T = M && [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]];
    const alPlano = (x, y, z) => { x += origen[0]; y += origen[1]; z = z / grueso + origen[2]; if (!T) return [x, -y, z]; const v = F.lleva(T, x, y, z); v[1] *= -1; return v; };
    ponerEjes(salen, plano, lleva, chocar(partes, alPlano), M); listo.entera = entera;
    // otros colores: se ponen antes que el estilo, para que los cubos y los ladrillos también los lleven
    if (X && o.aspecto) { const a = { ...o.aspecto, familias: o.aspecto.familias || X.familias(listo, plano.partes) }; if (!estilo && !o.niveles) listo.original = { tex: listo.tex, mr: listo.mr }; for (const m of salen) Object.assign(m, X.aplicar(m, plano.partes, a)); listo.aspecto = a; }
    if (estilo) { const c = lleva(eje === 0 ? plano0 : 0, 0, eje === 2 ? plano0 : 0), deCodigo = !o.frente, centro = [eje === 0 || deCodigo ? c[0] : 0, eje === 2 || deCodigo ? c[2] : 0]; Object.assign(listo, S.aplicar(listo, { estilo, talla: o.talla, partes, alPlano, centro }), { estilo }); }
    // personajes y animales: huesos y cuánto tira cada uno de cada punto
    const J = E && huesosDe(plano, lleva), huesos = J && E.huesos(J, partes.some(p => p.quieta && !p.resta));
    if (huesos) {
      const piezas = partes.filter(p => !p.resta).map(p => { const k = p.caja, c = [INF, INF, INF, -INF, -INF, -INF]; for (let i = 0; i < 8; i++) lleva(k[i & 1 ? 3 : 0], k[i & 2 ? 4 : 1], k[i & 4 ? 5 : 2]).forEach((v, e) => { c[e] = Math.min(c[e], v); c[e + 3] = Math.max(c[e + 3], v); }); return { nombre: `«${p.nombre}»${donde(p)}`, corto: `«${p.nombre}»`, cuelga: p.def?.cuelga, conj: p.def?.conj, material: p.material, pelo: p.material === "pelo", quieta: p.quieta, caja: c, d: T || grueso !== 1 ? (x, y, z) => p.d(...alPlano(x, y, z)) : (x, y, z) => p.d(x + origen[0], -y - origen[1], z + origen[2]) }; });
      for (const m of salen) {
        const { hj, hw, separa } = E.pesar(m.pos, m.idx, piezas, huesos); Object.assign(m, { hj, hw, huesos }); if (m !== listo) continue; const vivas = E.animaciones(huesos, true), en = (n, ...u) => { const a = vivas.find(a => a.nombre === n); return a ? u.map(u => E.matrices(huesos, a.f(u))) : []; };
        const malas = separa([...en("andar", .25, .75), ...en("saludar", .3)]), otras = separa([...en("sentado", .5), ...en("celebrar", .5), ...en("atacar", .5), ...en("caer", .9)], 3).filter(x => !malas.some(y => y.pieza === x.pieza));      // en las posturas más forzadas solo cuenta lo que se va lejos
        listo.separadas = [...malas, ...otras].slice(0, 10).map(s => `${piezas[s.pieza].nombre}${s.con.length ? ` (y con ella ${[...new Set(s.con.map(k => piezas[k].corto))].slice(0, 4).join(", ")}${new Set(s.con.map(k => piezas[k].corto)).size > 4 ? "…" : ""})` : ""} se separa ${Math.round(s.falta / escala)} unidades de ${piezas[s.de].nombre}`);
      }
    }
    const cuentas = vistas.map(v => comparaSilueta(v, partes)), camaras = vistas.map((v, i) => ({ foto: v.foto, giro: Math.atan2(v.cam.R[6], v.cam.R[8]), alza: Math.asin(lim(v.cam.R[7], -1, 1)), error: v.cam.error, parecido: cuentas[i].parecido }));
    // para la revisión: dónde cae cada punto de referencia, y qué pieza hay en cada píxel de la foto
    const fallos = [], tt = [0, 0, 0, 0, 0], desvio = vistas.map(() => []);
    vistas.forEach((v, i) => sit.nombres.forEach((n, j) => {
      const o = fotos[v.foto].puntos && fotos[v.foto].puntos[n]; if (!Array.isArray(o) || !o.every(Number.isFinite)) return;
      v.cam.f(...sit.P[j], tt); const x = Math.round(tt[0] - o[0]), y = Math.round(tt[1] - o[1]); desvio[i].push(Math.hypot(x, y)); if (Math.hypot(x, y) < 6) return;
      fallos.push([Math.hypot(x, y), `${n}${vistas.length > 1 ? ` (foto ${v.foto + 1})` : ""}: tu [x,y,z] cae en [${Math.round(tt[0])},${Math.round(tt[1])}] y lo marcaste en [${o.map(Math.round)}]`]);
    }));
    const mapas = vistas.map(v => mapaDe(v, partes));
    camaras.forEach((c, i) => {
      const v = vistas[i], P = [0, 1, 2].map(e => { let a = 0; for (let j = e; j < listo.pos.length; j += 3) a += listo.pos[j]; return a / (listo.pos.length / 3); }), Q0 = alPlano(...P), a = v.cam.f(...Q0, [0, 0, 0, 0, 0]).slice();
      c.escala = [0, 1, 2].map(e => { const Q = Q0.slice(); Q[e] += 10; const b = v.cam.f(...Q, [0, 0, 0, 0, 0]); return [Math.round(b[0] - a[0]), Math.round(b[1] - a[1])]; });      // cuánto se mueve en la foto lo que se mueve 10 en cada eje
      c.desvio = desvio[i].reduce((a, b) => a + b, 0) / (desvio[i].length || 1); c.huecos = cuentas[i].huecos; });
    const enPlano = recto ? (q => (u, v) => [u / q[3] - q[4], v / q[3] + q[5]])(vistas[0].cam.q) : (u, v) => [u, v]; if (recto) for (const c of camaras) c.huecos = c.huecos.map(h => [...enPlano(h[0], h[1]), ...enPlano(h[2], h[3])].map(Math.round));
    const tapa = vistas.flatMap((v, i) => tapadas(v, partes).filter(t => t.falta >= 4).slice(0, 8).map(t => `«${partes[t.a].nombre}» se ve en la foto${vistas.length > 1 ? " " + (v.foto + 1) : ""} alrededor de [${enPlano(t.x, t.y).map(Math.round)}], pero la tapa «${partes[t.b].nombre}» por ${Math.max(1, Math.round(t.falta))} unidades`));
    const avisos = cuentas.flatMap(c => c.avisos).sort((a, b) => b[0] - a[0]).map(a => a[1]);
    return { ...listo, plano: { ...plano, ajustado: true }, mapas, tapadas: tapa, sueltas: junta.sueltas, sinSitio, miradas: (o.miradas || []).map(([a, b, palido]) => mirada(partes, C.lista, a, b, palido && vistas)), arrimadas: junta.mueve.size, fallos: fallos.sort((a, b) => b[0] - a[0]).slice(0, 14).map(f => f[1]), triAlta: listo.idx.length / 3, vertices: listo.pos.length / 3, partes: partes.length, uso: { piezas: conTodas, copias: partes.length, tope: 1600 }, camaras, origen, errores, avisos: [...new Map(avisos.map(a => [a.split(":")[0], a])).values()].slice(0, 25), corregidos: sit.nombres.map((n, i) => [n, Math.round(Math.hypot(...sit.D[i]))]).filter(k => k[1] > 25), cobertura: vistas.length ? camaras.reduce((a, c) => a + c.parecido, 0) / camaras.length : 1, tomas: vistas.map(v => v.foto), liso: vistas.length ? vistas[0].liso : true, cubre: vistas.length ? vistas[0].cubre : 0 };
  }

  /* ───── Entrada ───── */

  function construir(o) {
    if (o.plano && (!o.frente || (Array.isArray(o.plano.partes) && o.plano.partes.length))) return construirEspacio(o); if (o.triangulos < 0) o = { ...o, triangulos: 30000 };
    const enPx = (v, pts) => (Array.isArray(pts) ? pts : []).filter(p => Array.isArray(p)).map(p => [num(p[0], -1) / v.esc + v.x0, num(p[1], -1) / v.esc + v.y0]);
    let vista = prepararVista(o.frente, o.tolerancia);
    const plano = o.plano || null;
    if (plano && ((plano.huecos || []).length || (plano.contorno || []).length)) {
      const base = vista;   // el plano se escribió sobre este recorte: se conserva su origen y escala
      vista = { ...prepararVista(o.frente, o.tolerancia, enPx(base, plano.huecos), enPx(base, plano.contorno)), x0: base.x0, y0: base.y0, esc: base.esc, W: base.W, H: base.H };
    }
    const partes = leerPartes(plano), vol = volumen(vista, partes, o.detalle);
    soldarContactos(vol);
    const m = limpiar(mallar(vol), partes.length ? .01 : .12);      // sin plano, los trozos sueltos suelen ser fondo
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

  return { construir, prepararVista, recortar, autoTolerancia, situar, moverPlano, corrimiento };
}
if (typeof module !== "undefined") module.exports = crearMotor;
