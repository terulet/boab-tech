/* Modelos de ejemplo de «Con palabras»: el código que escribe la IA, tal cual, para verlo, tocarlo y cambiarlo. */
const EJEMPLOS_TEXTO = [
{ nombre: "Cofre del tesoro", pedido: "un cofre del tesoro pirata lleno de monedas, con la tapa que se abre", codigo: String.raw`// Cofre del tesoro: caja de tablones con herrajes, tapa curva que se abre y monedas dentro
const ancho = medida("Ancho", 780, 500, 1000), fondo = medida("Fondo", 460, 300, 700), alto = medida("Alto de la caja", 340, 200, 500), curva = medida("Curva de la tapa", 210, 80, 300);
const X = ancho / 2, Z = fondo / 2, t = 26, madera = "#8a5429", oscura = "#4a2c17", oro = "#d9a53a", hierro = "#5d5a57";
modelo({ nombre: "Cofre del tesoro", alto: 60 });

// caja: base, cuatro paredes hechas de tablones y un fondo de tela
pieza({ nombre: "base", tipo: "caja", c: [0, 24, 0], r: [X, 24, Z], redondeo: 6, color: oscura, material: "madera" });
const tablas = 4, h = (alto - 40) / tablas;
for (let i = 0; i < tablas; i++) {
  const y = 44 + h * (i + .5), tono = ["#8a5429", "#7d4a22", "#94602f", "#80502a"][i % 4], desgaste = [{ tipo: "desgaste", color: "#c08a52", cantidad: .5 }, { tipo: "suciedad", color: "#2c1a0c", cantidad: .7 }];
  pieza({ nombre: "tablón delante " + (i + 1), tipo: "caja", c: [0, y, Z - t / 2], r: [X - 4, h / 2 - 1.5, t / 2], redondeo: 5, color: tono, material: "madera", capas: desgaste });
  pieza({ nombre: "tablón detrás " + (i + 1), tipo: "caja", c: [0, y, -Z + t / 2], r: [X - 4, h / 2 - 1.5, t / 2], redondeo: 5, color: tono, material: "madera", capas: desgaste });
  pieza({ nombre: "tablón lado " + (i + 1), tipo: "caja", c: [X - t / 2, y, 0], r: [t / 2, h / 2 - 1.5, Z - t], redondeo: 5, color: tono, material: "madera", capas: desgaste, espejo: true });
}
pieza({ nombre: "forro", tipo: "caja", c: [0, 52, 0], r: [X - t, 6, Z - t], color: "#6b1f24", material: "tela" });

// herrajes: esquineras, flejes con remaches y pies
pieza({ nombre: "esquinera", tipo: "caja", c: [X - 14, alto / 2 + 20, Z - 14], r: [20, alto / 2 - 18, 20], redondeo: 7, color: hierro, material: "metal", espejo: true, espejoZ: true, capas: [{ tipo: "desgaste", color: "#b9b3aa", cantidad: .6 }, { tipo: "suciedad", color: "#2b2320", cantidad: .6 }] });
const fleje = X * .5;
pieza({ nombre: "fleje caja", tipo: "caja", c: [fleje, alto / 2 + 14, Z], r: [26, alto / 2 - 10, 8], redondeo: 4, color: hierro, material: "metal", espejo: true, espejoZ: true, capas: [{ tipo: "desgaste", color: "#b9b3aa", cantidad: .6 }] });
pieza({ nombre: "remache fleje", tipo: "elipsoide", c: [fleje, 70, Z + 8], r: [9, 9, 7], color: oro, material: "metal", espejo: true, espejoZ: true, repite: { n: 4, paso: [0, (alto - 110) / 3, 0] } });
pieza({ nombre: "pie", tipo: "elipsoide", c: [X - 40, 6, Z - 40], r: [36, 22, 36], color: oro, material: "metal", espejo: true, espejoZ: true });

// tesoro: un montón de oro con las monedas por encima
const cima = alto - 40, altura = (x, z) => cima - 92 * Math.min(1.25, (x / (X - 40)) ** 2 + (z / (Z - 34)) ** 2);
pieza({ nombre: "montón", tipo: "elipsoide", c: [0, cima - 124, 0], r: [X - 34, 112, Z - 30], color: "#b98424", material: "metal" });
for (let i = 0; i < 90; i++) {
  const a = azar(0, 6.283), r = Math.sqrt(azar()) * .97, x = Math.cos(a) * r * (X - 62), z = Math.sin(a) * r * (Z - 58);
  pieza({ nombre: "moneda " + (i + 1), tipo: "cilindro", c: [x, altura(x, z) + azar(-4, 12), z], r: [25, 4, 25], redondeo: 2, rot: [z / Z * 34 + azar(-20, 20), 0, -x / X * 34 + azar(-20, 20)], color: azar() > .28 ? "#e8b53e" : "#dcd9d2", material: "metal" });
}
pieza({ nombre: "rubí", tipo: "torno", c: [120, 0, 60], perfil: [[cima - 22, 4], [cima + 6, 26], [cima + 16, 22], [cima + 18, 0]], curvo: false, color: "#d91f3c", material: "cristal" });
pieza({ nombre: "esmeralda", tipo: "caja", c: [-40, cima + 4, 110], r: [19, 13, 15], redondeo: 4, rot: [14, 30, 8], color: "#18a558", material: "cristal" });
grupo({ c: [-150, cima - 6, -10], rot: [12, 0, 20] }, () => {
  pieza({ nombre: "cáliz", tipo: "torno", c: [0, 0, 0], hueco: true, perfil: [[118, 48], [80, 45], [58, 26], [50, 11], [16, 10], [8, 36], [0, 40], [0, 0], [54, 0], [62, 20], [82, 39], [118, 43]], color: "#edc04a", material: "metal", capas: [{ tipo: "suciedad", color: "#6b4611", cantidad: .6 }] });
  pieza({ nombre: "gema del cáliz", tipo: "elipsoide", c: [0, 86, 45], r: [9, 11, 6], color: "#2b6fe0", material: "cristal", radial: { n: 6, eje: "y", c: [0, 0] } });
});
for (let i = 0; i < 3; i++) pieza({ nombre: "collar " + (i + 1), tipo: "elipsoide", c: [0, 0, 0], r: [8, 8, 8], color: "#f4efe6", material: "ceramica", repite: { n: 26, camino: [[40 + i * 14, cima + 14, -40], [110, cima + 10 - i * 8, 10 + i * 10], [190, cima - 14, 30 + i * 14], [250, cima - 34, 70 + i * 8]] } });

// tapa que se abre por detrás
movil("tapa", { pivote: [0, alto, -Z + 4], eje: "x", giro: 105 });
grupo({ movil: "tapa" }, () => {
  const n = 7, R = Z, arco = i => { const a = Math.PI * i / n; return [Math.cos(a) * R, alto + 6 + Math.sin(a) * curva]; };
  for (let i = 0; i < n; i++) { const [z0, y0] = arco(i), [z1, y1] = arco(i + 1), largo = Math.hypot(z1 - z0, y1 - y0); pieza({ nombre: "duela " + (i + 1), tipo: "caja", c: [0, (y0 + y1) / 2, (z0 + z1) / 2], r: [X - 3, largo / 2 - 1, 13], redondeo: 5, rot: [Math.atan2(z1 - z0, y1 - y0) * 180 / Math.PI, 0, 0], color: ["#8a5429", "#94602f", "#7d4a22"][i % 3], material: "madera", capas: [{ tipo: "desgaste", color: "#c08a52", cantidad: .5 }] }); }
  const media = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; media.push([Math.cos(a) * (R - 8), Math.sin(a) * (curva - 8)]); }
  pieza({ nombre: "costado tapa", tipo: "silueta", c: [X - 18, alto + 6, 0], rot: [0, 90, 0], puntos: media.map(([z, y]) => [-z, y]), grosor: 24, abombado: 0, color: oscura, material: "madera", espejo: true });
  pieza({ nombre: "fleje tapa", tipo: "tubo", puntos: Array.from({ length: 13 }, (_, i) => { const a = Math.PI * i / 12; return [fleje, alto + 6 + Math.sin(a) * (curva + 13), Math.cos(a) * (R + 13)]; }), r: 5, rx: 26, color: hierro, material: "metal", espejo: true, capas: [{ tipo: "desgaste", color: "#b9b3aa", cantidad: .6 }] });
  pieza({ nombre: "marco tapa", tipo: "caja", c: [0, alto + 12, Z - 6], r: [X, 13, 13], redondeo: 4, color: oscura, material: "madera", espejoZ: true });
  pieza({ nombre: "pestillo", tipo: "silueta", puntos: [[-34, alto + 40], [34, alto + 40], [34, alto - 20], [0, alto - 62], [-34, alto - 20]], z: Z + 14, grosor: 16, abombado: .2, color: oro, material: "metal", capas: [{ tipo: "suciedad", color: "#5b3d10", cantidad: .7 }] });
  pieza({ nombre: "aro pestillo", tipo: "toro", c: [0, alto - 16, Z + 26], R: 17, r: 5, color: oro, material: "metal" });
});
pieza({ nombre: "cerradura", tipo: "caja", c: [0, alto - 74, Z + 5], r: [44, 40, 8], redondeo: 6, color: oro, material: "metal", capas: [{ tipo: "suciedad", color: "#5b3d10", cantidad: .7 }] });
pieza({ nombre: "ojo cerradura", tipo: "elipsoide", c: [0, alto - 86, Z + 13], r: [8, 8, 4], color: "#1b1210", material: "metal" });
pieza({ nombre: "asa lateral", tipo: "tubo", puntos: [[X + 6, alto * .62, 60], [X + 40, alto * .55, 50], [X + 44, alto * .45, 0], [X + 40, alto * .55, -50], [X + 6, alto * .62, -60]], r: 8, color: hierro, material: "metal", espejo: true });` },
{ nombre: "Caballero cabezón", pedido: "un caballero medieval de dibujos animados, cabezón y simpático, con armadura, capa roja, espada y escudo", codigo: String.raw`modelo({nombre:"Caballero cabezón", alto:150});

// ---------- MEDIDAS ----------
const K = medida("Tamaño de la cabeza (%)", 100, 85, 112)/100;
const G = medida("Corpulencia (%)", 100, 88, 118)/100;
const L = medida("Largo de las piernas", 150, 115, 200);
const LE = medida("Largo de la espada", 430, 330, 520);
const T = medida("Tamaño del escudo (%)", 100, 80, 118)/100;
const PE = medida("Altura del penacho (%)", 100, 55, 130)/100;

// alturas y anchos que salen de las medidas
const rad = Math.PI/180;
const Gn = .7+.3*G, Gp = .6+.4*G;
const yT = 62, yR = yT+L*.48, yI = yT+L, yC = yI+22, yP = yC+112, yN = yC+196;
const Yh = yN+22+178*K;
const yS = yC+166, yE = yS-104, xS = 122*G, xL = 62*G;

// ---------- AYUDAS ----------
const k = (...v) => v.map(n => n*K);
const kp = lista => lista.map(p => p.map(n => n*K));
const entre = (t, y) => {
  let i = 1;
  while (i < t.length-1 && y > t[i][0]) i++;
  const a = t[i-1], b = t[i], u = Math.min(1, Math.max(0, (y-a[0])/(b[0]-a[0])));
  return a.map((v, j) => v+(b[j]-v)*u);
};
const anillo = (y, a, b, r, n = 20, z0 = 0) => {
  const p = [];
  for (let i = 0; i < n; i++) { const g = i/n*2*Math.PI; p.push([a*Math.sin(g), y, z0+b*Math.cos(g), r]); }
  return p;
};
// grupo cuyo eje z local va de a hacia b
const hacia = (a, b, f) => {
  const dx = b[0]-a[0], dy = b[1]-a[1], dz = b[2]-a[2], l = Math.hypot(dx, dy, dz);
  grupo({c:a, rot:[0, Math.atan2(dx, dz)/rad, 0]}, () => {
    grupo({c:[0,0,0], rot:[-Math.asin(dy/l)/rad, 0, 0]}, () => f(l));
  });
};

// ---------- MATERIALES ----------
const metal = (color, sucio, claro) => ({color, material:"metal", capas:[{tipo:"suciedad",color:"#2f3a48",cantidad:sucio},{tipo:"desgaste",color:"#f4f8fc",cantidad:claro}]});
const acero = metal("#a9b8c8", .55, .5);
const aceroClaro = metal("#c4d0dc", .5, .5);
const aceroOsc = metal("#8798ab", .6, .55);
const oro = {color:"#dba338", material:"metal", capas:[{tipo:"suciedad",color:"#5c3a10",cantidad:.6},{tipo:"desgaste",color:"#ffe6a0",cantidad:.55}]};
const malla = {color:"#69788a", material:"metal", fusion:0, capas:[{tipo:"lunares",color:"#2e3742",tam:13,ancho:.5,fuerza:.8},{tipo:"desgaste",color:"#a9b7c6",cantidad:.3}]};
const cuero = {color:"#7a4826", material:"cuero", capas:[{tipo:"suciedad",color:"#2c170a",cantidad:.6},{tipo:"desgaste",color:"#b98452",cantidad:.5}]};
const cueroOsc = {color:"#4c2c1a", material:"cuero", capas:[{tipo:"suciedad",color:"#1c0f08",cantidad:.6},{tipo:"desgaste",color:"#8a5c3a",cantidad:.4}]};
const piel = {color:"#f4bb94", material:"piel", capas:[{tipo:"suciedad",color:"#c96a4c",cantidad:.35}]};
const pelo = {color:"#c9601f", material:"pelo", capas:[{tipo:"suciedad",color:"#6e2a0c",cantidad:.6},{tipo:"desgaste",color:"#f09a4a",cantidad:.4}]};
const peloClaro = {color:"#dd7a30", material:"pelo", capas:[{tipo:"suciedad",color:"#7d3410",cantidad:.5}]};
const rubi = {color:"#e0142c", material:"cristal"};

// =====================================================================
// CABEZA: primero lo que se vacía (visera y yelmo) y después la cara
// =====================================================================
const casco = [[-165,176],[-120,187],[-40,207],[40,211],[110,191],[165,146],[200,80],[214,6]];
const zCasco = (x, y) => { const r = entre(casco, y)[1]; return -8+Math.sqrt(Math.max(0, r*r-x*x)); };
const cara = [[-178,0,38,62,58],[-150,0,26,122,112],[-95,0,12,162,150],[-20,0,5,174,162],[60,0,0,170,160],[130,0,-5,138,134],[178,0,-8,60,60]];
const zC = (x, y) => { const q = entre(cara, y); return q[2]+q[4]*Math.sqrt(Math.max(0, 1-(x/q[3])*(x/q[3]))); };
const zMej = zC(94,-66)-12;
// superficie de la cara contando las mejillas
const zM = (x, y) => {
  const a = (Math.abs(x)-94)/38, b = (y+66)/30, d = 1-a*a-b*b;
  return Math.max(zC(x, y), d > 0 ? zMej+24*Math.sqrt(d) : -999);
};
// punto [x,y,z,radio] que flota "d" por encima de la cara
const sc = (x, y, d, r) => [x, y, zM(x, y)+d, r];

// contorno de la abertura del yelmo
const arco = [];
for (let i = 0; i <= 20; i++) {
  const g = Math.PI*i/20, c = Math.cos(g), s = Math.max(0, Math.sin(g));
  arco.push([142*Math.sign(c)*Math.pow(Math.abs(c), .55), -40+140*Math.pow(s, .55)]);
}
const abertura = [[134,-110], ...arco, [-134,-110]];

grupo({c:[0,Yh,0]}, () => {
  // ---- visera levantada ----
  grupo({c:k(0,0,-8), rot:[-62,0,0]}, () => {
    const R = 238, mAlto = .275, mBajo = -.384;
    const dentro = {color:"#465261", material:"metal", resta:true};
    pieza({nombre:"visera", tipo:"elipsoide", c:[0,0,0], r:k(R,R,R), ...aceroClaro});
    pieza({nombre:"visera hueco", tipo:"elipsoide", c:[0,0,0], r:k(224,224,224), ...dentro});
    pieza({nombre:"visera corte detrás", tipo:"caja", c:k(0,0,-150), r:k(270,270,150), ...dentro});
    pieza({nombre:"visera corte arriba", tipo:"silueta", c:[0,0,0], puntos:kp([[20,22],[-270,101.7],[-270,420],[20,420]]), grosor:560*K, rot:[0,90,0], ...dentro});
    pieza({nombre:"visera corte abajo", tipo:"silueta", c:[0,0,0], puntos:kp([[20,-26],[-270,-137.4],[-270,-420],[20,-420]]), grosor:560*K, rot:[0,90,0], ...dentro});
    for (const s of [-1,1]) {
      pieza({nombre:"mirilla", tipo:"caja", c:k(s*64,0,222), r:k(42,9,42), redondeo:8*K, rot:[0,s*16,0], color:"#1b2028", material:"metal", resta:true});
      for (let j = 0; j < 3; j++) {
        const a = s*(12+13*j)*rad, e = -15*rad;
        pieza({nombre:"respiradero", tipo:"elipsoide", c:k(231*Math.cos(e)*Math.sin(a), 231*Math.sin(e), 231*Math.cos(e)*Math.cos(a)), r:k(7.5,7.5,14), color:"#1b2028", material:"metal", resta:true});
      }
    }
    const nervio = [];
    for (let i = 0; i <= 5; i++) { const e = (-27+9.4*i)*rad; nervio.push([0, 239*Math.sin(e), 239*Math.cos(e), 8]); }
    pieza({nombre:"nervio visera", tipo:"tubo", puntos:kp(nervio), ...oro});
    const borde = (y0, m) => {
      const p = [];
      for (let i = -8; i <= 8; i++) {
        const f = i*10.4*rad;
        let q = R, y = 0;
        for (let n = 0; n < 8; n++) { y = y0+m*(q*Math.cos(f)+20); q = Math.sqrt(R*R-y*y); }
        p.push([(q-6)*Math.sin(f), y, (q-6)*Math.cos(f), 8.5]);
      }
      return p;
    };
    pieza({nombre:"ribete visera abajo", tipo:"tubo", puntos:kp(borde(-26, mBajo)), ...oro});
    pieza({nombre:"ribete visera arriba", tipo:"tubo", puntos:kp(borde(22, mAlto)), ...oro});
  });

  // ---- yelmo ----
  pieza({nombre:"yelmo", tipo:"torno", c:k(0,0,-8), perfil:kp(casco), color:"#a9b8c8", material:"metal", capas:[
    {tipo:"manchas",color:"#93a4b6",tam:110*K,cantidad:.35,fuerza:.5},{tipo:"suciedad",color:"#2f3a48",cantidad:.5},{tipo:"desgaste",color:"#f4f8fc",cantidad:.45}]});
  pieza({nombre:"yelmo hueco", tipo:"torno", c:k(0,0,-8), perfil:kp([[-190,157],[-120,171],[-40,191],[40,195],[110,175],[160,132],[190,66],[199,4]]), resta:true, color:"#5a3a26", material:"cuero"});
  pieza({nombre:"yelmo abertura", tipo:"silueta", z:140*K, puntos:kp([[118,-200],...abertura,[-118,-200]]), grosor:240*K, resta:true, color:"#7f8fa2", material:"metal"});
  pieza({nombre:"ribete abertura", tipo:"tubo", puntos:kp([[125,-162],...abertura,[-125,-162]].map(p => [p[0], p[1], zCasco(p[0], p[1])-2, 9.5])), ...oro});
  const nuca = [];
  for (let a = 45; a <= 315; a += 22.5) nuca.push([177*Math.sin(a*rad), -160, -8+177*Math.cos(a*rad), 9]);
  pieza({nombre:"ribete nuca", tipo:"tubo", puntos:kp(nuca), ...oro});
  for (let i = 0; i < 13; i++) {
    const a = (64+i*19.33)*rad;
    pieza({nombre:"remache yelmo", tipo:"elipsoide", c:k(186*Math.sin(a), -130, -8+186*Math.cos(a)), r:k(6.5,6.5,6.5), ...oro});
  }
  pieza({nombre:"cresta", tipo:"tubo", puntos:kp([[0,214,-14,8],[0,202,-84,10],[0,166,-153,11],[0,111,-198,11],[0,40,-218,10],[0,-40,-214,9],[0,-120,-194,8],[0,-156,-185,7]]), ...aceroClaro});
  pieza({nombre:"eje visera", tipo:"cilindro", c:k(222,0,-8), r:k(38,22,38), redondeo:6*K, rot:[0,0,90], espejo:true, ...aceroOsc});
  pieza({nombre:"aro eje", tipo:"toro", c:k(243,0,-8), R:28*K, r:5*K, rot:[0,90,0], espejo:true, ...oro});
  pieza({nombre:"botón eje", tipo:"elipsoide", c:k(244,0,-8), r:k(11,15,15), espejo:true, ...oro});

  // ---- penacho ----
  pieza({nombre:"portaplumas", tipo:"torno", c:k(0,0,-46), perfil:kp([[194,34],[208,30],[216,20],[232,19],[246,27]]), ...oro});
  for (let j = -3; j <= 3; j++) {
    const w = Math.abs(j), y1 = 236+(96-9*w)*PE, y2 = 236+(78-12*w)*PE;
    const rojo = {color:j%2 ? "#b3141f" : "#d8232f", material:"pelo", capas:[{tipo:"suciedad",color:"#5a0610",cantidad:.6},{tipo:"desgaste",color:"#ff6a5c",cantidad:.35}]};
    pieza({nombre:"pluma", tipo:"tubo", puntos:kp([[j*3,234,-46,9],[j*13,236+52*PE,-62,24],[j*24,y1,-112,30],[j*31,y2,-186,25],[j*34,236+(18-14*w)*PE,-244,14],[j*32,236-(46+8*w)*PE,-262,3]]), fusion:6, ...rojo});
    for (const [bx, by, bz] of [[j*20,y1-6,-90],[j*29,y2,-170],[j*33,236+(34-14*w)*PE,-228]])
      pieza({nombre:"barba de pluma", tipo:"tubo", puntos:kp([[bx,by,bz,17],[bx+j*5+azar(-6,6),by+azar(16,22),bz-24,12],[bx+j*9+azar(-10,10),by+azar(22,32),bz-azar(46,62),3]]), fusion:6, ...rojo});
  }

  // ---- cara ----
  pieza({nombre:"cabeza", tipo:"cuerpo", eje:"y", secciones:kp(cara), fusion:0, ...piel});
  pieza({nombre:"mejilla", tipo:"elipsoide", c:k(94,-66,zMej), r:k(38,30,24), espejo:true, fusion:16, color:"#f29b80", material:"piel"});
  pieza({nombre:"barbilla", tipo:"elipsoide", c:k(0,-163,104), r:k(36,18,23), fusion:18, ...piel});
  pieza({nombre:"boca", tipo:"silueta", z:138*K, puntos:kp([[-45,-105],[-24,-110],[0,-112],[24,-110],[45,-105],[37,-129],[21,-143],[0,-148],[-21,-143],[-37,-129]]), grosor:60*K, resta:true, color:"#5b131d", material:"piel"});
  pieza({nombre:"dientes", tipo:"caja", c:k(0,-117,137), r:k(30,9,10), redondeo:5*K, fusion:0, color:"#fffaf0", material:"ceramica"});
  pieza({nombre:"lengua", tipo:"elipsoide", c:k(0,-142,120), r:k(23,12,16), fusion:0, color:"#dc5f6c", material:"piel"});
  pieza({nombre:"labio", tipo:"tubo", puntos:kp([sc(-36,-134,0,3.5),sc(-18,-149,0,5.5),sc(0,-154,0,6),sc(18,-149,0,5.5),sc(36,-134,0,3.5)]), fusion:6, color:"#e08a72", material:"piel"});
  pieza({nombre:"nariz", tipo:"elipsoide", c:k(0,-52,zC(0,-52)+13), r:k(27,23,27), fusion:14, color:"#f3a184", material:"piel"});

  // ojos: cada uno en su grupo, girado como la cara, con la mirada al frente
  for (const s of [-1,1]) {
    grupo({c:k(s*56,-14,zC(56,-14)-8), rot:[0,s*16,0]}, () => {
      pieza({nombre:"ojo", tipo:"elipsoide", c:[0,0,0], r:k(36,43,22), fusion:0, color:"#ffffff", material:"ceramica"});
      pieza({nombre:"iris", tipo:"elipsoide", c:k(-s*4,-2,13), r:k(21,26,11.5), fusion:0, color:"#2c86c9", material:"ceramica", capas:[{tipo:"degradado",color:"#7fd0ef",eje:"y",de:2*K,a:-26*K}]});
      pieza({nombre:"pupila", tipo:"elipsoide", c:k(-s*5,-2,18), r:k(12.5,17,9.5), fusion:0, color:"#10141c", material:"ceramica"});
      pieza({nombre:"brillo ojo", tipo:"elipsoide", c:k(-s*5+6,7,24), r:k(6.5,7.5,5), fusion:0, color:"#ffffff", material:"ceramica"});
      pieza({nombre:"brillo ojo menor", tipo:"elipsoide", c:k(-s*5-6,-11,23.5), r:k(3.6,3.6,4), fusion:0, color:"#dff2ff", material:"ceramica"});
    });
    for (const [x, y] of [[78,-46],[93,-41],[104,-54],[87,-58]])
      pieza({nombre:"peca", tipo:"elipsoide", c:k(s*x,y,zM(x,y)+2.5), r:k(3.8,3.8,5), fusion:0, color:"#c9683f", material:"piel"});
  }
  pieza({nombre:"párpado", tipo:"tubo", puntos:kp([sc(17,0,3,6),sc(32,22,4,8.5),sc(56,32,4,9),sc(80,23,4,8.5),sc(95,1,3,6)]), espejo:true, fusion:4, color:"#e9a27e", material:"piel"});
  pieza({nombre:"pestañas", tipo:"tubo", puntos:kp([sc(21,1,12,2.5),sc(35,18,13,3.6),sc(56,26,13,4),sc(79,18,13,4),sc(95,4,11,3.4),sc(104,9,7,2)]), espejo:true, fusion:0, color:"#4a2210", material:"pelo"});
  pieza({nombre:"párpado bajo", tipo:"tubo", puntos:kp([sc(28,-47,0,4),sc(56,-59,1,6.5),sc(84,-47,0,4)]), espejo:true, fusion:6, color:"#ee9f82", material:"piel"});
  pieza({nombre:"ceja", tipo:"tubo", puntos:kp([sc(20,47,8,7),sc(48,60,10,11.5),sc(80,59,9,10.5),sc(105,42,7,4)]), espejo:true, fusion:0, ...pelo});

  // bigote con las puntas rizadas y perilla
  pieza({nombre:"bigote", tipo:"tubo", puntos:kp([sc(2,-79,9,13),sc(34,-91,11,19),sc(72,-88,11,17),sc(104,-69,12,11),sc(119,-46,10,6),sc(110,-31,10,3)]), espejo:true, fusion:5, ...pelo});
  pieza({nombre:"mechon bigote", tipo:"tubo", puntos:kp([sc(6,-74,18,6),sc(34,-80,24,9),sc(70,-78,22,8),sc(98,-60,18,3)]), espejo:true, fusion:4, ...peloClaro});
  pieza({nombre:"perilla", tipo:"tubo", puntos:kp([[0,-160,124,13],[2,-176,128,11],[0,-193,122,3]]), fusion:5, ...pelo});

  // forro acolchado entre la cara y el yelmo
  pieza({nombre:"forro", tipo:"tubo", puntos:kp([[125,-158],...abertura,[-125,-158]].map(p => [p[0], p[1], (zC(p[0],p[1])+zCasco(p[0],p[1])-16)/2, 15])), fusion:0, ...cueroOsc});

  // flequillo que asoma bajo el ribete y melena de la nuca
  for (const [x, d, r] of [[-80,-14,10],[-46,-16,12],[-12,15,13],[24,18,12],[58,17,11]]) {
    const zF = u => zCasco(x+d*u, 100);
    pieza({nombre:"flequillo", tipo:"tubo", puntos:kp([[x,109,zF(0)-15,r],[x+d*.5,93,zF(.5)-10,r],[x+d,81,zF(1)-17,r*.7],[x+d*1.7,72,zF(1.7)-25,2.5]]), fusion:3, ...(d > 16 ? peloClaro : pelo)});
  }
  for (let i = 0; i < 10; i++) {
    const a = (108+i*16)*rad, S = Math.sin(a), C = Math.cos(a), d = azar(-6,6);
    pieza({nombre:"melena", tipo:"tubo", puntos:kp([[134*S,-112,-6+134*C,20],[138*S,-150,-6+138*C,20],[142*S+d,-178,-6+142*C,14],[134*S+d*2,-azar(194,202),-4+136*C,3]]), fusion:5, ...(i%3 === 1 ? peloClaro : pelo)});
  }
});

// =====================================================================
// TORSO
// =====================================================================
const torso = [[yC+26,0,0,102*G,82*G],[yC+66,0,6,117*G,97*G],[yC+118,0,10,128*G,108*G],[yC+164,0,4,116*G,94*G],[yC+194,0,-2,80*Gn,68*Gn],[yC+212,0,-4,54,52]];
const enPecho = (y, a, m) => { const q = entre(torso, y); return [(q[3]+m)*Math.sin(a*rad), y, q[2]+(q[4]+m)*Math.cos(a*rad)]; };
pieza({nombre:"cuello de malla", tipo:"torno", c:[0,0,-4], perfil:[[yN-16,86],[yN+12,74],[yN+34,76],[yN+52,84]], ...malla});
pieza({nombre:"peto", tipo:"cuerpo", eje:"y", secciones:torso, color:"#b4c2d0", material:"metal", capas:[
  {tipo:"degradado",color:"#8c9db0",eje:"y",de:yC+110,a:yC+30,fuerza:.7},{tipo:"suciedad",color:"#2f3a48",cantidad:.5},{tipo:"desgaste",color:"#f6fafd",cantidad:.5}]});
pieza({nombre:"nervio peto", tipo:"tubo", puntos:[54,80,106,132,156].map((h, i) => [...enPecho(yC+h, 0, 0), [5,8,9,8,5][i]]), ...aceroClaro});
pieza({nombre:"adorno peto", tipo:"tubo", puntos:[[58,13],[84,20],[108,31],[130,46],[148,64]].map(([h, a], i) => [...enPecho(yC+h, a, 1), [3.5,5,5.5,5,3.5][i]]), espejo:true, ...oro});
pieza({nombre:"adorno peto fino", tipo:"tubo", puntos:[[58,24],[80,33],[100,45],[118,60]].map(([h, a]) => [...enPecho(yC+h, a, 0), 3.6]), espejo:true, ...aceroOsc});
for (const s of [-1,1]) for (const [h, a] of [[70,52],[94,62],[62,84],[96,90],[128,84]])
  pieza({nombre:"remache peto", tipo:"elipsoide", c:enPecho(yC+h, s*a, 1), r:[5.5,5.5,5.5], ...oro});
const qB = entre(torso, yC+48);
pieza({nombre:"ribete peto", tipo:"tubo", cerrado:true, puntos:anillo(yC+49, qB[3]+1, qB[4]+1, 6, 20, qB[2]), ...oro});
pieza({nombre:"gola", tipo:"torno", c:[0,0,-4], perfil:[[yN-40,112*Gn],[yN-32,113*Gn],[yN-18,101*Gn],[yN-2,86*Gn],[yN+12,82*Gn]], ...aceroClaro});
pieza({nombre:"ribete gola", tipo:"toro", c:[0,yN-37,-4], R:111*Gn, r:5.5, rot:[90,0,0], ...oro});

// ---- faldar de láminas y faldón azul ----
pieza({nombre:"lámina alta", tipo:"torno", c:[0,0,0], aplasta:.84, perfil:[[yC-8,121*G],[yC-3,124*G],[yC+16,113*G],[yC+30,104*G]], ...acero});
pieza({nombre:"lámina baja", tipo:"torno", c:[0,0,0], aplasta:.84, perfil:[[yC-36,131*G],[yC-31,134*G],[yC-10,124*G],[yC+2,116*G]], ...aceroOsc});
pieza({nombre:"canto lámina alta", tipo:"tubo", cerrado:true, puntos:anillo(yC-5, 123*G, 123*.84*G, 4.5), ...aceroClaro});
pieza({nombre:"canto lámina baja", tipo:"tubo", cerrado:true, puntos:anillo(yC-33, 133*G, 133*.84*G, 5.5), ...oro});
const azul = {color:"#2457ab", material:"tela", capas:[{tipo:"suciedad",color:"#0c1f4a",cantidad:.65},{tipo:"desgaste",color:"#5f92dc",cantidad:.3},{tipo:"banda",color:"#e0ab3f",eje:"y",de:yI-66,a:yI-36}]};
pieza({nombre:"faldón", tipo:"torno", c:[0,0,0], aplasta:.84, perfil:[[yI-46,140*G],[yI-12,133*G],[yC-22,122*G]], fusion:0, ...azul});
pieza({nombre:"faldón hueco", tipo:"torno", c:[0,0,0], aplasta:.84, perfil:[[yI-70,128*G],[yI-46,128*G],[yC-44,112*G]], resta:true, color:"#142f63", material:"tela"});
for (let i = 0; i < 18; i++) {
  const g = (i+.5)/18*2*Math.PI, p = (R, y, r) => [R*Math.sin(g), y, R*.84*Math.cos(g), r];
  pieza({nombre:"pliegue faldón", tipo:"tubo", puntos:[p(117*G,yC-28,9),p(130*G,yI-16,13*Gp),p(138*G,yI-44,16*Gp)], fusion:9, ...azul});
}

// ---- cinturón ----
const yCin = yC+33, zCin = 88*G;
pieza({nombre:"cinturón", tipo:"tubo", cerrado:true, puntos:anillo(yCin, 107*G, 87*G, 7), ry:13, fusion:0, ...cuero});
for (const a of [28,46,64,84,106,128,150]) for (const s of [-1,1])
  pieza({nombre:"tachuela", tipo:"elipsoide", c:[s*(107*G+6)*Math.sin(a*rad), yCin, (87*G+6)*Math.cos(a*rad)], r:[5,5,5], ...oro});
pieza({nombre:"hebilla", tipo:"silueta", c:[0,yCin,zCin+9], puntos:[[-27,15],[-20,21],[20,21],[27,15],[27,-15],[20,-21],[-20,-21],[-27,-15]], agujeros:[[[-16,11],[16,11],[16,-11],[-16,-11]]], grosor:11, abombado:.3, ...oro});
pieza({nombre:"clavillo", tipo:"capsula", a:[-20,yCin,zCin+12], b:[20,yCin,zCin+14], ra:4, rb:3.5, ...aceroClaro});
pieza({nombre:"punta del cinturón", tipo:"tubo", puntos:[[24,yCin-1,zCin+7,5],[34,yCin-20,92*G+6,5],[34,yC-12,104*G+5,5],[31,yC-42,113*G+5,5]], rx:10, fusion:0, ...cuero});
pieza({nombre:"remate cinturón", tipo:"elipsoide", c:[31,yC-46,113*G+5], r:[12,9,7.5], ...oro});

// ---- escarcelas: placas que cuelgan delante de los muslos ----
for (const s of [-1,1]) grupo({c:[s*70*G, yC-22, 97*G+3], rot:[-20,s*30,0]}, () => {
  const borde = [[-33,12],[0,16],[33,12],[37,-16],[30,-42],[0,-60],[-30,-42],[-37,-16]];
  pieza({nombre:"escarcela", tipo:"silueta", c:[0,0,0], puntos:borde, grosor:15, abombado:.55, ...aceroClaro});
  pieza({nombre:"ribete escarcela", tipo:"tubo", cerrado:true, puntos:borde.map(([x, y]) => [x*.97, y*.97, 1, 5]), ...oro});
  pieza({nombre:"nervio escarcela", tipo:"tubo", puntos:[[0,4,7,3],[0,-20,8,5],[0,-48,5,2.5]], ...acero});
  pieza({nombre:"correa escarcela", tipo:"tubo", puntos:[[0,42,-11,4.5],[0,22,2,4.5],[0,2,8,4.5]], rx:9, fusion:0, ...cuero});
  pieza({nombre:"remache escarcela", tipo:"elipsoide", c:[0,3,13], r:[5,5,4], ...oro});
  for (const x of [-20,20]) pieza({nombre:"remache escarcela lado", tipo:"elipsoide", c:[x,3,6.5], r:[4.5,4.5,4], ...oro});
});

// ---- bolsa en un lado y daga en el otro ----
grupo({c:[-138*G, yC-6, 14], rot:[0,-90,0]}, () => {
  pieza({nombre:"bolsa", tipo:"cuerpo", eje:"y", cuadrado:.45, secciones:[[-31,0,1,20,11],[-20,0,2,29,18],[2,0,0,27,16],[22,0,-2,21,11]], fusion:0, ...cuero});
  pieza({nombre:"tapa bolsa", tipo:"caja", c:[0,12,6], r:[27,14,15], redondeo:9, fusion:0, ...cueroOsc});
  pieza({nombre:"botón bolsa", tipo:"elipsoide", c:[0,3,21], r:[6,6,4.5], ...oro});
  for (const x of [-12,12]) pieza({nombre:"trabilla bolsa", tipo:"caja", c:[x,32,-13], r:[5,16,21], redondeo:4, fusion:0, ...cueroOsc});
});
pieza({nombre:"tahali", tipo:"caja", c:[125*G,yC+22,20], r:[17,13,15], redondeo:5, fusion:0, ...cueroOsc});
hacia([140*G,yC+18,24], [152*G,yC-88,-10], l => {
  pieza({nombre:"funda daga", tipo:"cuerpo", eje:"z", cuadrado:.35, secciones:[[0,0,0,10,19],[l*.45,0,0,9.5,16],[l*.85,0,0,7,10],[l,0,0,4.5,5]], fusion:0, ...cueroOsc});
  pieza({nombre:"boca funda", tipo:"caja", c:[0,0,6], r:[13,22,8], redondeo:5, ...oro});
  pieza({nombre:"contera funda", tipo:"elipsoide", c:[0,0,l-2], r:[8,9,13], ...oro});
  pieza({nombre:"guarda daga", tipo:"caja", c:[0,0,-6], r:[9,28,5.5], redondeo:4.5, ...aceroClaro});
  pieza({nombre:"puño daga", tipo:"capsula", a:[0,0,-10], b:[0,0,-42], ra:8.5, rb:8, fusion:0, ...cuero});
  pieza({nombre:"pomo daga", tipo:"elipsoide", c:[0,0,-50], r:[11,11,10], ...oro});
});

// =====================================================================
// CAPA
// =====================================================================
const tela = {color:"#cb1f2d", material:"tela", capas:[{tipo:"degradado",color:"#8f0f1c",eje:"y",de:yC+60,a:70,fuerza:.65},{tipo:"suciedad",color:"#4f0710",cantidad:.65},{tipo:"desgaste",color:"#f0584f",cantidad:.3}]};
const tiras = [];
for (let i = -5; i <= 5; i++) {
  const t = i/5, w = i%2 ? 9 : -9, b = 104*G;
  tiras.push([
    [98*t*G, yN+4-16*t*t, -(74*G+14)+16*t*t, 9],
    [126*t*G, yC+128, -(b+20)+12*t*t+w*.5, 9],
    [150*t*G, yC+30, -(b+30)+8*t*t+w, 10],
    [184*t*G, (yC+88)/2, -(b+64)+20*t*t+w*1.4, 11],
    [214*t*G, 58+7*Math.cos(i*1.9), -(b+92)+44*t*t+w*2, 11]]);
}
for (const p of tiras) pieza({nombre:"capa", tipo:"tubo", puntos:p, rx:27*G, fusion:14, ...tela});
pieza({nombre:"ribete capa", tipo:"tubo", puntos:[
  [tiras[0][4][0]-24*G, tiras[0][4][1]+2, tiras[0][4][2]+4, 11],
  ...tiras.map(p => [p[4][0], p[4][1]-3, p[4][2], 14]),
  [tiras[10][4][0]+24*G, tiras[10][4][1]+2, tiras[10][4][2]+4, 11]], fusion:0, color:"#e3ae42", material:"tela", capas:[{tipo:"suciedad",color:"#6a4212",cantidad:.6},{tipo:"rayas",color:"#b87c22",eje:"x",tam:14,ancho:.35}]});
for (const p of tiras) {
  const q = p[3].map((v, j) => v+(p[4][j]-v)*.7);
  pieza({nombre:"rombo bordado", tipo:"silueta", c:[q[0],q[1],q[2]-9], puntos:[[0,18],[11,0],[0,-18],[-11,0]], grosor:12, abombado:.4, fusion:0, color:"#e3ae42", material:"tela"});
}
const cuelloCapa = [];
for (let i = 0; i < 18; i++) {
  const g = i/18*2*Math.PI;
  cuelloCapa.push([92*Gn*Math.sin(g), yN+3-15*Math.cos(g), -4+92*Gn*Math.cos(g), 17+2.5*Math.sin(5*g)]);
}
pieza({nombre:"cuello capa", tipo:"tubo", cerrado:true, puntos:cuelloCapa, fusion:0, ...tela});
pieza({nombre:"vuelta cuello capa", tipo:"tubo", cerrado:true, puntos:cuelloCapa.map(p => [p[0]*1.1, p[1]-15, -4+(p[2]+4)*1.1, 12]), ...tela, fusion:6, color:"#b01826"});

// broche con rubí
const yBr = yN-19, zBr = -4+92*Gn+17;
pieza({nombre:"broche", tipo:"elipsoide", c:[0,yBr,zBr], r:[27,27,11], ...oro});
pieza({nombre:"aro broche", tipo:"toro", c:[0,yBr,zBr+6], R:18, r:4.5, ...oro});
pieza({nombre:"rubí broche", tipo:"elipsoide", c:[0,yBr,zBr+9], r:[14,14,10], ...rubi});
pieza({nombre:"perla broche", tipo:"elipsoide", c:[0,yBr+27,zBr+1], r:[5.5,5.5,5.5], radial:{n:8,eje:"z",c:[0,yBr]}, ...aceroClaro});

// =====================================================================
// PIERNAS Y PIES
// =====================================================================
const yEn = f => yT+(yR-yT)*f, zRod = 14+42*Gp;
pieza({nombre:"pierna", tipo:"tubo", puntos:[[xL*.93,yI+14,0,48*Gp],[xL,(yR+yI)/2,3,47*Gp],[xL,yR,4,40*Gp],[xL,yEn(.5),-2,38*Gp],[xL,yT,0,33*Gp]], espejo:true, ...malla});
pieza({nombre:"muslera", tipo:"cuerpo", eje:"y", secciones:[[yR+8,xL,4,46*Gp,48*Gp],[(yR+yI)/2,xL,2,50*Gp,53*Gp],[yI-4,xL*.97,0,49*Gp,51*Gp]], espejo:true, ...aceroOsc});
pieza({nombre:"greba", tipo:"cuerpo", eje:"y", secciones:[[yT-14,xL,1,38*Gp,41*Gp],[yEn(.35),xL,-2,44*Gp,46*Gp],[yEn(.7),xL,-3,47*Gp,49*Gp],[yR-6,xL,2,43*Gp,45*Gp]], espejo:true, ...acero});
pieza({nombre:"nervio greba", tipo:"tubo", puntos:[[xL,yT+3,42*Gp,4],[xL,yEn(.34),44*Gp,6.5],[xL,yEn(.66),45*Gp,5]], espejo:true, ...aceroClaro});
pieza({nombre:"rodillera lámina alta", tipo:"elipsoide", c:[xL,yR+23,8], r:[49*Gp,17,46*Gp], espejo:true, ...acero});
pieza({nombre:"rodillera lámina baja", tipo:"elipsoide", c:[xL,yR-23,8], r:[48*Gp,16,45*Gp], espejo:true, ...aceroOsc});
pieza({nombre:"rodillera", tipo:"elipsoide", c:[xL,yR,14], r:[47*Gp,34,42*Gp], espejo:true, ...aceroClaro});
pieza({nombre:"aro rodillera", tipo:"toro", c:[xL,yR+1,zRod-3], R:16, r:4.5, espejo:true, ...oro});
pieza({nombre:"botón rodillera", tipo:"elipsoide", c:[xL,yR+1,zRod-1], r:[10,10,8], espejo:true, ...oro});
pieza({nombre:"disco rodillera", tipo:"cilindro", c:[xL+45*Gp,yR,10], r:[19,8,19], redondeo:4, rot:[0,0,90], espejo:true, ...acero});
pieza({nombre:"tornillo rodillera", tipo:"elipsoide", c:[xL+45*Gp+8,yR,10], r:[6,8,8], espejo:true, ...oro});
pieza({nombre:"correa greba", tipo:"tubo", cerrado:true, puntos:anillo(yEn(.42), 46*Gp, 48*Gp, 5, 14, -2).map(p => [p[0]+xL, p[1], p[2], p[3]]), ry:7, espejo:true, fusion:0, ...cuero});
pieza({nombre:"hebilla greba", tipo:"caja", c:[xL+49*Gp,yEn(.42),2], r:[5,10,9], redondeo:3, espejo:true, ...oro});
pieza({nombre:"aro tobillo", tipo:"toro", c:[xL,yT-6,1], R:40*Gp, r:5.5, rot:[90,0,0], espejo:true, ...oro});

for (const s of [-1,1]) grupo({c:[s*xL,0,0], rot:[0,s*12,0]}, () => {
  pieza({nombre:"suela", tipo:"cuerpo", eje:"z", cuadrado:.4, secciones:[[-48,0,9,27,9],[-12,0,9,36,9],[50,0,9,46,9],[100,0,9,39,9],[127,0,9,17,8]], fusion:0, ...cueroOsc});
  pieza({nombre:"escarpe", tipo:"cuerpo", eje:"z", secciones:[[-44,0,34,24,25],[-14,0,44,37,37],[30,0,40,42,33],[72,0,33,43,24],[106,0,27,34,16],[124,0,23,13,8]], ...acero});
  [[22,42,34,41],[50,43,29,37],[78,42,23,32]].forEach(([z, a, h, y], i) => {
    const p = [];
    for (let g = 0; g <= 180; g += 22.5) p.push([(a+1)*Math.cos(g*rad), y+(h+1)*Math.sin(g*rad), z, 4.5]);
    pieza({nombre:"lámina escarpe", tipo:"tubo", puntos:p, rz:12, ...(i%2 ? aceroOsc : aceroClaro)});
  });
  const puntera = [];
  for (let g = 0; g <= 180; g += 22.5) puntera.push([36*Math.cos(g*rad), 27+18*Math.sin(g*rad), 102, 4.5]);
  pieza({nombre:"ribete puntera", tipo:"tubo", puntos:puntera, ...oro});
  pieza({nombre:"correa espuela", tipo:"tubo", puntos:[[-38,44,0,5],[-30,42,-30,5],[0,41,-46,5],[30,42,-30,5],[38,44,0,5]], ry:7, fusion:0, ...cuero});
  pieza({nombre:"vastago espuela", tipo:"capsula", a:[0,41,-44], b:[0,47,-68], ra:6, rb:4.5, ...oro});
  pieza({nombre:"rueda espuela", tipo:"engranaje", c:[0,48,-76], R:16, r:4, dientes:8, hondo:7, grosor:6, rot:[0,90,0], ...oro});
});

// =====================================================================
// BRAZOS (s = -1 lleva la espada, s = 1 lleva el escudo)
// =====================================================================
for (const s of [-1,1]) {
  const codo = [s*(xS+70),yE,-12], muneca = [s*(xS+128),yE+22,100];
  pieza({nombre:"brazo", tipo:"tubo", puntos:[[s*(xS-12),yS,-4,40],[s*(xS+34),yS-52,-8,38],[...codo,35],[s*(xS+102),yE+11,48,32],[...muneca,27]], ...malla});

  // hombrera de tres láminas
  grupo({c:[s*(xS+14),yS+1,-2], rot:[0,0,s*33]}, () => {
    pieza({nombre:"hombrera lámina 3", tipo:"torno", c:[0,0,0], perfil:[[-71,50],[-65,54],[-44,55]], ...acero});
    pieza({nombre:"hombrera lámina 2", tipo:"torno", c:[0,0,0], perfil:[[-53,57],[-46,60],[-24,61]], ...aceroOsc});
    pieza({nombre:"hombrera", tipo:"torno", c:[0,0,0], perfil:[[-32,62],[-6,66],[18,57],[36,36],[46,5]], ...aceroClaro});
    pieza({nombre:"ribete hombrera", tipo:"toro", c:[0,-31,0], R:62, r:6, rot:[90,0,0], ...oro});
    pieza({nombre:"canto hombrera", tipo:"toro", c:[0,-69,0], R:51, r:4.5, rot:[90,0,0], ...oro});
    pieza({nombre:"remache hombrera", tipo:"elipsoide", c:[65.5,-14,0], r:[5.5,5.5,5.5], radial:{n:12,eje:"y",c:[0,0]}, ...oro});
    pieza({nombre:"galón hombrera", tipo:"tubo", puntos:[[65,-4,0,3.5],[57,18,0,4.5],[36,36,0,4]], radial:{n:6,eje:"y",c:[0,0]}, ...acero});
    pieza({nombre:"botón hombrera", tipo:"torno", c:[0,0,0], perfil:[[38,24],[47,21],[54,12],[57,2]], ...oro});
  });

  // codal
  pieza({nombre:"codal", tipo:"elipsoide", c:codo, r:[43,41,42], ...aceroClaro});
  grupo({c:codo, rot:[0,s*112,0]}, () => {
    pieza({nombre:"disco codal", tipo:"elipsoide", c:[0,0,36], r:[33,33,12], ...acero});
    pieza({nombre:"aro codal", tipo:"toro", c:[0,0,38], R:29, r:4.5, ...oro});
    pieza({nombre:"botón codal", tipo:"elipsoide", c:[0,0,47], r:[11,11,8], ...oro});
  });

  // avambrazo y puño de la manopla, a lo largo de z
  hacia(codo, muneca, l => {
    pieza({nombre:"avambrazo", tipo:"cuerpo", eje:"z", secciones:[[l*.2,0,0,37,37],[l*.4,0,0,42,42],[l*.68,0,0,38,38],[l*.86,0,0,33,33]], ...acero});
    pieza({nombre:"aro avambrazo", tipo:"toro", c:[0,0,l*.36], R:41, r:5, ...oro});
    pieza({nombre:"puño manopla", tipo:"cuerpo", eje:"z", secciones:[[l*.6,0,0,49,49],[l*.68,0,0,46,46],[l*.86,0,0,37,37],[l*1.04,0,0,31,31]], ...aceroClaro});
    pieza({nombre:"ribete manopla", tipo:"toro", c:[0,0,l*.61], R:48, r:5.5, ...oro});
    pieza({nombre:"remache manopla", tipo:"elipsoide", c:[43,0,l*.76], r:[5,5,5], radial:{n:8,eje:"z",c:[0,0]}, ...oro});
  });

  // mano cerrada: el mango pasa por el origen, a lo largo de y
  grupo({c:[s*(xS+150),yE+30,140], rot:s < 0 ? [6,0,10] : [0,0,0]}, () => {
    if (s < 0) {
      // ---- ESPADA ----
      const y0 = 46, punta = y0+LE;
      const filo = [[26,y0],[31,y0+34],[29,y0+LE*.5],[26,y0+LE*.8],[17,y0+LE*.92],[0,punta]];
      pieza({nombre:"hoja", tipo:"silueta", z:0, puntos:[...filo, ...filo.slice(0,5).reverse().map(([x, y]) => [-x, y])], grosor:16, abombado:.65, color:"#d3dde7", material:"metal", capas:[
        {tipo:"degradado",color:"#a5b6c8",eje:"y",de:y0+LE*.4,a:y0,fuerza:.7},{tipo:"desgaste",color:"#ffffff",cantidad:.65}]});
      for (const f of [-1,1]) pieza({nombre:"canal hoja", tipo:"capsula", a:[0,y0+20,f*12], b:[0,y0+LE*.66,f*12], ra:8, rb:6.5, resta:true, color:"#8a9bb0", material:"metal"});
      pieza({nombre:"mango", tipo:"cilindro", c:[0,-5,0], r:[13,46,13], redondeo:3, fusion:0, ...cueroOsc});
      pieza({nombre:"alambre mango", tipo:"toro", c:[0,-46,0], R:12.5, r:3, rot:[90,0,0], repite:{n:7,paso:[0,13,0]}, ...oro});
      pieza({nombre:"guarda", tipo:"tubo", puntos:[[-72,62,0,8],[-40,49,0,10],[0,45,0,12],[40,49,0,10],[72,62,0,8]], ...oro});
      for (const x of [-75,75]) pieza({nombre:"bola guarda", tipo:"elipsoide", c:[x,64,0], r:[13,13,13], ...oro});
      pieza({nombre:"centro guarda", tipo:"caja", c:[0,47,0], r:[23,16,16], redondeo:7, ...oro});
      pieza({nombre:"collar pomo", tipo:"toro", c:[0,-50,0], R:13, r:5, rot:[90,0,0], ...oro});
      pieza({nombre:"pomo", tipo:"elipsoide", c:[0,-68,0], r:[22,21,19], ...oro});
      for (const f of [-1,1]) {
        pieza({nombre:"rubí guarda", tipo:"elipsoide", c:[0,48,f*16], r:[10,10,7], ...rubi});
        pieza({nombre:"rubí pomo", tipo:"elipsoide", c:[0,-68,f*17], r:[10,10,7], ...rubi});
      }
    } else {
      pieza({nombre:"asa escudo", tipo:"tubo", puntos:[[0,-64,46,8],[0,-48,14,9],[0,-24,0,12],[0,24,0,12],[0,48,14,9],[0,64,46,8]], fusion:0, ...cueroOsc});
    }
    // guante
    pieza({nombre:"palma", tipo:"elipsoide", c:[-s*3,0,-25], r:[31,37,21], fusion:0, ...cuero});
    for (let j = 0; j < 4; j++) {
      const y = 25-16.5*j, e = j === 3 ? .9 : 1;
      pieza({nombre:"dedo", tipo:"tubo", puntos:[[s*17,y,-27,10],[s*28*e,y,-8,10.5],[s*22*e,y,15*e,10.5*e],[0,y,25*e,10*e],[-s*19,y,14,9.5*e],[-s*21,y,-2,8]], fusion:5, ...cuero});
      pieza({nombre:"placa dedo", tipo:"elipsoide", c:[s*29*e,y,5], r:[9,7.6,13], rot:[0,-s*28,0], ...(j%2 ? acero : aceroClaro)});
    }
    pieza({nombre:"pulgar", tipo:"tubo", puntos:[[-s*17,2,-28,13],[-s*32,10,-8,12],[-s*29,20,18,11],[-s*8,24,35,9]], fusion:8, ...cuero});
    pieza({nombre:"placa pulgar", tipo:"elipsoide", c:[-s*37,14,2], r:[7,10,15], rot:[-20,-s*6,0], ...aceroClaro});
    pieza({nombre:"dorso", tipo:"elipsoide", c:[s*24,1,-26], r:[17,36,21], ...acero});
    pieza({nombre:"remache dorso", tipo:"elipsoide", c:[s*40,1,-27], r:[5,7,7], ...oro});
  });
}

// =====================================================================
// ESCUDO
// =====================================================================
const contorno = e => {
  const p = [];
  for (let j = 0; j <= 10; j++) { const u = j/10; p.push([114*Math.pow(1-Math.pow(u,2.6),.75)*e*T, (130-290*u)*e*T]); }
  for (let j = 9; j >= 0; j--) p.push([-p[j][0], p[j][1]]);
  p.push([-60*e*T,133*e*T],[0,145*e*T],[60*e*T,133*e*T]);
  return p;
};
const eT = (x, y, z) => [x*T, y*T, z];
grupo({c:[xS+140,yE+4,196], rot:[0,14,0]}, () => {
  pieza({nombre:"tablas escudo", tipo:"silueta", z:-11, puntos:contorno(.93), grosor:14, color:"#8a5a33", material:"madera", capas:[
    {tipo:"rayas",color:"#3d220f",eje:"x",tam:38*T,ancho:.08},{tipo:"suciedad",color:"#2c170a",cantidad:.6},{tipo:"desgaste",color:"#c0905c",cantidad:.4}]});
  pieza({nombre:"campo escudo", tipo:"silueta", z:2, puntos:contorno(.91), grosor:18, abombado:.35, color:"#2457ab", material:"pintura", capas:[
    {tipo:"degradado",color:"#17397a",eje:"y",de:20*T,a:-150*T,fuerza:.7},{tipo:"manchas",color:"#3a72c8",tam:70*T,cantidad:.25,fuerza:.4},{tipo:"suciedad",color:"#0b1b3f",cantidad:.6},{tipo:"desgaste",color:"#9fb4c8",cantidad:.35}]});
  pieza({nombre:"marco escudo", tipo:"silueta", z:0, puntos:contorno(1), agujeros:[contorno(.87)], grosor:28, abombado:.3, ...oro});
  pieza({nombre:"remache escudo", tipo:"elipsoide", c:[0,0,0], r:[6.5,6.5,6], repite:{n:20, camino:contorno(.935).map(([x, y]) => [x, y, 13]), cerrado:true}, ...aceroClaro});
  const crema = {color:"#f4e7c6", material:"pintura", capas:[{tipo:"suciedad",color:"#8a6a3a",cantidad:.5},{tipo:"desgaste",color:"#c9b088",cantidad:.35}]};
  pieza({nombre:"cruz vertical", tipo:"caja", c:eT(0,-1,8), r:[19*T,125*T,7], redondeo:3, ...crema});
  pieza({nombre:"cruz horizontal", tipo:"caja", c:eT(0,12,6), r:[95*T,19*T,7], redondeo:3, ...crema});
  const estrella = [];
  for (let i = 0; i < 10; i++) { const g = i*36*rad, r = (i%2 ? 7 : 16)*T; estrella.push([r*Math.sin(g), r*Math.cos(g)]); }
  for (const [x, y] of [[-58,80],[58,80],[-50,-48],[50,-48]])
    pieza({nombre:"estrella escudo", tipo:"silueta", c:eT(x,y,10), puntos:estrella, grosor:9, abombado:.4, ...oro});

  // cabeza de león sonriente
  const melena = [];
  for (let i = 0; i < 56; i++) { const g = i/56*2*Math.PI, r = (51+6*Math.cos(14*g))*T; melena.push([r*Math.sin(g), 10*T+r*Math.cos(g)]); }
  pieza({nombre:"melena león", tipo:"silueta", z:14, puntos:melena, grosor:20, abombado:.6, color:"#b8691c", material:"metal", capas:[{tipo:"suciedad",color:"#4a2408",cantidad:.7},{tipo:"desgaste",color:"#f0b050",cantidad:.55}]});
  for (const x of [-30,30]) {
    pieza({nombre:"oreja león", tipo:"elipsoide", c:eT(x,41,22), r:[13*T,13*T,9], ...oro});
    pieza({nombre:"oreja león dentro", tipo:"elipsoide", c:eT(x*.98,40,28), r:[7*T,7*T,5], color:"#8a4a14", material:"metal"});
  }
  pieza({nombre:"cara león", tipo:"elipsoide", c:eT(0,11,23), r:[36*T,35*T,15], color:"#f0bd4c", material:"metal", capas:[{tipo:"suciedad",color:"#7a4a10",cantidad:.5},{tipo:"desgaste",color:"#fff0bc",cantidad:.4}]});
  for (const x of [-1,1]) {
    pieza({nombre:"morro león", tipo:"elipsoide", c:eT(x*9,-6,34), r:[13*T,10.5*T,9], color:"#fbe3a0", material:"metal"});
    pieza({nombre:"ojo león", tipo:"elipsoide", c:eT(x*14,19,35), r:[5*T,7*T,4.5], color:"#2a1608", material:"ceramica"});
    pieza({nombre:"ceja león", tipo:"capsula", a:eT(x*8,30,34), b:eT(x*20,31,31), ra:3, rb:2.5, color:"#b8691c", material:"metal"});
  }
  pieza({nombre:"nariz león", tipo:"elipsoide", c:eT(0,3,42), r:[8.5*T,6*T,5.5], color:"#5a2a12", material:"ceramica"});
  pieza({nombre:"sonrisa león", tipo:"tubo", puntos:[[-12*T,-15*T,33,2.5],[0,-20*T,33,3],[12*T,-15*T,33,2.5]], color:"#5a2a12", material:"ceramica"});

  // reverso: travesaños, clavos y correa
  for (const y of [72,-52]) {
    const m = y > 0 ? 88 : 66;
    pieza({nombre:"travesaño escudo", tipo:"caja", c:eT(0,y,-20), r:[m*T,12*T,6], redondeo:4, color:"#6e4425", material:"madera", capas:[{tipo:"suciedad",color:"#24120a",cantidad:.6},{tipo:"desgaste",color:"#a97a4a",cantidad:.45}]});
    for (const x of [-1,1]) pieza({nombre:"clavo travesaño", tipo:"elipsoide", c:eT(x*(m-14),y,-26), r:[6,6,4], ...aceroOsc});
  }
  pieza({nombre:"correa escudo", tipo:"tubo", puntos:[eT(-52,62,-24),eT(-54,34,-40),eT(-54,-12,-40),eT(-50,-46,-24)].map(p => [...p, 5]), rx:11, fusion:0, ...cuero});
});

// =====================================================================
// ESQUELETO
// =====================================================================
esqueleto({
  cadera:[0,yC,0], pecho:[0,yP,0], cuello:[0,yN,-2], cabeza:[0,yN+36,-2], coronilla:[0,Yh+200*K,-8],
  hombroD:[xS,yS,-4], codoD:[xS+70,yE,-12], munecaD:[xS+128,yE+22,100], manoD:[xS+150,yE+30,136],
  ingleD:[xL,yI,0], rodillaD:[xL,yR,4], tobilloD:[xL,yT,0],
  puntaD:[xL+104*Math.sin(12*rad),22,104*Math.cos(12*rad)]
});` },
{ nombre: "Furgoneta de tacos", pedido: "una furgoneta de tacos antigua, de color turquesa, con toldo, ventanilla abierta y letrero", codigo: String.raw`modelo({nombre:"Furgoneta de tacos antigua", alto:325});

// ---------- MEDIDAS ----------
const L = medida("Largo", 900, 800, 1040);
const W = medida("Ancho", 380, 330, 440);
const H = medida("Alto de la caja", 410, 370, 480);
const Rr = medida("Radio de las ruedas", 76, 66, 88);
const vuelo = medida("Vuelo del toldo", 112, 80, 150);
const vPide = medida("Ancho de la ventanilla", 350, 250, 460);

const B = W/2;                       // medio ancho de la caja
const x0 = -L/2, xN = L/2;           // trasera y punta del morro
const x1 = xN - 190;                 // frente de la caja: desde ahi sale el morro
const xm = (x0 + x1)/2, lc = (x1 - x0)/2;
const yb = Rr - 8, yT = yb + H;      // bajos y techo
const Ra = Rr + 17;                  // radio del paso de rueda
const yF = Rr + Ra + 14;             // suelo interior
const yH = yF + (yT - yF)*.3;        // altura del capo
const xf = x1 + 62, xr = x0 + 150;   // ejes delantero y trasero
const pd1 = xf - Ra - 8, pd0 = pd1 - 118, xd = (pd0 + pd1)/2;   // puerta de cabina
const zona0 = x0 + 52, zona1 = pd0 - 16;
const vA = Math.min(vPide, zona1 - zona0 - 30);
const xv = zona0 + vA/2 + (zona1 - zona0 - vA)*.3;              // centro de la ventanilla
const ys = yF + (yT - yF)*.27, yd = yT - 68, yv = (ys + yd)/2;  // alfeizar, dintel y mitad
const yM1 = yF + 32, yM2 = ys - 15;  // franja crema del costado
const yP = (yH + yT - 38)/2, hw = (yT - 38 - yH)/2 + 20, hp = hw - 38;  // frente inclinado y parabrisas
const zp = (B - 22)/2, wp = (B - 38)/2, lb = (yP - yF - 4)/.98;
const yW = (yH + yT - 48)/2, hW = (yT - 76 - yH)/2;             // ventanas de cabina
const wP = B - 38, yPt = (yF + yT - 66)/2, hP = (yT - 54 - yF)/2;       // puertas traseras
const wg = B - 102, yG = (yb + yH - 24)/2;                      // parrilla
const yB = yb + 14;                  // paragolpes
const rad = g => g*Math.PI/180;

// ---------- COLORES Y MATERIALES ----------
const TURQ = "#2bb8ae", TURQ2 = "#1b8f89", TURQ3 = "#0e5552", CREMA = "#f6ebd3", ROJO = "#d63c2c", AMAR = "#f8bb3a", VERDE = "#63ad3e";
const sucT = {tipo:"suciedad",color:"#0b4341",cantidad:.5}, desT = {tipo:"desgaste",color:"#a4e8e0",cantidad:.35};
const pintT = {color:TURQ, material:"pintura", capas:[sucT,desT]};
const pintT2 = {color:TURQ2, material:"pintura", capas:[sucT,desT]};
const pintC = {color:CREMA, material:"pintura", capas:[{tipo:"suciedad",color:"#8b7048",cantidad:.45},{tipo:"desgaste",color:"#fffaf0",cantidad:.3}]};
const pintR = {color:ROJO, material:"pintura", capas:[{tipo:"suciedad",color:"#5a120c",cantidad:.5},{tipo:"desgaste",color:"#f58a6e",cantidad:.35}]};
const cromo = {color:"#dfe4e6", material:"cromo", capas:[{tipo:"suciedad",color:"#4b5054",cantidad:.4}]};
const acero = {color:"#b9c0c2", material:"metal", capas:[{tipo:"suciedad",color:"#4a4f50",cantidad:.5},{tipo:"desgaste",color:"#eef2f2",cantidad:.4}]};
const hierro = {color:"#3b3c3d", material:"metal", capas:[{tipo:"suciedad",color:"#15120f",cantidad:.6},{tipo:"desgaste",color:"#8b8d8e",cantidad:.4}]};
const goma = {color:"#272625", material:"goma"};
const madera = {color:"#b87c42", material:"madera", capas:[{tipo:"suciedad",color:"#4e2c12",cantidad:.6},{tipo:"desgaste",color:"#e6b67c",cantidad:.5}]};
const cuero = {color:"#a8402c", material:"cuero", fusion:0, capas:[{tipo:"rayas",color:"#7c2a1c",eje:"z",tam:26,ancho:.12},{tipo:"desgaste",color:"#d98a6c",cantidad:.4}]};
const vidrio = {color:"#cdeef0", material:"cristal", transparente:true};
const franja = d => [{tipo:"banda",color:CREMA,eje:"y",de:yM1-d,a:yM2-d},{tipo:"banda",color:ROJO,eje:"y",de:yM1+7-d,a:yM1+12-d}];

// ---------- AYUDAS ----------
const cuarto = [0,22.5,45,67.5,90];
// rectangulo de esquinas redondas, con medias medidas w y h
const marco = (w, h, r) => [[1,1,0],[-1,1,90],[-1,-1,180],[1,-1,270]].flatMap(([sx,sy,a0]) =>
  cuarto.map(q => [sx*(w-r) + r*Math.cos(rad(a0+q)), sy*(h-r) + r*Math.sin(rad(a0+q))]));
// media luna con lo plano abajo
const media = (a, b, n = 16) => Array.from({length:n+1}, (_, i) => [a*Math.cos(Math.PI*i/n), b*Math.sin(Math.PI*i/n)]);
// z de la cara exterior de una caja redondeada en el punto (x,y)
const cara = (x, y, c, r, q) => c[2] + r[2] - q + Math.sqrt(Math.max(0, q*q
  - Math.pow(Math.max(0, Math.abs(x-c[0]) - r[0] + q), 2) - Math.pow(Math.max(0, Math.abs(y-c[1]) - r[1] + q), 2)));
// ribete del paso de rueda, pegado a la chapa
const arco = (cx, cajas, g) => Array.from({length:15}, (_, i) => rad(3 + 174*i/14))
  .map(a => [cx + (Ra+2)*Math.cos(a), Rr + (Ra+2)*Math.sin(a)])
  .map(([x,y]) => [x, y, 1 + Math.max(...cajas.map(([c,r,q]) => cara(x, y, c, r, q))), g]);
// moldura que rodea la caja por detras, de costado a costado
const lado = (y, d, g, s) => [[x1-36,y,s*(B+d),g], ...cuarto.map(q => [x0+34-(34+d)*Math.sin(rad(q)), y, s*(B-34+(34+d)*Math.cos(rad(q))), g])];
const contorno = (y, d, g) => [...lado(y, d, g, 1), ...lado(y, d, g, -1).reverse()];
// letras de trazo
const abc = {
  T:[{p:[[-.5,.5],[.5,.5]]},{p:[[0,.5],[0,-.5]]}],
  A:[{p:[[-.5,-.5],[0,.5],[.5,-.5]]},{p:[[-.27,-.14],[.27,-.14]]}],
  C:[{p:[[.46,.3],[.2,.49],[-.2,.47],[-.47,.2],[-.47,-.2],[-.2,-.47],[.2,-.49],[.46,-.3]],curvo:true}],
  O:[{p:[[.5,0],[.36,.36],[0,.5],[-.36,.36],[-.5,0],[-.36,-.36],[0,-.5],[.36,-.36]],curvo:true,cerrado:true}],
  S:[{p:[[.44,.3],[.2,.49],[-.2,.48],[-.42,.26],[-.2,.05],[.2,-.06],[.44,-.27],[.2,-.48],[-.2,-.49],[-.44,-.3]],curvo:true}]
};
const rotulo = (nombre, z, an, al, paso, g, estilo) => [..."TACOS"].forEach((l, i) => abc[l].forEach((t, j) =>
  pieza({nombre:nombre+" "+l+(j+1), tipo:"tubo", curvo:!!t.curvo, cerrado:!!t.cerrado,
    puntos:t.p.map(([u,v]) => [(i-2)*paso + u*an, v*al, z - j*1.5, g]), ...estilo})));
const cabina = f => grupo({c:[x1+26,yP,0], rot:[0,0,11]}, f);
const frontal = f => grupo({c:[xN-14,yG,0], rot:[0,90,0]}, f);

// ---------- 1. CARROCERIA MACIZA ----------
const cCaja = [xm,(yb+yT-10)/2,0], rCaja = [lc,(yT-10-yb)/2,B];
const cAD = [xf+4,(yb+Rr+132)/2,B-40], rAD = [118,(Rr+136-yb)/2,50];
const cAT = [xr,(yb+Rr+120)/2,B-34], rAT = [122,(Rr+124-yb)/2,44];
pieza({nombre:"carrocería", tipo:"caja", c:cCaja, r:rCaja, redondeo:34, color:TURQ, material:"pintura",
  capas:[...franja(0),{tipo:"degradado",color:TURQ2,eje:"y",de:yb,a:yM1,fuerza:.35},sucT,desT]});
cabina(() => pieza({nombre:"frente de cabina", tipo:"caja", c:[-70,(hw-lb)/2,0], r:[70,(hw+lb)/2,B-3], redondeo:34, fusion:12, ...pintT}));
pieza({nombre:"morro", tipo:"caja", c:[x1+83,(yb+yH-24)/2,0], r:[93,(yH-36-yb)/2,B-40], redondeo:44, fusion:8, ...pintT});
pieza({nombre:"capó", tipo:"cuerpo", cuadrado:.45, fusion:14, secciones:[[x1+4,yH-40,0,40,B-66],[x1+70,yH-42,0,38,B-74],[x1+130,yH-52,0,34,B-88],[x1+168,yH-66,0,25,B-108]], ...pintT});
pieza({nombre:"aleta delantera", tipo:"caja", c:cAD, r:rAD, redondeo:44, fusion:14, espejoZ:true, ...pintT});
pieza({nombre:"aleta trasera", tipo:"caja", c:cAT, r:rAT, redondeo:42, fusion:14, espejoZ:true, ...pintT});
pieza({nombre:"techo", tipo:"caja", c:[xm+9,yT-12,0], r:[lc+15,26,B+7], redondeo:25, ...pintC});

// ---------- 2. VACIADOS ----------
pieza({nombre:"hueco interior", tipo:"caja", resta:true, c:[xm,(yF+yT-30)/2,0], r:[lc-12,(yT-30-yF)/2,B-12], redondeo:12, color:"#d5dbd6", material:"metal"});
cabina(() => {
  pieza({nombre:"hueco cabina", tipo:"caja", resta:true, c:[-78,6,0], r:[68,hw-16,B-17], redondeo:20, color:"#d9cfb8", material:"pintura"});
  pieza({nombre:"hueco parabrisas", tipo:"caja", resta:true, c:[-8,2,zp], r:[32,hp,wp], redondeo:16, espejoZ:true, color:TURQ3, material:"pintura"});
});
pieza({nombre:"hueco de bajos", tipo:"caja", resta:true, c:[(x0+xN-26)/2,yb+23,0], r:[(xN-74-x0)/2,35,B-22], redondeo:6, color:"#2c2a28", material:"metal"});
pieza({nombre:"paso de rueda delantero", tipo:"cilindro", resta:true, c:[xf,Rr,B-22], r:[Ra,58,Ra], rot:[90,0,0], espejoZ:true, color:"#242220", material:"goma"});
pieza({nombre:"paso de rueda trasero", tipo:"cilindro", resta:true, c:[xr,Rr,B-22], r:[Ra,58,Ra], rot:[90,0,0], espejoZ:true, color:"#242220", material:"goma"});
pieza({nombre:"hueco ventanilla", tipo:"caja", resta:true, c:[xv,yv,B], r:[vA/2,(yd-ys)/2,30], redondeo:10, color:CREMA, material:"pintura"});
pieza({nombre:"hueco puertas traseras", tipo:"caja", resta:true, c:[x0,yPt,0], r:[30,hP-8,wP-8], redondeo:8, color:TURQ3, material:"pintura"});
pieza({nombre:"hueco ventana de cabina", tipo:"caja", resta:true, c:[xd,yW,B], r:[45,hW,30], redondeo:14, espejoZ:true, color:TURQ3, material:"pintura"});
frontal(() => pieza({nombre:"hueco de parrilla", tipo:"caja", resta:true, c:[0,0,0], r:[wg,36,16], redondeo:14, color:"#1d1c1b", material:"metal"}));

// ---------- 3. MOLDURAS, NERVIOS Y FALDONES ----------
pieza({nombre:"nervio del techo", tipo:"capsula", a:[x0+26,yT+13,-(B-46)], b:[x1-6,yT+13,-(B-46)], ra:5, rb:5, repite:{n:7,paso:[0,0,(B-46)/3]}, ...pintC});
pieza({nombre:"vierteaguas", tipo:"tubo", curvo:false, cerrado:true, puntos:marco(lc+15,B+7,25).map(([u,v]) => [xm+9+u,yT-12,v,4]), ...cromo});
pieza({nombre:"moldura baja", tipo:"tubo", curvo:false, puntos:contorno(yM1,1,4), ...cromo});
pieza({nombre:"moldura alta", tipo:"tubo", curvo:false, puntos:contorno(yM2,1,4), ...cromo});
pieza({nombre:"remate de molduras", tipo:"tubo", puntos:[[x1-37,yM1,B+1,4],[x1-24,yM1+4,B,4],[x1-17,(yM1+yM2)/2,B-2.5,4.5],[x1-24,yM2-4,B,4],[x1-37,yM2,B+1,4]], espejoZ:true, ...cromo});
pieza({nombre:"nervio del costado", tipo:"capsula", a:[xr+136,yb+32,B-1], b:[pd0-16,yb+32,B-1], ra:4.5, rb:4.5, repite:{n:6,paso:[0,(yF-yb-18)/5,0]}, espejoZ:true, ...pintT});
pieza({nombre:"faldón", tipo:"caja", c:[(xr+xf)/2,yb+9,B-5], r:[(xf-xr)/2-Ra-5,9,9], redondeo:5, espejoZ:true, ...pintC});
pieza({nombre:"ribete de aleta delantera", tipo:"tubo", puntos:arco(xf,[[cCaja,rCaja,34],[cAD,rAD,44]],5.5), espejoZ:true, ...pintC});
pieza({nombre:"ribete de aleta trasera", tipo:"tubo", puntos:arco(xr,[[cCaja,rCaja,34],[cAT,rAT,42]],5.5), espejoZ:true, ...pintC});

// ---------- 4. RUEDAS (cada eje gira entero) ----------
const zr = B - 30;
const rueda = (nombre, x) => {
  movil(nombre, {pivote:[x,Rr,0], eje:"z", giro:360});
  grupo({c:[x,Rr,0], movil:nombre}, () => {
    pieza({nombre:"neumático", tipo:"toro", c:[0,0,zr-5], R:Rr-21, r:19, repite:{n:2,paso:[0,0,10]}, espejoZ:true, ...goma, capas:[{tipo:"suciedad",color:"#5c5247",cantidad:.5}]});
    pieza({nombre:"tacos del neumático", tipo:"engranaje", c:[0,0,zr], R:Rr, r:Rr-16, dientes:38, hondo:4, grosor:30, espejoZ:true, color:"#1f1e1d", material:"goma"});
    pieza({nombre:"banda blanca", tipo:"toro", c:[0,0,zr+8.5], R:Rr-22, r:17, espejoZ:true, color:"#f3ecdc", material:"goma", capas:[{tipo:"suciedad",color:"#7d6f5c",cantidad:.4}]});
    pieza({nombre:"llanta", tipo:"cilindro", c:[0,0,zr+3], r:[Rr-33,11,Rr-33], rot:[90,0,0], redondeo:4, espejoZ:true, ...pintR});
    pieza({nombre:"aro de llanta", tipo:"toro", c:[0,0,zr+18.5], R:Rr-35, r:3.6, espejoZ:true, ...cromo});
    pieza({nombre:"ranura de llanta", tipo:"elipsoide", c:[0,Rr-43,zr+13.5], r:[6.5,3.4,3], radial:{n:8,eje:"z",c:[0,0]}, espejoZ:true, color:"#3a0f0a", material:"pintura"});
    pieza({nombre:"tapacubos", tipo:"elipsoide", c:[0,0,zr+13], r:[Rr*.31,Rr*.31,12], espejoZ:true, ...cromo});
    pieza({nombre:"centro de tapacubos", tipo:"elipsoide", c:[0,0,zr+23.5], r:[8,8,4], espejoZ:true, ...pintR});
    pieza({nombre:"tambor de freno", tipo:"cilindro", c:[0,0,zr-15], r:[Rr-40,10,Rr-40], rot:[90,0,0], redondeo:3, espejoZ:true, ...hierro});
  });
};
rueda("ruedas delanteras", xf);
rueda("ruedas traseras", xr);

// ---------- 5. BAJOS ----------
const xc = (xr + xf)/2, ze = -(B - 130);
pieza({nombre:"larguero", tipo:"caja", c:[(x0+xN-24)/2,yb+46,B-100], r:[(xN-64-x0)/2,14,8], redondeo:3, espejoZ:true, ...hierro});
pieza({nombre:"travesano", tipo:"caja", c:[x0+66,yb+48,0], r:[8,9,B-98], redondeo:3, repite:{n:5,paso:[(L-190)/4,0,0]}, ...hierro});
pieza({nombre:"eje delantero", tipo:"cilindro", c:[xf,Rr,0], r:[7,B-42,7], rot:[90,0,0], ...hierro});
pieza({nombre:"eje trasero", tipo:"cilindro", c:[xr,Rr,0], r:[9,B-42,9], rot:[90,0,0], ...hierro});
pieza({nombre:"diferencial", tipo:"elipsoide", c:[xr,Rr,0], r:[28,25,30], ...hierro});
for (const x of [xf, xr]) pieza({nombre:"ballesta", tipo:"tubo", rz:9, puntos:[[x-78,yb+38,B-100,5],[x-40,Rr+12,B-100,6],[x,Rr+7,B-100,8],[x+40,Rr+12,B-100,6],[x+78,yb+38,B-100,5]], espejoZ:true, ...hierro});
pieza({nombre:"transmisión", tipo:"capsula", a:[xf-50,Rr+16,0], b:[xr+20,Rr,0], ra:9, rb:7, ...acero});
pieza({nombre:"carter del motor", tipo:"caja", c:[xf-14,Rr+24,0], r:[62,32,46], redondeo:14, ...hierro});
pieza({nombre:"depósito", tipo:"caja", c:[xc+26,yb+36,B-58], r:[66,24,32], redondeo:12, ...acero});
pieza({nombre:"tubo de escape", tipo:"tubo", puntos:[[xf-66,Rr+12,-34,7],[xf-130,yb+30,ze+4,7],[xc,yb+28,ze,7],[xr+Ra+66,yb+22,ze-2,7],[xr+Ra+32,yb+8,-(B-50),7],[xr+Ra+28,yb-3,-(B-12),8],[xr+Ra+28,yb-4,-(B+12),8]], ...acero});
pieza({nombre:"silenciador", tipo:"capsula", a:[xc+36,yb+28,ze], b:[xc-50,yb+27,ze], ra:18, rb:18, ...hierro});
pieza({nombre:"faldilla guardabarros", tipo:"caja", c:[xr-Ra-5,Rr-16,B-32], r:[3,34,27], redondeo:2.5, espejoZ:true, ...goma});

// ---------- 6. MORRO ----------
frontal(() => {
  pieza({nombre:"marco de parrilla", tipo:"tubo", curvo:false, cerrado:true, puntos:marco(wg,36,16).map(([u,v]) => [u,v,2,6.5]), ...cromo});
  pieza({nombre:"barra de parrilla", tipo:"capsula", a:[-wg+1,-24,-3], b:[wg-1,-24,-3], ra:4, rb:4, repite:{n:5,paso:[0,12,0]}, ...cromo});
  pieza({nombre:"insignia", tipo:"cilindro", c:[0,0,3], r:[25,6,25], rot:[90,0,0], redondeo:2, ...pintR});
  pieza({nombre:"aro de insignia", tipo:"toro", c:[0,0,8], R:25, r:3.6, ...cromo});
  pieza({nombre:"taco de insignia", tipo:"silueta", c:[0,-7,10], puntos:media(16,14), grosor:7, abombado:.4, color:AMAR, material:"pintura"});
  pieza({nombre:"lechuga de insignia", tipo:"tubo", puntos:media(14,13,8).map(([u,v],i) => [u,v-5+(i%2)*2,12,2.8]), color:VERDE, material:"pintura"});
});
for (const s of [1,-1]) grupo({c:[xN-4,Rr+84,s*(B-42)], rot:[0,90,0]}, () => {
  pieza({nombre:"casco de faro", tipo:"cilindro", c:[0,0,-13], r:[36,20,36], rot:[90,0,0], redondeo:10, fusion:8, ...pintT});
  pieza({nombre:"aro de faro", tipo:"toro", c:[0,0,7], R:29, r:5.5, ...cromo});
  pieza({nombre:"cristal de faro", tipo:"elipsoide", c:[0,0,5], r:[28,28,12], color:"#fff4d2", material:"cristal", luz:true, capas:[{tipo:"rayas",color:"#d9cda2",eje:"x",tam:8,ancho:.25}]});
});
pieza({nombre:"intermitente", tipo:"capsula", a:[xN-82,Rr+132,B-42], b:[xN-52,Rr+134,B-42], ra:6, rb:9, espejoZ:true, ...cromo});
pieza({nombre:"cristal de intermitente", tipo:"elipsoide", c:[xN-46,Rr+134,B-42], r:[8,7.5,7.5], espejoZ:true, color:"#ff9a2e", material:"cristal"});
pieza({nombre:"moldura del capó", tipo:"tubo", puntos:[[x1+32,yH,0,3.5],[x1+70,yH-4,0,4],[x1+130,yH-18,0,4],[x1+166,yH-41,0,3.5]], ...cromo});
pieza({nombre:"chile del capó", tipo:"tubo", puntos:[[x1+98,yH-6,0,8],[x1+116,yH-5,0,8.5],[x1+136,yH-5,0,6.5],[x1+152,yH+2,0,4],[x1+160,yH+11,0,2]], ...pintR});
pieza({nombre:"rabo del chile", tipo:"tubo", puntos:[[x1+101,yH-5,0,6],[x1+90,yH-1,0,4],[x1+82,yH+9,0,2.5]], color:VERDE, material:"pintura"});
pieza({nombre:"paragolpes delantero", tipo:"tubo", ry:15, puntos:[[xN-36,yB,-(B+13),5],[xN-4,yB,-(B+3),5],[xN+18,yB,-(B-52),5],[xN+25,yB,0,5],[xN+18,yB,B-52,5],[xN-4,yB,B+3,5],[xN-36,yB,B+13,5]], ...cromo});
pieza({nombre:"soporte de paragolpes", tipo:"caja", c:[xN-13,yB,B-108], r:[35,7,8], redondeo:2, espejoZ:true, ...hierro});
pieza({nombre:"tope de paragolpes", tipo:"capsula", a:[xN+25,yB-13,62], b:[xN+27,yB+22,62], ra:9, rb:7, espejoZ:true, ...cromo});
pieza({nombre:"matrícula delantera", tipo:"caja", c:[xN+31,yB,0], r:[4,14,40], redondeo:3, ...pintC});
grupo({c:[xN+35,yB,0], rot:[0,90,0]}, () => rotulo("matricula", .5, 9, 14, 14.5, 2, {color:TURQ3, material:"pintura"}));

// ---------- 7. PARABRISAS, CABINA Y SUS PUERTAS ----------
cabina(() => {
  pieza({nombre:"parabrisas", tipo:"caja", c:[-5,2,zp], r:[3,hp+4,wp+4], redondeo:2.5, espejoZ:true, ...vidrio});
  pieza({nombre:"goma de parabrisas", tipo:"tubo", curvo:false, cerrado:true, puntos:marco(wp,hp,16).map(([u,v]) => [0,2+v,zp+u,4.5]), espejoZ:true, ...goma});
  pieza({nombre:"montante central", tipo:"caja", c:[1,2,0], r:[4,hp+6,4], redondeo:3, ...cromo});
  pieza({nombre:"brazo limpiaparabrisas", tipo:"tubo", puntos:[[1,-hp-10,zp+18,3.5],[8,-hp+4,zp+10,3],[6,-hp+38,zp-16,3]], espejoZ:true, ...acero});
  pieza({nombre:"escobilla", tipo:"capsula", a:[4,-hp+14,zp-38], b:[4,-hp+60,zp+4], ra:3, rb:3, espejoZ:true, ...goma});
  pieza({nombre:"visera", tipo:"caja", c:[17,hp+13,0], r:[22,4,B-20], rot:[0,0,-16], redondeo:3.5, ...pintT2});
  pieza({nombre:"canto de visera", tipo:"capsula", a:[38,hp+7,-(B-22)], b:[38,hp+7,B-22], ra:4, rb:4, ...cromo});
});
pieza({nombre:"luz de galibo", tipo:"elipsoide", c:[x1+24,yT-3,-(B-70)], r:[7,6,9], repite:{n:5,paso:[0,0,(B-70)/2]}, color:"#ffab3d", material:"cristal", luz:true});
pieza({nombre:"mampara", tipo:"caja", c:[pd0-12,(yF+yT-32)/2,0], r:[5,(yT-24-yF)/2,B-9], redondeo:2, ...acero});
pieza({nombre:"asiento", tipo:"caja", c:[pd0+44,yF+28,0], r:[44,30,B-30], redondeo:14, ...cuero});
pieza({nombre:"respaldo", tipo:"caja", c:[pd0+12,yF+92,0], r:[14,58,B-32], rot:[0,0,7], redondeo:13, ...cuero});
pieza({nombre:"salpicadero", tipo:"caja", c:[x1-14,yH-14,0], r:[24,18,B-16], redondeo:12, ...pintC});
grupo({c:[x1-62,yH+10,-B*.45], rot:[0,0,-28]}, () => {
  pieza({nombre:"columna de dirección", tipo:"capsula", a:[0,0,0], b:[54,0,0], ra:5, rb:7, ...hierro});
  grupo({c:[0,0,0], rot:[0,-90,0]}, () => {
    pieza({nombre:"volante", tipo:"toro", c:[0,0,2], R:35, r:4, color:"#f2e6c9", material:"plastico"});
    pieza({nombre:"radio del volante", tipo:"capsula", a:[0,0,1], b:[0,35,2], ra:3.5, rb:3, radial:{n:3,eje:"z",c:[0,0]}, ...cromo});
  });
});
const yD0 = yb + 34, yD1 = yT - 46;
pieza({nombre:"junta de puerta", tipo:"tubo", curvo:false, cerrado:true, puntos:marco(59,(yD1-yD0)/2,16).map(([u,v]) => [xd+u,(yD0+yD1)/2+v,B-.8,3]), espejoZ:true, color:TURQ3, material:"goma"});
pieza({nombre:"cristal de puerta", tipo:"caja", c:[xd,yW,B-7], r:[48,hW+3,3], redondeo:2.5, espejoZ:true, ...vidrio});
pieza({nombre:"goma de ventana", tipo:"tubo", curvo:false, cerrado:true, puntos:marco(45,hW,14).map(([u,v]) => [xd+u,yW+v,B+1,4.2]), espejoZ:true, ...goma});
pieza({nombre:"tirador de cabina", tipo:"tubo", puntos:[[pd0+11,ys+3,B-3,4],[pd0+15,ys+3,B+9,4],[pd0+38,ys+3,B+9,4],[pd0+42,ys+3,B-3,4]], espejoZ:true, ...cromo});
pieza({nombre:"bisagra de cabina", tipo:"capsula", a:[pd1+1,yM1-46,B], b:[pd1+1,yM1-24,B], ra:5, rb:5, repite:{n:2,paso:[0,yW-yM1+44,0]}, espejoZ:true, ...cromo});
pieza({nombre:"estribo", tipo:"caja", c:[xd-6,yb-1,B+8], r:[50,5,20], redondeo:4, espejoZ:true, ...acero, capas:[{tipo:"rayas",color:"#6d7375",eje:"x",tam:9,ancho:.4},{tipo:"suciedad",color:"#3b3a36",cantidad:.6}]});
pieza({nombre:"brazo de retrovisor", tipo:"tubo", puntos:[[pd1-1,yH+22,B-3,4],[pd1+14,yH+30,B+26,3.5],[pd1+18,yH+52,B+38,3.5]], espejoZ:true, ...cromo});
pieza({nombre:"carcasa de retrovisor", tipo:"elipsoide", c:[pd1+20,yH+68,B+40], r:[8,24,20], espejoZ:true, ...cromo});
pieza({nombre:"espejo", tipo:"elipsoide", c:[pd1+15,yH+68,B+40], r:[5,20,16], espejoZ:true, color:"#a9cfd6", material:"cristal"});

// ---------- 8. VENTANILLA Y MOSTRADOR ----------
pieza({nombre:"marco de ventanilla", tipo:"tubo", curvo:false, cerrado:true, puntos:marco(vA/2,(yd-ys)/2,10).map(([u,v]) => [xv+u,yv+v,B+1,6]), ...acero});
pieza({nombre:"persiana enrollada", tipo:"capsula", a:[xv-vA/2+6,yd-6,B-20], b:[xv+vA/2-6,yd-6,B-20], ra:12, rb:12, ...acero, capas:[{tipo:"rayas",color:"#7f8688",eje:"y",tam:5,ancho:.4}]});
pieza({nombre:"mostrador", tipo:"caja", c:[xv,ys-4,B+33], r:[vA/2+10,6,40], redondeo:4, ...madera});
pieza({nombre:"canto del mostrador", tipo:"caja", c:[xv,ys-4,B+74], r:[vA/2+13,9,4], redondeo:3.5, ...cromo});
pieza({nombre:"escuadra del mostrador", tipo:"tubo", puntos:[[xv-vA/2+18,ys-62,B-2,5],[xv-vA/2+18,ys-52,B+22,5],[xv-vA/2+18,ys-34,B+44,5],[xv-vA/2+18,ys-8,B+62,5]], repite:{n:4,paso:[(vA-36)/3,0,0]}, ...hierro});
[ROJO,VERDE,AMAR].forEach((col, i) => pieza({nombre:"bote de salsa "+(i+1), tipo:"torno", c:[xv-vA*.42+i*20,0,B+44+(i%2)*8], perfil:[[ys,7],[ys+3,8.5],[ys+26,8.5],[ys+31,6],[ys+34,3.5],[ys+46,2]], color:col, material:"plastico"}));
pieza({nombre:"servilletero", tipo:"caja", c:[xv-vA*.17,ys+13,B+42], r:[16,13,10], redondeo:4, ...cromo});
pieza({nombre:"servilletas", tipo:"caja", c:[xv-vA*.17,ys+26,B+42], r:[12,6,6], redondeo:2, fusion:0, color:"#fbf8f0", material:"tela"});
pieza({nombre:"plato", tipo:"cilindro", c:[xv+vA*.1,ys+4,B+38], r:[34,3,28], redondeo:2.5, color:"#fbf4e4", material:"ceramica", capas:[{tipo:"desgaste",color:TURQ,cantidad:.6}]});
pieza({nombre:"taco del plato", tipo:"silueta", c:[xv+vA*.1,ys+5,B+25], puntos:media(19,17), grosor:9, abombado:.4, repite:{n:3,paso:[0,0,13]}, color:"#eeb552", material:"piedra", capas:[{tipo:"manchas",color:"#b8742a",tam:7,cantidad:.35}]});
pieza({nombre:"relleno del plato", tipo:"tubo", puntos:media(17,16,10).map(([u,v],i) => [xv+vA*.1+u,ys+7+v+(i%2)*2,B+25+(i%3-1)*2,3.6]), repite:{n:3,paso:[0,0,13]}, color:VERDE, material:"plastico"});
pieza({nombre:"cuenco de limas", tipo:"torno", c:[xv+vA*.34,0,B+42], perfil:[[ys,9],[ys+3,12],[ys+10,19],[ys+17,22]], color:ROJO, material:"ceramica"});
pieza({nombre:"lima", tipo:"elipsoide", c:[xv+vA*.34+12,ys+19,B+42], r:[7,7,8.5], radial:{n:5,eje:"y",c:[xv+vA*.34,B+42]}, color:"#7fbd3a", material:"plastico"});
pieza({nombre:"lima de arriba", tipo:"elipsoide", c:[xv+vA*.34,ys+27,B+42], r:[8.5,7,7], rot:[0,35,12], color:"#97cc4a", material:"plastico"});

// ---------- 9. TOLDO ----------
const aw = vA/2 + 20, nT = 2*Math.round(aw/34) + 1, sw = 2*aw/nT;    // rayas impares: empieza y acaba en rojo
const ya = yd + 27, caida = vuelo*.27, yE = ya - caida, zE = B + vuelo;
const onda = [[-sw/2,3],[-sw/2,-9], ...Array.from({length:7}, (_, i) => [-sw/2*Math.cos(Math.PI*(i+1)/8), -9-13*Math.sin(Math.PI*(i+1)/8)]), [sw/2,-9],[sw/2,3]];
const lona = (nombre, x, n, g, ancho, grueso, color) => {
  const tela = {color, material:"tela", fusion:0, repite:{n,paso:[2*sw,0,0]}, capas:[{tipo:"suciedad",color:"#6b3a26",cantidad:.35}]};
  pieza({nombre:"lona "+nombre, tipo:"tubo", rx:ancho, puntos:[[x,ya,B-4,g],[x,ya-caida*.24,B+vuelo*.3,g],[x,ya-caida*.58,B+vuelo*.65,g],[x,yE,zE,g]], ...tela});
  pieza({nombre:"onda "+nombre, tipo:"silueta", c:[x,yE,zE+1], puntos:onda, grosor:grueso, ...tela});
};
lona("crema", xv-aw+sw*1.5, (nT-1)/2, 2.8, sw/2+1, 5, CREMA);
lona("roja", xv-aw+sw*.5, (nT+1)/2, 4.8, sw/2, 9, ROJO);
const bajo = [];
for (let i = 0; i < nT; i++) for (let j = i ? 1 : 0; j <= 6; j++) bajo.push([xv-aw+sw*(i+.5)-sw/2*Math.cos(Math.PI*j/6), yE-9-13*Math.sin(Math.PI*j/6), zE+1, 5]);
pieza({nombre:"ribete del toldo", tipo:"tubo", puntos:bajo, curvo:false, fusion:0, color:AMAR, material:"tela"});
pieza({nombre:"barra de pared", tipo:"capsula", a:[xv-aw-3,ya-10,B+3], b:[xv+aw+3,ya-10,B+3], ra:6, rb:6, ...acero});
pieza({nombre:"barra delantera", tipo:"capsula", a:[xv-aw-3,yE-6,zE-7], b:[xv+aw+3,yE-6,zE-7], ra:5, rb:5, ...acero});
pieza({nombre:"brazo del toldo", tipo:"tubo", curvo:false, puntos:[[xv-aw+4,yv+4,B-3,4.5],[xv-aw+4,yv+8,B+10,4.5],[xv-aw+4,yE-6,zE-9,4.5]], repite:{n:2,paso:[2*aw-8,0,0]}, ...acero});
const yLa = ya - caida*.5;
pieza({nombre:"pantalla de lámpara", tipo:"torno", c:[xv-vA*.3,0,B+vuelo*.52], perfil:[[yLa-27,15],[yLa-24,14],[yLa-17,8],[yLa-13,3.5],[yLa+2,3]], repite:{n:3,paso:[vA*.3,0,0]}, ...pintT2});
pieza({nombre:"bombilla de lámpara", tipo:"elipsoide", c:[xv-vA*.3,yLa-29,B+vuelo*.52], r:[7,7,7], repite:{n:3,paso:[vA*.3,0,0]}, color:"#ffe2a0", material:"cristal", luz:true});

// ---------- 10. COCINA ----------
const xp = xv - vA*.12, xt = xv + vA*.31, zt = -(B-72), yEs = ys + (yd-ys)*.5, tope = Math.min(26, yd-yEs-36);
pieza({nombre:"azulejos", tipo:"caja", c:[xv,yv+6,-(B-15)], r:[vA/2+24,(yd-ys)/2+24,5], redondeo:2, color:"#f4f0e4", material:"ceramica", capas:[{tipo:"cuadros",color:"#8ed4cd",tam:20,fuerza:.75}]});
pieza({nombre:"mueble trasero", tipo:"caja", c:[xv,(yF+ys-10)/2,-(B-60)], r:[vA/2+20,(ys-2-yF)/2,50], redondeo:4, ...acero});
pieza({nombre:"plancha", tipo:"caja", c:[xp,ys+1,-(B-62)], r:[vA*.25,9,40], redondeo:3, ...hierro});
pieza({nombre:"tortilla", tipo:"cilindro", c:[xp-vA*.17,ys+11.5,-(B-74)], r:[15,2.5,15], redondeo:2, repite:{n:4,paso:[vA*.113,0,0]}, color:"#efcf8e", material:"piedra", capas:[{tipo:"manchas",color:"#a8672b",tam:8,cantidad:.35}]});
pieza({nombre:"campana extractora", tipo:"cuerpo", eje:"y", cuadrado:1, secciones:[[yd-24,xp,-(B-64),vA*.27,48],[yd-10,xp,-(B-64),vA*.27,48],[yT-28,xp,-(B-46),vA*.12,28]], ...acero});
pieza({nombre:"estante", tipo:"caja", c:[xp,yEs,-(B-32)], r:[vA*.27,3.5,17], redondeo:2, ...madera});
["#c8321f","#f2b134","#4f8f3a","#8a4a24","#f1e6cf","#c8321f","#3f7f77"].forEach((col, i) => {
  const y = yEs + 3, a = azar(tope-8,tope);
  pieza({nombre:"tarro "+(i+1), tipo:"torno", c:[xp+(i-3)*vA*.078,0,-(B-33)], perfil:[[y-1,8],[y+3,9.5],[y+a-6,9.5],[y+a-2,7],[y+a,7.5],[y+a+4,7]], color:col, material:"ceramica", capas:[{tipo:"banda",color:"#d8c9a4",eje:"y",de:y+a-2,a:y+a+6}]});
});
pieza({nombre:"utensilio", tipo:"tubo", puntos:[[xp-vA*.16,yEs-2,-(B-46),3],[xp-vA*.16,ys+38,-(B-47),3],[xp-vA*.16,ys+30,-(B-47),6.5],[xp-vA*.16,ys+24,-(B-47),4]], repite:{n:4,paso:[vA*.11,0,0]}, ...cromo});
movil("trompo", {pivote:[xt,ys-6,zt], eje:"y", giro:360});
grupo({c:[xt,ys-6,zt], movil:"trompo"}, () => {
  pieza({nombre:"base del trompo", tipo:"cilindro", c:[0,4,0], r:[25,6,25], redondeo:3, ...acero});
  pieza({nombre:"carne al pastor", tipo:"torno", c:[0,0,0], perfil:[[8,8],[13,10],[17,17],[38,23],[60,28],[76,30],[84,23],[88,8]], fusion:0, color:"#bb4f27", material:"cuero", capas:[{tipo:"rayas",color:"#7a2c14",eje:"y",tam:9,ancho:.35},{tipo:"manchas",color:"#e58a43",tam:11,cantidad:.35}]});
  pieza({nombre:"piña", tipo:"elipsoide", c:[0,97,0], r:[11,13,11], color:AMAR, material:"plastico", capas:[{tipo:"cuadros",color:"#c98519",tam:6}]});
  pieza({nombre:"hoja de piña", tipo:"tubo", puntos:[[0,106,0,3.5],[4,114,0,3],[10,121,0,2]], radial:{n:6,eje:"y",c:[0,0]}, color:"#4f9a3d", material:"plastico"});
});
pieza({nombre:"quemador", tipo:"caja", c:[xt,ys+36,zt-43], r:[21,44,4], redondeo:3, ...hierro});
pieza({nombre:"resistencia", tipo:"capsula", a:[xt-12,ys+6,zt-38], b:[xt-12,ys+70,zt-38], ra:3.2, rb:3.2, repite:{n:3,paso:[12,0,0]}, color:"#ff7a2a", material:"metal", luz:true});
pieza({nombre:"mesa de montaje", tipo:"caja", c:[xv,(yF+ys-16)/2,B-44], r:[vA/2+12,(ys-8-yF)/2,28], redondeo:4, ...acero});
pieza({nombre:"cubeta", tipo:"caja", c:[xv-vA*.38,ys-6,B-44], r:[vA*.085,9,23], redondeo:3, repite:{n:5,paso:[vA*.19,0,0]}, ...cromo});
["#7cc24a","#dc4430","#f7c948","#f4efe3","#8a4524"].forEach((col, i) => pieza({nombre:"ingrediente "+(i+1), tipo:"elipsoide", c:[xv+(i-2)*vA*.19,ys+3,B-44], r:[vA*.072,8,19], color:col, material:"piedra", capas:[{tipo:"manchas",color:i===3 ? "#cfc3a3" : CREMA,tam:9,cantidad:.25,fuerza:.6},{tipo:"suciedad",color:"#3a2412",cantidad:.4}]}));
pieza({nombre:"luz interior", tipo:"capsula", a:[xv-vA*.36,yT-32,18], b:[xv+vA*.36,yT-32,18], ra:6, rb:6, color:"#fff1c9", material:"cristal", luz:true});

// ---------- 11. PIZARRA DEL MENU (si queda sitio entre el toldo y la puerta) ----------
const libre = pd0 - (xv + aw);
if (libre > 58) grupo({c:[(pd0 + xv + aw)/2,yv-4,B]}, () => {
  const a = Math.min(42, libre/2 - 12), h = Math.min(56, (yd-ys)/2 - 12), baja = (2*h - 50)/4.6;
  pieza({nombre:"pizarra", tipo:"caja", c:[0,0,2], r:[a,h,5], redondeo:2, color:"#2a3331", material:"piedra", capas:[{tipo:"manchas",color:"#5c6a66",tam:30,cantidad:.3,fuerza:.5}]});
  pieza({nombre:"marco de pizarra", tipo:"tubo", curvo:false, cerrado:true, puntos:marco(a,h,4).map(([u,v]) => [u,v,5,5.5]), ...madera});
  pieza({nombre:"taco de pizarra", tipo:"silueta", c:[0,h-29,7.5], puntos:media(a*.42,a*.36), grosor:5, abombado:.3, color:AMAR, material:"pintura"});
  pieza({nombre:"lechuga de pizarra", tipo:"tubo", puntos:media(a*.41,a*.38,10).map(([u,v],i) => [u,h-28+v+(i%2)*1.5,7.5,2.6]), color:"#7fd04f", material:"pintura"});
  for (let i = 0; i < 5; i++) pieza({nombre:"plato del menú "+(i+1), tipo:"capsula", a:[-a+12,h-38-i*baja,7], b:[-a+12+azar(a*.45,a*.85),h-38-i*baja,7], ra:2.1, rb:2.1, color:CREMA, material:"pintura"});
  pieza({nombre:"precio", tipo:"capsula", a:[a-20,h-38,7], b:[a-12,h-38,7], ra:2.4, rb:2.4, repite:{n:5,paso:[0,-baja,0]}, color:"#ff8f6b", material:"pintura"});
  pieza({nombre:"flexo", tipo:"tubo", puntos:[[0,h+14,-3,3.5],[0,h+25,10,3.5],[0,h+26,24,3.5],[0,h+17,31,3.5]], ...cromo});
  pieza({nombre:"pantalla del flexo", tipo:"torno", c:[0,0,31], perfil:[[h+4,13],[h+7,12],[h+14,7],[h+19,4]], ...pintR});
  pieza({nombre:"bombilla del flexo", tipo:"elipsoide", c:[0,h+3,31], r:[6,5,6], color:"#ffe2a0", material:"cristal", luz:true});
});

// ---------- 12. COSTADO CIEGO (z negativa): logo, banderines y registros ----------
const rl = Math.min(70, (yT - 58 - yM2)/2 - 14), k = rl/70, xl = (x0 + pd0)/2 + 6, yl = (yM2 + yT - 58)/2;
grupo({c:[xl,yl,-B], rot:[0,180,0]}, () => {
  pieza({nombre:"disco del logo", tipo:"cilindro", c:[0,0,0], r:[rl,4,rl], rot:[90,0,0], redondeo:2, ...pintC});
  pieza({nombre:"aro del logo", tipo:"toro", c:[0,0,3], R:rl, r:5, ...pintR});
  pieza({nombre:"rayo del logo", tipo:"capsula", a:[0,rl*.76,3], b:[0,rl*.88,3], ra:3.8*k, rb:2.4, radial:{n:20,eje:"z",c:[0,0]}, color:AMAR, material:"pintura"});
  pieza({nombre:"taco del logo", tipo:"silueta", c:[0,-34*k,6], puntos:media(42*k,40*k), grosor:9, abombado:.4, color:"#f0b04a", material:"pintura", capas:[{tipo:"manchas",color:"#c57f2a",tam:12,cantidad:.3}]});
  pieza({nombre:"lechuga del logo", tipo:"tubo", puntos:media(41*k,40*k,14).map(([u,v],i) => [u,v-32*k+(i%2)*4*k,5,5*k]), color:VERDE, material:"pintura"});
  pieza({nombre:"bigote", tipo:"tubo", puntos:[[-24*k,-12*k,12,2.2],[-17*k,-19*k,13,5*k],[-7*k,-14*k,13,5.5*k],[0,-16*k,13,3.5*k],[7*k,-14*k,13,5.5*k],[17*k,-19*k,13,5*k],[24*k,-12*k,12,2.2]], color:"#2b1a12", material:"pintura"});
  for (const s of [1,-1]) pieza({nombre:"ojo del logo", tipo:"elipsoide", c:[s*10*k,-3*k,11], r:[4*k,5.5*k,3], color:"#2b1a12", material:"pintura"});
  pieza({nombre:"ala del sombrero", tipo:"tubo", puntos:[[-44*k,20*k,7,3],[-29*k,12*k,8,6*k],[0,10*k,9,7*k],[29*k,12*k,8,6*k],[44*k,20*k,7,3]], ...pintR});
  pieza({nombre:"copa del sombrero", tipo:"silueta", c:[0,13*k,6], puntos:[[-19*k,0],[-15*k,16*k],[-9*k,28*k],[0,31*k],[9*k,28*k],[15*k,16*k],[19*k,0]], grosor:11, abombado:.5, color:ROJO, material:"pintura", capas:[{tipo:"banda",color:AMAR,eje:"y",de:20*k,a:26*k}]});
});
const largoB = pd0 - x0 - 50, dB = (largoB - 24)/11;
pieza({nombre:"cuerda de banderines", tipo:"tubo", fusion:0, puntos:[[x0+42,yT-38,-(B+2),3],[x0+42+largoB*.3,yT-43,-(B+7),3],[x0+42+largoB*.7,yT-43,-(B+7),3],[x0+42+largoB,yT-38,-(B+2),3]], color:CREMA, material:"tela"});
for (let i = 0; i < 11; i++) pieza({nombre:"papel picado "+(i+1), tipo:"silueta", fusion:0, c:[x0+54+dB*(i+.5),yT-(i>1 && i<9 ? 43 : 41),-(B+6)], puntos:[[-dB*.42,0],[dB*.42,0],[dB*.42,-18],[dB*.21,-25],[0,-18],[-dB*.21,-25],[-dB*.42,-18]], agujeros:[[0,-9,3.6],[-dB*.24,-11,2.6],[dB*.24,-11,2.6]], grosor:4, rot:[azar(-5,5),0,0], color:["#ee4f8b",AMAR,"#ff7f3f","#8fd14f",CREMA][i%5], material:"tela"});
const xj = x0 + 34 + (xl - rl - x0 - 34)/2, aj = Math.min(42, (xl - rl - x0)/2 - 26);
if (aj > 18) {
  pieza({nombre:"rejilla de servicio", tipo:"caja", c:[xj,yl,-(B+1)], r:[aj,36,4], redondeo:3, ...acero});
  pieza({nombre:"lama de rejilla", tipo:"caja", c:[xj,yl-26,-(B+5)], r:[aj-6,3,4], rot:[-28,0,0], redondeo:2, repite:{n:6,paso:[0,10.4,0]}, ...hierro});
}
const xq = (xl + rl + pd0)/2, aq = Math.min(46, (pd0 - xl - rl)/2 - 14);
if (aq > 18) {
  pieza({nombre:"trampilla de gas", tipo:"caja", c:[xq,yl-4,-(B+1)], r:[aq,44,4], redondeo:3.5, ...pintT2});
  pieza({nombre:"cierre de trampilla", tipo:"cilindro", c:[xq+aq-11,yl-4,-(B+6)], r:[6,3,6], rot:[90,0,0], redondeo:2, ...cromo});
}

// ---------- 13. TRASERA ----------
for (const s of [1,-1]) {
  const n = s > 0 ? "puerta trasera derecha" : "puerta trasera izquierda", zc = s*(wP/2 + 1);
  movil(n, {pivote:[x0-4,yPt,s*wP], eje:"y", giro:s*110});
  grupo({c:[x0-4,yPt,0], movil:n}, () => {
    pieza({nombre:"hoja trasera", tipo:"caja", c:[0,0,zc], r:[6,hP,wP/2-1], redondeo:5, color:TURQ, material:"pintura", capas:[...franja(yPt),sucT,desT]});
    pieza({nombre:"cristal trasero", tipo:"caja", c:[-5,hP*.42,zc], r:[3.5,hP*.4,wP/2-24], redondeo:3, color:"#6fa3a6", material:"cristal"});
    pieza({nombre:"goma trasera", tipo:"tubo", curvo:false, cerrado:true, puntos:marco(wP/2-24,hP*.4,12).map(([u,v]) => [-7,hP*.42+v,zc+u,4.5]), ...goma});
    pieza({nombre:"bisagra trasera", tipo:"cilindro", c:[-4,-hP*.72,s*(wP-1)], r:[5.5,12,5.5], redondeo:2.5, repite:{n:3,paso:[0,hP*.72,0]}, ...cromo});
    pieza({nombre:"barra de cierre", tipo:"capsula", a:[-8.5,-hP+8,s*13], b:[-8.5,hP-8,s*13], ra:3.6, rb:3.6, ...acero});
    pieza({nombre:"manilla trasera", tipo:"capsula", a:[-13,-hP*.12,s*11], b:[-14,-hP*.12,s*42], ra:5, rb:3.6, ...cromo});
  });
  grupo({c:[x0,yb+60,s*(B-56)], rot:[0,-90,0]}, () => {
    pieza({nombre:"aro de piloto", tipo:"toro", c:[0,0,3], R:16, r:4, ...cromo});
    pieza({nombre:"piloto", tipo:"elipsoide", c:[0,0,2], r:[15,15,10], color:"#d81e1e", material:"cristal"});
    pieza({nombre:"intermitente trasero", tipo:"elipsoide", c:[0,29,1], r:[9,7,6], color:"#ff9a2e", material:"cristal"});
  });
}
pieza({nombre:"matrícula trasera", tipo:"caja", c:[x0-2,yb+62,0], r:[5,16,42], redondeo:3, ...pintC});
pieza({nombre:"luz de matrícula", tipo:"capsula", a:[x0-4,yb+84,-14], b:[x0-4,yb+84,14], ra:5, rb:5, ...cromo});
pieza({nombre:"paragolpes trasero", tipo:"tubo", ry:14, puntos:[[x0+34,yB,-(B+7),5],[x0,yB,-(B-2),5],[x0-18,yB,-(B-50),5],[x0-22,yB,0,5],[x0-18,yB,B-50,5],[x0,yB,B-2,5],[x0+34,yB,B+7,5]], ...cromo});
pieza({nombre:"soporte trasero", tipo:"caja", c:[x0+3,yB+2,B-100], r:[24,8,9], redondeo:2, espejoZ:true, ...hierro});

// ---------- 14. LETRERO DEL TECHO ----------
const sL = 178, xS = Math.max(xv + 8, x0 + sL + 74);
grupo({c:[xS,yT+94,0]}, () => {
  pieza({nombre:"poste del letrero", tipo:"cilindro", c:[-sL*.62,-76,0], r:[8,26,8], repite:{n:2,paso:[sL*1.24,0,0]}, ...hierro});
  pieza({nombre:"tirante del letrero", tipo:"capsula", a:[-sL*.62,-46,6], b:[-sL*.62,-82,58], ra:4, rb:4, repite:{n:2,paso:[sL*1.24,0,0]}, espejoZ:true, ...hierro});
  pieza({nombre:"tablero del letrero", tipo:"caja", c:[0,0,0], r:[sL,56,11], redondeo:10, ...pintR});
  pieza({nombre:"ribete del letrero", tipo:"tubo", curvo:false, cerrado:true, puntos:marco(sL-3,53,14).map(([u,v]) => [u,v,10,4.5]), espejoZ:true, color:AMAR, material:"pintura"});
  pieza({nombre:"bombilla del letrero", tipo:"elipsoide", c:[0,0,0], r:[5.2,5.2,5.2], repite:{n:40,camino:marco(sL-13,43,10).map(([u,v]) => [u,v,13]),cerrado:true}, espejoZ:true, color:"#ffe7a3", material:"cristal", luz:true});
  for (const g of [0,180]) grupo({c:[0,0,0], rot:[0,g,0]}, () => {
    rotulo("letra", 13, 37, 50, 59, 7.5, {rz:7, ...pintC});
    rotulo("neon", 21, 37, 50, 59, 3, {color:"#59f0e2", material:"cristal", luz:true});
  });
  pieza({nombre:"estrella del letrero", tipo:"silueta", c:[-sL+6,54,0], puntos:Array.from({length:10}, (_, i) => [(i%2 ? 13 : 30)*Math.cos(rad(90+36*i)), (i%2 ? 13 : 30)*Math.sin(rad(90+36*i))]), grosor:28, abombado:.3, rot:[0,0,12], color:AMAR, material:"pintura", capas:[{tipo:"desgaste",color:"#fff0b8",cantidad:.5}]});
});

// ---------- 15. TACO GIGANTE Y RESTO DEL TECHO ----------
const maiz = {color:"#f0b248", material:"piedra", capas:[{tipo:"manchas",color:"#c67d28",tam:16,cantidad:.35},{tipo:"desgaste",color:"#ffdc8f",cantidad:.5}]};
const zq = y => 14.5 + (y - 3)*.25;                            // cara de la tortilla inclinada
grupo({c:[Math.max(x1-64, xS+sL+84),yT+22,0], rot:[0,0,6]}, () => {
  pieza({nombre:"peana del taco", tipo:"caja", c:[0,-6,0], r:[46,9,24], redondeo:4, ...hierro});
  pieza({nombre:"doblez del taco", tipo:"elipsoide", c:[0,7,0], r:[72,12,17], ...maiz});
  for (const s of [1,-1]) grupo({c:[0,3,s*9], rot:[s*14,0,0]}, () =>
    pieza({nombre:"tortilla gigante", tipo:"silueta", puntos:media(76,74,22), z:0, grosor:9, abombado:.25, ...maiz}));
  pieza({nombre:"carne del taco", tipo:"silueta", puntos:media(70,72,18), z:0, grosor:26, abombado:.3, color:"#8b4422", material:"piedra", capas:[{tipo:"manchas",color:"#5d2811",tam:14,cantidad:.45}]});
  for (const s of [1,-1]) pieza({nombre:"lechuga gigante", tipo:"tubo", puntos:Array.from({length:25}, (_, i) => [rad(10+160*i/24), i%2 ? 1 : -1]).map(([a,o]) => [(74+o*3)*Math.cos(a), 5+(76+o*4)*Math.sin(a), s*(12+o*4), 6.5]), color:s > 0 ? "#79c043" : "#5ea336", material:"plastico"});
  for (let i = 0; i < 6; i++) pieza({nombre:"tomate "+(i+1), tipo:"elipsoide", c:[72*Math.cos(rad(28+i*25)),7+80*Math.sin(rad(28+i*25)),i%2 ? 5 : -5], r:[11,10,11], rot:[0,0,azar(-30,30)], color:"#e2402b", material:"plastico"});
  for (let i = 0; i < 8; i++) {
    const a = rad(22 + i*19 + azar(-4,4)), y = 4 + 78*Math.sin(a), b = Math.min(azar(16,28), y*.6);
    pieza({nombre:"queso "+(i+1), tipo:"tubo", puntos:[[68*Math.cos(a),y+5,8,3.2],[72*Math.cos(a),y,zq(y)-1,3.6],[70*Math.cos(a),y-b,zq(y-b),2.8]], espejoZ:i%2 === 0, color:"#ffd34d", material:"plastico"});
  }
});
pieza({nombre:"seta de ventilación", tipo:"torno", c:[x0+42,0,0], perfil:[[yT+8,17],[yT+26,17],[yT+27,28],[yT+33,31],[yT+42,24],[yT+49,8]], ...acero});
pieza({nombre:"chimenea", tipo:"torno", c:[xp,0,-(B-64)], curvo:false, perfil:[[yT+8,17],[yT+14,17],[yT+16,12],[yT+50,12],[yT+51,21],[yT+56,21],[yT+66,5]], ...acero});` },
{ nombre: "Dragón guardián", pedido: "un dragón rojo pequeño sentado sobre un montón de monedas de oro, con las alas medio abiertas", codigo: String.raw`modelo({nombre:"Dragón guardián del tesoro", alto:48});

// ===================== MEDIDAS =====================
const MR = medida("Ancho del montón", 880, 800, 1000) / 2;
const MH = medida("Altura del montón", 210, 170, 260);
const abre = medida("Apertura de las alas", 50, 25, 75);
const K = medida("Tamaño de la cabeza", 100, 88, 112) / 100;
const KC = medida("Largo de los cuernos", 100, 60, 145) / 100;
const G = medida("Barriga", 100, 90, 114) / 100;

// ===================== CUENTAS =====================
const rad = Math.PI / 180;
const sen = g => Math.sin(g * rad), cs = g => Math.cos(g * rad);
const mas = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const por = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const largo = a => Math.hypot(a[0], a[1], a[2]) || 1;
const uni = a => [a[0] / largo(a), a[1] / largo(a), a[2] / largo(a)];
// giro que lleva el eje x de una pieza a la dirección u y su eje y a la dirección v
const eulerN = (u, v, n) => Math.abs(n[0]) > .9999
  ? [Math.atan2(v[2], v[1]) / rad, n[0] > 0 ? 90 : -90, 0]
  : [Math.atan2(-n[1], n[2]) / rad, Math.asin(n[0]) / rad, Math.atan2(-v[0], u[0]) / rad];
const euler = (u, v) => eulerN(u, v, cruz(u, v));
// giro que hace mirar hacia n una pieza que mira a +z
const mira = n => [Math.atan2(-n[1], n[2]) / rad, Math.asin(Math.max(-1, Math.min(1, n[0]))) / rad, 0];
const lados = [1, -1];
const E = (...v) => v.map(n => n * K);

// forma del montón: altura y cuesta (en grados) a una distancia r del centro
const alturaM = r => MH * Math.pow(Math.max(0, 1 - (r / MR) * (r / MR)), 1.35);
const cuestaM = r => Math.atan((alturaM(r - 4) - alturaM(r + 4)) / 8) / rad;
const sup = (a, f, dy) => [MR * f * sen(a), alturaM(MR * f) + dy, MR * f * cs(a)];

// sitio donde se sienta el dragón y altura de las monedas vista desde él
const y0 = MH - 18, zS = -42;
const piso = (x, z) => alturaM(Math.hypot(x, z + zS)) - y0;

// ===================== ACABADOS =====================
const sombra = {tipo:"suciedad", color:"#560b0c", cantidad:.6};
const brilloRojo = {tipo:"desgaste", color:"#f2704e", cantidad:.35};
const piel = {color:"#c92a1f", material:"piel", capas:[
  {tipo:"lunares", color:"#a01a14", tam:24, ancho:.6, fuerza:.45},
  {tipo:"manchas", color:"#9c1914", tam:110, cantidad:.35, fuerza:.5}, sombra, brilloRojo]};
const cara = {color:"#c92a1f", material:"piel", capas:[
  {tipo:"lunares", color:"#a01a14", tam:22, ancho:.55, fuerza:.22}, sombra, brilloRojo]};
const oscura = {color:"#971a14", material:"piel", capas:[sombra, {tipo:"desgaste", color:"#d8492f", cantidad:.45}]};
const vientre = {material:"piel", capas:[
  {tipo:"suciedad", color:"#9a5520", cantidad:.65}, {tipo:"desgaste", color:"#fff2cc", cantidad:.45}]};
const cuerno = {color:"#efe1bd", material:"ceramica", capas:[
  {tipo:"suciedad", color:"#7a4c22", cantidad:.6}, {tipo:"desgaste", color:"#fffaf0", cantidad:.4}]};
const espina = {color:"#ef8d29", material:"piel", capas:[
  {tipo:"suciedad", color:"#8e2410", cantidad:.65}, {tipo:"desgaste", color:"#ffd58a", cantidad:.5}]};
const membrana = {color:"#de5d23", material:"cuero", capas:[
  {tipo:"manchas", color:"#b23a17", tam:60, cantidad:.3, fuerza:.5},
  {tipo:"suciedad", color:"#6a170d", cantidad:.6}, {tipo:"desgaste", color:"#ffc27a", cantidad:.35}]};
const oro = tono => ({color:["#e7ae2c", "#d99a20", "#f4c850", "#c88a1b", "#eebb3c"][tono % 5], material:"metal", capas:[
  {tipo:"suciedad", color:"#6a4208", cantidad:.65}, {tipo:"desgaste", color:"#ffe9a3", cantidad:.5}]});
// moneda tumbada: canto, borde levantado, fondo hundido y sello en el centro (16 de grueso)
const moneda = (R, tono, centro = 6) => ({tipo:"torno", curvo:false, hueco:true, perfil:[
  [8, R * .95], [5, R], [-5, R], [-8, R * .95], [-8, 0], [centro, 0], [centro, R * .32], [3, R * .4], [3, R * .74], [8, R * .82]], ...oro(tono)});

// púa: nace en o, se inclina hacia u y crece hacia v
const pua = (nombre, o, u, v, k) => grupo({c:o, rot:euler(u, v)}, () => pieza({nombre, tipo:"silueta",
  puntos:[[-.6, -.32], [-.52, .08], [-.26, .5], [.1, .88], [.58, 1.18], [.46, .78], [.44, .4], [.56, .06], [.6, -.32]].map(p => [p[0] * k, p[1] * k]),
  z:0, grosor:Math.max(5, k * .34), abombado:.9, fusion:0, ...espina}));

// ===================== DRAGÓN =====================
// torso sentado, con forma de pera, que sube hasta el cuello: [y, x, z, medio ancho, medio fondo]
const tor = [
  [-14, 0, -24, 98 * G, 90 * G],
  [35, 0, -14, 140 * G, 126 * G],
  [95, 0, -4, 150 * G, 138 * G],
  [160, 0, 2, 134 * G, 126 * G],
  [225, 0, 2, 106, 102],
  [285, 0, -6, 80, 82],
  [345, 0, -8, 65, 68],
  [405, 0, 0, 60, 63],
  [455, 0, 12, 56, 56]];
const tramo = y => tor.filter((t, i) => i > 0 && i < tor.length - 1 && t[0] <= y).length;
const entre = (a, b, y, k) => a[k] + (b[k] - a[k]) * Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])));
const val = (y, k) => entre(tor[tramo(y)], tor[tramo(y) + 1], y, k);
const frente = y => val(y, 2) + val(y, 4), espalda = y => val(y, 2) - val(y, 4);

// cola: sale por detrás y rodea el montón por la derecha hasta delante
const cola = [[0, 70, -70, 84], [2, 40, -140, 68]].concat(
  [[162, .585, 40, 52], [137, .72, 36, 44], [111, .8, 33, 38], [86, .845, 30, 32], [62, .865, 27, 27], [40, .87, 24, 22], [21, .865, 24, 16], [7, .85, 36, 9]]
    .map(([a, f, dy, r]) => [MR * f * sen(a), alturaM(MR * f) - y0 + dy, MR * f * cs(a) - zS, r]));

// las alas se abren un poco más girando en el hombro
const HX = 54, HY = 258, HZ = -72;
movil("ala derecha", {pivote:[HX, y0 + HY, zS + HZ], eje:"y", giro:-20});
movil("ala izquierda", {pivote:[-HX, y0 + HY, zS + HZ], eje:"y", giro:20});

const ala = s => {
  const mv = s > 0 ? "ala derecha" : "ala izquierda";
  const th = 62 - abre * .6, k = abre / 100;
  const M = [215, 318, 0];
  const P = (x, y, z) => [s * (HX + x * cs(th) + z * sen(th)), HY + y, HZ - x * sen(th) + z * cs(th)];
  const punto = (a, L, z, b, f) => P(
    M[0] + L * f * cs(a) - sen(a) * b * 4 * f * (1 - f),
    M[1] + L * f * sen(a) + cs(a) * b * 4 * f * (1 - f), z * f);
  const dedo = (a, L, z, b) => [0, .34, .68, 1].map(f => punto(a, L, z, b, f));
  const d1 = dedo(-80 + 128 * k, 245, 92, 22), d2 = dedo(-86 + 70 * k, 300, 40, 15), d3 = dedo(-92 + 24 * k, 345, 0, 10);
  const W = P(M[0], M[1], M[2]), S = P(0, 0, 0), B0 = P(16, -94, 0);
  // borde de la membrana, recogido hacia la muñeca entre dedo y dedo
  const onda = (A, B, h) => [.18, .36, .5, .64, .82].map(t =>
    mas(mas(A, menos(B, A), t), uni(menos(W, mas(A, menos(B, A), .5))), h * 4 * t * (1 - t)));
  // cada paño va en el plano exacto que forman la muñeca y sus dos dedos
  const panel = (A, B, borde, color) => {
    const u = uni(menos(A, W)), n = uni(cruz(u, menos(B, W))), v = cruz(n, u);
    grupo({c:W, rot:euler(u, v)}, () => pieza({nombre:"membrana del ala", tipo:"silueta",
      puntos:borde.map(p => [por(menos(p, W), u), por(menos(p, W), v)]), z:0, grosor:8, abombado:.15,
      movil:mv, fusion:0, color, material:"cuero", capas:[
        {tipo:"degradado", color:"#f5a03e", eje:"x", de:70, a:340},
        {tipo:"manchas", color:"#a83416", tam:75, cantidad:.3, fuerza:.45},
        {tipo:"suciedad", color:"#5b140c", cantidad:.6},
        {tipo:"desgaste", color:"#ffc977", cantidad:.35}]}));
  };
  panel(d1[3], d2[3], [W, d1[1], d1[2], d1[3], ...onda(d1[3], d2[3], 42), d2[3], d2[2], d2[1]], "#d24e1f");
  panel(d2[3], d3[3], [W, d2[1], d2[2], d2[3], ...onda(d2[3], d3[3], 44), d3[3], d3[2], d3[1]], "#da5822");
  panel(d3[3], B0, [W, d3[1], d3[2], d3[3], ...onda(d3[3], B0, 62), B0, S, P(84, 82, 0), P(130, 152, 0), P(178, 240, 0)], "#cc4a1e");
  pieza({nombre:"brazo del ala", tipo:"tubo", puntos:[[...S, 27], [...P(68, 22, 0), 24], [...P(126, 74, 0), 21], [...P(178, 194, 0), 16], [...W, 17]], movil:mv, ...piel, fusion:6});
  [d1, d2, d3].forEach(d => {
    const e = uni(menos(d[3], d[2]));
    pieza({nombre:"dedo del ala", tipo:"tubo", puntos:[[...d[0], 14], [...d[1], 10.5], [...d[2], 8], [...d[3], 5.5]], movil:mv, ...piel, fusion:5});
    pieza({nombre:"garra del ala", tipo:"tubo", puntos:[[...mas(d[3], e, -5), 7], [...mas(d[3], e, 14), 5.5], [...mas(d[3], e, 32), 2]], movil:mv, ...cuerno, fusion:0});
  });
  pieza({nombre:"espolón del ala", tipo:"tubo", puntos:[[...W, 15], [...P(212, 350, 6), 11], [...P(232, 384, 16), 2.5]], movil:mv, ...cuerno, fusion:0});
};

grupo({c:[0, y0, zS]}, () => {
  // ---------- cuerpo, patas y cola (todo fundido) ----------
  const cmu = [112 * G, 60, 30], rmu = [60, 82, 94], gmu = -16;
  pieza({nombre:"torso y cuello", tipo:"cuerpo", eje:"y", secciones:tor, cuadrado:.06, ...piel});
  pieza({nombre:"nacimiento del ala", tipo:"elipsoide", c:[HX, HY, HZ + 8], r:[36, 44, 30], espejo:true, ...piel, fusion:18});
  pieza({nombre:"cola", tipo:"tubo", puntos:cola, ...piel, fusion:24});
  pieza({nombre:"muslo", tipo:"elipsoide", c:cmu, r:rmu, rot:[gmu, 0, 0], espejo:true, ...piel, fusion:22});

  // pies apoyados en la cuesta de monedas
  const yT = piso(146, 96) + 26, yP = piso(164, 214) + 20;
  pieza({nombre:"pie", tipo:"tubo", puntos:[[136, 46, 66, 44], [147, yT + 10, 104, 37], [154, (yT + yP) / 2 + 11, 150, 36], [162, yP + 8, 194, 28]], espejo:true, ...piel, fusion:18});
  [-1, 0, 1].forEach(i => {
    pieza({nombre:"dedo del pie", tipo:"tubo", puntos:[[158 + i * 20, yP + 8, 186, 19], [165 + i * 32, yP + 6, 224, 17.5], [169 + i * 36, yP - 10, 250, 11]], espejo:true, ...piel, fusion:8});
    pieza({nombre:"garra del pie", tipo:"tubo", puntos:[[168 + i * 36, yP - 6, 243, 10.5], [172 + i * 39, yP - 14, 270, 8], [173 + i * 40, yP - 42, 290, 2.5]], espejo:true, ...cuerno, fusion:0});
  });

  // ---------- brazos que abrazan su moneda favorita ----------
  const yM = 202, alfa = Math.atan((frente(yM + 25) - frente(yM - 25)) / 50);
  const na = [0, -Math.sin(alfa), Math.cos(alfa)];
  const cM = mas([0, yM, frente(yM)], na, 18);
  const zM = y => cM[2] - (y - cM[1]) * na[1] / na[2];
  pieza({nombre:"brazo", tipo:"tubo", puntos:[[80, 268, 0, 40], [126, 240, 20, 37], [146, 204, 62, 32], [120, 184, zM(184) - 22, 27], [82, 190, zM(190) - 4, 24]], espejo:true, ...piel, fusion:16});
  pieza({nombre:"palma", tipo:"elipsoide", c:[66, 196, zM(196)], r:[22, 27, 21], espejo:true, ...piel, fusion:14});
  pieza({nombre:"pulgar", tipo:"tubo", puntos:[[66, 212, zM(212) - 2, 13], [57, 235, zM(235) - 2, 11], [43, 253, zM(253) - 2, 7.5]], espejo:true, ...piel, fusion:6});
  pieza({nombre:"uña del pulgar", tipo:"tubo", puntos:[[46, 250, zM(250) - 2, 6.5], [34, 260, zM(260), 5], [23, 262, zM(262) + 1, 2]], espejo:true, ...cuerno, fusion:0});
  [217, 197, 177].forEach(y => {
    pieza({nombre:"dedo de la mano", tipo:"tubo", puntos:[[64, y, zM(y) + 8, 11.5], [49, y + 2, zM(y) + 17, 10.5], [33, y + 1, zM(y) + 14, 7.5]], espejo:true, ...piel, fusion:5});
    pieza({nombre:"uña de la mano", tipo:"tubo", puntos:[[37, y + 1, zM(y) + 15, 6.5], [27, y, zM(y) + 15, 5], [19, y - 2, zM(y) + 11, 2]], espejo:true, ...cuerno, fusion:0});
  });
  grupo({c:cM, rot:[90 + alfa / rad, 0, 0]}, () => pieza({nombre:"moneda favorita", ...moneda(58, 2, 3), c:[0, 0, 0]}));
  grupo({c:cM, rot:[alfa / rad, 0, 0]}, () => pieza({nombre:"corona del sello", tipo:"silueta", puntos:[[-17, -15], [-21, 13], [-9, 3], [0, 21], [9, 3], [21, 13], [17, -15]], z:5.5, grosor:8, abombado:.3, ...oro(0)}));

  // ---------- vientre de placas ----------
  pieza({nombre:"vientre", tipo:"cuerpo", eje:"y", secciones:tor.slice(0, 8).map(t => [t[0], 0, t[2] + t[4] * .5, t[3] * .76, t[4] * .5 + 4]), color:"#e9bf78", ...vientre, fusion:2});
  for (let i = 0; i < 9; i++) {
    const y = 20 + i * 44, al = Math.atan((frente(y + 22) - frente(y - 22)) / 44), dz = val(y, 4) * .42;
    pieza({nombre:"placa del vientre", tipo:"elipsoide", c:[0, y + dz * Math.sin(al), frente(y) - dz * Math.cos(al)], r:[val(y, 3) * .71, 52 - i * 1.4, dz + 9], rot:[al / rad - 7, 0, 0], color:i % 2 ? "#f4d596" : "#efca86", ...vientre, fusion:0});
  }

  // ---------- escamas grandes en muslos y hombros ----------
  const giraX = v => [v[0], v[1] * cs(gmu) - v[2] * sen(gmu), v[1] * sen(gmu) + v[2] * cs(gmu)];
  [[58, 14], [88, 12], [118, 14], [72, 36], [104, 36], [88, 58]].forEach(([l, f], i) => {
    const d = [sen(l) * cs(f), sen(f), cs(l) * cs(f)];
    const lugar = mas(cmu, giraX([d[0] * rmu[0], d[1] * rmu[1], d[2] * rmu[2]]), 1);
    const normal = uni(giraX([d[0] / rmu[0], d[1] / rmu[1], d[2] / rmu[2]]));
    pieza({nombre:"escama del muslo", tipo:"elipsoide", c:lugar, r:[15 - i * .7, 17 - i * .7, 6], rot:mira(normal), espejo:true, ...oscura, fusion:0});
  });
  [[.88, .42, .22], [.94, .02, .34], [.8, .5, -.33]].forEach(d =>
    pieza({nombre:"escama del hombro", tipo:"elipsoide", c:mas([126, 240, 20], uni(d), 36), r:[12.5, 14.5, 6], rot:mira(uni(d)), espejo:true, ...oscura, fusion:0}));

  // ---------- púas del lomo y de la cola ----------
  [[372, 28], [318, 35], [262, 42], [205, 47], [150, 48], [100, 46]].forEach(([y, k]) => {
    const m = (espalda(y + 18) - espalda(y - 18)) / 36;
    pua("púa del lomo", [0, y, espalda(y) + 3], uni([0, -1, -m]), uni([0, m, -1]), k);
  });
  for (let i = 1; i < 9; i++) for (let m = 0; m < 2; m++) {
    if (m && i > 7) continue;
    const A = cola[i - 1], B = cola[i], C = cola[i + 1], D = cola[Math.min(9, i + 2)];
    const q = m ? [0, 1, 2, 3].map(j => (-A[j] + 9 * B[j] + 9 * C[j] - D[j]) / 16) : B;
    const u = uni(m ? menos(C, B) : menos(C, A)), fuera = uni([q[0], 0, q[2] + zS]), peso = i < 2 ? .8 : .35;
    const v0 = uni([fuera[0] * peso, 1, fuera[2] * peso]), v = uni(mas(v0, u, -por(u, v0)));
    pua("púa de la cola", mas(q, v, q[3] * .9), u, v, 40 - (i + m * .5) * 3.3);
  }
  // punta de flecha
  const fin = cola[9], uc = uni(menos(fin, cola[8])), fu = uni([fin[0], 0, fin[2] + zS]);
  const wc = uni(cruz(uni([fu[0] * .7, 1, fu[2] * .7]), uc));
  grupo({c:[fin[0], fin[1], fin[2]], rot:euler(uc, wc)}, () => {
    pieza({nombre:"punta de la cola", tipo:"silueta", puntos:[[-8, -7], [4, -12], [-4, -40], [22, -45], [56, -28], [96, 0], [56, 28], [22, 45], [-4, 40], [4, 12], [-8, 7]], z:0, grosor:17, abombado:.85, ...espina, fusion:0});
    pieza({nombre:"nervio de la punta", tipo:"tubo", puntos:[[-14, 0, 0, 9.5], [30, 0, 0, 11], [76, 0, 0, 5]], ...piel, fusion:4});
  });

  // ---------- cabeza ----------
  const globoZ = (x, y) => 35 * Math.sqrt(Math.max(.03, 1 - (x / 41) * (x / 41) - (y / 47) * (y / 47)));
  const sonrisa = [];
  for (let i = -6; i <= 6; i++) sonrisa.push([i * 19 * K, (-58 + i * i * 1.12) * K]);
  for (let i = 6; i >= -6; i--) sonrisa.push([i * 19 * K, (-72 + i * i * 1.37) * K]);
  const curvaCuerno = [[0, 0, 0, 27], [9, 26, -8, 24], [17, 52, -19, 25], [24, 78, -33, 20.5], [30, 102, -50, 21.5], [34, 124, -70, 16.5], [36, 143, -92, 17], [35, 158, -115, 11], [31, 170, -138, 3]];

  grupo({c:[0, 486, 26], rot:[3, -7, 5]}, () => {
    pieza({nombre:"cabeza", tipo:"cuerpo", eje:"z", cuadrado:.1, secciones:[
      E(-120, 0, 8, 46, 46), E(-88, 0, 12, 96, 90), E(-35, 0, 16, 130, 118), E(20, 0, 8, 134, 114), E(65, 0, -12, 116, 92),
      E(100, 0, -32, 92, 66), E(135, 0, -40, 80, 54), E(165, 0, -42, 68, 46), E(188, 0, -44, 46, 32)], ...cara, fusion:20});
    pieza({nombre:"barbilla", tipo:"elipsoide", c:E(0, -82, 146), r:E(50, 22, 38), ...cara, fusion:14});
    lados.forEach(s => {
      pieza({nombre:"mejilla", tipo:"elipsoide", c:E(s * 90, -36, 42), r:E(44, 40, 44), ...cara, fusion:24});
      pieza({nombre:"aleta de la nariz", tipo:"elipsoide", c:E(s * 28, -6, 166), r:E(17, 13, 17), ...cara, fusion:10});
      pieza({nombre:"ceja", tipo:"tubo", puntos:[E(s * 36, 77, 68, 8), E(s * 72, 95, 37, 12), E(s * 108, 78, 20, 6)], ...oscura, fusion:5});
      pieza({nombre:"raíz del cuerno", tipo:"elipsoide", c:E(s * 56, 104, -46), r:E(35, 18, 34), ...oscura, fusion:8});
    });
    // boca entreabierta y sonriente, y orificios de la nariz
    pieza({nombre:"boca", tipo:"silueta", puntos:sonrisa, z:148 * K, grosor:140 * K, resta:true, color:"#5e1113", material:"piel"});
    lados.forEach(s => pieza({nombre:"orificio de la nariz", tipo:"elipsoide", c:E(s * 32, -3, 182), r:E(6.5, 5.5, 8), resta:true, color:"#3c0a0b", material:"piel"}));
    pieza({nombre:"lengua", tipo:"elipsoide", c:E(0, -71, 146), r:E(31, 7, 36), color:"#e8706c", material:"piel", fusion:0});
    pieza({nombre:"cuernecillo de la nariz", tipo:"tubo", puntos:[E(0, 6, 140, 15), E(0, 30, 147, 10.5), E(0, 53, 160, 2.5)], ...cuerno, fusion:0});
    // escudos del puente de la nariz
    [[62, 78, .606, .796, 19], [34, 100, .729, .685, 17], [21, 121, .868, .496, 14]].forEach(([y, z, ny, nz, a]) =>
      pieza({nombre:"escama del hocico", tipo:"elipsoide", c:E(0, y, z), r:E(a, 12, 6), rot:mira([0, ny, nz]), ...oscura, fusion:0}));

    lados.forEach(s => {
      pieza({nombre:"colmillo", tipo:"tubo", puntos:[E(s * 38, -50, 179, 7.5), E(s * 39, -66, 185, 6), E(s * 38, -82, 183, 2)], ...cuerno, fusion:0});

      // ojo: globo, borde del iris, iris, pupila, brillos y párpados; el iris va corrido hacia la nariz para que mire al frente
      grupo({c:E(s * 74, 26, 66), rot:[-5, s * 15, 0]}, () => {
        pieza({nombre:"globo del ojo", tipo:"elipsoide", c:[0, 0, 0], r:E(41, 47, 35), color:"#fbf4e0", material:"ceramica", fusion:0});
        pieza({nombre:"borde del iris", tipo:"elipsoide", c:E(-3.5 * s, -1, 13.8), r:E(34, 40, 22.5), color:"#0b5b46", material:"ceramica", fusion:0});
        pieza({nombre:"iris", tipo:"elipsoide", c:E(-3.5 * s, -1, 14.8), r:E(31, 37, 23.5), color:"#58e0aa", material:"ceramica", capas:[
          {tipo:"degradado", color:"#139a70", eje:"y", de:-24 * K, a:28 * K}], fusion:0});
        pieza({nombre:"pupila", tipo:"elipsoide", c:E(-5 * s, 0, 26.2), r:E(15.5, 27, 16), color:"#11100f", material:"ceramica", fusion:0});
        pieza({nombre:"brillo del ojo", tipo:"elipsoide", c:E(-5 * s - 8, 15, 35.5), r:E(8.5, 10.5, 6), color:"#ffffff", material:"ceramica", fusion:0});
        pieza({nombre:"brillo pequeño", tipo:"elipsoide", c:E(-5 * s + 9, -15, 34.2), r:E(4.5, 5.5, 5), color:"#d9fff0", material:"ceramica", fusion:0});
        pieza({nombre:"párpado de arriba", tipo:"tubo", puntos:[4, 34, 62, 90, 118, 146, 176].map(t => E(39 * cs(t), 8 + 32 * sen(t), globoZ(39 * cs(t), 8 + 32 * sen(t)), 7 + 5 * sen(t))), ...oscura, fusion:3});
        pieza({nombre:"párpado de abajo", tipo:"tubo", puntos:[200, 235, 270, 305, 340].map(t => E(39 * cs(t), -4 + 36 * sen(t), globoZ(39 * cs(t), -4 + 36 * sen(t)), 5.5)), ...cara, fusion:3});
      });

      // oreja de aleta con tres varillas
      grupo({c:E(s * 122, 24, -38), rot:[0, s * 20, s * 12]}, () => {
        pieza({nombre:"oreja", tipo:"silueta", puntos:[[-8, 24], [20, 42], [52, 68], [86, 86], [82, 58], [114, 46], [98, 24], [118, -2], [88, -8], [72, -34], [36, -28], [-6, -24]].map(p => [s * p[0] * K, p[1] * K]), z:0, grosor:8 * K, abombado:.3, ...membrana, fusion:0});
        [[86, 86], [114, 46], [118, -2]].forEach(p =>
          pieza({nombre:"varilla de la oreja", tipo:"tubo", puntos:[E(-4 * s, 2, 0, 11), E(s * p[0] * .5, p[1] * .5 + 4, 2, 7.5), E(s * p[0] * .97, p[1] * .97, 0, 3)], ...cara, fusion:4}));
      });

      // cuernos con anillos (el radio sube y baja) y espinas de la quijada
      pieza({nombre:"cuerno", tipo:"tubo", puntos:curvaCuerno.map(([x, y, z, r]) => E(s * (56 + x * KC), 100 + y * KC, -46 + z * KC, r)), color:"#f0e2be", material:"ceramica", capas:[
        {tipo:"degradado", color:"#7d4a22", eje:"y", de:125 * K, a:(100 + 175 * KC) * K},
        {tipo:"suciedad", color:"#6b3f1c", cantidad:.75}, {tipo:"desgaste", color:"#fffaf0", cantidad:.45}], fusion:0});
      pieza({nombre:"espina de la quijada", tipo:"tubo", puntos:[E(s * 108, -30, -10, 14), E(s * 136, -40, -30, 9.5), E(s * 157, -42, -54, 2.5)], ...cuerno, fusion:0});
      pieza({nombre:"espina pequeña de la quijada", tipo:"tubo", puntos:[E(s * 96, -62, -6, 12), E(s * 119, -78, -24, 8), E(s * 135, -86, -45, 2.5)], ...cuerno, fusion:0});
    });

    // cresta: [z, y, pendiente, tamaño]
    [[36, 109, -.93, 22], [-8, 129, -.22, 30], [-56, 121, .6, 34], [-98, 87, 1.5, 32]].forEach(([z, y, m, k]) =>
      pua("púa de la cresta", E(0, y - 2, z), uni([0, -m, -1]), uni([0, 1, -m]), k * K));
  });

  // ---------- alas medio abiertas ----------
  ala(1);
  ala(-1);
});

// ===================== TESORO =====================
pieza({nombre:"montón de oro", tipo:"torno", c:[0, 0, 0], perfil:[[0, MR * .985]].concat(
  [.93, .84, .72, .58, .42, .24].map(t => [alturaM(MR * t) - 9, MR * t]), [[MH - 9, MR * .06]]), color:"#b67a17", material:"metal", capas:[
  {tipo:"lunares", color:"#e0a62e", tam:44, ancho:.7, fuerza:.7}, {tipo:"manchas", color:"#7d4d0c", tam:60, cantidad:.45, fuerza:.7}, {tipo:"suciedad", color:"#4f3006", cantidad:.8}]});

// capa de monedas que tapa toda la cuesta: varios anillos cruzados, cada uno con su inclinación
[[.965, 13, 3], [.835, 11, 3], [.7, 10, 3], [.565, 9, 3], [.43, 8, 2], [.3, 6, 1]].forEach(([t, n, veces], j) => {
  for (let i = 0; i < veces; i++) {
    const R = azar(44, 50), r = MR * t + azar(-12, 12), ix = cuestaM(r) * .9 + azar(-12, 12), iz = azar(-13, 13);
    const y = Math.max(alturaM(r) + azar(2, 9), R * sen(Math.hypot(ix, iz)) + 9);
    grupo({c:[0, y, 0], rot:[0, (i + azar(-.25, .25)) * 360 / n / veces, 0]}, () =>
      pieza({nombre:"monedas del montón", ...moneda(R, i * 2 + j), c:[0, 0, r], rot:[ix, 0, iz], radial:{n:n + i % 2, eje:"y", c:[0, 0]}}));
  }
});

// sitio de las joyas y del collar: ahí no caen monedas sueltas
const joyas = [[14, .57, 27, "#2459dd", 24, -14], [68, .64, 25, "#8b42d6", 34, 16], [-116, .84, 26, "#2459dd", 40, 12]];
const esmeraldas = [[-5, .71, 28, -12], [168, .88, 38, 15]];
const hilo = [[-16, .82], [-26, .89], [-38, .91], [-49, .86], [-59, .77], [-65, .66]].map(([a, f]) => sup(a, f, 23));
const reservado = hilo.concat(joyas.map(p => sup(p[0], p[1], 0)), esmeraldas.map(p => sup(p[0], p[1], 0)));

// monedas sueltas, todas distintas; dejan libres también los pies y el final de la cola
for (let i = 0; i < 62; i++) {
  const a = i * 137.5 + azar(-18, 18), t = Math.sqrt(azar(.18, .95)), r = MR * t, R = azar(42, 52);
  const x = r * sen(a), z = r * cs(a), ang = ((a % 360) + 360) % 360, bajo = t > .78;
  const ix = cuestaM(r) + azar(-24, bajo ? 5 : 22), iz = bajo ? azar(-13, 13) : azar(-26, 26), alza = azar(10, 17);
  if (Math.abs(x) > 85 && Math.abs(x) < 238 && z > 15 && z < 282) continue;
  if (ang < 78 && t > .75) continue;
  if (reservado.some(p => Math.hypot(x - p[0], z - p[2]) < 56)) continue;
  grupo({c:[x, Math.max(alturaM(r) + alza, R * sen(Math.hypot(ix, iz)) + 9), z], rot:[0, a, 0]}, () =>
    pieza({nombre:"moneda suelta", ...moneda(R, i), c:[0, 0, 0], rot:[ix, 0, iz]}));
}

// monedas clavadas de canto
[[-84, .9, 72, 14], [-21, .7, 64, -20], [128, .92, 76, 10], [205, .72, 70, -14], [-138, .86, 64, 18]].forEach(([a, f, ix, iz], i) =>
  grupo({c:sup(a, f, 26), rot:[0, a + azar(-30, 30), 0]}, () =>
    pieza({nombre:"moneda de canto", ...moneda(47, i + 2), c:[0, 0, 0], rot:[ix, 0, iz]})));

// monedas que han rodado hasta el suelo
[-76, -56, -9, 12, 34, 80, 103, 131, 160, 193, 228, 262].forEach((a, i) => {
  const R = azar(42, 50), f = azar(1.04, 1.1), ix = azar(-7, 7);
  grupo({c:[MR * f * sen(a), 10 + R * Math.abs(sen(ix)), MR * f * cs(a)], rot:[0, a, 0]}, () =>
    pieza({nombre:"moneda del suelo", ...moneda(R, i * 3 + 1), c:[0, 0, 0], rot:[ix, 0, 0]}));
});

// dos pilas torcidas al pie del montón
[[-33, 1.07, 6], [57, 1.08, 4]].forEach(([a, f, n]) => {
  for (let i = 0; i < n; i++)
    grupo({c:[MR * f * sen(a) + azar(-5, 5), 10 + i * 14, MR * f * cs(a) + azar(-5, 5)], rot:[0, azar(0, 90), 0]}, () =>
      pieza({nombre:"moneda de la pila", ...moneda(47, i * 2 + n), c:[0, 0, 0]}));
});

// copa medio enterrada en el lado izquierdo
grupo({c:[-MR * .64, alturaM(MR * .64) - 40, -18], rot:[66, 0, 41]}, () => {
  pieza({nombre:"copa", tipo:"torno", c:[0, 0, 0], hueco:true, curvo:false, perfil:[
    [156, 50], [140, 52], [120, 51], [104, 46], [92, 36], [82, 20], [74, 11], [62, 9], [54, 15], [46, 15], [38, 9], [18, 11], [9, 30], [4, 38], [0, 38], [0, 0],
    [88, 0], [94, 22], [106, 37], [122, 44], [156, 44]], ...oro(2)});
  pieza({nombre:"filete de la copa", tipo:"toro", c:[0, 142, 0], R:52, r:4.5, rot:[90, 0, 0], ...oro(1)});
  pieza({nombre:"piedra de la copa", tipo:"elipsoide", c:[50, 122, 0], r:[7, 10, 9], radial:{n:7, eje:"y", c:[0, 0]}, color:"#1fae74", material:"cristal", fusion:0});
});

// collar de perlas
pieza({nombre:"hilo del collar", tipo:"tubo", puntos:hilo.map(p => [p[0], p[1], p[2], 3]), color:"#caa04a", material:"metal"});
pieza({nombre:"perla", tipo:"elipsoide", c:[0, 0, 0], r:[11.5, 11.5, 11.5], repite:{n:Math.round(MR * .043), camino:hilo}, color:"#f6eee2", material:"ceramica", capas:[{tipo:"suciedad", color:"#b99a86", cantidad:.5}]});

// piedras preciosas talladas
joyas.forEach(([a, f, R, color, ix, iz]) =>
  grupo({c:sup(a, f, 23), rot:[0, a, 0]}, () =>
    pieza({nombre:"piedra redonda", tipo:"torno", c:[0, 0, 0], curvo:false, perfil:[[-R * .8, R * .08], [0, R], [R * .22, R], [R * .55, R * .58]], rot:[ix, 0, iz], color, material:"cristal", capas:[{tipo:"desgaste", color:"#dfe6ff", cantidad:.55}]})));
esmeraldas.forEach(([a, f, ix, iz]) =>
  grupo({c:sup(a, f, 24), rot:[0, a + 25, 0]}, () => grupo({c:[0, 0, 0], rot:[ix, 0, iz]}, () => {
    pieza({nombre:"esmeralda", tipo:"caja", c:[0, 0, 0], r:[31, 11, 23], redondeo:4, color:"#0f9560", material:"cristal", capas:[{tipo:"desgaste", color:"#b8ffe0", cantidad:.55}]});
    pieza({nombre:"tabla de la esmeralda", tipo:"caja", c:[0, 4, 0], r:[22, 14, 14.5], redondeo:4, color:"#23bd80", material:"cristal", capas:[{tipo:"desgaste", color:"#d8fff0", cantidad:.6}]});
  })));` }
];
if (typeof module !== "undefined") module.exports = EJEMPLOS_TEXTO;
