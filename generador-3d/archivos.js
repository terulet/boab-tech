/**
 * Los archivos del modelo: GLB (juegos), USDZ (iPhone, realidad aumentada), FBX (Unity, Unreal), OBJ, STL (imprimir), VOX (cubos), LDR (ladrillos) y ZIP.
 * Sin librerías.
 *
 * m: el modelo del motor, con la y hacia arriba. im: sus imágenes ya comprimidas, { color, relieve, material }, cada una { d: bytes, t: tipo }.
 * k: metros (o milímetros) por unidad del modelo.
 */
function crearArchivos() {
  "use strict";
  const INF = 1 / 0, letras = new TextEncoder();

  /* ───── GLB ───── */

  const giroDe = (eje, a) => { const s = Math.sin(a / 2); return [eje[0] * s, eje[1] * s, eje[2] * s, Math.cos(a / 2)]; };
  /**
   * Un solo archivo con todo: color, relieve, material y sombra de rincones; el cristal y lo que da luz con su material;
   * cada pieza móvil en su nodo, con su movimiento; y, si es un personaje, el esqueleto con sus animaciones.
   */
  function glb(m, im, k, nombre, animaciones = []) {
    const trozos = [], vistas = [], accessors = []; let o = 0;
    const mete = (a, target) => { const t = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); trozos.push(t); vistas.push({ buffer: 0, byteOffset: o, byteLength: t.length, ...(target && { target }) }); o += (t.length + 3) & ~3; return vistas.length - 1; };
    const da = (a, n, target, tipo = 5126, mas = {}) => { accessors.push({ bufferView: mete(a, target), componentType: tipo, count: a.length / n, type: ["SCALAR", "", "VEC2", "VEC3", "VEC4"][n === 1 ? 0 : n], ...mas }); return accessors.length - 1; };
    const extremos = (a, n) => { const min = Array(n).fill(INF), max = Array(n).fill(-INF); for (let i = 0; i < a.length; i++) { const e = i % n; if (a[i] < min[e]) min[e] = a[i]; if (a[i] > max[e]) max[e] = a[i]; } return { min, max }; };
    const nodes = [{ name: nombre, children: [] }], meshes = [], materials = [], deClase = {}, usadas = new Set(), animations = [], H = m.huesos;
    const material = c => deClase[c] ??= materials.push({
      name: { "": "material", cristal: "cristal", luz: "luz" }[c], pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicRoughnessTexture: { index: 2 }, ...(c === "cristal" && { baseColorFactor: [1, 1, 1, .3] }) },
      normalTexture: { index: 1 }, occlusionTexture: { index: 2 }, ...(c === "cristal" && { alphaMode: "BLEND" }), ...(c === "luz" && { emissiveTexture: { index: 0 }, emissiveFactor: [1, 1, 1] })
    }) - 1;
    const grupos = m.grupos.length ? m.grupos : [{ nombre: "", desde: 0, n: m.idx.length, pivote: [0, 0, 0], eje: [0, 0, 1], giro: 0 }], nombres = [...new Set(grupos.map(g => H ? "" : g.nombre))];
    for (const n of nombres) {
      const G = grupos.filter(g => H || g.nombre === n), p = H ? [0, 0, 0] : G[0].pivote, primitives = G.map(g => {
        const idx = m.idx.subarray(g.desde, g.desde + g.n); let a = INF, b = 0; for (const i of idx) { if (i < a) a = i; if (i > b) b = i; }
        const pos = m.pos.slice(a * 3, (b + 1) * 3); for (let i = 0; i < pos.length; i++) pos[i] = (pos[i] - p[i % 3]) * k;
        const attributes = { POSITION: da(pos, 3, 34962, 5126, extremos(pos, 3)), NORMAL: da(m.nor.subarray(a * 3, (b + 1) * 3), 3, 34962), TANGENT: da(m.tan.subarray(a * 4, (b + 1) * 4), 4, 34962), TEXCOORD_0: da(m.uv.subarray(a * 2, (b + 1) * 2), 2, 34962) };
        if (H) { attributes.JOINTS_0 = da(Uint8Array.from(m.hj.subarray(a * 4, (b + 1) * 4)), 4, 34962, 5121); attributes.WEIGHTS_0 = da(m.hw.subarray(a * 4, (b + 1) * 4), 4, 34962); }
        const corto = b - a < 65535; return { material: material(g.clase || ""), attributes, indices: da(corto ? Uint16Array.from(idx, i => i - a) : idx.map(i => i - a), 1, 34963, corto ? 5123 : 5125) };
      });
      let nom = n || (nombres.length > 1 ? "cuerpo" : nombre); while (usadas.has(nom)) nom += "_"; usadas.add(nom); meshes.push({ name: nom, primitives });
      if (!H) nodes[0].children.push(nodes.length); const nodo = nodes.push({ name: nom, mesh: meshes.length - 1, ...(p.some(Boolean) && { translation: p.map(x => x * k) }) }) - 1;
      const g = G[0]; if (!H && g.giro) {      // las ruedas dan vueltas; las tapas abren y cierran
        const vueltas = Math.abs(g.giro) >= 360, T = vueltas ? [0, .5, 1, 1.5, 2] : [0, .5, 1, 1.5, 2, 2.5, 3], q = T.flatMap(t => giroDe(g.eje, vueltas ? t / 2 * 2 * Math.PI * Math.sign(g.giro) : (.5 - .5 * Math.cos(t / 3 * 2 * Math.PI)) * g.giro * Math.PI / 180));
        animations.push({ name: vueltas ? "girar " + nom : "abrir " + nom, samplers: [{ input: da(Float32Array.from(T), 1, 0, 5126, { min: [0], max: [T[T.length - 1]] }), output: da(Float32Array.from(q), 4), interpolation: "LINEAR" }], channels: [{ sampler: 0, target: { node: nodo, path: "rotation" } }] });
      }
      if (H) nodes[nodo].skin = 0;
    }
    let skins, raices = [0];
    if (H) {      // esqueleto: un nodo por hueso, con el reposo sin giros
      const j0 = nodes.length; H.forEach((h, i) => { const a = h.padre < 0 ? [0, 0, 0] : H[h.padre].pos; nodes.push({ name: h.nombre, translation: h.pos.map((x, e) => (x - a[e]) * k) }); if (h.padre < 0) nodes[0].children.push(j0 + i); else (nodes[j0 + h.padre].children ||= []).push(j0 + i); });
      const inv = new Float32Array(H.length * 16); H.forEach((h, i) => { inv.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -h.pos[0] * k, -h.pos[1] * k, -h.pos[2] * k, 1], i * 16); });
      accessors.push({ bufferView: mete(inv), componentType: 5126, count: H.length, type: "MAT4" }); skins = [{ name: "esqueleto", joints: H.map((_, i) => j0 + i), skeleton: H.some((h, i) => i && h.padre < 0) ? 0 : j0, inverseBindMatrices: accessors.length - 1 }]; raices = [0, 1];
      for (const a of animaciones) {
        const input = da(Float32Array.from(a.tiempos), 1, 0, 5126, { min: [a.tiempos[0]], max: [a.tiempos[a.tiempos.length - 1]] }), samplers = [], channels = [];
        a.pistas.forEach(p => { const h = H[p.hueso], b = h.padre < 0 ? [0, 0, 0] : H[h.padre].pos; if (p.giros) channels.push({ sampler: samplers.push({ input, output: da(Float32Array.from(p.giros.flat()), 4), interpolation: "LINEAR" }) - 1, target: { node: j0 + p.hueso, path: "rotation" } }); if (p.sitios) channels.push({ sampler: samplers.push({ input, output: da(Float32Array.from(p.sitios.flatMap(s => s.map((x, e) => (x + h.pos[e] - b[e]) * k))), 3), interpolation: "LINEAR" }) - 1, target: { node: j0 + p.hueso, path: "translation" } }); });
        animations.push({ name: a.nombre, samplers, channels });
      }
    }
    const images = [im.color, im.relieve, im.material].map(({ d, t }, i) => ({ name: ["color", "relieve", "material"][i], bufferView: mete(d), mimeType: t }));
    const json = { asset: { version: "2.0", generator: "Generador de objetos 3D" }, scene: 0, scenes: [{ name: nombre, nodes: raices }], nodes, meshes, materials, textures: images.map((_, i) => ({ source: i, sampler: 0 })), samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }], images, ...(skins && { skins }), ...(animations.length && { animations }), accessors, bufferViews: vistas, buffers: [{ byteLength: o }] };
    const cab = letras.encode(JSON.stringify(json)), largo = (cab.length + 3) & ~3, sal = new Uint8Array(28 + largo + o), v = new DataView(sal.buffer);
    [0x46546C67, 2, sal.length, largo, 0x4E4F534A].forEach((x, i) => v.setUint32(i * 4, x, true)); sal.fill(32, 20, 20 + largo); sal.set(cab, 20); v.setUint32(20 + largo, o, true); v.setUint32(24 + largo, 0x004E4942, true);
    trozos.forEach((t, i) => sal.set(t, 28 + largo + vistas[i].byteOffset)); return sal;
  }

  /* ───── USDZ: el formato que el iPhone abre en realidad aumentada ───── */

  function usdz(m, im, k, vida = null) {
    const f = x => { const s = x.toFixed(5); return s === "-0.00000" ? "0" : String(+s); }, g3 = x => String(+x.toFixed(3) || 0), ext = t => t === "image/png" ? "png" : "jpg", R = "/Objeto/Materiales/", l = [], H = vida?.cuadros && m.huesos, FPS = vida?.porSegundo || 24;
    const lista = (a, n, da) => { const s = []; for (let i = 0; i < a.length; i += n) s.push(n === 1 ? a[i] : "(" + Array.from({ length: n }, (_, e) => da(a[i + e], e)).join(", ") + ")"); return "[" + s.join(", ") + "]"; };
    // lo que se abre va en su nodo, con el giro alrededor de su bisagra. Las ruedas solo dan vueltas si se pide
    const mueve = g => !H && g.giro && (Math.abs(g.giro) < 360 || vida?.ruedas), grupos = m.grupos.length ? m.grupos : [{ desde: 0, n: m.idx.length }], sueltos = [...new Set(grupos.filter(mueve).map(g => g.nombre))], cuadros = H ? vida.cuadros.length - 1 : sueltos.length ? 6 * FPS : 0;
    l.push(`#usda 1.0\n(\n    defaultPrim = "Objeto"\n${cuadros ? `    startTimeCode = 0\n    endTimeCode = ${cuadros}\n    timeCodesPerSecond = ${FPS}\n    framesPerSecond = ${FPS}\n` : ""}    metersPerUnit = 1\n    upAxis = "Y"\n)\n`);
    l.push(`def ${H ? "SkelRoot" : "Xform"} "Objeto" (\n    assetInfo = {\n        string name = "Objeto"\n    }\n    kind = "component"\n${H ? '    prepend apiSchemas = ["SkelBindingAPI"]\n' : ""})\n{`);
    const clases = [...new Set(grupos.map(g => g.clase || ""))], mat = c => ({ "": "base", cristal: "cristal", luz: "luz" })[c], usan = new Set(); let num = 0;
    const malla = (G, c, pivote, s) => {      // los trozos G de la clase c, con los puntos contados desde el pivote
      const nuevo = new Map(), I = [], P = [], N = [], U = [], J = [], W = []; for (const g of G) for (let i = g.desde; i < g.desde + g.n; i++) { const j = m.idx[i]; let q = nuevo.get(j); if (q === undefined) { nuevo.set(j, q = P.length / 3); for (let e = 0; e < 3; e++) { P.push((m.pos[j * 3 + e] - pivote[e]) * k); N.push(m.nor[j * 3 + e]); } U.push(m.uv[j * 2], 1 - m.uv[j * 2 + 1]); if (H) for (let e = 0; e < 4; e++) { J.push(m.hj[j * 4 + e]); W.push(g3(m.hw[j * 4 + e])); } } I.push(q); }
      if (!I.length) return; usan.add(c); const a = [INF, INF, INF], b = [-INF, -INF, -INF]; P.forEach((v, i) => { const e = i % 3; a[e] = Math.min(a[e], v); b[e] = Math.max(b[e], v); });
      l.push(`${s}def Mesh "malla_${num++}" (\n${s}    prepend apiSchemas = ["MaterialBindingAPI"${H ? ', "SkelBindingAPI"' : ""}]\n${s})\n${s}{\n${s}    uniform bool doubleSided = 0\n${s}    float3[] extent = [(${a.map(f).join(", ")}), (${b.map(f).join(", ")})]\n${s}    int[] faceVertexCounts = [${Array(I.length / 3).fill(3).join(", ")}]\n${s}    int[] faceVertexIndices = [${I.join(", ")}]\n${s}    rel material:binding = <${R}${mat(c)}>\n${s}    normal3f[] normals = ${lista(N, 3, g3)} (\n${s}        interpolation = "vertex"\n${s}    )\n${s}    point3f[] points = ${lista(P, 3, f)}\n${H ? `${s}    matrix4d primvars:skel:geomBindTransform = ( (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1) )\n${s}    int[] primvars:skel:jointIndices = [${J.join(", ")}] (\n${s}        elementSize = 4\n${s}        interpolation = "vertex"\n${s}    )\n${s}    float[] primvars:skel:jointWeights = [${W.join(", ")}] (\n${s}        elementSize = 4\n${s}        interpolation = "vertex"\n${s}    )\n${s}    rel skel:skeleton = </Objeto/Esqueleto>\n` : ""}${s}    texCoord2f[] primvars:st = ${lista(U, 2, f)} (\n${s}        interpolation = "vertex"\n${s}    )\n${s}    uniform token subdivisionScheme = "none"\n${s}}`);
    };
    if (H) {      // el esqueleto y su animación: los huesos en reposo no llevan giro, así que cada giro es el de la postura
      const camino = []; H.forEach((h, i) => { camino[i] = (h.padre < 0 ? "" : camino[h.padre] + "/") + h.nombre; }); const desde = h => h.padre < 0 ? [0, 0, 0] : H[h.padre].pos, sitio = v => `( (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 1, 0), (${v.map(x => f(x * k)).join(", ")}, 1) )`, juntas = `[${camino.map(c => `"${c}"`).join(", ")}]`, tiempo = (da, n) => "{\n" + vida.cuadros.map((c, t) => `                ${t}: [${H.map((h, i) => da(c, h, i)).join(", ")}],`).join("\n") + "\n            }";
      l.push(`    rel skel:animationSource = </Objeto/Esqueleto/Animacion>\n    rel skel:skeleton = </Objeto/Esqueleto>\n    def Skeleton "Esqueleto" (\n        prepend apiSchemas = ["SkelBindingAPI"]\n    )\n    {\n        uniform matrix4d[] bindTransforms = [${H.map(h => sitio(h.pos)).join(", ")}]\n        uniform token[] joints = ${juntas}\n        uniform matrix4d[] restTransforms = [${H.map(h => sitio(h.pos.map((x, e) => x - desde(h)[e]))).join(", ")}]\n        rel skel:animationSource = </Objeto/Esqueleto/Animacion>\n        def SkelAnimation "Animacion"\n        {\n            uniform token[] joints = ${juntas}\n            quatf[] rotations.timeSamples = ${tiempo((c, h, i) => { const q = c.q[i]; return `(${f(q[3])}, ${f(q[0])}, ${f(q[1])}, ${f(q[2])})`; })}\n            half3[] scales = [${H.map(() => "(1, 1, 1)").join(", ")}]\n            float3[] translations.timeSamples = ${tiempo((c, h, i) => `(${h.pos.map((x, e) => f((x - desde(h)[e] + (i ? 0 : c.y[e])) * k)).join(", ")})`)}\n        }\n    }`);
    }
    for (const c of clases) malla(grupos.filter(g => (g.clase || "") === c && !mueve(g)), c, [0, 0, 0], "    ");
    sueltos.forEach((n, i) => {
      const G = grupos.filter(g => g.nombre === n), { pivote, eje, giro } = G[0], vueltas = Math.abs(giro) >= 360, q = t => giroDe(eje, vueltas ? t / 2 * 2 * Math.PI * Math.sign(giro) : Math.min(1, Math.max(0, 1.6 * (.5 - .5 * Math.cos(t / 6 * 2 * Math.PI)) - .3)) * giro * Math.PI / 180);
      l.push(`    def Xform "movil_${i}"\n    {\n        double3 xformOp:translate = (${pivote.map(x => f(x * k)).join(", ")})\n        quatf xformOp:orient.timeSamples = {\n${Array.from({ length: cuadros + 1 }, (_, t) => { const r = q(t / FPS); return `            ${t}: (${f(r[3])}, ${f(r[0])}, ${f(r[1])}, ${f(r[2])}),`; }).join("\n")}\n        }\n        uniform token[] xformOpOrder = ["xformOp:translate", "xformOp:orient"]`);
      for (const c of clases) malla(G.filter(g => (g.clase || "") === c), c, pivote, "        "); l.push("    }");
    });
    l.push(`    def Scope "Materiales"\n    {`);
    for (const c of usan) {
      const M = R + mat(c), foto = (n, arch, espacio, sale, mas = "") => `            def Shader "${n}"\n            {\n                uniform token info:id = "UsdUVTexture"\n                asset inputs:file = @${arch}@\n                float2 inputs:st.connect = <${M}/st.outputs:result>\n                token inputs:sourceColorSpace = "${espacio}"\n                token inputs:wrapS = "clamp"\n                token inputs:wrapT = "clamp"\n${mas}${sale.map(s => `                ${s}\n`).join("")}            }`;
      l.push(`        def Material "${mat(c)}"\n        {\n            token outputs:surface.connect = <${M}/superficie.outputs:surface>\n            def Shader "superficie"\n            {\n                uniform token info:id = "UsdPreviewSurface"\n                color3f inputs:diffuseColor.connect = <${M}/color.outputs:rgb>\n${c === "luz" ? `                color3f inputs:emissiveColor.connect = <${M}/color.outputs:rgb>\n` : ""}                normal3f inputs:normal.connect = <${M}/relieve.outputs:rgb>\n                float inputs:roughness.connect = <${M}/material.outputs:g>\n                float inputs:metallic.connect = <${M}/material.outputs:b>\n                float inputs:occlusion.connect = <${M}/material.outputs:r>\n                float inputs:opacity = ${c === "cristal" ? .3 : 1}\n                int inputs:useSpecularWorkflow = 0\n                token outputs:surface\n            }\n            def Shader "st"\n            {\n                uniform token info:id = "UsdPrimvarReader_float2"\n                string inputs:varname = "st"\n                float2 outputs:result\n            }`,
        foto("color", "texturas/color." + ext(im.color.t), "sRGB", ["float3 outputs:rgb"]), foto("relieve", "texturas/relieve." + ext(im.relieve.t), "raw", ["float3 outputs:rgb"], "                float4 inputs:scale = (2, 2, 2, 1)\n                float4 inputs:bias = (-1, -1, -1, 0)\n"), foto("material", "texturas/material." + ext(im.material.t), "raw", ["float outputs:r", "float outputs:g", "float outputs:b"]), "        }");
    }
    l.push("    }\n}\n");
    return zip({ "modelo.usda": letras.encode(l.join("\n")), ["texturas/color." + ext(im.color.t)]: im.color.d, ["texturas/relieve." + ext(im.relieve.t)]: im.relieve.d, ["texturas/material." + ext(im.material.t)]: im.material.d }, 64);
  }

  /* ───── FBX ───── */

  const enGiros = q => { const [x, y, z, w] = q, s = Math.max(-1, Math.min(1, 2 * (w * y - x * z))), r = 180 / Math.PI; return Math.abs(s) < .999999 ? [Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y)) * r, Math.asin(s) * r, Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)) * r] : [Math.atan2(2 * (w * x - y * z), 1 - 2 * (x * x + z * z)) * r, Math.asin(s) * r, 0]; };
  /** Cuaterniones a giros en x, y, z, uno detrás de otro sin saltos: de las dos maneras de escribir cada postura, la más cercana a la anterior. */
  function girosSeguidos(Q) {
    let a = null; return Q.map(q => {
      const g = enGiros(q); if (!a) return a = g; const cerca = v => v.map((x, e) => x - Math.round((x - a[e]) / 360) * 360), lejos = v => v.reduce((s, x, e) => s + Math.abs(x - a[e]), 0), u = cerca(g), v = cerca([g[0] + 180, 180 - g[1], g[2] + 180]); return a = lejos(v) < lejos(u) - 1e-6 ? v : u;
    });
  }
  /**
   * El formato de Unity, Unreal, Mixamo y Maya: FBX binario 7.4, en centímetros y con la y hacia arriba. Las texturas van al lado, en la misma
   * carpeta, y esos programas las ponen solos. Cada pieza móvil en su nodo, con su movimiento; y, si es un personaje, el esqueleto con todas sus animaciones.
   */
  function fbx(m, k, nombre, animaciones = []) {
    const K = k * 100, H = m.huesos, SEG = 46186158000, e = v => ({ t: "I", v }), d = v => ({ t: "D", v }), l = v => ({ t: "L", v }), objetos = [], lazos = [], cuenta = {}; let num = 100000;
    const nodo = (n, p = [], h = []) => ({ n: letras.encode(n), p: p.map(x => typeof x === "string" ? { t: "S", v: letras.encode(x) } : x), h }), P = (n, tipo, sub, f, ...v) => nodo("P", [n, tipo, sub, f, ...v]), props = L => nodo("Properties70", [], L);
    const crea = (clase, nom, tipo, hijos, grupo = clase) => { objetos.push(nodo(clase, [l(++num), nom + "\0\x01" + grupo, tipo], hijos)); cuenta[clase] = (cuenta[clase] || 0) + 1; return num; }, une = (hijo, padre, prop) => lazos.push(nodo("C", [prop ? "OP" : "OO", l(hijo), l(padre), ...(prop ? [prop] : [])]));
    const modelo = (nom, tipo, sitio) => crea("Model", nom, tipo, [nodo("Version", [e(232)]), props([P("InheritType", "enum", "", "", e(1)), P("DefaultAttributeIndex", "int", "Integer", "", e(0)), P("Lcl Translation", "Lcl Translation", "", "A", ...sitio.map(x => d(x * K))), P("Lcl Rotation", "Lcl Rotation", "", "A", d(0), d(0), d(0)), P("Lcl Scaling", "Lcl Scaling", "", "A", d(1), d(1), d(1))]), nodo("Shading", [{ t: "C", v: 1 }]), nodo("Culling", ["CullingOff"])]);

    // materiales, con las mismas imágenes que el OBJ
    const texturas = {}, textura = a => texturas[a] ??= (() => {
      const v = crea("Video", a, "Clip", [nodo("Type", ["Clip"]), props([P("Path", "KString", "XRefUrl", "", a)]), nodo("UseMipMap", [e(0)]), nodo("Filename", [a]), nodo("RelativeFilename", [a])]);
      const t = crea("Texture", a, "", [nodo("Type", ["TextureVideoClip"]), nodo("Version", [e(202)]), nodo("TextureName", [a + "\0\x01Texture"]), props([P("UVSet", "KString", "", "", "UV"), P("UseMaterial", "bool", "", "", e(1)), P("WrapModeU", "enum", "", "", e(1)), P("WrapModeV", "enum", "", "", e(1))]), nodo("Media", [a + "\0\x01Video"]), nodo("FileName", [a]), nodo("RelativeFilename", [a]), nodo("ModelUVTranslation", [d(0), d(0)]), nodo("ModelUVScaling", [d(1), d(1)]), nodo("Texture_Alpha_Source", ["None"]), nodo("Cropping", [e(0), e(0), e(0), e(0)])]); une(v, t); return t;
    })();
    const deClase = {}, material = c => deClase[c] ??= (() => {
      const pasa = c === "cristal" ? .3 : 1, color = (n, v) => P(n, "Color", "", "A", d(v), d(v), d(v)), valor = (n, v) => P(n, "Number", "", "A", d(v)), i = crea("Material", { "": "material", cristal: "cristal", luz: "luz" }[c], "", [nodo("Version", [e(102)]), nodo("ShadingModel", ["phong"]), nodo("MultiLayer", [e(0)]), props([color("DiffuseColor", 1), valor("DiffuseFactor", 1), color("EmissiveColor", c === "luz" ? 1 : 0), valor("EmissiveFactor", c === "luz" ? 1 : 0), color("AmbientColor", 0), color("TransparentColor", pasa < 1 ? 1 : 0), valor("TransparencyFactor", 1 - pasa), valor("Opacity", pasa), color("SpecularColor", 1), valor("SpecularFactor", .25), valor("Shininess", 25), valor("ShininessExponent", 25), valor("ReflectionFactor", 0)])]);
      for (const [n, a] of [["DiffuseColor", "textura.jpg"], ["NormalMap", "relieve.png"], ["ShininessExponent", "rugosidad.jpg"], ["ReflectionFactor", "metal.jpg"], ...(c === "luz" ? [["EmissiveColor", "textura.jpg"]] : [])]) une(textura(a), i, n); return i;
    })();

    // animaciones: una por nombre, y en cada una las curvas de lo que mueve
    const vida = [], anima = (nom, dura) => { const fin = Math.round(dura * SEG), s = crea("AnimationStack", nom, "", [props([P("LocalStart", "KTime", "Time", "", l(0)), P("LocalStop", "KTime", "Time", "", l(fin)), P("ReferenceStart", "KTime", "Time", "", l(0)), P("ReferenceStop", "KTime", "Time", "", l(fin))])], "AnimStack"), c = crea("AnimationLayer", nom, "", [], "AnimLayer"); une(c, s); vida.push({ nom, fin }); return c; };
    const curva = (capa, quien, tiempos, giros, V) => {
      const n = crea("AnimationCurveNode", giros ? "R" : "T", "", [props(["X", "Y", "Z"].map((q, i) => P("d|" + q, "Number", "", "A", d(V[0][i]))))], "AnimCurveNode"), T = { t: "l", v: tiempos.map(t => Math.round(t * SEG)) }; une(n, capa); une(n, quien, giros ? "Lcl Rotation" : "Lcl Translation");
      ["X", "Y", "Z"].forEach((q, i) => une(crea("AnimationCurve", "", "", [nodo("Default", [d(V[0][i])]), nodo("KeyVer", [e(4008)]), nodo("KeyTime", [T]), nodo("KeyValueFloat", [Float32Array.from(V, v => v[i])]), nodo("KeyAttrFlags", [Int32Array.of(24836)]), nodo("KeyAttrDataFloat", [Float32Array.of(0, 0, 9.419963346924634e-30, 0)]), nodo("KeyAttrRefCount", [Int32Array.of(V.length)])], "AnimCurve"), n, "d|" + q));
    };

    const grupos = m.grupos.length ? m.grupos : [{ nombre: "", desde: 0, n: m.idx.length, pivote: [0, 0, 0], eje: [0, 0, 1], giro: 0 }], nombres = [...new Set(grupos.map(g => H ? "" : g.nombre))], raiz = nombres.length > 1 ? modelo(nombre, "Null", [0, 0, 0]) : 0; if (raiz) une(raiz, 0);
    for (const n of nombres) {
      const G = grupos.filter(g => H || g.nombre === n), p = H ? [0, 0, 0] : G[0].pivote, clases = [...new Set(G.map(g => g.clase || ""))], pol = [], sitio = [], mat = [], punto = new Map(), nuevo = new Map(), V = [], N = [], U = [], de = [];
      const pasa = j => {      // los puntos se sueldan: las costuras de la textura van aparte, en su propia lista
        let q = nuevo.get(j); if (q) return q; const x = [0, 1, 2].map(a => m.pos[j * 3 + a]), c = x.join(); let v = punto.get(c); if (v === undefined) { punto.set(c, v = de.length); de.push(j); V.push(...x.map((y, a) => (y - p[a]) * K)); }
        nuevo.set(j, q = { v, n: U.length / 2 }); N.push(m.nor[j * 3], m.nor[j * 3 + 1], m.nor[j * 3 + 2]); U.push(m.uv[j * 2], 1 - m.uv[j * 2 + 1]); return q;
      };
      for (const g of G) for (let i = g.desde; i < g.desde + g.n; i += 3) { const [a, b, c] = [0, 1, 2].map(q => pasa(m.idx[i + q])); if (a.v === b.v || b.v === c.v || c.v === a.v) continue; pol.push(a.v, b.v, -c.v - 1); sitio.push(a.n, b.n, c.n); mat.push(clases.indexOf(g.clase || "")); }
      const capa = (t, nom, como, ref, datos, L) => nodo("LayerElement" + t, [e(0)], [nodo("Version", [e(101)]), nodo("Name", [nom]), nodo("MappingInformationType", [como]), nodo("ReferenceInformationType", [ref]), ...datos]);
      const nom = n || (nombres.length > 1 ? "cuerpo" : nombre), geo = crea("Geometry", nom, "Mesh", [nodo("GeometryVersion", [e(124)]), nodo("Vertices", [Float64Array.from(V)]), nodo("PolygonVertexIndex", [Int32Array.from(pol)]), capa("Normal", "", "ByPolygonVertex", "IndexToDirect", [nodo("Normals", [Float64Array.from(N)]), nodo("NormalsIndex", [Int32Array.from(sitio)])]), capa("UV", "UV", "ByPolygonVertex", "IndexToDirect", [nodo("UV", [Float64Array.from(U)]), nodo("UVIndex", [Int32Array.from(sitio)])]), capa("Material", "", clases.length > 1 ? "ByPolygon" : "AllSame", "IndexToDirect", [nodo("Materials", [Int32Array.from(clases.length > 1 ? mat : [0])])]), nodo("Layer", [e(0)], [nodo("Version", [e(100)]), ...["Normal", "UV", "Material"].map(t => nodo("LayerElement", [], [nodo("Type", ["LayerElement" + t]), nodo("TypedIndex", [e(0)])]))])]);
      const yo = modelo(nom, "Mesh", p); une(yo, raiz); une(geo, yo); for (const c of clases) une(material(c), yo); const g = G[0];
      if (!H && g.giro) {      // las ruedas dan vueltas; las tapas abren y cierran
        const vueltas = Math.abs(g.giro) >= 360, dura = vueltas ? 2 : 3, T = Array.from({ length: dura * 30 + 1 }, (_, i) => i / 30); curva(anima((vueltas ? "girar " : "abrir ") + nom, dura), yo, T, true, girosSeguidos(T.map(t => giroDe(g.eje, vueltas ? t / 2 * 2 * Math.PI * Math.sign(g.giro) : (.5 - .5 * Math.cos(t / 3 * 2 * Math.PI)) * g.giro * Math.PI / 180))));
      }
      if (H) {      // esqueleto, con el reposo sin giros, y cuánto manda cada hueso en cada punto
        const mete = (v, s) => Float64Array.of(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, v[0] * K * s, v[1] * K * s, v[2] * K * s, 1), antes = h => h.padre < 0 ? [0, 0, 0] : H[h.padre].pos, hueso = H.map(h => { const i = modelo(h.nombre, "LimbNode", h.pos.map((x, a) => x - antes(h)[a])); une(crea("NodeAttribute", h.nombre, "LimbNode", [props([P("Size", "double", "Number", "", d(1))]), nodo("TypeFlags", ["Skeleton"])]), i); return i; }); H.forEach((h, i) => une(hueso[i], h.padre < 0 ? 0 : hueso[h.padre]));
        const I = H.map(() => []), W = H.map(() => []); de.forEach((j, v) => { for (let a = 0; a < 4; a++) { const w = m.hw[j * 4 + a]; if (w > 0) { const b = m.hj[j * 4 + a], z = I[b].length - 1; if (I[b][z] === v) W[b][z] += w; else { I[b].push(v); W[b].push(w); } } } });
        const piel = crea("Deformer", nom, "Skin", [nodo("Version", [e(101)]), nodo("Link_DeformAcuracy", [d(50)])]); une(piel, geo);
        H.forEach((h, b) => { const c = crea("Deformer", h.nombre, "Cluster", [nodo("Version", [e(100)]), nodo("UserData", ["", ""]), ...(I[b].length ? [nodo("Indexes", [Int32Array.from(I[b])]), nodo("Weights", [Float64Array.from(W[b])])] : []), nodo("Transform", [mete(h.pos, -1)]), nodo("TransformLink", [mete(h.pos, 1)])], "SubDeformer"); une(c, piel); une(hueso[b], c); });
        const pose = [[yo, [0, 0, 0]], ...H.map((h, i) => [hueso[i], h.pos])]; crea("Pose", nombre, "BindPose", [nodo("Type", ["BindPose"]), nodo("Version", [e(100)]), nodo("NbPoseNodes", [e(pose.length)]), ...pose.map(([i, v]) => nodo("PoseNode", [], [nodo("Node", [l(i)]), nodo("Matrix", [mete(v, 1)])]))]);
        for (const a of animaciones) { const c = anima(a.nombre, a.tiempos[a.tiempos.length - 1]); for (const q of a.pistas) { const h = H[q.hueso], b = antes(h); if (q.giros) curva(c, hueso[q.hueso], a.tiempos, true, girosSeguidos(q.giros)); if (q.sitios) curva(c, hueso[q.hueso], a.tiempos, false, q.sitios.map(s => s.map((x, i) => (x + h.pos[i] - b[i]) * K))); } }
      }
    }

    // la hora y la marca del archivo van a juego: el programa las comprueba
    const hora = "1970-01-01 10:00:00:000", marca = Uint8Array.of(40, 179, 42, 235, 182, 36, 204, 194, 191, 200, 176, 42, 169, 43, 252, 241), pie = [250, 188, 171, 9, 208, 200, 212, 102, 177, 118, 251, 131, 28, 247, 38, 126], cola = [248, 90, 140, 106, 222, 245, 217, 126, 236, 233, 12, 227, 117, 143, 41, 11], autor = "Generador de objetos 3D", fin = vida.reduce((s, a) => Math.max(s, a.fin), SEG), entero = (n, v) => P(n, "int", "Integer", "", e(v));
    const todo = [
      nodo("FBXHeaderExtension", [], [nodo("FBXHeaderVersion", [e(1003)]), nodo("FBXVersion", [e(7400)]), nodo("EncryptionType", [e(0)]), nodo("CreationTimeStamp", [], [["Version", 1000], ["Year", 1970], ["Month", 1], ["Day", 1], ["Hour", 10], ["Minute", 0], ["Second", 0], ["Millisecond", 0]].map(([n, v]) => nodo(n, [e(v)]))), nodo("Creator", [autor]), nodo("SceneInfo", ["GlobalInfo\0\x01SceneInfo", "UserData"], [nodo("Type", ["UserData"]), nodo("Version", [e(100)]), nodo("MetaData", [], [nodo("Version", [e(100)]), ...["Title", "Subject", "Author", "Keywords", "Revision", "Comment"].map(n => nodo(n, [n === "Title" ? nombre : ""]))]), props([P("Original|ApplicationName", "KString", "", "", autor), P("LastSaved|ApplicationName", "KString", "", "", autor)])])]),
      nodo("FileId", [{ t: "R", v: marca }]), nodo("CreationTime", [hora]), nodo("Creator", [autor]),
      nodo("GlobalSettings", [], [nodo("Version", [e(1000)]), props([entero("UpAxis", 1), entero("UpAxisSign", 1), entero("FrontAxis", 2), entero("FrontAxisSign", 1), entero("CoordAxis", 0), entero("CoordAxisSign", 1), entero("OriginalUpAxis", 1), entero("OriginalUpAxisSign", 1), P("UnitScaleFactor", "double", "Number", "", d(1)), P("OriginalUnitScaleFactor", "double", "Number", "", d(1)), P("TimeMode", "enum", "", "", e(6)), P("TimeSpanStart", "KTime", "Time", "", l(0)), P("TimeSpanStop", "KTime", "Time", "", l(fin)), P("CustomFrameRate", "double", "Number", "", d(-1))])]),
      nodo("Documents", [], [nodo("Count", [e(1)]), nodo("Document", [l(99999), nombre, "Scene"], [props([P("SourceObject", "object", "", ""), P("ActiveAnimStackName", "KString", "", "", vida.length ? vida[0].nom : "")]), nodo("RootNode", [l(0)])])]), nodo("References"),
      nodo("Definitions", [], [nodo("Version", [e(100)]), nodo("Count", [e(1 + objetos.length)]), ...Object.entries({ GlobalSettings: 1, ...cuenta }).map(([t, n]) => nodo("ObjectType", [t], [nodo("Count", [e(n)])]))]), nodo("Objects", [], objetos), nodo("Connections", [], lazos),
      nodo("Takes", [], [nodo("Current", [vida.length ? vida[0].nom : ""]), ...vida.map(a => nodo("Take", [a.nom], [nodo("FileName", [a.nom + ".tak"]), nodo("LocalTime", [l(0), l(a.fin)]), nodo("ReferenceTime", [l(0), l(a.fin)])]))])
    ];
    const lista = x => x.t === "l" ? x.v.length * 8 : x.byteLength, largo = x => ({ I: 5, D: 9, L: 9, C: 2 })[x.t] || (x.t === "S" || x.t === "R" ? 5 + x.v.length : 13 + lista(x)), mide = q => { q.lp = q.p.reduce((s, x) => s + largo(x), 0); q.cierra = q.h.length || !q.p.length || q.p.length === 3 && /^Animation(Stack|Layer)$/.test(String.fromCharCode(...q.n)); return q.z = 13 + q.n.length + q.lp + q.h.reduce((s, c) => s + mide(c), 0) + (q.cierra ? 13 : 0); };
    const cuerpo = 27 + todo.reduce((s, q) => s + mide(q), 0) + 13, relleno = 16 - (cuerpo + 20) % 16, sal = new Uint8Array(cuerpo + 20 + relleno + 140), v = new DataView(sal.buffer); let o = 0;
    const u32 = x => { v.setUint32(o, x, true); o += 4; }, i64 = x => { u32(x % 4294967296); u32(Math.floor(x / 4294967296)); }, pega = b => { sal.set(b, o); o += b.length; }, crudo = a => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
    const pon = q => {
      u32(o + q.z); u32(q.p.length); u32(q.lp); sal[o++] = q.n.length; pega(q.n);
      for (const x of q.p) {
        const t = x.t || (x instanceof Float64Array ? "d" : x instanceof Float32Array ? "f" : "i"); sal[o++] = t.charCodeAt(0);
        if (t === "I") { v.setInt32(o, x.v, true); o += 4; } else if (t === "D") { v.setFloat64(o, x.v, true); o += 8; } else if (t === "L") i64(x.v); else if (t === "C") sal[o++] = x.v; else if (t === "S" || t === "R") { u32(x.v.length); pega(x.v); } else { const n = lista(x); u32(t === "l" ? x.v.length : x.length); u32(0); u32(n); if (t === "l") x.v.forEach(i64); else pega(crudo(x)); }
      }
      q.h.forEach(pon); if (q.cierra) o += 13;
    };
    pega(letras.encode("Kaydara FBX Binary  \0\x1a\0")); u32(7400); todo.forEach(pon); o += 13; pega(pie); o += 4 + relleno; u32(7400); o += 120; pega(cola); return sal;
  }

  /* ───── OBJ y STL ───── */

  const limpio = t => String(t).normalize("NFD").replace(/[^\w -]/g, "").trim().replace(/\s+/g, "-").slice(0, 40) || "modelo";
  function obj(m, k) {
    const l = ["mtllib modelo.mtl"], f = x => x.toFixed(4), p = x => (x * k).toFixed(6);
    for (let i = 0; i < m.pos.length; i += 3) l.push(`v ${p(m.pos[i])} ${p(m.pos[i + 1])} ${p(m.pos[i + 2])}`);
    for (let i = 0; i < m.uv.length; i += 2) l.push(`vt ${m.uv[i].toFixed(5)} ${(1 - m.uv[i + 1]).toFixed(5)}`);
    for (let i = 0; i < m.nor.length; i += 3) l.push(`vn ${f(m.nor[i])} ${f(m.nor[i + 1])} ${f(m.nor[i + 2])}`);
    for (const g of m.grupos) { l.push("o " + limpio((g.nombre || "cuerpo") + (g.clase ? " " + g.clase : "")), "usemtl " + (g.clase || "textura")); for (let t = g.desde; t < g.desde + g.n; t += 3) l.push("f " + [0, 1, 2].map(e => { const q = m.idx[t + e] + 1; return `${q}/${q}/${q}`; }).join(" ")); }
    return letras.encode(l.join("\n"));
  }
  const mtl = () => letras.encode(["textura", "luz", "cristal"].map(n => `newmtl ${n}\nKd 1 1 1\nPr 1\nPm 1\nmap_Kd textura.jpg\nmap_Pr rugosidad.jpg\nmap_Pm metal.jpg\nnorm relieve.png\nmap_Bump relieve.png\n${n === "cristal" ? "d 0.3\n" : n === "luz" ? "Ke 1 1 1\nmap_Ke textura.jpg\n" : ""}`).join("\n"));
  /** STL con la z hacia arriba, en milímetros. sueltos: triángulos seguidos; con idx, vértices compartidos con la y arriba. */
  function stl(pos, idx, k = 1) {
    const n = (idx ? idx.length : pos.length / 3) / 3, v = new DataView(new ArrayBuffer(84 + n * 50)), p = new Float64Array(9); v.setUint32(80, n, true);
    for (let t = 0, o = 84; t < n; t++, o += 2) {
      for (let e = 0; e < 3; e++) { const q = (idx ? idx[t * 3 + e] : t * 3 + e) * 3; if (idx) { p[e * 3] = pos[q] * k; p[e * 3 + 1] = -pos[q + 2] * k; p[e * 3 + 2] = pos[q + 1] * k; } else for (let i = 0; i < 3; i++) p[e * 3 + i] = pos[q + i]; }
      const u = [p[3] - p[0], p[4] - p[1], p[5] - p[2]], w = [p[6] - p[0], p[7] - p[1], p[8] - p[2]], N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...N) || 1;
      for (const x of N) { v.setFloat32(o, x / l, true); o += 4; } for (const x of p) { v.setFloat32(o, x, true); o += 4; }
    }
    return new Uint8Array(v.buffer);
  }

  /* ───── Cubos y ladrillos, para sus programas ───── */

  const extremo = (L, e, f, a) => L.reduce((m, c) => f(m, c[e]), a);
  /** Los cubos en el formato de MagicaVoxel, con la z hacia arriba. lista: [x, y, z, color], con la y hacia arriba. */
  function vox({ colores, lista }) {
    const a = [0, 1, 2].map(e => extremo(lista, e, Math.min, INF)), b = [0, 1, 2].map(e => extremo(lista, e, Math.max, 0)), n = lista.length, largo = 1076 + 4 * n, sal = new Uint8Array(20 + largo), v = new DataView(sal.buffer); let o = 0;
    const id = (t, ...L) => { sal.set(letras.encode(t), o); o += 4; for (const x of L) { v.setInt32(o, x, true); o += 4; } };
    id("VOX ", 150); id("MAIN", 0, largo); id("SIZE", 12, 0, b[0] - a[0] + 1, b[2] - a[2] + 1, b[1] - a[1] + 1); id("XYZI", 4 + 4 * n, 0, n);
    for (const [x, y, z, c] of lista) { sal[o] = x - a[0]; sal[o + 1] = b[2] - z; sal[o + 2] = y - a[1]; sal[o + 3] = c + 1; o += 4; } id("RGBA", 1024, 0); colores.forEach((c, i) => sal.set([...c, 255], o + i * 4)); return sal;
  }
  const PIEZAS = { "1 × 1": 3005, "1 × 2": 3004, "1 × 3": 3622, "1 × 4": 3010, "2 × 2": 3003, "2 × 3": 3002, "2 × 4": 3001 }, medidaDe = (w, d) => Math.min(w, d) + " × " + Math.max(w, d);
  /** Los ladrillos en LDraw, el formato de los programas de montaje, capa a capa y por pasos. lista: [x, y, z, ancho, fondo, color]. */
  function ldr({ codigos, lista }, nombre) {
    const cx = (extremo(lista, 0, Math.min, INF) + extremo(lista.map(c => [c[0] + c[3]]), 0, Math.max, 0)) / 2, cz = (extremo(lista, 2, Math.min, INF) + extremo(lista.map(c => [c[2] + c[4]]), 0, Math.max, 0)) / 2, l = ["0 " + nombre, "0 Name: ladrillos.ldr", "0 Author: Generador de objetos 3D"]; let capa = -1, van = 0;
    for (const [x, y, z, w, d, c] of [...lista].sort((p, q) => p[1] - q[1] || p[2] - q[2] || p[0] - q[0])) {
      if (van && (y !== capa || van >= 20)) { l.push("0 STEP"); van = 0; } capa = y; van++;
      l.push(`1 ${codigos[c]} ${(x + w / 2 - cx) * 20} ${-(y + 1) * 24} ${-(z + d / 2 - cz) * 20} ${w >= d ? "1 0 0 0 1 0 0 0 1" : "0 0 1 0 1 0 -1 0 0"} ${PIEZAS[medidaDe(w, d)]}.dat`);
    }
    return letras.encode([...l, "0 STEP", ""].join("\r\n"));
  }
  /** Cuántos ladrillos hacen falta de cada medida y color. */
  function listaDeLadrillos({ nombres, lista }, nombre) {
    const C = new Map(); for (const [, , , w, d, c] of lista) { const k = nombres[c] + "|" + medidaDe(w, d); C.set(k, (C.get(k) || 0) + 1); } let color = ""; const l = [nombre, lista.length + " ladrillos"];
    for (const [k, n] of [...C].sort((a, b) => a[0].localeCompare(b[0], "es"))) { const [t, m] = k.split("|"); if (t !== color) l.push("", color = t); l.push(String(n).padStart(6) + "  de " + m + "   (pieza " + PIEZAS[m] + ")"); } return letras.encode(l.join("\r\n") + "\r\n");
  }

  /* ───── ZIP sin comprimir ───── */

  const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const escribe = n => { const b = new Uint8Array(n), v = new DataView(b.buffer); let p = 0; return { b, u16(x) { v.setUint16(p, x, true); p += 2; }, u32(x) { v.setUint32(p, x, true); p += 4; } }; };
  /**
   * Un ZIP que se va llenando: mete(nombre, bytes, comprimido) añade un archivo y fin() devuelve los trozos, en orden. comprimido: los mismos
   * bytes ya pasados por deflate, si los hay. alinea: cada archivo empieza en un múltiplo de esos bytes (el USDZ pide 64).
   */
  function nuevoZip(alinea = 0) {
    const partes = [], indice = []; let o = 0, total = 0, n = 0;
    return {
      partes,
      mete(nombre, d, comprimido) {
        const z = comprimido && comprimido.length < d.length ? comprimido : d; let c = -1; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8);
        const nb = letras.encode(nombre); let mas = 0; if (alinea) { mas = (alinea - (o + 30 + nb.length) % alinea) % alinea; if (mas && mas < 4) mas += alinea; }
        const comun = v => { v.u16(20); v.u16(2048); v.u16(z === d ? 0 : 8); v.u16(0); v.u16(33); v.u32(~c >>> 0); v.u32(z.length); v.u32(d.length); v.u16(nb.length); }, cab = escribe(30), idx = escribe(46), rel = new Uint8Array(mas); if (mas) new DataView(rel.buffer).setUint16(0, 0x1986, true), new DataView(rel.buffer).setUint16(2, mas - 4, true);
        cab.u32(0x04034b50); comun(cab); cab.u16(mas); idx.u32(0x02014b50); idx.u16(20); comun(idx); idx.u16(0); idx.u16(0); idx.u16(0); idx.u16(0); idx.u32(0); idx.u32(o);
        partes.push(cab.b, nb, rel, z); indice.push(idx.b, nb); o += 30 + nb.length + mas + z.length; total += 46 + nb.length; n++;
      },
      fin() { const fin = escribe(22); fin.u32(0x06054b50); fin.u16(0); fin.u16(0); fin.u16(n); fin.u16(n); fin.u32(total); fin.u32(o); fin.u16(0); return [...partes, ...indice, fin.b]; }
    };
  }
  /** Un ZIP entero sin comprimir, en bytes seguidos. */
  function zip(archivos, alinea = 0) { const Z = nuevoZip(alinea); for (const [n, d] of Object.entries(archivos)) Z.mete(n, d); const todo = Z.fin(), sal = new Uint8Array(todo.reduce((s, x) => s + x.length, 0)); let p = 0; for (const x of todo) { sal.set(x, p); p += x.length; } return sal; }

  return { glb, usdz, fbx, obj, mtl, stl, vox, ldr, listaDeLadrillos, zip, nuevoZip, limpio };
}
if (typeof module !== "undefined") module.exports = crearArchivos;
