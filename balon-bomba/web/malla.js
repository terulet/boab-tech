// Modelos esculpidos por código: mod/NOMBRE.json + NOMBRE_c/n/m.webp. Cada copia tiene su propio material: pintura, golpe, hielo y brillo.
import * as T from './three.module.min.js';
const cola = new T.TextureLoader(), memo = {}, den = window.__MOD || null, U0 = n => den ? den[n] : './mod/' + n;   // __MOD: versión de un solo archivo
export const tex = (u, color, rep) => new Promise((ok, mal) => cola.load(U0(u), t => { t.flipY = false; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; if (color) t.colorSpace = T.SRGBColorSpace; ok(t); }, undefined, () => mal(new Error('sin textura ' + u))));
const u16 = b64 => { const b = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); return new Uint16Array(b.buffer); };
// versiones ligeras: mismos vértices y texturas, menos triángulos. media: de lejos; sombra: solo para la pasada de sombras (las hace arte/aligera.mjs)
function hija(g, ix) { const h = new T.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(new T.BufferAttribute(ix, 1)); h.boundingSphere = g.boundingSphere; h.userData.plena = g; return h; }
function parte(q) { const g = lee(q.malla); g.computeBoundingSphere(); if (q.m) g.userData.media = hija(g, u16(q.m)); if (q.s) { const s = g.userData.sombra = hija(g, u16(q.s)); if (g.userData.media) g.userData.media.userData.sombra = s; } return g; }
export const tira = g => { g.userData.media?.dispose(); g.userData.sombra?.dispose(); g.dispose(); };
function lee(b64) {
  const b = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer, d = new DataView(b), nv = d.getUint32(0, true), ni = d.getUint32(4, true), f = new Float32Array(b, 8, 6); let o = 32;
  const p = new Uint16Array(b, o, nv * 4); o += nv * 8; const m = new Int8Array(b, o, nv * 4); o += nv * 4; const u = new Float32Array(b, o, nv * 2); o += nv * 8; const ix = new Uint16Array(b, o, ni), P = new Float32Array(nv * 3), N = new Float32Array(nv * 3);
  for (let i = 0; i < nv; i++) for (let j = 0; j < 3; j++) { P[i * 3 + j] = f[j] + p[i * 4 + j] / 65535 * f[3 + j]; N[i * 3 + j] = m[i * 4 + j] / 127; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); g.setIndex(new T.BufferAttribute(ix, 1)); return g;
}
export function piel(c, n, m, color, op = {}) {   // op.mz: cuánto tiñe el color a toda la pieza, no solo a la pintura
  const u = { tinte: { value: new T.Color(color) }, flash: { value: 0 }, helado: { value: 0 }, brillo: { value: 3.6 }, borde: { value: new T.Color(0, 0, 0) }, luzT: { value: new T.Vector4(1, 1, 1, 0) }, mz: { value: op.mz || 0 }, velo: { value: 0 }, roto: { value: 0 }, lustre: { value: 0 } }, q = new T.MeshStandardMaterial({ map: c, normalMap: n, roughnessMap: m, metalnessMap: m, roughness: 1, metalness: 1 });
  // la pintura se hornea en magenta puro: aquí se separa y se cambia por el color elegido, conservando arañazos y suciedad
  q.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\nvY=(modelMatrix*instanceMatrix*vec4(transformed,1.)).y;\n#else\nvY=0.;\n#endif'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY;uniform vec3 tinte,borde;uniform float flash,helado,brillo,mz,velo,roto,lustre;uniform vec4 luzT;float pk,qm;float hq(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float nq(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hq(i),hq(i+vec2(1.,0.)),f.x),mix(hq(i+vec2(0.,1.)),hq(i+1.),f.x),f.y);}').replace('#include <map_fragment>', 'if(velo<0.&&fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.0671106,.0058372))))<-velo)discard;if(velo>0.){if(vY>mix(9.,.9,min(velo,1.)))discard;}\n#include <map_fragment>\n{vec3 d=diffuseColor.rgb;float a=max(min(d.r,d.b)-d.g,0.)/.6;pk=clamp(a*1.6,0.,1.);d-=vec3(.6,0.,.6)*a;vec3 ti=tinte;\n#ifdef USE_INSTANCING_COLOR\nti=vColor;\n#endif\nd=max(d,0.)*mix(vec3(1.),ti,mz)+ti*a*1.05;qm=0.;if(roto>0.){float z=nq(vMapUv*22.)*.6+nq(vMapUv*61.)*.4;qm=smoothstep(1.02-roto*.95,1.12-roto*.75,z);d=mix(d,vec3(.018,.015,.014)*(1.+z),qm*.94);pk*=1.-qm;}d=mix(d,vec3(.45,.75,.95),helado*.75);diffuseColor.rgb=d;}')
    .replace('#include <color_fragment>', '')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,min(roughnessFactor,.21),pk*.85);roughnessFactor=mix(roughnessFactor,.1,helado);')
    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.34,pk*(1.-helado));')   // pintura metalizada: refleja el cielo
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat lp=smoothstep(.3,.8,texelRoughness.r);totalEmissiveRadiance+=mix(diffuseColor.rgb,luzT.rgb,luzT.a)*lp*brillo*(1.-helado)*(1.-qm)+vec3(1.)*flash*1.6;if(roto>.5){float z=smoothstep(.0,.35,qm)*smoothstep(1.,.65,qm);totalEmissiveRadiance+=vec3(2.6,.5,.06)*z*(roto-.5)*1.6;}')
    .replace('#include <opaque_fragment>', '{float fr=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);outgoingLight+=borde*fr;{vec3 vd=normalize(vViewPosition),nn=normalize(mix(nonPerturbedNormal,normal,.22)),rw=inverseTransformDirection(reflect(-vd,nn),viewMatrix);float f5=.10+.90*pow(1.-clamp(dot(nn,vd),0.,1.),4.),pa=pk*lustre*(1.-helado),sb=smoothstep(.20,.07,abs(rw.y-.60))*smoothstep(.95,.5,abs(rw.x))+.55*smoothstep(.05,.015,abs(rw.y-.24));outgoingLight*=mix(1.,mix(.50,1.06,smoothstep(-.12,.16,rw.y)),pa*.8);outgoingLight+=pa*sb*(f5*1.7+.05)*vec3(1.,.97,.92);}outgoingLight+=vec3(.3,.8,1.2)*helado*(fr+.12);outgoingLight=min(outgoingLight,min(totalEmissiveRadiance,vec3(12.))+vec3(1.15));if(!(outgoingLight.r+outgoingLight.g+outgoingLight.b>=0.))outgoingLight=vec3(.03);}\n#include <opaque_fragment>')
    .replace('#include <lights_physical_fragment>', '{vec3 dn=max(abs(dFdx(normal)),abs(dFdy(normal)));roughnessFactor=min(1.,roughnessFactor+min(max(dn.x,max(dn.y,dn.z))*.6,.4));}   // sin chispas en los detalles finos\n#include <lights_physical_fragment>'); };
  q.customProgramCacheKey = () => 'piel'; q.userData.u = u; return q;
}
export const listo = {};   // piezas ya cargadas, para montar estadios sin esperar
export function pide(nombre) {
  return memo[nombre] ??= fetch(U0(nombre + '.json')).then(r => { if (!r.ok) throw new Error('sin modelo ' + nombre); return r.json(); }).then(j => { const q = j.tex || nombre; return Promise.all([j, tex(q + '_c.webp', 1), tex(q + '_n.webp'), tex(q + '_m.webp')]); }).then(([j, c, n, m]) => listo[nombre] = { t: [c, n, m], geo: Object.fromEntries(j.partes.map(q => [q.nombre, parte(q)])), montaje: j.montaje }).catch(e => { delete memo[nombre]; throw e; });
}
export function suelta(no) { for (const n in listo) if (!no.has(n)) { const q = listo[n]; q.t.forEach(t => t.dispose()); Object.values(q.geo).forEach(tira); delete listo[n]; delete memo[n]; } }   // libera memoria de lo que ya no se usa
export function carga(nombre, color = 0xffffff) {
  return pide(nombre).then(({ t, geo, montaje }) => { const g = new T.Group(), mat = piel(...t, color); mat.userData.u.lustre.value = 1; g.name = nombre; g.userData = { partes: {}, u: mat.userData.u, mat }; for (const [q, x, y, z, e] of montaje) { const h = new T.Mesh(geo[q], mat); h.position.set(x, y, z); if (e < 0) { h.rotation.y = Math.PI; h.userData.inv = 1; } h.castShadow = true; h.receiveShadow = true; h.name = q; (g.userData.partes[q] ??= []).push(h); g.add(h); } return g; });
}
// ---- ahorro de triángulos: cada fotograma, antes de dibujar
// copias quietas (murallas, chatarra, decorado): solo se mandan a la tarjeta las que caen dentro de la imagen
export function criba(q) {
  const n = q.count, A = q.instanceMatrix, M = A.array.slice(), B = q.instanceColor, C = B?.array.slice(), g = q.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const es = new T.Sphere(), m = new T.Matrix4(), E = Array.from({ length: n }, (_, i) => es.copy(g.boundingSphere).applyMatrix4(m.fromArray(M, i * 16)).clone()), ve = new Uint8Array(n).fill(1);
  q.frustumCulled = false; A.setUsage(T.DynamicDrawUsage); B?.setUsage(T.DynamicDrawUsage);
  q.userData.criba = f => { let k = 0, cam = 0; for (let i = 0; i < n; i++) { const v = f.intersectsSphere(E[i]) ? 1 : 0; if (v !== ve[i]) { ve[i] = v; cam = 1; } } if (!cam) return; for (let i = 0; i < n; i++) if (ve[i]) { for (let j = 0; j < 16; j++) A.array[k * 16 + j] = M[i * 16 + j]; if (C) for (let j = 0; j < 3; j++) B.array[k * 3 + j] = C[i * 3 + j]; k++; } q.count = k; for (const [a, t] of [[A, 16], [B, 3]]) if (a) { a.clearUpdateRanges(); if (k) { a.addUpdateRange(0, k * t); a.needsUpdate = true; } } };
  return q;
}
// tu coche (userData.yo) va siempre completo. En los demás, las ruedas medias a menos de 52 puntos de pantalla por metro; carrocerías y bombas, a menos de 17:
// más cerca se notan los reflejos de las chapas. Con la calidad baja, mucho antes y también el tuyo
const _f = new T.Frustum(), _m = new T.Matrix4();
export function detalle(esc, cam, alto, bajo) {
  const k = alto / 2 / Math.tan(cam.fov * Math.PI / 360) * (bajo ? .35 : 1), c = cam.position; _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  esc.traverseVisible(o => { if (o.userData.criba) return o.userData.criba(_f); if (!o.isMesh || o.isInstancedMesh) return; const u = o.geometry.userData, g = u.plena || o.geometry, l = g.userData.media; if (!l) return; const e = o.matrixWorld.elements, px = k / Math.hypot(e[12] - c.x, e[13] - c.y, e[14] - c.z); o.geometry = (!bajo && o.parent?.userData.yo) || px > (g.boundingSphere.radius < 1 ? 52 : 17) * (o.geometry === g ? 1 : 1.12) ? g : l; });
}
