/**
 * Visor 3D propio (WebGL2): materiales metal/rugosidad con reflejos de estudio, sombra en el suelo, relieve,
 * sombra de rincones, piezas móviles y esqueleto con animaciones. Sin librerías.
 *
 * cargar(g): g = { pos, nor, uv, tan, idx, tex, nrm, mr, tw, th, nw, nh, grupos, huesos, hj, hw } con la y hacia arriba.
 *            Sin texturas, basta con { pos } de triángulos sueltos.
 * pintar(v): v = { giro, alza, zoom, dx, dy, modo, suelo, tiempo, mover, pose, elegida, tinte }.  modo: final · color · volumen · alambre
 */
function crearVisor(lienzo) {
  "use strict";
  const gl = lienzo.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl) return { ok: false, cargar() {}, repintar() {}, vaciar() {}, pintar() {}, encajar: v => v, tocar: () => null, colores() {}, alVolver() {}, perdido: () => false };
  const LADO = 1536, HUESOS = 40; let P = {}, malla = null, tx = {}, FB = {}, vao, bufs = [], env, sh, lineas = null, colores = { mesa: [1, 1, 1], pieza: [.8, .5, .3], rejilla: [.8, .8, .8] };

  /* ───── Matrices por columnas ───── */
  const por = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let f = 0; f < 4; f++) r[c * 4 + f] = a[f] * b[c * 4] + a[4 + f] * b[c * 4 + 1] + a[8 + f] * b[c * 4 + 2] + a[12 + f] * b[c * 4 + 3]; return r; };
  const I4 = Float32Array.from([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /** Cámara en `ojo` mirando con los ejes x (derecha), y (arriba), z (hacia quien mira). */
  const mirarM = (x, y, z, o) => Float32Array.from([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -punto(x, o), -punto(y, o), -punto(z, o), 1]);
  const orto = (a, b, n, f) => Float32Array.from([1 / a, 0, 0, 0, 0, 1 / b, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
  /** Giro alrededor de un eje que pasa por c. */
  function girar(e, a, c) { const s = Math.sin(a), k = Math.cos(a), t = 1 - k, [x, y, z] = e, R = [t * x * x + k, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + k, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + k, 0]; return Float32Array.from([...R, c[0] - (R[0] * c[0] + R[4] * c[1] + R[8] * c[2]), c[1] - (R[1] * c[0] + R[5] * c[1] + R[9] * c[2]), c[2] - (R[2] * c[0] + R[6] * c[1] + R[10] * c[2]), 1]); }

  /* ───── El estudio de fotos: cúpula clara, tres pantallas de luz y suelo oscuro ───── */
  const PANTALLAS = [[-38, 46, .62, .42, [5.8, 5.65, 5.4]], [72, 18, .26, .62, [2.1, 2.25, 2.5]], [165, 30, .8, .11, [2.4, 2.5, 2.65]], [-105, 12, .14, .7, [1.3, 1.3, 1.4]]].map(([az, el, a, b, c]) => { az *= Math.PI / 180; el *= Math.PI / 180; const n = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], u = unit(cruz([0, 1, 0], n)); return { n, u, v: cruz(n, u), a, b, c }; });
  const paso = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  /** Suma en s la luz que llega de la dirección d. espejo: lo que se refleja, con más contraste que lo que ilumina, como en una foto de estudio, y con el suelo claro a lo lejos y oscuro bajo el objeto. */
  function estudio(d, s, m, espejo) {
    const t = paso(-.12, .1, d[1]), h = Math.max(0, d[1]), c = espejo ? .62 + .3 * h : 1, f = espejo ? 2.9 - 1.5 * paso(.1, .7, -d[1]) : 1; let r = .15 * f + ((.42 + .32 * h) * c - .15 * f) * t, g = .143 * f + ((.433 + .34 * h) * c - .143 * f) * t, b = .139 * f + ((.453 + .37 * h) * c - .139 * f) * t;
    for (const p of PANTALLAS) { const k = punto(d, p.n); if (k <= .05) continue; const x = Math.abs(punto(d, p.u) / k), y = Math.abs(punto(d, p.v) / k), w = (1 - paso(p.a * .93, p.a * 1.05, x)) * (1 - paso(p.b * .93, p.b * 1.05, y)); if (w) { r += p.c[0] * w; g += p.c[1] * w; b += p.c[2] * w; } }
    s[0] += r * m; s[1] += g * m; s[2] += b * m;
  }
  function crearEntorno() {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const s = [0, 0, 0], W = 256, NIV = 7;
    for (let q = 0; q < NIV; q++) {
      const w = W >> q, h = w / 2, r = q / (NIV - 1), a = r * r, px = new Float32Array(w * h * 4), n = q ? Math.min(160, 40 + q * 24) : 1;
      const M = Array.from({ length: n }, (_, i) => { let b = i, v = 0, f = .5; while (b) { v += f * (b & 1); b >>= 1; f /= 2; } const u = (i + .5) / n, c = Math.sqrt((1 - v) / (1 + (a * a - 1) * v)), z = Math.sqrt(1 - c * c), H = [z * Math.cos(u * 2 * Math.PI), z * Math.sin(u * 2 * Math.PI), c]; return [2 * c * H[0], 2 * c * H[1], 2 * c * c - 1]; }).filter(l => l[2] > 0);
      for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) {
        const f = (x + .5) / w * 2 * Math.PI - Math.PI, g = (y + .5) / h * Math.PI, d = [Math.sin(f) * Math.sin(g), Math.cos(g), Math.cos(f) * Math.sin(g)]; s[0] = s[1] = s[2] = 0; let p = 0;
        if (!q) { estudio(d, s, 1, true); p = 1; } else { const u = unit(cruz(Math.abs(d[1]) < .95 ? [0, 1, 0] : [1, 0, 0], d)), v = cruz(d, u); for (const l of M) { estudio([u[0] * l[0] + v[0] * l[1] + d[0] * l[2], u[1] * l[0] + v[1] * l[1] + d[1] * l[2], u[2] * l[0] + v[2] * l[1] + d[2] * l[2]], s, l[2], true); p += l[2]; } }
        px[o] = s[0] / p; px[o + 1] = s[1] / p; px[o + 2] = s[2] / p; px[o + 3] = 1;
      }
      gl.texImage2D(gl.TEXTURE_2D, q, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, px);
    }
    for (const [k, v] of [[gl.TEXTURE_MAX_LEVEL, NIV - 1], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    // luz difusa en nueve armónicos
    const C = new Float32Array(27); for (let y = 0; y < 48; y++) for (let x = 0; x < 96; x++) { const f = (x + .5) / 96 * 2 * Math.PI - Math.PI, g = (y + .5) / 48 * Math.PI, d = [Math.sin(f) * Math.sin(g), Math.cos(g), Math.cos(f) * Math.sin(g)], w = Math.sin(g) * (2 * Math.PI / 96) * (Math.PI / 48); s[0] = s[1] = s[2] = 0; estudio(d, s, 1); [.282095, .488603 * d[1], .488603 * d[2], .488603 * d[0], 1.092548 * d[0] * d[1], 1.092548 * d[1] * d[2], .315392 * (3 * d[2] * d[2] - 1), 1.092548 * d[0] * d[2], .546274 * (d[0] * d[0] - d[1] * d[1])].forEach((b, i) => { const k = [1, 2 / 3, 2 / 3, 2 / 3, .25, .25, .25, .25, .25][i]; for (let e = 0; e < 3; e++) C[i * 3 + e] += s[e] * b * k * w; }); }
    sh = C; return t;
  }

  /* ───── Programas ───── */
  const COMUN = `#version 300 es
    precision highp float; precision highp sampler2DShadow;`;
  const VERT = `${COMUN}
    layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 t; layout(location=3) in vec4 g; layout(location=4) in vec4 hj; layout(location=5) in vec4 hw;
    uniform mat4 vp, lp, pieza; uniform float piel; uniform mat4 hueso[${HUESOS}]; out vec3 vp3, vn, vg, vb; out vec2 vt; out vec4 vl;
    void main(){ mat4 m = pieza; if (piel > .5) m = hueso[int(hj.x)] * hw.x + hueso[int(hj.y)] * hw.y + hueso[int(hj.z)] * hw.z + hueso[int(hj.w)] * hw.w;
      vec4 w = m * vec4(p, 1.0); vp3 = w.xyz; mat3 r = mat3(m); vn = r * n; vg = r * g.xyz; vb = cross(vn, vg) * g.w; vt = t; vl = lp * w; gl_Position = vp * w; }`;
  const LUZ = `
    uniform sampler2DShadow sombra; uniform float hSombra;
    float tapada(vec4 l, float r){ vec3 q = l.xyz / l.w * .5 + .5; if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return 1.0; float s = 0.0;
      float a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832; mat2 g = mat2(cos(a), sin(a), -sin(a), cos(a));
      for (int i = 0; i < 12; i++) { float k = (float(i) + .5) / 12.0, f = float(i) * 2.39996; s += texture(sombra, vec3(q.xy + g * vec2(cos(f), sin(f)) * sqrt(k) * r, q.z - hSombra)); } return s / 12.0; }`;
  const FRAG = `${COMUN}
    in vec3 vp3, vn, vg, vb; in vec2 vt; in vec4 vl; out vec4 sale; ${LUZ}
    uniform sampler2D tex, nrm, mr, env; uniform vec3 color, ojo, sol, sh[9]; uniform float conTex, modo, alfa, gira, brilla, suave; uniform vec2 giroEnv;
    vec3 enEnv(vec3 d){ return vec3(d.x * giroEnv.x - d.z * giroEnv.y, d.y, d.x * giroEnv.y + d.z * giroEnv.x); }
    vec3 reflejo(vec3 d, float r){ d = enEnv(d); return textureLod(env, vec2(atan(d.x, d.z) / 6.28318531 + .5, acos(clamp(d.y, -1.0, 1.0)) / 3.14159265), r * 6.0).rgb; }
    vec3 difusa(vec3 d){ d = enEnv(d); return max(vec3(0.0), sh[0] * .282095 + .488603 * (sh[1] * d.y + sh[2] * d.z + sh[3] * d.x) + 1.092548 * (sh[4] * d.x * d.y + sh[5] * d.y * d.z + sh[7] * d.x * d.z) + sh[6] * .315392 * (3.0 * d.z * d.z - 1.0) + sh[8] * .546274 * (d.x * d.x - d.y * d.y)); }
    vec3 neutro(vec3 c){ float x = min(c.r, min(c.g, c.b)), o = (x < .08 ? x - 6.25 * x * x : .04) * (1.0 - .55 * suave); c -= o; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float n = 1.0 - .0576 / (p + .24 - .76); c *= n / p; return mix(c, vec3(n), 1.0 - 1.0 / (.15 * (p - n) + 1.0)); }
    void main(){
      vec3 n = normalize(vn), v = normalize(ojo - vp3); if (dot(n, v) < -.2 && conTex < .5) n = -n;
      if (modo > 2.5) { sale = vec4(color, 1.0); return; }
      vec3 b = conTex > .5 ? texture(tex, vt).rgb : color, q = vec3(1.0, .55, 0.0);
      if (conTex > .5 && modo < .5) { vec3 m = texture(nrm, vt).xyz * 2.0 - 1.0; n = normalize(vg * m.x + vb * m.y + n * m.z); }
      if (conTex > .5) q = texture(mr, vt).rgb;
      if (modo > .5 && modo < 1.5) { float k = .72 + .34 * max(dot(n, normalize(mix(sol, v, .5))), 0.0); sale = vec4(pow(b * k * mix(.75, 1.0, q.r), vec3(1.0 / 2.2)), 1.0); return; }
      if (modo > 1.5) { b = color; q = vec3(q.r, .6, 0.0); }
      float ao = mix(q.r, 1.0, .45 * suave), r = clamp(q.g, .045, 1.0), met = q.b * (1.0 - .6 * suave);      // suave: lo sacado de una foto ya trae sus sombras; con luz pareja se ve como en ella
      vec3 dx = dFdx(n), dy = dFdy(n); r = sqrt(clamp(r * r + min(.2, .3 * (dot(dx, dx) + dot(dy, dy))), 0.0, 1.0));
      vec3 f0 = mix(vec3(.04), b, met), dif = b * (1.0 - met), R = reflect(-v, n); float nv = clamp(dot(n, v), .001, 1.0);
      vec4 c = r * vec4(-1.0, -.0275, -.572, .022) + vec4(1.0, .0425, 1.04, -.04); float a4 = min(c.x * c.x, exp2(-9.28 * nv)) * c.x + c.y; vec2 ab = vec2(-1.04, 1.04) * a4 + c.zw;
      float oe = clamp(pow(nv + ao, exp2(-16.0 * r - 1.0)) - 1.0 + ao, 0.0, 1.0);
      dif *= 1.0 - .24 * max(n.y, 0.0);      // lo que mira al cielo recibe todas las luces a la vez: sin esto, un césped se quema
      vec3 rebota = max(vec3(ao), ((ao * (2.0404 * dif - .3324) + (-4.7951 * dif + .6417)) * ao + (2.7552 * dif + .6903)) * ao);      // en los rincones de lo claro rebota la luz: no se ven sucios
      vec3 luz = dif * mix(difusa(n), vec3(.86), .7 * suave) * rebota + reflejo(R, r) * (f0 * ab.x + ab.y) * oe * (1.0 - mix(.6, .3, met) * suave);
      float nl = max(dot(n, sol), 0.0), s = nl > 0.0 ? tapada(vl, .0022) * smoothstep(0.0, .15, dot(normalize(vn), sol)) : 0.0;
      if (s > 0.0) { vec3 h = normalize(sol + v); float nh = max(dot(n, h), 0.0), a = r * r, a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0, D = a2 / (3.14159 * d * d), k = a * .5, V = .25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k)); vec3 F = f0 + (1.0 - f0) * pow(1.0 - max(dot(v, h), 0.0), 5.0); luz += (dif / 3.14159 + min(D * V, 12.0) * F) * nl * s * vec3(1.42, 1.37, 1.3) * (1.0 - .65 * suave); }
      luz += b * brilla + brilla * .06;
      float al = alfa < 1.0 ? clamp(alfa + dot(reflejo(R, r) * (f0 * ab.x + ab.y), vec3(.4)), 0.0, 1.0) : 1.0;
      sale = vec4(pow(neutro(luz), vec3(1.0 / 2.2)), al); }`;
  const HONDO = `${COMUN}
    out vec4 sale; void main(){ sale = vec4(1.0); }`;
  const ALTURA = `${COMUN}
    in vec3 vp3; out vec4 sale; uniform float y0, alto; void main(){ float h = clamp((vp3.y - y0) / alto, 0.0, 1.0); sale = vec4(pow(1.0 - h, 6.0)); }`;
  const PLANO = `${COMUN}
    layout(location=0) in vec2 q; out vec2 c; void main(){ c = q * .5 + .5; gl_Position = vec4(q, 0.0, 1.0); }`;
  const BORRA = `${COMUN}
    in vec2 c; out vec4 sale; uniform sampler2D tex; uniform vec2 d; void main(){ float s = 0.0, p = 0.0; for (int i = -9; i <= 9; i++) { float w = exp(-float(i * i) / 34.0); s += texture(tex, c + d * float(i)).r * w; p += w; } sale = vec4(s / p); }`;
  const SUELOV = `${COMUN}
    layout(location=0) in vec2 q; uniform mat4 vp, lp; uniform vec4 sitio; out vec2 c; out vec4 vl; void main(){ vec4 w = vec4(sitio.x + q.x * sitio.w, sitio.y, sitio.z + q.y * sitio.w, 1.0); c = q; vl = lp * w; gl_Position = vp * w; }`;
  const SUELOF = `${COMUN}
    in vec2 c; in vec4 vl; out vec4 sale; ${LUZ} uniform sampler2D tex; uniform vec3 color; uniform float escala, malla;
    void main(){ float f = 1.0 - smoothstep(.55, 1.0, length(c)), s = (1.0 - tapada(vl, .012)) * .3; vec2 u = c * escala * .5 + .5; float a = u.x > 0.0 && u.y > 0.0 && u.x < 1.0 && u.y < 1.0 ? texture(tex, u).r : 0.0; s = 1.0 - (1.0 - s) * (1.0 - min(a * 1.3, .72));
      vec2 g = c * malla, l = abs(fract(g - .5) - .5) / fwidth(g); float k = (1.0 - min(min(l.x, l.y), 1.0)) * .55 * f; s *= f; sale = vec4(mix(color, vec3(0.0), s / max(1e-4, s + k * (1.0 - s))), s + k * (1.0 - s)); }`;
  function programa(v, f) {
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); }
    gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace("[0]", ""); u[k] = gl.getUniformLocation(p, k); } return { p, u };
  }
  function lienzoAparte(l, hondo) {
    const f = gl.createFramebuffer(), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    if (hondo) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, l, l, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); }
    else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, l, l, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); }
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { f, t, l };
  }
  function iniciar() {
    P = { ver: programa(VERT, FRAG), hondo: programa(VERT, HONDO), alto: programa(VERT, ALTURA), borra: programa(PLANO, BORRA), suelo: programa(SUELOV, SUELOF) };
    env = crearEntorno(); FB = { luz: lienzoAparte(LADO, true), a: lienzoAparte(256), b: lienzoAparte(256) }; vao = gl.createVertexArray(); bufs = Array.from({ length: 9 }, () => gl.createBuffer()); tx = {}; lineas = null;
    FB.cuadro = gl.createVertexArray(); gl.bindVertexArray(FB.cuadro); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    gl.enable(gl.DEPTH_TEST);
  }

  /* ───── Carga ───── */
  function sinSoldar(d) { const n = d.length / 3, nor = new Float32Array(d.length); for (let i = 0; i < d.length; i += 9) { const u = [d[i + 3] - d[i], d[i + 4] - d[i + 1], d[i + 5] - d[i + 2]], v = [d[i + 6] - d[i], d[i + 7] - d[i + 1], d[i + 8] - d[i + 2]], k = unit(cruz(u, v)); for (let j = 0; j < 9; j++) nor[i + j] = k[j % 3]; } return { nor, n }; }
  function cargar(g) {
    const pos = g.pos, min = [1 / 0, 1 / 0, 1 / 0], max = [-1 / 0, -1 / 0, -1 / 0]; for (let i = 0; i < pos.length; i++) { const e = i % 3; if (pos[i] < min[e]) min[e] = pos[i]; if (pos[i] > max[e]) max[e] = pos[i]; }
    const tam = max.map((v, e) => v - min[e]), n = pos.length / 3; let rh = 1e-6; for (let i = 0, x = min[0] + tam[0] / 2, z = min[2] + tam[2] / 2; i < pos.length; i += 3) rh = Math.max(rh, (pos[i] - x) ** 2 + (pos[i + 2] - z) ** 2); malla = { rh: Math.sqrt(rh), g, min, tam, centro: min.map((v, e) => v + tam[e] / 2), radio: Math.hypot(...tam) / 2 || 1, n, grupos: g.grupos || [{ nombre: "", desde: 0, n: g.idx ? g.idx.length : n, pivote: [0, 0, 0], eje: [0, 1, 0], giro: 0 }], conTex: !!g.tex };
    lineas = null; if (gl.isContextLost()) return malla; const nor = g.nor || sinSoldar(pos).nor;
    gl.bindVertexArray(vao); const cero = new Float32Array(1);
    [[pos, 3], [nor, 3], [g.uv, 2], [g.tan, 4], [g.hj, 4], [g.hw, 4]].forEach(([a, k], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, bufs[i]); gl.bufferData(gl.ARRAY_BUFFER, a || cero, gl.STATIC_DRAW); if (a) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, a instanceof Uint8Array ? gl.UNSIGNED_BYTE : gl.FLOAT, false, 0, 0); } else { gl.disableVertexAttribArray(i); gl.vertexAttrib4f(i, i === 5 ? 1 : 0, 0, 0, i === 3 ? 1 : 0); } });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs[6]); if (g.idx) gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
    for (const t of Object.values(tx)) gl.deleteTexture(t); tx = {};
    if (g.tex) tx = { tex: textura(g.tex, g.tw, g.th, gl.SRGB8_ALPHA8), nrm: textura(g.nrm, g.nw || g.tw, g.nh || g.th, gl.RGBA8), mr: textura(g.mr, g.nw || g.tw, g.nh || g.th, gl.RGBA8) };
    return malla;
  }
  function textura(a, w, h, f) {
    const an = gl.getExtension("EXT_texture_filter_anisotropic"), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, f, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(a.buffer, a.byteOffset, a.length)); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t;
  }
  /** Cambia solo el color y el brillo del modelo que ya está puesto. */
  function repintar(g) { if (!malla || malla.g !== g || !tx.tex || gl.isContextLost()) return; gl.deleteTexture(tx.tex); gl.deleteTexture(tx.mr); tx.tex = textura(g.tex, g.tw, g.th, gl.SRGB8_ALPHA8); tx.mr = textura(g.mr, g.nw || g.tw, g.nh || g.th, gl.RGBA8); }

  /* ───── Dibujo ───── */
  const lin = c => c.map(x => Math.pow(x, 2.2));
  /** Desde dónde se mira. Con zoom 1 el objeto entero cabe en el lienzo desde cualquier lado. */
  function camara(v) {
    const W = v.w || lienzo.width, H = v.h || lienzo.height, { centro, radio, tam, rh } = malla, cg = Math.cos(v.giro), sg = Math.sin(v.giro), ca = Math.cos(v.alza), sa = Math.sin(v.alza), X = [cg, 0, -sg], Z = [sg * ca, sa, cg * ca], Y = cruz(Z, X), D = radio * 5.6, cerca = D - rh * ca - tam[1] / 2 * Math.abs(sa);
    const k = Math.min(.94 * cerca / rh * W, (v.margen || .84) * cerca / (tam[1] / 2 * ca + rh * Math.abs(sa)) * H) * (v.zoom || 1); return { W, H, X, Y, Z, D, cg, sg, ca, sa, ojo: centro.map((c, e) => c + Z[e] * D), sx: k / W, sy: k / H };
  }
  /** Qué hay bajo un punto de la pantalla (x, y de −1 a 1, y hacia arriba): { pieza, punto } o null. */
  function tocar(v, x, y) {
    if (!malla) return null; const { X, Y, Z, sx, sy, ojo } = camara(v), a = (x - (v.dx || 0)) / sx, b = (y - (v.dy || 0)) / sy, d = unit(X.map((q, e) => q * a + Y[e] * b - Z[e])), P = malla.g.pos, T = malla.g.idx, n = T ? T.length : malla.n; let mejor = Infinity, cual = -1;
    for (let i = 0; i < n; i += 3) {
      const A = (T ? T[i] : i) * 3, B = (T ? T[i + 1] : i + 1) * 3, C = (T ? T[i + 2] : i + 2) * 3, ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], wx = P[C] - P[A], wy = P[C + 1] - P[A + 1], wz = P[C + 2] - P[A + 2], px = d[1] * wz - d[2] * wy, py = d[2] * wx - d[0] * wz, pz = d[0] * wy - d[1] * wx, D = ux * px + uy * py + uz * pz; if (Math.abs(D) < 1e-9) continue;
      const tx = ojo[0] - P[A], ty = ojo[1] - P[A + 1], tz = ojo[2] - P[A + 2], u = (tx * px + ty * py + tz * pz) / D; if (u < 0 || u > 1) continue; const qx = ty * uz - tz * uy, qy = tz * ux - tx * uz, qz = tx * uy - ty * ux, w = (d[0] * qx + d[1] * qy + d[2] * qz) / D; if (w < 0 || u + w > 1) continue; const t = (wx * qx + wy * qy + wz * qz) / D; if (t > 0 && t < mejor) { mejor = t; cual = i; }
    }
    return cual < 0 ? null : { pieza: malla.g.pz ? malla.g.pz[T ? T[cual] : cual] : -1, punto: ojo.map((o, e) => o + d[e] * mejor) };
  }
  /** La misma vista con el modelo llenando el recuadro: devuelve zoom, dx y dy. ocupa: qué parte del ancho o del alto llena. zona: solo esa caja del modelo. */
  function encajar(v, ocupa = .92) {
    if (!malla) return v; const c = v.zona; let P = malla.g.pos; if (c) { const Q = []; for (let i = 0; i < P.length; i += 3) if (P[i] >= c[0] && P[i] <= c[3] && P[i + 1] >= c[1] && P[i + 1] <= c[4] && P[i + 2] >= c[2] && P[i + 2] <= c[5]) Q.push(P[i], P[i + 1], P[i + 2]); if (Q.length > 30) P = Q; }
    const n = P.length / 3, salto = Math.max(1, Math.floor(n / 6000)); let q = { ...v, zoom: 1, dx: 0, dy: 0 };
    for (let k = 0; k < 2; k++) {
      const { X, Y, Z, sx, sy, ojo } = camara(q); let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
      for (let i = 0; i < n; i += salto) { const x = P[i * 3] - ojo[0], y = P[i * 3 + 1] - ojo[1], z = P[i * 3 + 2] - ojo[2], h = -(x * Z[0] + y * Z[1] + z * Z[2]); if (h <= 0) continue; const u = (x * X[0] + y * X[1] + z * X[2]) / h * sx + q.dx, w = (x * Y[0] + y * Y[1] + z * Y[2]) / h * sy + q.dy; if (u < a) a = u; if (u > c) c = u; if (w < b) b = w; if (w > d) d = w; }
      if (!(c > a)) return v; const e = 2 * ocupa / Math.max(c - a, d - b); q = { ...q, zoom: q.zoom * e, dx: (q.dx - (a + c) / 2) * e, dy: (q.dy - (b + d) / 2) * e };
    }
    return { ...v, zoom: q.zoom * (v.zoom || 1), dx: q.dx * (v.zoom || 1) + (v.dx || 0), dy: q.dy * (v.zoom || 1) + (v.dy || 0) };
  }
  function pintar(v) {
    if (!malla || gl.isContextLost()) return; const { centro, radio, min, tam } = malla, { W, H, X, Y, Z, D, cg, sg, ca, sa, ojo, sx, sy } = camara(v), n = D - radio * 2.6, f = D + radio * 4;
    const vp = por(Float32Array.from([sx, 0, 0, 0, 0, sy, 0, 0, -(v.dx || 0), -(v.dy || 0), -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]), mirarM(X, Y, Z, ojo));
    const S = unit([-.52 * cg + .5 * sg, .95, .52 * sg + .5 * cg]), sX = unit(cruz([0, 1, 0], S)), R = radio * 1.25, lp = por(orto(R, R, -R * 1.6, R * 1.6), mirarM(sX, cruz(S, sX), S, centro)), modo = { final: 0, color: 1, volumen: 2 }[v.modo] ?? (v.modo === "alambre" ? 2 : 0), conTex = malla.conTex && modo < 2;
    const matriz = g => v.mover && g.giro ? girar(g.eje, Math.abs(g.giro) >= 360 ? (v.tiempo || 0) * 2.4 * Math.sign(g.giro) : (.5 - .5 * Math.cos((v.tiempo || 0) * 1.6)) * g.giro * Math.PI / 180, g.pivote) : I4, piel = v.pose ? 1 : 0;
    const dibuja = (p, clase) => { gl.uniform1f(p.u.piel, piel); if (piel) gl.uniformMatrix4fv(p.u.hueso, false, v.pose); for (const g of malla.grupos) { if (clase !== undefined && (g.clase || "") !== clase) continue; gl.uniformMatrix4fv(p.u.pieza, false, matriz(g)); if (malla.g.idx) gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_INT, g.desde * 4); else gl.drawArrays(gl.TRIANGLES, g.desde, g.n); } };
    gl.disable(gl.BLEND); gl.bindVertexArray(vao);
    if (modo !== 1) {      // lo que ve la luz
      gl.bindFramebuffer(gl.FRAMEBUFFER, FB.luz.f); gl.viewport(0, 0, LADO, LADO); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(P.hondo.p); gl.uniformMatrix4fv(P.hondo.u.vp, false, lp); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); dibuja(P.hondo); gl.disable(gl.POLYGON_OFFSET_FILL);
    }
    const suelo = v.suelo && v.alza > -.02, ls = Math.max(tam[0], tam[2]) * .5 + radio * .22;
    if (suelo && modo !== 1) {      // lo que toca el suelo, visto desde abajo y desenfocado
      const abajo = [centro[0], min[1], centro[2]], alto = radio * .5; gl.bindFramebuffer(gl.FRAMEBUFFER, FB.a.f); gl.viewport(0, 0, 256, 256); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(P.alto.p); gl.uniformMatrix4fv(P.alto.u.vp, false, por(orto(ls, ls, -radio * 3, radio * 3), mirarM([1, 0, 0], [0, 0, 1], [0, -1, 0], abajo))); gl.uniform1f(P.alto.u.y0, min[1]); gl.uniform1f(P.alto.u.alto, alto); dibuja(P.alto); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND);
      gl.bindVertexArray(FB.cuadro); gl.useProgram(P.borra.p); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(P.borra.u.tex, 0); for (const [o, d, x] of [[FB.a, FB.b, [1.6 / 256, 0]], [FB.b, FB.a, [0, 1.6 / 256]]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, d.f); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.uniform2fv(P.borra.u.d, x); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(vao);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(...(v.fondo || colores.mesa), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const p = P.ver, u = p.u; gl.useProgram(p.p); gl.uniformMatrix4fv(u.vp, false, vp); gl.uniformMatrix4fv(u.lp, false, lp); gl.uniform3fv(u.ojo, ojo); gl.uniform3fv(u.sol, S); gl.uniform3fv(u.sh, sh); gl.uniform2f(u.giroEnv, cg, sg); gl.uniform1f(u.hSombra, .0012); gl.uniform1f(u.conTex, conTex ? 1 : 0); gl.uniform1f(u.modo, modo); gl.uniform3fv(u.color, lin(colores.pieza)); gl.uniform1f(u.brilla, 0);
    [["tex", tx.tex], ["nrm", tx.nrm], ["mr", tx.mr], ["env", env], ["sombra", FB.luz.t]].forEach(([k, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t || null); gl.uniform1i(u[k], i); });
    gl.uniform1f(u.suave, malla.g.fiel && conTex ? 1 : 0); gl.uniform1f(u.alfa, 1); if (v.modo === "alambre") { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1); } for (const c of ["", "luz"]) { gl.uniform1f(u.brilla, c && modo < 1 ? 2.2 : 0); dibuja(p, c); } gl.uniform1f(u.brilla, 0); gl.disable(gl.POLYGON_OFFSET_FILL);
    if (v.modo === "alambre") alambre(p, matriz);
    if (v.elegida >= 0 && v.tinte !== 0) { resaltar(p, v.elegida, matriz, v.tinte ?? .5); gl.uniform1f(u.modo, modo); gl.uniform3fv(u.color, lin(colores.pieza)); }
    if (suelo) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); const q = P.suelo, L = Math.max(radio * 2.6, ls * 2); gl.bindVertexArray(FB.cuadro); gl.useProgram(q.p); gl.uniformMatrix4fv(q.u.vp, false, vp); gl.uniformMatrix4fv(q.u.lp, false, lp); gl.uniform4f(q.u.sitio, centro[0], min[1] - tam[1] * .0008, centro[2], L); gl.uniform1f(q.u.escala, L / ls); gl.uniform1f(q.u.malla, L / (v.cuadro || radio * .25)); gl.uniform3fv(q.u.color, colores.rejilla); gl.uniform1f(q.u.hSombra, .001);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, FB.a.t); gl.uniform1i(q.u.tex, 0); gl.uniform1i(q.u.sombra, 4); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); gl.disable(gl.BLEND);
      gl.useProgram(p.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx.tex || null); gl.bindVertexArray(vao);
    }
    if (malla.grupos.some(g => g.clase === "cristal")) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.CULL_FACE); gl.uniform1f(u.alfa, .28); for (const c of [gl.FRONT, gl.BACK]) { gl.cullFace(c); dibuja(p, "cristal"); } gl.disable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND); }
    gl.bindVertexArray(null);
  }
  /** La pieza elegida, teñida por encima. */
  function resaltar(p, pieza, matriz, tinte) {
    if (!malla.g.pz || !malla.g.idx) return; if (!malla.sel || malla.sel.pieza !== pieza) { const I = [], L = [], T = malla.g.idx; for (const g of malla.grupos) { const desde = I.length; for (let i = g.desde; i < g.desde + g.n; i += 3) if (malla.g.pz[T[i]] === pieza) I.push(T[i], T[i + 1], T[i + 2]); if (I.length > desde) L.push({ g, desde, n: I.length - desde }); } malla.sel = { pieza, L }; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs[8]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, Uint32Array.from(I), gl.STATIC_DRAW); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs[8]); gl.enable(gl.BLEND); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); gl.blendColor(0, 0, 0, tinte); gl.depthMask(false); gl.depthFunc(gl.LEQUAL); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2); gl.uniform1f(p.u.modo, 3); gl.uniform3fv(p.u.color, colores.elegida || [.1, .75, .85]);
    for (const { g, desde, n } of malla.sel.L) { gl.uniformMatrix4fv(p.u.pieza, false, matriz(g)); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, desde * 4); }
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs[6]);
  }
  function alambre(p, matriz) {
    if (!lineas) { const T = malla.g.idx, n = T ? T.length : malla.n, L = new Uint32Array(n * 2); for (let i = 0; i < n; i++) { const j = i - i % 3 + (i + 1) % 3; L[i * 2] = T ? T[i] : i; L[i * 2 + 1] = T ? T[j] : j; } lineas = L; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs[7]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, L, gl.STATIC_DRAW); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs[7]); gl.uniform1f(p.u.modo, 3); gl.uniform3f(p.u.color, .13, .1, .08); for (const g of malla.grupos) { gl.uniformMatrix4fv(p.u.pieza, false, matriz(g)); gl.drawElements(gl.LINES, g.n * 2, gl.UNSIGNED_INT, g.desde * 8); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs[6]);
  }
  iniciar();
  // el móvil puede quitarle la gráfica a la página al cambiar de aplicación: se vuelve a montar
  let alVolver = null; lienzo.addEventListener("webglcontextlost", e => e.preventDefault()); lienzo.addEventListener("webglcontextrestored", () => { iniciar(); if (malla) cargar(malla.g); alVolver?.(); });
  return { ok: true, gl, cargar, repintar, pintar, encajar, vaciar() { malla = null; if (gl.isContextLost()) return; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(...colores.mesa, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }, tocar, huesos: HUESOS, perdido: () => gl.isContextLost(), get malla() { return malla; }, colores: c => Object.assign(colores, c), alVolver: f => { alVolver = f; } };
}
if (typeof module !== "undefined") module.exports = crearVisor;
