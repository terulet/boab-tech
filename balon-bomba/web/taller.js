// El taller donde se enseñan los coches en el garaje: nave oscura con tubos de luz, plataforma y suelo pulido que los refleja (reflejo calculado, sin texturas).
import * as T from './three.module.min.js'; import { RUIDO, U } from './gfx.js';
const RP = 19, PARED = `${RUIDO}
  float tubo(float x,float w){return exp(-x*x/(w*w));}
  float gB=0.;   // desenfoque del reflejo
  vec3 pared(float an,float y){   // an: ángulo de la pared; y: altura
    float s=an*${RP.toFixed(1)},pa=3.7,k=floor(s/pa),f=(fract(s/pa)-.5)*pa;float vi=smoothstep(.10,.0,abs(abs(f)-1.72)),h2=fract(y/2.4);
    vec3 c=vec3(.020,.023,.030)*(1.+.5*fb(vec3(s*.7,y*.8,2.)))*(.55+.45*smoothstep(0.,.08,h2)*smoothstep(1.,.92,h2));c*=1.-.6*vi;
    c+=vec3(.05,.055,.07)*step(.93,fract(s*2.2))*step(y,3.)*.35;                                                       // persianas
    float on=step(.34,h3(vec3(k,3.,1.)));vec3 fr=mod(k,3.)<1.?vec3(1.,.50,.12):vec3(.42,.72,1.);
    float t=tubo(f,.085+gB)*(.085/(.085+gB))*(1.+gB*4.)*smoothstep(.9,1.05,y)*smoothstep(7.3,7.15,y);c+=fr*on*(t*7.+.16*tubo(f,1.1)*smoothstep(-.5,1.5,y)*smoothstep(9.,6.,y));   // tubos y su halo
    float z=step(y,.62)*step(.12,y);c=mix(c,mix(vec3(.012),vec3(.34,.22,.015),step(.5,fract((s+y)*.62))),z*.85);           // franja de peligro
    c+=vec3(.5,.62,.8)*tubo(y-8.4,.10)*1.6;c*=smoothstep(13.,7.,y);return c;}`;
export function creaTaller() {
  const g = new T.Group(), V = 'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', uC = { value: new T.Vector3() }, uE = { value: new T.Vector3(1, 1.4, 2.4) };
  const pa = new T.Mesh(new T.CylinderGeometry(RP, RP, 22, 64, 1, true), new T.ShaderMaterial({ side: T.BackSide, uniforms: { uC }, vertexShader: V, fragmentShader: `varying vec3 p;uniform vec3 uC;${PARED}void main(){vec3 q=p-uC;gl_FragColor=vec4(pared(atan(q.z,q.x),q.y),1.);}` })); pa.position.y = 11; g.add(pa);
  const m = new T.MeshStandardMaterial({ color: 0x15171b, roughness: .55, metalness: .1 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { uC, uE, uT: U.t }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform vec3 uC,uE;uniform float uT;${PARED}`).replace('#include <map_fragment>', `vec2 P=vW.xz-uC.xz;float r=length(P),gr=fb(vec3(P*1.6,0.)),fi=fb(vec3(P*9.,4.));vec2 lo=abs(fract(P/3.2+.5)-.5)*3.2;float ju=smoothstep(.035,.01,min(lo.x,lo.y));vec3 co=vec3(.030,.033,.040)*(.75+.6*gr)*(1.-.6*ju);
      float an=atan(P.y,P.x);float pl=step(r,4.1);co=mix(co,vec3(.040,.042,.048)*(.8+.35*fi),pl);float rj=step(.5,fract(P.x*1.6+P.y*1.6))*step(.5,fract(P.x*1.6-P.y*1.6));co*=1.-.25*rj*pl;                // plataforma antideslizante
      float ar=smoothstep(.36,.33,abs(r-4.42));co=mix(co,mix(vec3(.016),vec3(.42,.27,.02),step(.5,fract(an*7.6394+r*.6)))*(.7+.4*gr),ar);co*=1.-.8*smoothstep(.10,.0,abs(r-4.06));diffuseColor.rgb=co;`)
      .replace('#include <opaque_fragment>', `{vec3 vd=normalize(vW-cameraPosition),R=vec3(vd.x,-vd.y,vd.z)+vec3((fi-.5)*.006,0.,(gr-.5)*.006);gB=.16;vec2 a=P,d=R.xz;float A=dot(d,d),B=dot(a,d),C0=dot(a,a)-${(RP * RP).toFixed(1)};float t=(-B+sqrt(max(B*B-A*C0,0.)))/max(A,1e-4);vec2 h=a+d*t;float y=R.y*t;float fz=.05+.95*pow(1.-clamp(-vd.y,0.,1.),4.);outgoingLight+=pared(atan(h.y,h.x),y)*fz*mix(.95,.45,pl)*(.6+.7*gr);
        outgoingLight+=uE*smoothstep(.07,.0,abs(r-4.86))*1.3+uE*.05*smoothstep(1.4,0.,abs(r-4.86));outgoingLight*=smoothstep(${RP.toFixed(1)}+2.,8.,r);}\n#include <opaque_fragment>`); };
  const su = new T.Mesh(new T.CircleGeometry(RP, 64), m); su.rotation.x = -Math.PI / 2; su.receiveShadow = true; g.add(su);
  // sombra de contacto bajo la carrocería: sin ella el coche parece flotar
  const uS = { value: new T.Vector4(1, 2.2, 0, 0) }, so = new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uS }, vertexShader: 'varying vec2 u;void main(){u=(uv-.5)*9.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform vec4 uS;void main(){vec2 d=abs(u)-uS.xy;float e=length(max(d,0.))+min(max(d.x,d.y),0.);gl_FragColor=vec4(vec3(0.),.86*smoothstep(.75,-.55,e));}' })); so.rotation.order = 'YXZ'; so.rotation.x = -Math.PI / 2; so.position.y = .02; so.renderOrder = 1; g.add(so);
  const pon = (x, z, a, w, l) => { g.position.set(x, 0, z); uC.value.set(x, 0, z); so.rotation.y = a; uS.value.set(w, l, 0, 0); };
  return { g, pon, uE };
}
