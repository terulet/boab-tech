// Dibujo base: posproceso con brillo, cielo y luz por estadio, partículas, escombros y marcas permanentes en el suelo.
import * as T from './three.module.min.js';
export const U = { t: { value: 0 }, sol: { value: new T.Vector3(.5, .7, .4) }, solc: { value: new T.Color(3, 3, 3) }, nie: { value: new T.Color(.5, .5, .5) }, amb: { value: new T.Color(.4, .45, .5) }, gr: { value: new T.Vector4(.6, 1, 1.1, 0) } };   // gr: brillo, exposición, saturación, viraje frío
export const RUIDO = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.1+3.)*.27+n3(p*4.3+7.)*.15+n3(p*8.7)*.08;}`;
const rnd = (a, b) => a + Math.random() * (b - a);

// ---- geometrías sueltas unidas en una, con color por vértice (valores > 1 brillan)
export function une(ps) {
  const P = [], N = [], C = []; const m = new T.Matrix4(), e = new T.Euler(), q = new T.Quaternion(), a = new T.Vector3(), b = new T.Vector3();
  for (const o of ps) { const g = o.g.index ? o.g.toNonIndexed() : o.g.clone(); m.compose(a.set(...(o.p || [0, 0, 0])), q.setFromEuler(e.set(...(o.r || [0, 0, 0]))), b.set(...(typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s || [1, 1, 1]))); g.applyMatrix4(m); const pa = g.attributes.position.array, na = g.attributes.normal.array, c = o.c || [1, 1, 1]; for (let i = 0; i < pa.length; i++) { P.push(pa[i]); N.push(na[i]); C.push(c[i % 3]); } g.dispose(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
}
export function caja(x, y, z, b = Math.min(x, y, z) * .14) { const w = x / 2 - b, h = y / 2 - b, s = new T.Shape(); s.moveTo(-w, -h); s.lineTo(w, -h); s.lineTo(w, h); s.lineTo(-w, h); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: z - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 1 }); g.translate(0, 0, -z / 2 + b); return g; }
// material con suciedad por ruido y brillo propio en los colores por encima de 1
export function mat(o = {}, suc = .25, extra = '') {
  const m = new T.MeshStandardMaterial({ roughness: .75, metalness: 0, vertexColors: true, ...o });
  m.onBeforeCompile = s => { s.uniforms.uT = U.t;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;uniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvL=position;\n#ifdef USE_INSTANCING\nvL+=float(gl_InstanceID%89)*3.7;\n#endif\n${extra}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vL;${RUIDO}`).replace('#include <color_fragment>', `vec3 vb=max(vColor.rgb-1.,0.);diffuseColor.rgb*=min(vColor.rgb,1.);diffuseColor.rgb*=1.-${suc.toFixed(2)}*(n3(vL*1.1)*.9+n3(vL*5.)*.6);`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vb;'); };
  m.customProgramCacheKey = () => 'm' + suc + extra; return m;
}

// ---- cielos: un pintor por estadio; el mismo cielo ilumina las chapas
const CIELO = [
  `vec3 c=mix(vec3(1.5,.62,.22),vec3(.62,.34,.42),smoothstep(0.,.28,y));c=mix(c,vec3(.16,.2,.42),smoothstep(.2,.9,y));float n=fb(vec3(q*1.3+uT*.01,1.));c=mix(c,vec3(1.5,.5,.28),smoothstep(.48,.75,n)*.7*smoothstep(.02,.2,y));`,
  `vec3 c=mix(vec3(.16,.36,.5),vec3(.02,.05,.14),smoothstep(0.,.5,y));float a=fb(vec3(q*vec2(.55,.16)+uT*.02,uT*.03));float w=smoothstep(.42,.62,a)*smoothstep(.95,.3,y)*smoothstep(.02,.18,y);c+=mix(vec3(.05,1.5,.7),vec3(.7,.2,1.3),smoothstep(.2,.6,y))*w*1.2;c+=step(.9975,h3(floor(v*190.)))*vec3(1.2)*smoothstep(.1,.3,y);`,
  `vec3 c=mix(vec3(.75,.12,.62),vec3(.1,.04,.26),smoothstep(0.,.3,y));c=mix(c,vec3(.015,.012,.06),smoothstep(.2,.8,y));float n=fb(vec3(q*1.1+uT*.012,4.));c+=vec3(.5,.1,.6)*smoothstep(.5,.8,n)*smoothstep(.6,.05,y)*.6;`,
  `vec3 c=mix(vec3(1.5,.32,.06),vec3(.22,.06,.05),smoothstep(0.,.3,y));c=mix(c,vec3(.05,.03,.04),smoothstep(.2,.8,y));float n=fb(vec3(q*1.2+uT*.02,8.));c=mix(c,vec3(.07,.05,.05),smoothstep(.42,.7,n)*.85);c+=vec3(1.4,.3,.04)*smoothstep(.55,.7,n)*(1.-smoothstep(.0,.35,y))*.6;`,
  `vec3 c=vec3(.012,.014,.035);float n=fb(vec3(v*2.4+2.));c+=mix(vec3(.25,.08,.5),vec3(.05,.3,.6),n3(v*3.))*pow(smoothstep(.42,.78,n),2.)*1.1;float es=h3(floor(v*170.));c+=step(.996,es)*vec3(1.6)*fract(es*911.);`,
];
export const LUZ = [
  { sol: [.72, .52, .32], c: [1, .72, .46], f: 4.6, nie: [.86, .5, .32], d: [70, 260], amb: [.55, .5, .62], env: .75, gr: [.55, 1.02, 1.12, 0], sue: [.36, .24, .15] },
  { sol: [-.5, .72, .3], c: [.7, .88, 1], f: 3.4, nie: [.2, .4, .54], d: [70, 270], amb: [.4, .62, .8], env: .95, gr: [.6, 1.08, 1.12, 1], sue: [.12, .24, .32] },
  { sol: [.35, .8, .5], c: [.78, .7, 1], f: 2.5, nie: [.22, .07, .3], d: [80, 260], amb: [.5, .36, .8], env: 1.15, gr: [.85, 1.12, 1.18, 0], sue: [.06, .03, .1] },
  { sol: [-.62, .6, .4], c: [1, .8, .66], f: 4.4, nie: [.3, .1, .07], d: [60, 230], amb: [.42, .4, .52], env: .95, gr: [.75, 1.1, 1.12, 0], sue: [.4, .1, .03] },
  { sol: [.75, .55, .1], c: [1, .97, .92], f: 4.4, nie: [.01, .012, .03], d: [200, 900], amb: [.3, .4, .62], env: .7, gr: [.7, 1.06, 1.1, 1], sue: [.03, .05, .1] },
];
export function escena(ren) {
  const esc = new T.Scene(); esc.fog = new T.Fog(0, 80, 260); const pm = new T.PMREMGenerator(ren); let env = null;
  const cielo = new T.Mesh(new T.SphereGeometry(700, 32, 18)); cielo.frustumCulled = false; cielo.renderOrder = -5; esc.add(cielo);
  const sol = new T.DirectionalLight(0xffffff, 4); sol.castShadow = true; sol.shadow.mapSize.set(1536, 1536); sol.shadow.bias = -.0007; sol.shadow.normalBias = .06; const S = sol.shadow.camera; S.left = S.bottom = -34; S.right = S.top = 34; S.near = 1; S.far = 160; esc.add(sol, sol.target); const hemi = new T.HemisphereLight(0xffffff, 0x444444, .5); esc.add(hemi);
  return { esc, sol, cielo, pon(i) {
    const L = LUZ[i], m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { uT: U.t, uS: U.sol, uC: U.solc, uG: { value: new T.Color(...L.sue) } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform float uT;uniform vec3 uS,uC,uG;${RUIDO}void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec2 q=v.xz/(y+.4)*2.;${CIELO[i]}float s=max(dot(v,uS),0.);c+=uC*(pow(s,10.)*.06+pow(s,700.)*3.);${i === 4 ? '' : 'c=mix(c,uG,smoothstep(0.,-.12,v.y));'}gl_FragColor=vec4(c,1.);}` });
    cielo.material.dispose?.(); cielo.material = m; U.sol.value.set(...L.sol).normalize(); U.solc.value.setRGB(...L.c).multiplyScalar(L.f); U.nie.value.setRGB(...L.nie); U.amb.value.setRGB(...L.amb); U.gr.value.set(...L.gr); esc.fog.color.setRGB(...L.nie); esc.fog.near = L.d[0]; esc.fog.far = L.d[1]; sol.color.setRGB(...L.c); sol.intensity = L.f; hemi.color.setRGB(...L.amb); hemi.groundColor.setRGB(...L.sue); hemi.intensity = .9;
    const e2 = new T.Scene(), c2 = cielo.clone(); e2.add(c2); env?.dispose(); env = pm.fromScene(e2, 0, 1, 1500); esc.environment = env.texture; esc.environmentIntensity = L.env;
  }, sigue(x, z) { sol.target.position.set(x, 0, z); sol.position.copy(U.sol.value).multiplyScalar(80).add(sol.target.position); } };
}

// ---- partículas: una sola malla; la posición se calcula en la tarjeta. Tipos: 0 humo, 1 fuego, 2 chispa, 3 onda en el suelo, 4 brillo, 5 polvo claro
export class Particulas {
  constructor(esc, n = 900) {
    this.n = n; this.i = 0; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.D = [0, 1, 2, 3].map(i => { const a = new T.InstancedBufferAttribute(new Float32Array(n * 4).fill(i ? 0 : -1e6), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute('a' + i, a); return a; }); g.instanceCount = n;
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { uT: U.t, uF: U.nie, uA: U.amb, uSc: U.solc },
      vertexShader: `uniform float uT;attribute vec4 a0,a1,a2,a3;varying vec2 u;varying float k,l,sd;varying vec3 co;
      void main(){float ag=uT-a0.w;l=ag/a1.w;k=a2.z;u=position.xy;sd=fract(a0.x*7.3+a0.z*3.1+a1.x);co=a3.rgb;if(ag<0.||l>1.){gl_Position=vec4(2.,2.,2.,1.);return;}
      float dr=a2.w;vec3 p=a0.xyz+a1.xyz*(1.-exp(-dr*ag))/dr;p.y-=.5*a3.w*ag*ag;p.y=max(p.y,.12);float s=mix(a2.x,a2.y,1.-pow(1.-l,2.5));
      if(k>2.5&&k<3.5){vec4 w=viewMatrix*vec4(p+vec3(position.x*s,.08,position.y*s),1.);w.z+=.3;gl_Position=projectionMatrix*w;return;}
      vec4 mv=viewMatrix*vec4(p,1.);if(k>1.5&&k<2.5){vec3 vv=mat3(viewMatrix)*(a1.xyz*exp(-dr*ag)-vec3(0.,a3.w*ag,0.));vec2 dv=vv.xy/max(length(vv.xy),.01);float el=1.+min(length(vv.xy)*.12,6.);s=a2.x*(1.-l*.8);mv.xy+=dv*position.y*s*el+vec2(dv.y,-dv.x)*position.x*s;}
      else{float an=sd*6.28+ag*(sd-.5)*1.6;mv.xy+=mat2(cos(an),sin(an),-sin(an),cos(an))*position.xy*s;mv.z+=s*.4;}gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `varying vec2 u;varying float k,l,sd;varying vec3 co;uniform vec3 uF,uA,uSc;${RUIDO}
      void main(){float d=length(u);if(d>1.)discard;if(k>1.5&&k<2.5){float a=(1.-d)*(1.-l);gl_FragColor=vec4(co*a*a*2.,0.);return;}
      if(k>2.5&&k<3.5){float a=smoothstep(.72,.96,d)*smoothstep(1.,.97,d)*(1.-l)*(1.-l);gl_FragColor=vec4(co*a,a*.1);return;}
      if(k>3.5&&k<4.5){float a=pow(1.-d,2.2)*(1.-l);gl_FragColor=vec4(co*a,0.);return;}
      float n=n3(vec3(u*2.4+sd*40.,sd*9.+l*1.8))*.65+n3(vec3(u*6.+sd*17.,l*3.))*.35;float a=smoothstep(1.,.25,d+n*.75-.25+l*.35);float li=.55+.45*u.y+.25*(n-.5);
      if(k<.5||k>4.5){a*=(1.-l)*smoothstep(0.,.06,l)*(k<.5?.62:.4);vec3 c=co*(uA*.8+uSc*.2*li);gl_FragColor=vec4(mix(c,uF,.12)*a,a);return;}
      float t=(1.-l)*(1.35-d)*(.6+n*.9);vec3 f=vec3(3.6,.75,.09)*smoothstep(.2,.6,t)+vec3(3.4,2.5,1.1)*smoothstep(.62,1.15,t);vec3 sm=vec3(.09,.075,.07)*(uA+uSc*.15*li);float fu=smoothstep(.15,.5,t);a*=1.-smoothstep(.55,1.,l);gl_FragColor=vec4(mix(sm,f,fu)*a,a*mix(.75,.35,fu));}` });
    const q = this.malla = new T.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 6; esc.add(q);
  }
  add(x, y, z, vx, vy, vz, vida, s0, s1, tipo, r = 1, g = 1, b = 1, grav = 0, freno = 2) { const i = this.i; this.i = (i + 1) % this.n; const [A, B, C, D] = this.D; A.setXYZW(i, x, y, z, U.t.value); B.setXYZW(i, vx, vy, vz, vida); C.setXYZW(i, s0, s1, tipo, freno); D.setXYZW(i, r, g, b, grav); this.sucio = 1; }
  sube() { if (this.sucio) { for (const a of this.D) a.needsUpdate = true; this.sucio = 0; } }
  limpia() { this.D[0].array.fill(-1e6); this.sucio = 1; }
  chispas(x, y, z, n, v, c = [6, 3, .8], nx = 0, nz = 0) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), q = rnd(.3, 1) * v; this.add(x, y, z, Math.sin(a) * q + nx * v * .7, rnd(.1, .9) * v, Math.cos(a) * q + nz * v * .7, rnd(.25, .6), rnd(.1, .2), 0, 2, c[0], c[1], c[2], 22, 1.6); } }
  bum(x, y, z, k = 1, c = [5, 1.6, .4]) {
    this.add(x, y + 1, z, 0, 0, 0, .22, 9 * k, 14 * k, 4, 9, 6, 3.4, 0, 1); this.add(x, 0, z, 0, 0, 0, .55, 1, 17 * k, 3, c[0] * 1.6, c[1] * 1.6, c[2] * 1.6, 0, 1); this.add(x, 0, z, 0, 0, 0, .8, 1, 24 * k, 3, 1.2, 1, .8, 0, 1);
    for (let i = 0; i < 22 * k; i++) { const a = rnd(0, 6.28), v = rnd(3, 17) * k; this.add(x + Math.sin(a), y + rnd(0, 1.5), z + Math.cos(a), Math.sin(a) * v, rnd(2, 13) * k, Math.cos(a) * v, rnd(.45, .95), 1.2 * k, rnd(2.4, 4.4) * k, 1, 1, 1, 1, -3, 3); }
    for (let i = 0; i < 9 * k; i++) { const a = rnd(0, 6.28), v = rnd(4, 11) * k; this.add(x, y + 1, z, Math.sin(a) * v, rnd(3, 9), Math.cos(a) * v, rnd(.9, 1.7), 1.6 * k, rnd(3, 5) * k, 0, .16, .14, .13, -1.5, 2.6); }
    this.chispas(x, y + 1, z, 26 * k, 26 * k, c);
  }
}
// ---- trozos sólidos que vuelan, botan y se quedan un rato
export class Trozos {
  constructor(esc, n = 220) { const g = caja(1, .7, .8, .1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + .12 * Math.sin(p.getY(i) * 9 + p.getZ(i) * 5), p.getY(i) + .1 * Math.sin(p.getX(i) * 7), p.getZ(i) + .1 * Math.cos(p.getX(i) * 6)); g.computeVertexNormals(); const c = new Float32Array(p.count * 3).fill(1); g.setAttribute('color', new T.BufferAttribute(c, 3)); this.m = new T.InstancedMesh(g, mat({ roughness: .8, metalness: .2, flatShading: true }, .3), n); this.m.castShadow = true; this.m.frustumCulled = false; this.o = Array.from({ length: n }, () => ({ t: 0 })); this.i = 0; for (let i = 0; i < n; i++) { this.m.setColorAt(i, new T.Color(1, 1, 1)); this.m.setMatrixAt(i, new T.Matrix4().makeScale(0, 0, 0)); } this.h = new T.Object3D(); this.c = new T.Color(); esc.add(this.m); }
  add(x, y, z, vx, vy, vz, s, r, g, b, t = 3) { const i = this.i; this.i = (i + 1) % this.o.length; Object.assign(this.o[i], { x, y, z, vx, vy, vz, s, t, a: rnd(0, 6), b: rnd(0, 6), w: rnd(-9, 9), u: rnd(-9, 9) }); this.m.setColorAt(i, this.c.setRGB(r, g, b)); this.m.instanceColor.needsUpdate = true; }
  lanza(x, y, z, n, v, col, s = .5) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), q = rnd(.25, 1) * v, k = rnd(.7, 1.2); this.add(x, y, z, Math.sin(a) * q, rnd(.3, 1) * v, Math.cos(a) * q, s * rnd(.4, 1.3), col[0] * k, col[1] * k, col[2] * k, rnd(1.6, 3.4)); } }
  paso(dt) { const h = this.h; let v = 0; this.o.forEach((o, i) => { if (o.t <= 0) return; v = 1; o.t -= dt; o.vy -= 30 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.y < o.s * .35) { o.y = o.s * .35; if (o.vy < -2) { o.vy *= -.38; o.w *= .6; o.u *= .6; } else { o.vy = 0; o.w *= .8; o.u *= .8; } o.vx *= .8; o.vz *= .8; } o.a += o.w * dt; o.b += o.u * dt; h.position.set(o.x, o.y, o.z); h.rotation.set(o.a, o.b, 0); h.scale.setScalar(o.t <= 0 ? 0 : o.s * Math.min(1, o.t * 2)); h.updateMatrix(); this.m.setMatrixAt(i, h.matrix); }); if (v) this.m.instanceMatrix.needsUpdate = true; }
  limpia() { this.o.forEach((o, i) => { o.t = 0; this.m.setMatrixAt(i, new T.Matrix4().makeScale(0, 0, 0)); }); this.m.instanceMatrix.needsUpdate = true; }
}
// ---- marcas: rodadas (azul), hollín (rojo) y ceniza caliente (verde) que se quedan pintadas en el campo
export class Marcas {
  constructor(ren, AX, AZ, w = 768) {
    this.ren = ren; this.rt = new T.WebGLRenderTarget(w, Math.round(w * AZ / AX), { depthBuffer: false }); this.cam = new T.OrthographicCamera(-AX, AX, AZ, -AZ, 0, 10); this.n = 0; this.N = 160; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.A = [0, 1].map(i => { const a = new T.InstancedBufferAttribute(new Float32Array(this.N * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute('a' + i, a); return a; }); this.g = g;
    const m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, vertexShader: 'attribute vec4 a0,a1;varying vec2 u;varying vec4 c;void main(){u=position.xy;c=a1;vec2 q=position.xy*a0.z*(a1.w>.5?vec2(.42,1.):vec2(1.));float s=sin(a0.w),o=cos(a0.w);q=vec2(q.x*o+q.y*s,-q.x*s+q.y*o);gl_Position=projectionMatrix*vec4(a0.x+q.x,-(a0.y+q.y),-1.,1.);}', fragmentShader: `varying vec2 u;varying vec4 c;${RUIDO}void main(){float d=length(u);if(c.w>.5){gl_FragColor=vec4(0.,0.,c.b*smoothstep(1.,.5,abs(u.x))*(.6+.4*step(.5,fract(u.y*1.5))),1.);return;}float an=atan(u.y,u.x);float n=n3(vec3(cos(an)*3.,sin(an)*3.,c.r*9.))*.45;float a=smoothstep(1.,.15,d+n*d);gl_FragColor=vec4(a*c.r,smoothstep(.55,.1,d+n*.6)*c.g,0.,1.);}` });
    this.esc = new T.Scene(); const q = new T.Mesh(g, m); q.frustumCulled = false; this.esc.add(q);
  }
  add(x, z, r, a, R, G, B, rueda = 0) { if (this.n >= this.N) return; this.A[0].setXYZW(this.n, x, z, r, a); this.A[1].setXYZW(this.n, R, G, B, rueda); this.n++; }
  pinta() { if (!this.n) return; this.g.instanceCount = this.n; for (const a of this.A) a.needsUpdate = true; const r = this.ren, ac = r.autoClear; r.autoClear = false; r.setRenderTarget(this.rt); r.render(this.esc, this.cam); r.setRenderTarget(null); r.autoClear = ac; this.n = 0; }
  limpia() { const r = this.ren; r.setRenderTarget(this.rt); const c = new T.Color(); r.getClearColor(c); const a = r.getClearAlpha(); r.setClearColor(0, 1); r.clear(); r.setClearColor(c, a); r.setRenderTarget(null); this.n = 0; }
}

// ---- posproceso: brillo en dos tamaños, desenfoque de velocidad, color y viñeta
export class Post {
  constructor(r) {
    this.r = r; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new T.Scene(); this.s.add(this.q); const rt = o => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, ...o }); this.main = rt({ depthBuffer: true, samples: 4 }); this.b = [rt(), rt(), rt(), rt()];
    const M = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f, depthTest: false, depthWrite: false });
    this.br = M({ t: { value: null }, p: { value: new T.Vector2() } }, 'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=min(texture2D(t,v+p*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb,vec3(7.));c+=s*smoothstep(1.,2.1,max(s.r,max(s.g,s.b)));}gl_FragColor=vec4(c*.25,1.);}');
    this.bl = M({ t: { value: null }, d: { value: new T.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
    this.u = { t: { value: null }, b1: { value: null }, b2: { value: null }, gr: U.gr, vel: { value: 0 }, fl: { value: new T.Vector4(1, 1, 1, 0) }, uT: U.t, gris: { value: 0 } };
    this.fin = M(this.u, `uniform sampler2D t,b1,b2;uniform vec4 gr,fl;uniform float vel,uT,gris;
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 d=v-.5;float a=.0018+vel*.11*dot(d,d);vec3 c=vec3(0.);for(int i=0;i<5;i++){float f=float(i)/4.;vec3 w=max(vec3(1.-abs(f-.15)*1.1,1.-abs(f-.5)*1.3,1.-abs(f-.85)*1.1),0.);c+=texture2D(t,v-d*a*f).rgb*w;}c/=vec3(3.25,3.05,3.25);
    c+=(texture2D(b1,v).rgb+texture2D(b2,v).rgb*1.1)*gr.x*.62;c*=1.-dot(d,d)*.62;c=aces(c*.82*gr.y);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,gr.z*(1.-gris*.85));c=mix(c,c*vec3(.94,1.,1.07),gr.w*.6);c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.32);c=mix(c,fl.rgb,fl.a);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-4)),vec3(1./2.4))-.055,step(vec3(.0031308),c));gl_FragColor=vec4(c,1.);}`);
  }
  talla(w, h) { w = Math.max(8, w | 0); h = Math.max(8, h | 0); this.main.setSize(w, h); const a = w >> 2, b = h >> 2; this.b[0].setSize(a, b); this.b[1].setSize(a, b); this.b[2].setSize(a >> 2 || 1, b >> 2 || 1); this.b[3].setSize(a >> 2 || 1, b >> 2 || 1); }
  pasa(m, to) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.s, this.cam); }
  borra(a, b, k) { const { t, d } = this.bl.uniforms; t.value = a.texture; d.value.set(k / a.width, 0); this.pasa(this.bl, b); t.value = b.texture; d.value.set(0, k / a.height); this.pasa(this.bl, a); }
  pinta(esc, cam) { const r = this.r, B = this.b; r.setRenderTarget(this.main); r.render(esc, cam); const au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; this.br.uniforms.t.value = this.main.texture; this.br.uniforms.p.value.set(1 / this.main.width, 1 / this.main.height); this.pasa(this.br, B[0]); this.borra(B[0], B[1], 1); this.bl.uniforms.t.value = B[0].texture; this.bl.uniforms.d.value.set(1 / B[0].width, 0); this.pasa(this.bl, B[2]); this.borra(B[2], B[3], 1); this.borra(B[2], B[3], 2); this.u.t.value = this.main.texture; this.u.b1.value = B[0].texture; this.u.b2.value = B[2].texture; this.pasa(this.fin, null); r.shadowMap.autoUpdate = au; }
}
