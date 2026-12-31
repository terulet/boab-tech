// Modelos esculpidos por código: mod/NOMBRE.json + NOMBRE_c/n/m.webp. Cada copia tiene su propio material: pintura, golpe, hielo y brillo.
import * as T from './three.module.min.js';
const cola = new T.TextureLoader(), memo = {}, den = window.__MOD || null, U0 = n => den ? den[n] : './mod/' + n;   // __MOD: versión de un solo archivo
const tex = (u, color) => new Promise((ok, mal) => cola.load(U0(u), t => { t.flipY = false; t.anisotropy = 4; if (color) t.colorSpace = T.SRGBColorSpace; ok(t); }, undefined, () => mal(new Error('sin textura ' + u))));
function lee(b64) {
  const b = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer, d = new DataView(b), nv = d.getUint32(0, true), ni = d.getUint32(4, true), f = new Float32Array(b, 8, 6); let o = 32;
  const p = new Uint16Array(b, o, nv * 4); o += nv * 8; const m = new Int8Array(b, o, nv * 4); o += nv * 4; const u = new Float32Array(b, o, nv * 2); o += nv * 8; const ix = new Uint16Array(b, o, ni), P = new Float32Array(nv * 3), N = new Float32Array(nv * 3);
  for (let i = 0; i < nv; i++) for (let j = 0; j < 3; j++) { P[i * 3 + j] = f[j] + p[i * 4 + j] / 65535 * f[3 + j]; N[i * 3 + j] = m[i * 4 + j] / 127; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); g.setIndex(new T.BufferAttribute(ix, 1)); return g;
}
function piel(c, n, m, color) {
  const u = { tinte: { value: new T.Color(color) }, flash: { value: 0 }, helado: { value: 0 }, brillo: { value: 3.6 }, borde: { value: new T.Color(0, 0, 0) }, luzT: { value: new T.Vector4(1, 1, 1, 0) } }, q = new T.MeshStandardMaterial({ map: c, normalMap: n, roughnessMap: m, metalnessMap: m, roughness: 1, metalness: 1 });
  // la pintura se hornea en magenta puro: aquí se separa y se cambia por el color elegido, conservando arañazos y suciedad
  q.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 tinte,borde;uniform float flash,helado,brillo;uniform vec4 luzT;float pk;').replace('#include <map_fragment>', '#include <map_fragment>\n{vec3 d=diffuseColor.rgb;float a=max(min(d.r,d.b)-d.g,0.)/.6;pk=clamp(a*1.6,0.,1.);d-=vec3(.6,0.,.6)*a;d=max(d,0.)+tinte*a*1.05;d=mix(d,vec3(.45,.75,.95),helado*.75);diffuseColor.rgb=d;}')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,min(roughnessFactor,.26),pk*.8);roughnessFactor=mix(roughnessFactor,.1,helado);')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat lp=smoothstep(.3,.8,texelRoughness.r);totalEmissiveRadiance+=mix(diffuseColor.rgb,luzT.rgb,luzT.a)*lp*brillo*(1.-helado)+vec3(1.)*flash*1.6;')
    .replace('#include <opaque_fragment>', '{float fr=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);outgoingLight+=borde*fr;outgoingLight+=vec3(.3,.8,1.2)*helado*(fr+.12);}\n#include <opaque_fragment>'); };
  q.customProgramCacheKey = () => 'piel'; q.userData.u = u; return q;
}
export function carga(nombre, color = 0xffffff) {
  memo[nombre] ??= Promise.all([fetch(U0(nombre + '.json')).then(r => { if (!r.ok) throw new Error('sin modelo ' + nombre); return r.json(); }), tex(nombre + '_c.webp', 1), tex(nombre + '_n.webp'), tex(nombre + '_m.webp')]).then(([j, c, n, m]) => ({ t: [c, n, m], geo: Object.fromEntries(j.partes.map(q => [q.nombre, lee(q.malla)])), montaje: j.montaje })).catch(e => { delete memo[nombre]; throw e; });
  return memo[nombre].then(({ t, geo, montaje }) => { const g = new T.Group(), mat = piel(...t, color); g.name = nombre; g.userData = { partes: {}, u: mat.userData.u, mat }; for (const [q, x, y, z, e] of montaje) { const h = new T.Mesh(geo[q], mat); h.position.set(x, y, z); if (e < 0) { h.rotation.y = Math.PI; h.userData.inv = 1; } h.castShadow = true; h.receiveShadow = true; h.name = q; (g.userData.partes[q] ??= []).push(h); g.add(h); } return g; });
}
