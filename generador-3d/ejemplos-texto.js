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
{ nombre: "Casa seta", pedido: "una casita dentro de una seta gigante, con puerta redonda, ventanas con luz, chimenea, escalera, farolillo y un cartel que pone TIENDA", codigo: `modelo({nombre:"Tienda en una seta gigante", alto:600});

// ───────── MEDIDAS ─────────
const alto = medida("Altura del tallo", 540, 480, 620);
const Rt = medida("Grosor del tallo", 215, 190, 245);
const Rs = medida("Ancho del sombrero", 420, 370, 480);
const Hs = medida("Altura del sombrero", 320, 240, 390);
const tamPuerta = medida("Tamaño de la puerta", 86, 70, 96);
const Hc = medida("Altura de la chimenea", 140, 90, 220);

// ───────── AYUDAS ─────────
const rad = g => g*Math.PI/180;
const polar = (az, r) => [Math.sin(rad(az))*r, Math.cos(rad(az))*r];   // [x,z]: 0 delante, 90 derecha
const arco = (a0, a1, n, r, y, g) => Array.from({length:n}, (_, i) => {
  const [x, z] = polar(a0 + (a1-a0)*i/(n-1), r);
  return g ? [x,y,z,g] : [x,y,z];
});
const radioEn = (perfil, y) => {
  for (let i = 1; i < perfil.length; i++) {
    const [y0,r0] = perfil[i-1], [y1,r1] = perfil[i];
    if (y <= y1) return r0 + (r1-r0)*Math.max(0, (y-y0)/(y1-y0));
  }
  return perfil[perfil.length-1][1];
};
const alturaEn = (perfil, r) => {
  for (let i = perfil.length-1; i > 0; i--) {
    const [y0,r0] = perfil[i-1], [y1,r1] = perfil[i];
    if (r <= r0) return y1 + (y0-y1)*(r-r1)/(r0-r1);
  }
  return 0;
};
const tono = (hex, d) => "#" + [1,3,5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i,i+2),16)+d))).toString(16).padStart(2,"0")).join("");
const elige = lista => lista[Math.min(lista.length-1, Math.floor(azar(0, lista.length)))];

// ───────── PROPORCIONES ─────────
const Y0 = 44, nE = 4, hE = alto*.035, fE = 40;            // césped y escalones
const yR = Y0 + 8 + hE*(nE+1);                              // rellano y suelo de la tienda
const Rp = Math.min(tamPuerta, (alto-yR-210)/2);            // radio de la puerta
const yP = yR + 8 + Rp;                                     // centro de la puerta
const perfT = [[Y0-10,Rt*1.36],[Y0+26,Rt*1.22],[Y0+95,Rt*1.08],[Y0+190,Rt],[alto*.72,Rt*.95],[alto*.88,Rt*.9],[alto+70,Rt*.86]];
const rT = y => radioEn(perfT, y);
const Rg = Rt*1.36, Rb = Math.max(Rs*1.1, Rt+285);          // pie del tallo e isla
const zP = rT(yP) + 8, zDel = zP + 13;                      // plano de la puerta y frente del marco
const zA = Math.sqrt((Rt*.95)**2 - (Rp+42)**2) - 8;         // hasta dónde se hunde el marco
const xE = Rp + 52, zR1 = zP + 66;                          // medio ancho de la escalera y borde del rellano
const yW = Math.min(yR+150, alto-238), yT = alto - 60;      // ventanas y techo de la tienda

// ───────── MATERIALES ─────────
const crema = "#efdfbd", rojo = "#c8321f", turquesa = "#2c8583", nogal = "#7b4c2a", roble = "#a66f3e";
const grises = ["#a59e8f","#8e877a","#b3ac9b","#978d7c","#a09684"];
const verdes = ["#6ba347","#86b950","#558a3b","#9bc95f"];
const huella = 36; // fondo de cada peldaño: la escalera acaba antes del borde de la isla
const mad = (color, mas = []) => ({color, material:"madera", capas:[{tipo:"suciedad",color:"#3a2412",cantidad:.42},{tipo:"desgaste",color:"#e0b27c",cantidad:.4}, ...mas]});
const pied = (color, mas = []) => ({color, material:"piedra", capas:[{tipo:"suciedad",color:"#6a6150",cantidad:.32},{tipo:"desgaste",color:"#ddd6c4",cantidad:.3}, ...mas]});
const hierro = {color:"#3b3d42", material:"metal", capas:[{tipo:"desgaste",color:"#8d9097",cantidad:.45},{tipo:"manchas",color:"#6a3f26",tam:14,cantidad:.25}]};
const laton = {color:"#c08f3c", material:"metal", capas:[{tipo:"suciedad",color:"#4a3312",cantidad:.6},{tipo:"desgaste",color:"#f3d890",cantidad:.5}]};
const lumbre = {color:"#ffb63c", luz:true};
const gorro = {color:rojo, material:"pintura", capas:[{tipo:"suciedad",color:"#5a100b",cantidad:.5},{tipo:"desgaste",color:"#ea6a4a",cantidad:.3}]};
const pinta = {color:"#f7ecd6", material:"pintura", capas:[{tipo:"suciedad",color:"#b99a6c",cantidad:.5}]};

// ───────── ISLA ─────────
pieza({nombre:"asiento de la isla", tipo:"cilindro", c:[0,9,0], r:[Rb*.88,9,Rb*.88], redondeo:4, ...pied("#5d4028")});
pieza({nombre:"tierra", tipo:"torno", c:[0,0,0], perfil:[[11,Rb*.86],[17,Rb*.94],[28,Rb*.975],[Y0-6,Rb*.97],[Y0-2,Rb*.9]], color:"#7d5535", material:"piedra", relieve:{tipo:"roca",tam:52,alto:11},
  capas:[{tipo:"degradado",color:"#4f3420",eje:"y",de:36,a:8},{tipo:"manchas",color:"#9a6e45",tam:46,cantidad:.4},{tipo:"suciedad",color:"#2e1d10",cantidad:.7}]});
pieza({nombre:"césped", tipo:"torno", c:[0,0,0], perfil:[[Y0-14,Rb*.965],[Y0-8,Rb],[Y0+1,Rb*.995],[Y0+7,Rb*.94],[Y0+9,Rb*.6],[Y0+10,3]], color:"#5f8d3b", material:"piedra", relieve:{tipo:"bultos",tam:170,alto:5},
  capas:[{tipo:"manchas",color:"#7ba648",tam:170,cantidad:.35,fuerza:.7},{tipo:"manchas",color:"#4f7a33",tam:80,cantidad:.22,fuerza:.55},{tipo:"suciedad",color:"#3d5f28",cantidad:.3}]});
// Piedras que asoman por todo el canto de la isla
pieza({nombre:"piedra del canto", tipo:"elipsoide", c:[0,0,3], r:[24,12,18], color:grises[0], material:"piedra", capas:[{tipo:"suciedad",color:"#5a4f3f",cantidad:.4}], relieve:{tipo:"roca",tam:18,alto:3},
  esparce:{sobre:"tierra", n:46, lado:[0,1,0], abre:140, zona:[-Rb*1.2,20,-Rb*1.2,Rb*1.2,Y0-12,Rb*1.2], giro:12, varia:[.6,1.3], tonos:grises}});

// ───────── TALLO: raíces, habitación y vano ─────────
pieza({nombre:"tallo", tipo:"torno", c:[0,0,0], perfil:perfT, color:crema, material:"cuero", fusion:22, relieve:{tipo:"corteza",eje:"y",tam:54,alto:5},
  capas:[{tipo:"degradado",color:"#b48a58",eje:"y",de:Y0+170,a:Y0},{tipo:"degradado",color:"#cfae7c",eje:"y",de:alto*.7,a:alto+10},{tipo:"manchas",color:"#e3cfa4",tam:130,cantidad:.3},{tipo:"suciedad",color:"#a07c4a",cantidad:.4}]});
// Las raíces nacen arriba, como nervios del tallo, y se abren al llegar al suelo
[72, 100, 130, 176, 236, 270, 302].forEach((az, i) => {
  const a = az + azar(-4,4), p = (r, y, g, d) => { const [x,z] = polar(a+d, r); return [x,y,z,g]; };
  pieza({nombre:"raíz "+(i+1), tipo:"tubo", puntos:[p(rT(Y0+205)-11,Y0+205,8,-4), p(rT(Y0+125)-7,Y0+125,16,-1), p(rT(Y0+72)-5,Y0+72,24,1), p(Rg*.93,Y0+34,25,2), p(Rg*1.13,Y0+12,16,5), p(Rg*1.3,Y0,8,azar(-4,10))],
    color:tono(crema,azar(-14,0)), material:"cuero", fusion:24, con:["tallo"], relieve:{tipo:"corteza",eje:"y",tam:30,alto:3}, capas:[{tipo:"degradado",color:"#b48a58",eje:"y",de:Y0+170,a:Y0},{tipo:"suciedad",color:"#7d5c34",cantidad:.5}]});
});
pieza({nombre:"hueco de la habitación", tipo:"cilindro", c:[0,(yR+yT)/2,0], r:[Rt*.76,(yT-yR)/2,Rt*.76], redondeo:20, color:"#f2d29a", material:"madera", resta:true, con:["tallo"]});
pieza({nombre:"hueco de la puerta", tipo:"cilindro", c:[0,yP,Rt*.95], r:[Rp+3,Rt*.42,Rp+3], rot:[90,0,0], color:"#dfb67e", material:"madera", resta:true, con:["tallo"]});
// Almohadillas de musgo apretadas, entre raíz y raíz
[118, 153, 194, -76].forEach((az, i) => {
  const [x,z] = polar(az, 1);
  pieza({nombre:"musgo del pie "+(i+1), tipo:"elipsoide", c:[0,0,1], r:[16,12,8], color:verdes[2], material:"tela", esparce:{sobre:"tallo", n:22, lado:[x,.5,z], abre:24, zona:[-Rg,Y0,-Rg,Rg,Y0+54,Rg], giro:90, varia:[.6,1.35], tonos:["#5d8a3a","#74a046","#4d7a33"]}});
});

// Puertecita del ratón, al pie del costado derecho, entre dos raíces
{
  const rr = 21, posada = {desde:[Rb*1.1,Y0+36,polar(86,rT(Y0+36))[1]], sobre:"tallo"}, [x,z] = polar(86, rT(Y0+14)+17);
  pieza({nombre:"puertecita del ratón", tipo:"cilindro", c:[0,0,2], r:[rr,5,rr], rot:[90,0,0], redondeo:1.5, ...mad("#b8452e", [{tipo:"rayas",color:"#5a1d12",eje:"x",tam:10.5,ancho:.14}]), ...posada});
  pieza({nombre:"marco del ratón", tipo:"toro", c:[0,0,4], R:rr+2, r:5.5, ...mad(nogal), ...posada});
  pieza({nombre:"ventanuco del ratón", tipo:"elipsoide", c:[0,7,6.5], r:[6,6,3], ...lumbre, ...posada});
  pieza({nombre:"pomo del ratón", tipo:"elipsoide", c:[11.5,-3,9], r:[3,3,3], ...laton, ...posada});
  pieza({nombre:"seta sobre la puertecita", tipo:"torno", c:[0,rr+4,3], aplasta:.7, perfil:[[-3,22],[1,26],[7,22],[13,12],[16,1.5]], ...gorro, ...posada});
  pieza({nombre:"escaloncito del ratón", tipo:"caja", c:[x,Y0+10,z], r:[15,6,20], redondeo:5, ...pied(grises[2]), relieve:{tipo:"roca",tam:14,alto:1.6}});
}

// Falda plisada bajo el sombrero: hace de porche natural
const yV = alto - 142, rV = rT(yV), nF = 28, aF = Math.PI*(rV+27)/nF;
pieza({nombre:"falda de la seta", tipo:"torno", c:[0,yV,0], perfil:[[0,rV+19],[6,rV+24],[22,rV+14],[40,rV+3],[52,rV-7]], color:"#e8d3a6", material:"cuero", capas:[{tipo:"suciedad",color:"#8a6840",cantidad:.4}]});
pieza({nombre:"pliegue de la falda", tipo:"cuerpo", eje:"y", cuadrado:.15, secciones:[[yV-9,0,rV+26,aF*.34,3],[yV-6,0,rV+27,aF*.7,6.5],[yV+2,0,rV+28,aF,9.5],[yV+16,0,rV+21,aF*1.03,10],[yV+35,0,rV+6,aF*.96,8],[yV+56,0,rV-12,aF*.86,5]],
  radial:{n:nF,eje:"y",c:[0,0]}, color:"#f8eed6", material:"cuero", capas:[{tipo:"degradado",color:"#d9bb89",eje:"y",de:yV+14,a:yV+54},{tipo:"suciedad",color:"#b08a55",cantidad:.4}]});
// Nervios finos en el cuello, entre la falda y el sombrero
pieza({nombre:"estría del cuello", tipo:"tubo", puntos:[[0,yV+40,rT(yV+40)-1,6],[0,alto-70,rT(alto-70)-1,5.2],[0,alto-14,rT(alto-14)-1,4.4]], radial:{n:40,eje:"y",c:[0,0]}, color:"#eedcb6", material:"cuero", capas:[{tipo:"suciedad",color:"#a07c4a",cantidad:.45}]});
// Guirnalda de luces colgada de la falda
grupo({rot:[0,12,0]}, () => {
  const rB = rV + 26;
  pieza({nombre:"cable de la guirnalda", tipo:"tubo", puntos:[0,6,12,18,24].map(d => { const [x,z] = polar(d, rB); return [x,yV-9-6*Math.sin(d*Math.PI/24),z,2.6]; }), radial:{n:15,eje:"y",c:[0,0]}, color:"#4a3a2c", material:"goma"});
  pieza({nombre:"casquillo de la guirnalda", tipo:"cilindro", c:[0,yV-8.5,rB], r:[3.8,5.5,3.8], redondeo:1, radial:{n:15,eje:"y",c:[0,0]}, ...laton});
  pieza({nombre:"bombilla de la guirnalda", tipo:"elipsoide", c:[0,yV-19.5,rB], r:[7.5,9,7.5], radial:{n:15,eje:"y",c:[0,0]}, ...lumbre});
});

// ───────── DENTRO DE LA TIENDA (se ve al abrir la puerta) ─────────
pieza({nombre:"tarima de la tienda", tipo:"cilindro", c:[0,yR-1,0], r:[Rt*.775,4,Rt*.775], ...mad(roble, [{tipo:"rayas",color:"#4b2c16",eje:"x",tam:30,ancho:.08}])});
grupo({c:[0,yR+2,-Rt*.16]}, () => {
  pieza({nombre:"mostrador", tipo:"caja", c:[0,33,0], r:[72,34,20], redondeo:4, ...mad(nogal)});
  pieza({nombre:"listón del mostrador", tipo:"caja", c:[-56,33,21], r:[9,27,3], redondeo:2, repite:{n:5,paso:[28,0,0]}, ...mad(turquesa)});
  pieza({nombre:"tablero del mostrador", tipo:"caja", c:[0,70,2], r:[82,5,27], redondeo:4, ...mad("#c08a52")});
  pieza({nombre:"campanilla del mostrador", tipo:"torno", c:[46,74,8], perfil:[[-1,12],[2,12],[9,8],[13,3],[18,2.5]], ...laton});
  pieza({nombre:"vela del mostrador", tipo:"torno", c:[66,74,-12], perfil:[[-1,11],[2,11],[4,6],[20,5.5],[23,2]], espejo:true, color:"#f6ead0", material:"ceramica"});
  pieza({nombre:"llama de la vela", tipo:"torno", c:[66,96,-12], perfil:[[-1,2.5],[5,6],[12,4],[20,1]], espejo:true, color:"#ffb33a", luz:true});
});
for (let n = 0; n < 2; n++) {
  const y = yR + 98 + n*50;
  pieza({nombre:"estante "+(n+1), tipo:"caja", c:[0,y,-Rt*.6], r:[Rt*.4,4,22], redondeo:2, ...mad(roble)});
  for (let i = 0; i < 4; i++) pieza({nombre:"tarro "+(n*4+i+1), tipo:"torno", c:[(i-1.5)*Rt*.18,y+3,-Rt*.56], perfil:[[0,10],[3,12],[18,12],[23,8],[27,9.5],[31,9]],
    color:elige(["#c8513a","#e0a63a","#3f8f8a","#7a9b45","#d9c7a0"]), material:"ceramica"});
}
const yL = Math.min(yP+Rp*.7, yT-50);
pieza({nombre:"cordón de la lámpara", tipo:"tubo", puntos:[[0,yT+6,20,3],[0,(yT+yL)/2,20,3],[0,yL+12,20,3]], ...hierro});
pieza({nombre:"lámpara de dentro", tipo:"elipsoide", c:[0,yL,20], r:[15,17,15], ...lumbre});
// Pared izquierda: es la que asoma al abrir la puerta
grupo({c:[-Rt*.6,yR+2,-Rt*.04], rot:[0,90,0]}, () => {
  const an = Rt*.27;
  pieza({nombre:"costado de la estantería", tipo:"caja", c:[an,60,0], r:[3.5,62,13], redondeo:2, espejo:true, ...mad(nogal)});
  pieza({nombre:"balda de la estantería", tipo:"caja", c:[0,22,0], r:[an,3,12.5], redondeo:1.5, repite:{n:3,paso:[0,38,0]}, ...mad(roble)});
  [["tarro de miel","#e2a233"],["frasco turquesa","#3aa69b"],["tarro de mermelada","#c23a2c"]].forEach(([nombre,color], f) => {
    pieza({nombre, tipo:"torno", c:[-an*.66,24+f*38,0], perfil:[[0,8.5],[3,10.5],[15,10.5],[20,6.5],[23,8.5],[28,8]], repite:{n:4,paso:[an*.44,0,0]}, color, material:"ceramica"});
  });
});
pieza({nombre:"saco de harina", tipo:"torno", c:[-Rt*.34,yR+2,Rt*.38], perfil:[[0,21],[8,27],[24,27],[38,19],[46,9],[50,9],[57,15],[59,11]], repite:{n:2,paso:[-Rt*.08,0,-Rt*.25]}, color:"#d8c096", material:"tela", capas:[{tipo:"suciedad",color:"#7a5a34",cantidad:.5}]});
pieza({nombre:"cordel del saco", tipo:"toro", c:[-Rt*.34,yR+50,Rt*.38], R:9.5, r:2.2, rot:[90,0,0], repite:{n:2,paso:[-Rt*.08,0,-Rt*.25]}, color:"#8a5a2c", material:"tela"});
pieza({nombre:"alfombra de la tienda", tipo:"cilindro", c:[12,yR+4,Rt*.3], r:[48,2.6,36], redondeo:1.5, color:"#b23a2a", material:"tela", capas:[{tipo:"rayas",color:"#e9bd62",eje:"x",tam:24,ancho:.25},{tipo:"suciedad",color:"#4a1a12",cantidad:.4}]});

// ───────── PORTAL DE PIEDRA ─────────
pieza({nombre:"argamasa del arco", tipo:"aro", c:[0,yP,(zA+zDel-9)/2], R:Rp+37, r:Rp+11, grosor:zDel-9-zA, ...pied("#756e62")});
const nD = 20, Rd = Rp + 27;
for (let k = 0; k < nD; k++) {
  const a = k*360/nD, clave = k === 0, R = Rd + (clave ? 5 : 0);
  if (yP + Math.cos(rad(a))*Rd < yR-4) continue;
  const fuera = zDel + (clave ? 9 : azar(-3,4));
  pieza({nombre:clave ? "piedra clave" : "dovela "+k, tipo:"caja", c:[Math.sin(rad(a))*R, yP+Math.cos(rad(a))*R, (zA+fuera)/2], r:[Math.PI*Rd/nD*(clave ? 1.15 : .93), clave ? 19 : 14+azar(-1,2), (fuera-zA)/2],
    redondeo:5, rot:[0,0,-a], ...pied(elige(grises)), relieve:{tipo:"roca",tam:20,alto:2}});
}
pieza({nombre:"marco redondo", tipo:"aro", c:[0,yP,(zA+zDel)/2], R:Rp+15, r:Rp+1.5, grosor:zDel-zA, ...mad(nogal)});

// ───────── PUERTA REDONDA (se abre hacia fuera) ─────────
movil("puerta", {pivote:[-Rp,yP,zP], eje:"y", giro:-85});
grupo({c:[0,yP,zP], movil:"puerta"}, () => {
  const R1 = Rp - 2, ancho = 2*R1/7, media = x => Math.sqrt(Math.max(0, R1*R1-x*x));
  pieza({nombre:"fondo de la puerta", tipo:"cilindro", c:[0,0,-6], r:[Rp-1.5,5,Rp-1.5], rot:[90,0,0], ...mad("#9a6a40", [{tipo:"rayas",color:"#3b2413",eje:"x",tam:2*Rp/7,ancho:.07}])});
  pieza({nombre:"tornapunta de detrás", tipo:"caja", c:[0,0,-12], r:[Rp*.6,7,2.6], redondeo:1.5, rot:[0,0,37], ...mad(tono(nogal,18))});
  pieza({nombre:"pestillo de detrás", tipo:"caja", c:[Rp*.68,-3,-12], r:[12,6,3], redondeo:1.5, ...hierro});
  pieza({nombre:"pomo de dentro", tipo:"torno", c:[Rp*.66,-3,-13], rot:[-90,0,0], perfil:[[0,8],[3,8],[6,4],[10,8],[16,9],[21,5],[22,1]], ...laton});
  for (let i = 0; i < 7; i++) {
    const a = -R1 + i*ancho + 1.3, xs = [0,1,2,3].map(j => a + (ancho-2.6)*j/3);
    pieza({nombre:"tablón de la puerta "+(i+1), tipo:"silueta", c:[0,0,3], puntos:[...xs.map(x => [x,-media(x)]), ...xs.slice().reverse().map(x => [x,media(x)])], grosor:i%2 ? 11.5 : 9.5, ...mad(tono(turquesa,azar(-16,14)))});
  }
  pieza({nombre:"cerco de la puerta", tipo:"aro", c:[0,0,6], R:Rp-1, r:Rp-11, grosor:12, ...mad(tono(turquesa,-34))});
  for (const s of [-1, 1]) {
    const L = Rp*1.1;
    pieza({nombre:s > 0 ? "bisagra de arriba" : "bisagra de abajo", tipo:"silueta", c:[-Rp*.86,s*Rp*.5,11], puntos:[[0,-6],[L*.7,-4.5],[L*.78,-11],[L,0],[L*.78,11],[L*.7,4.5],[0,6]], grosor:6, ...hierro});
    pieza({nombre:s > 0 ? "clavo de bisagra de arriba" : "clavo de bisagra de abajo", tipo:"elipsoide", c:[-Rp*.74,s*Rp*.5,14], r:[3.6,3.6,3], repite:{n:3,paso:[Rp*.3,0,0]}, ...laton});
  }
  pieza({nombre:"luz de la mirilla", tipo:"cilindro", c:[0,0,7], r:[Rp*.26,4,Rp*.26], rot:[90,0,0], ...lumbre});
  pieza({nombre:"aro de la mirilla", tipo:"toro", c:[0,0,10], R:Rp*.27, r:5, ...laton});
  pieza({nombre:"cruceta de la mirilla", tipo:"caja", c:[0,0,11], r:[2.4,Rp*.26,2.6], radial:{n:2,eje:"z",c:[0,0],arco:180}, ...laton});
  pieza({nombre:"pomo", tipo:"torno", c:[Rp*.68,-3,7], rot:[90,0,0], perfil:[[0,12],[3,12],[5,5],[11,4.5],[15,9],[21,10.5],[26,7],[28,1.5]], ...laton, detalle:2});
  pieza({nombre:"travesaño de detrás", tipo:"caja", c:[0,-Rp*.45,-13], r:[Rp*.76,8,4], redondeo:2, repite:{n:2,paso:[0,Rp*.9,0]}, ...mad(nogal)});
});

// ───────── ESCALERA DE PIEDRA ─────────
for (let i = 0; i <= nE; i++) {
  const top = yR - i*hE, ancho = xE + i*5, fondo = i ? huella/2 : (zR1-zP+34)/2, z = i ? zR1+(i-.5)*huella : zR1-fondo;
  pieza({nombre:i ? "bloque del escalón "+i : "bloque del rellano", tipo:"caja", c:[0,(top-10+Y0-4)/2,z-3], r:[ancho-7,(top-6-Y0)/2,fondo+2], redondeo:4, ...pied(tono(grises[1],azar(-14,4))), relieve:{tipo:"roca",tam:34,alto:4}});
  pieza({nombre:i ? "peldaño "+i : "losa del rellano", tipo:"caja", c:[azar(-3,3),top-6.5,z+2], r:[ancho,6.5,fondo+5], redondeo:5, rot:[0,azar(-1.3,1.3),0], ...pied(elige(grises),[{tipo:"manchas",color:"#7d8f58",tam:38,cantidad:.25}]), relieve:{tipo:"roca",tam:46,alto:1.6}});
}
pieza({nombre:"losa de entrada", tipo:"caja", c:[6,Y0+7,zR1+nE*huella+16], r:[74,6,15], redondeo:6, rot:[0,-2,0], ...pied(grises[2]), relieve:{tipo:"roca",tam:40,alto:2}});
pieza({nombre:"felpudo", tipo:"caja", c:[0,yR+1.5,zP+40], r:[46,3.5,17], redondeo:3, color:"#b9833f", material:"tela", capas:[{tipo:"rayas",color:"#8f2f22",eje:"x",tam:23,ancho:.3},{tipo:"suciedad",color:"#3b2814",cantidad:.5}]});

// Barandilla de ramas, igual a los dos lados
const xB = xE - 12, pie = i => [xB+i*4, yR-i*hE, i ? zR1+(i-.5)*huella : zR1-14];
const pasamanos = (h, g) => [[xB,yR+h,Math.sqrt(rT(yR+h)**2-xB*xB)-8,g], ...[0,2,4].map(i => { const [x,y,z] = pie(i); return [x,y+h,z,g]; })];
grupo({espejo:true}, () => {
  for (let i = 0; i <= nE; i++) {
    const [x,y,z] = pie(i), gordo = i%2 === 0, h = gordo ? 98 : 84;
    pieza({nombre:gordo ? "poste de la barandilla "+i : "balaustre "+i, tipo:"tubo", puntos:[[x,y-8,z,gordo?9.5:5.5],[x+azar(-2.5,2.5),y+h*.5,z+azar(-2,2),gordo?7.5:4.5],[x,y+h,z,gordo?8:4.5]], ...mad(tono(nogal,azar(-8,16))), relieve:{tipo:"corteza",eje:"y",tam:12,alto:1.6}});
    if (gordo && i < nE) pieza({nombre:"bola del poste "+i, tipo:"elipsoide", c:[x,y+h+8,z], r:[11,10,11], ...mad(roble)});
  }
  const [x,y,z] = pie(nE);
  pieza({nombre:"pasamanos", tipo:"tubo", puntos:[...pasamanos(84,7),[x+2,y+72,z+17,6]], ...mad(roble)});
  pieza({nombre:"barra baja", tipo:"tubo", puntos:pasamanos(42,4.5), ...mad(nogal)});
  pieza({nombre:"seta del poste", tipo:"torno", c:[x,y+96,z], perfil:[[-3,18],[2,24],[10,22],[19,14],[25,6],[26,1.5]], ...gorro});
  pieza({nombre:"pintas de la seta del poste", tipo:"elipsoide", c:[0,0,0], r:[4.2,4,2], ...pinta, esparce:{sobre:"seta del poste", n:9, lado:[0,1,0], abre:75, varia:[.7,1.3]}});
});

// ───────── VENTANAS CON LUZ ─────────
const ventana = (nom, az, r, flores) => grupo({c:[0,yW,0], rot:[0,az,0]}, () => {
  const R = rT(yW), zb = Math.sqrt(R*R-(r+14)**2) - 8;
  pieza({nombre:"luz de la ventana "+nom, tipo:"cilindro", c:[0,0,(zb+R+4)/2], r:[r+2,(R+4-zb)/2,r+2], rot:[90,0,0], ...lumbre});
  pieza({nombre:"marco de la ventana "+nom, tipo:"aro", c:[0,0,(zb+R+12)/2], R:r+13, r:r-1, grosor:R+12-zb, ...mad(nogal)});
  pieza({nombre:"moldura de la ventana "+nom, tipo:"toro", c:[0,0,R+11], R:r+6, r:6, ...mad(roble)});
  pieza({nombre:"parteluz vertical "+nom, tipo:"caja", c:[0,0,R+6.5], r:[3.5,r+2,5], redondeo:1.5, ...mad(nogal)});
  pieza({nombre:"parteluz horizontal "+nom, tipo:"caja", c:[0,0,R+5], r:[r+2,3.5,4], redondeo:1.5, ...mad(nogal)});
  pieza({nombre:"visera "+nom, tipo:"torno", c:[0,r+13,R-6], aplasta:.55, perfil:[[-4,r+20],[2,r+25],[12,r+17],[22,r*.75],[28,r*.3],[30,2]], ...gorro});
  pieza({nombre:"pintas de la visera "+nom, tipo:"elipsoide", c:[0,0,0], r:[7,6.5,2.6], ...pinta, esparce:{sobre:"visera "+nom, n:14, lado:[0,.6,1], abre:65, varia:[.6,1.3]}});
  if (!flores) {
    pieza({nombre:"alféizar "+nom, tipo:"caja", c:[0,-r-16,R+7], r:[r+18,5,17], redondeo:3, ...mad(roble)});
    pieza({nombre:"ménsula "+nom, tipo:"cuerpo", eje:"y", cuadrado:.7, secciones:[[-r-42,r*.6,R+1,4,5],[-r-30,r*.6,R+5,5,9],[-r-18,r*.6,R+8,6,13]], espejo:true, ...mad(nogal)});
    return;
  }
  pieza({nombre:"jardinera "+nom, tipo:"caja", c:[0,-r-29,R+14], r:[r+8,13,17], redondeo:3, ...mad(turquesa, [{tipo:"linea",color:"#f0d9a0",grueso:2.5,cerrado:true,curvo:false,puntos:[[-r-1,-7],[r+1,-7],[r+1,7],[-r-1,7]],lado:1}])});
  pieza({nombre:"mantillo "+nom, tipo:"caja", c:[0,-r-18,R+15], r:[r+3,4,12], redondeo:2, color:"#3d2817", material:"piedra"});
  pieza({nombre:"hojas de la jardinera "+nom, tipo:"elipsoide", c:[0,0,8], r:[4.5,2.2,12], color:verdes[0], material:"tela", esparce:{sobre:"mantillo "+nom, n:26, lado:[0,1,0], abre:40, giro:180, varia:[.7,1.3], tonos:verdes}});
  for (let j = 0; j < 4; j++) {
    const x = (j-1.5)*r*.52, y = -r+azar(-5,5), z = R+21+azar(-3,4), col = elige(["#f2b632","#f4efe6","#e06a8c","#8d6fc4"]);
    pieza({nombre:\`tallito \${nom} \${j+1}\`, tipo:"tubo", puntos:[[x,-r-17,R+15,2.2],[x+1,(y-r-17)/2,R+17,2],[x,y,z-1,2]], color:verdes[2], material:"tela"});
    grupo({c:[x,y,z], rot:[-22,azar(-20,20),0]}, () => {
      pieza({nombre:\`pétalos \${nom} \${j+1}\`, tipo:"elipsoide", c:[5.5,0,0], r:[5.4,3.7,2], radial:{n:5,eje:"z",c:[0,0]}, color:col, material:"tela"});
      pieza({nombre:\`botón de flor \${nom} \${j+1}\`, tipo:"elipsoide", c:[0,0,1.5], r:[3.6,3.6,3], color:"#a8641f", material:"tela"});
    });
  }
});
ventana("derecha", 64, 43, true);
ventana("izquierda", -64, 43, true);
ventana("de atrás", 180, 40, false);

// Cortinas recogidas a los lados de cada ventana
[["derecha",64,43],["izquierda",-64,43],["de atrás",180,40]].forEach(([nom,az,r]) => {
  grupo({c:[0,yW,0], rot:[0,az,0]}, () => {
    pieza({nombre:"cortina "+nom, tipo:"silueta", c:[0,0,rT(yW)+4.6], puntos:[[-1,r*.97],[-r*.42,r*.87],[-r*.76,r*.6],[-r*.95,r*.2],[-r*.95,-r*.2],[-r*.72,-r*.1],[-r*.5,r*.2],[-r*.24,r*.42],[-1,r*.5]], grosor:4, espejo:true, color:"#dd6f57", material:"tela", capas:[{tipo:"suciedad",color:"#8a3324",cantidad:.45}]});
  });
});

// ───────── HONGOS DE REPISA que trepan por el costado liso ─────────
[[107,-66,42],[120,-26,34],[109,12,27],[123,40,20]].forEach(([az,dy,R], i) => {
  const y = yW + dy, [x,z] = polar(az, rT(y)-R*.12);
  grupo({c:[x,y,z], rot:[0,az,0]}, () => {
    pieza({nombre:"hongo de repisa "+(i+1), tipo:"torno", c:[0,0,0], aplasta:.85, perfil:[[-R*.17,R*.5],[-R*.11,R*.88],[0,R],[R*.09,R*.95],[R*.2,R*.7],[R*.27,R*.38],[R*.3,1]], color:"#dd8a3e", material:"cuero",
      capas:[{tipo:"degradado",color:"#8f4a1e",eje:"y",de:R*.1,a:R*.28},{tipo:"banda",color:"#f8e7c2",eje:"y",de:-R*.2,a:R*.04},{tipo:"suciedad",color:"#6b3c18",cantidad:.4}]});
  });
});

// ───────── ESCALERA DE MANO apoyada detrás, para cepillar el sombrero ─────────
grupo({rot:[0,157,0]}, () => {
  const y0 = Y0 + 2, y1 = yV - 20, r0 = Rg + 28, r1 = rT(y1) + 2;
  pieza({nombre:"larguero de la escalera de mano", tipo:"tubo", puntos:[[27,y0,r0,6],[24,(y0+y1)/2,(r0+r1)/2,5.6],[21,y1,r1,5]], espejo:true, ...mad(roble)});
  pieza({nombre:"travesaño de la escalera de mano", tipo:"cilindro", c:[0,y0+(y1-y0)*.1,r0+(r1-r0)*.1], r:[3.8,23,3.8], rot:[0,0,90], repite:{n:9,paso:[0,(y1-y0)*.1,(r1-r0)*.1]}, ...mad(nogal)});
});

// ───────── FAROLILLO junto a la puerta ─────────
grupo({rot:[0,38,0]}, () => {
  const yF = alto - 170, z0 = rT(yF) - 4, zL = z0 + 83;
  pieza({nombre:"placa del farolillo", tipo:"caja", c:[0,yF-16,z0+5], r:[9,27,6], redondeo:3, ...hierro});
  pieza({nombre:"tornillo de la placa", tipo:"tornillo", c:[0,yF-35,z0+10], r:5, alto:4, repite:{n:2,paso:[0,38,0]}, ...laton});
  pieza({nombre:"brazo del farolillo", tipo:"tubo", puntos:[[0,yF-28,z0+8,4.5],[0,yF-10,z0+32,4.5],[0,yF+3,z0+56,4.5],[0,yF+2,z0+72,4],[0,yF-6,zL,3.6],[0,yF+3,zL+9,3.2]], ...hierro});
  pieza({nombre:"voluta del brazo", tipo:"tubo", puntos:[[0,yF-2,z0+8,3.6],[0,yF+4,z0+20,3.6],[0,yF-3,z0+30,3.2],[0,yF-10,z0+24,3]], ...hierro});
  pieza({nombre:"anilla del farolillo", tipo:"toro", c:[0,yF-15,zL], R:8, r:2.8, ...laton});
  grupo({c:[0,yF-24,zL]}, () => {
    pieza({nombre:"tejadillo del farolillo", tipo:"torno", c:[0,0,0], curvo:false, perfil:[[-27,26],[-24,30],[-21,30],[-12,19],[-4,9],[0,7],[4,3]], ...laton});
    pieza({nombre:"cristal del farolillo", tipo:"torno", c:[0,0,0], perfil:[[-77,15],[-52,21],[-24,20]], color:"#ffe6b0", material:"cristal", transparente:true});
    pieza({nombre:"llama del farolillo", tipo:"torno", c:[0,0,0], perfil:[[-76,5],[-64,10],[-52,7],[-38,2]], color:"#ffae36", luz:true});
    pieza({nombre:"varilla del farolillo", tipo:"tubo", puntos:[[17,-78,0,2.6],[22.5,-52,0,2.6],[21.5,-22,0,2.6]], radial:{n:6,eje:"y",c:[0,0]}, ...laton});
    pieza({nombre:"aro del farolillo", tipo:"toro", c:[0,-52,0], R:22, r:2.6, rot:[90,0,0], ...laton});
    pieza({nombre:"base del farolillo", tipo:"torno", c:[0,0,0], curvo:false, perfil:[[-92,4],[-88,13],[-82,20],[-75,20],[-73,17]], ...laton});
    pieza({nombre:"borla del farolillo", tipo:"elipsoide", c:[0,-96,0], r:[4.5,7,4.5], color:rojo, material:"tela"});
  });
});

// ───────── SOMBRERO, un poco ladeado ─────────
const perfS = [[-.13,.9],[-.1,.965],[-.03,1],[.1,.995],[.28,.95],[.47,.862],[.65,.725],[.8,.555],[.91,.365],[.975,.18],[1,.006]].map(([u,v]) => [u*Hs,v*Rs]);
const yB = -.13*Hs, Rh = Rs*.88, Hh = Hs*.26, bajo = x => yB + Hh*Math.sqrt(Math.max(0, 1-(x/Rh)**2));
grupo({c:[0,alto,0], rot:[-4,0,-3]}, () => {
  // Margen estriado de la amanita: 64 vetas finas que suben desde el borde, cada una de un largo
  const vetas = [];
  for (let i = 0; i <= 20; i++) vetas.push(polar(i*18, Rs*1.2));
  vetas.push(polar(360, Rs*.985));
  for (let i = 63; i >= 0; i--) {
    const a = (i+.5)*5.625 + 1.4*Math.sin(i*5.1), k = .93 - .21*((i*29)%13)/12;
    vetas.push(polar(a+.75, Rs*.985), polar(a, Rs*k), polar(a-.75, Rs*.985));
  }
  vetas.push(polar(0, Rs*.985));
  pieza({nombre:"sombrero", tipo:"torno", c:[0,0,0], perfil:perfS, color:rojo, material:"pintura", relieve:{tipo:"bultos",tam:420,alto:8},
    capas:[{tipo:"manchas",color:"#d8452c",tam:230,cantidad:.4,fuerza:.3},{tipo:"degradado",color:"#8e1b13",eje:"y",de:Hs*.42,a:-Hs*.1,fuerza:.8,rug:.55},{tipo:"degradado",color:"#e2502f",eje:"y",de:Hs*.55,a:Hs,fuerza:.7,rug:.42},
      {tipo:"dibujo",color:"#7d150f",eje:"y",curvo:false,fuerza:.45,puntos:vetas},{tipo:"suciedad",color:"#4a0d09",cantidad:.45}]});
  pieza({nombre:"hueco del sombrero", tipo:"elipsoide", c:[0,yB,0], r:[Rh,Hh,Rh], color:"#e3c795", material:"madera", resta:true, con:["sombrero"]});
  pieza({nombre:"labio del sombrero", tipo:"toro", c:[0,-.115*Hs,0], R:Rs*.915, r:8, rot:[90,0,0], color:"#f3dfb8", material:"madera", capas:[{tipo:"suciedad",color:"#9a7444",cantidad:.5}]});
  const lamina = (x0, x1, hondo) => {
    const xs = [0,1,2,3,4,5].map(i => x0 + (x1-x0)*i/5);
    return [...xs.map(x => [x,bajo(x)+5]), ...xs.map((x,i) => [x,bajo(x)-hondo[i]]).reverse()];
  };
  pieza({nombre:"laminilla larga", tipo:"silueta", z:0, puntos:lamina(Rt*.8,Rh*.985,[34,35,31,25,16,6]), grosor:4.5, radial:{n:46,eje:"y",c:[0,0]}, color:"#f1dcb2", material:"madera", capas:[{tipo:"suciedad",color:"#94703f",cantidad:.6}]});
  grupo({rot:[0,180/46,0]}, () => {
    pieza({nombre:"laminilla corta", tipo:"silueta", z:0, puntos:lamina(Rh*.66,Rh*.985,[3,14,18,17,12,6]), grosor:4, radial:{n:46,eje:"y",c:[0,0]}, color:"#e6cb98", material:"madera"});
  });
  // lunares grandes puestos a mano (ángulo, distancia, tamaño) y pequeños esparcidos
  [[-31,.8,50],[31,.74,44],[-14,.48,40],[61,.87,40],[-68,.68,54],[46,.42,32],[98,.8,48],[138,.64,50],[170,.86,46],[-150,.72,52],[-110,.86,44],[-98,.4,38],[10,.16,44],[-168,.38,36]].forEach(([az,v,s], i) => {
    const [x,z] = polar(az, v*Rs);
    pieza({nombre:"lunar grande "+(i+1), tipo:"elipsoide", c:[0,0,-7], r:[s,s*(.84+.07*(i%3)),24], desde:[x,Hs+260,z], sobre:"sombrero", color:"#fbf1de", material:"cuero", relieve:{tipo:"bultos",tam:s*.62,alto:s*.13}, detalle:2, capas:[{tipo:"suciedad",color:"#cfa877",cantidad:.45}]});
  });
  pieza({nombre:"lunar mediano", tipo:"elipsoide", c:[0,0,-4], r:[24,21,16], ...pinta, material:"cuero", relieve:{tipo:"bultos",tam:15,alto:3}, detalle:2, esparce:{sobre:"sombrero", n:11, lado:[0,1,0], abre:88, giro:90, varia:[.7,1.25]}});
  pieza({nombre:"lunar pequeño", tipo:"elipsoide", c:[0,0,-2], r:[12,11,9], ...pinta, material:"cuero", relieve:{tipo:"bultos",tam:9,alto:1.6}, detalle:2, esparce:{sobre:"sombrero", n:26, lado:[0,1,0], abre:84, giro:90, varia:[.55,1.3]}});

  // Buhardilla
  const rL = 29, yD = .36*Hs, zD = radioEn(perfS, yD-49) + 2;
  pieza({nombre:"maceta de la buhardilla", tipo:"torno", c:[38,yD-46,zD+10], perfil:[[0,7],[11,9.5],[12,11],[17,11],[18,8]], color:"#b9633b", material:"ceramica", capas:[{tipo:"suciedad",color:"#5a2a16",cantidad:.5}]});
  pieza({nombre:"mata de la maceta", tipo:"elipsoide", c:[38,yD-20,zD+10], r:[13,11,12], color:verdes[0], material:"tela", relieve:{tipo:"bultos",tam:9,alto:3}});
  pieza({nombre:"flor de la maceta", tipo:"elipsoide", c:[0,0,1], r:[4,4,2.6], color:"#f2b632", material:"tela", esparce:{sobre:"mata de la maceta", n:10, lado:[0,.5,1], abre:80, varia:[.8,1.2], tonos:["#f2b632","#f4efe6"]}});
  pieza({nombre:"cuerpo de la buhardilla", tipo:"silueta", c:[0,yD,zD-80], puntos:[[-46,-46],[46,-46],[46,30],[0,76],[-46,30]], curvo:false, grosor:160, ...mad(crema, [{tipo:"rayas",color:"#b0905f",eje:"y",tam:15,ancho:.1}])});
  pieza({nombre:"alféizar de la buhardilla", tipo:"caja", c:[0,yD-49,zD-4], r:[54,5,27], redondeo:3, ...mad(roble)});
  pieza({nombre:"luz de la buhardilla", tipo:"cilindro", c:[0,yD,zD-2], r:[rL,5,rL], rot:[90,0,0], ...lumbre});
  pieza({nombre:"marco de la buhardilla", tipo:"aro", c:[0,yD,zD+2], R:rL+14, r:rL-2, grosor:15, ...mad(nogal)});
  pieza({nombre:"parteluz de la buhardilla", tipo:"caja", c:[0,yD,zD+4.5], r:[3.2,rL,4], redondeo:1.5, ...mad(nogal)});
  pieza({nombre:"travesaño de la buhardilla", tipo:"caja", c:[0,yD,zD+3.5], r:[rL,3.2,3.5], redondeo:1.5, ...mad(nogal)});
  // Tejadillo a dos aguas: cuatro hiladas de tejas montadas unas sobre otras
  for (let j = 0; j < 4; j++) for (const p of [0, 1]) {
    const t = (j+.5)/4;
    pieza({nombre:\`teja de la buhardilla \${j+1}\${p ? "b" : "a"}\`, tipo:"caja", c:[64*(1-t),yD+14+64*t,zD+2.7-p*28], r:[14.4,3.2,13.4], redondeo:2.2, rot:[0,0,-39], repite:{n:3,paso:[0,0,-56]}, espejo:true, ...mad(tono(turquesa,azar(-22,18)))});
  }
  pieza({nombre:"cumbrera de la buhardilla", tipo:"cilindro", c:[0,yD+79,zD-66], r:[8,88,6.5], rot:[90,0,0], redondeo:3, ...mad(tono(turquesa,-34))});
  pieza({nombre:"remate de la cumbrera", tipo:"elipsoide", c:[0,yD+80,zD+23], r:[8.5,8.5,8], ...laton});
  pieza({nombre:"tabla del hastial", tipo:"caja", c:[27,yD+41,zD+6.5], r:[46,5,8], redondeo:2, rot:[0,0,-45], espejo:true, ...mad(nogal)});

  // Chimenea de piedra, algo torcida
  const rC = .437*Rs, yC = alturaEn(perfS, rC+44) - 10, H = alturaEn(perfS, rC) + Hc - yC, filas = Math.max(4, Math.round(H/27)), hF = H/filas;
  pieza({nombre:"musgo de la chimenea", tipo:"elipsoide", c:[0,0,1], r:[22,17,8], color:verdes[2], material:"tela", esparce:{sobre:"sombrero", n:34, lado:[0,1,0], abre:80, zona:[.42*Rs-66,-300,-.12*Rs-66,.42*Rs+66,2000,-.12*Rs+66], giro:90, varia:[.6,1.3], tonos:["#5d8a3a","#74a046","#4d7a33"]}});
  grupo({c:[.42*Rs,yC,-.12*Rs], rot:[2,18,5]}, () => {
    pieza({nombre:"núcleo de la chimenea", tipo:"caja", c:[0,H/2,0], r:[31,H/2,31], redondeo:3, ...pied("#6d655a")});
    pieza({nombre:"zócalo de la chimenea", tipo:"caja", c:[0,14,0], r:[45,30,45], redondeo:6, ...pied(tono(grises[1],-6)), relieve:{tipo:"roca",tam:28,alto:3}});
    for (let f = 0; f < filas; f++) {
      const w = azar(11,19), s = f%2 ? 1 : -1, y = hF*(f+.5);
      grupo({radial:{n:4,eje:"y"}}, () => {
        pieza({nombre:\`piedra de chimenea \${f+1}a\`, tipo:"caja", c:[s*(w-36),y,28+azar(0,2.5)], r:[w-1,hF/2-1.2,8.5], redondeo:4, ...pied(elige(grises)), relieve:{tipo:"roca",tam:16,alto:1.8}});
        pieza({nombre:\`piedra de chimenea \${f+1}b\`, tipo:"caja", c:[s*(w-5),y,28+azar(0,2.5)], r:[30-w,hF/2-1.2,8.5], redondeo:4, ...pied(elige(grises)), relieve:{tipo:"roca",tam:16,alto:1.8}});
      });
    }
    pieza({nombre:"corona de la chimenea", tipo:"caja", c:[0,H+5,0], r:[46,8,46], redondeo:5, ...pied(grises[2]), relieve:{tipo:"roca",tam:26,alto:2}});
    pieza({nombre:"remate de la chimenea", tipo:"caja", c:[0,H+16,0], r:[36,6,36], redondeo:4, ...pied(grises[3])});
    pieza({nombre:"tiro de barro", tipo:"torno", c:[0,H+19,0], hueco:true, curvo:false, perfil:[[44,23],[41,26],[34,26],[30,21],[4,25],[0,25],[0,0],[6,0],[6,15],[30,15],[44,18]], color:"#b9633b", material:"ceramica", capas:[{tipo:"suciedad",color:"#2a1a14",cantidad:.7},{tipo:"degradado",color:"#3a2620",eje:"y",de:26,a:52,fuerza:.7}]});
    pieza({nombre:"pata del sombrerete", tipo:"tubo", puntos:[[20.5,H+55,0,3],[21,H+68,0,3],[20,H+80,0,3]], radial:{n:3,eje:"y",c:[0,0]}, ...hierro});
    pieza({nombre:"sombrerete", tipo:"torno", c:[0,H+77,0], curvo:false, perfil:[[0,30],[4,33],[7,31],[19,12],[24,5],[31,2]], ...hierro});
  });
});

// ───────── CARTEL DE LA TIENDA ─────────
grupo({c:[-(xE+166),Y0+4,zP+62], rot:[0,15,-2]}, () => {
  const w = 118, h = 32, y = 174;
  pieza({nombre:"poste del cartel", tipo:"tubo", puntos:[[0,-16,3,17],[0,2,3,16],[1,14,3,14],[2,60,3,12],[-1,150,3,12],[1,226,3,10.5],[2,242,3,5.5]], ...mad(nogal), relieve:{tipo:"corteza",eje:"y",tam:15,alto:2}});
  pieza({nombre:"tierra apisonada del poste", tipo:"torno", c:[0,0,3], perfil:[[-10,44],[0,42],[6,34],[11,24],[15,11]], color:"#6f4c2f", material:"piedra", relieve:{tipo:"bultos",tam:24,alto:3}, capas:[{tipo:"manchas",color:"#8d6540",tam:22,cantidad:.4},{tipo:"suciedad",color:"#2e1d10",cantidad:.5}]});
  pieza({nombre:"cuña de piedra del poste", tipo:"elipsoide", c:[27,8,3], r:[13,9,10], radial:{n:5,eje:"y",c:[0,3]}, ...pied(grises[0]), relieve:{tipo:"roca",tam:14,alto:3}});
  pieza({nombre:"listón de detrás del cartel", tipo:"caja", c:[-72,y,8], r:[6,27,4], redondeo:2, repite:{n:2,paso:[140,0,0]}, ...mad(nogal)});
  pieza({nombre:"fleje del poste", tipo:"toro", c:[0,y-17,3], R:12, r:2.6, rot:[90,0,0], repite:{n:2,paso:[0,34,0]}, ...hierro});
  pieza({nombre:"tabla del cartel", tipo:"silueta", c:[4,y,17], puntos:[[-w,-h+3],[-w*.3,-h],[w-14,-h+2],[w+20,0],[w-14,h],[0,h-2],[-w,h-1],[-w+10,3]], grosor:14, ...mad("#6f4324", [
    {tipo:"linea",color:"#4a2a14",grueso:2,puntos:[[-w,11],[-20,9],[w,12]]},{tipo:"linea",color:"#4a2a14",grueso:2,puntos:[[-w,-12],[10,-10],[w,-12]]},
    {tipo:"linea",color:"#e9b94c",grueso:3,cerrado:true,curvo:false,lado:1,puntos:[[-w+15,-h+8],[w-18,-h+8],[w+9,0],[w-18,h-8],[-w+15,h-8]]}])});
  pieza({nombre:"letras TIENDA", tipo:"texto", texto:"TIENDA", c:[0,y,25.5], alto:33, grueso:8, grosor:9, color:"#ffe7a8", material:"pintura", capas:[{tipo:"desgaste",color:"#ffffff",cantidad:.3}]});
  for (const s of [-1, 1]) pieza({nombre:s > 0 ? "clavo alto del cartel" : "clavo bajo del cartel", tipo:"elipsoide", c:[-w+20,y+s*(h-7),24], r:[4,4,3], repite:{n:2,paso:[2*w-48,0,0]}, ...hierro});
  pieza({nombre:"eslabón del medallón", tipo:"toro", c:[14,y-34,19], R:4.8, r:2.2, repite:{n:2,paso:[0,-7.5,0]}, espejo:true, ...hierro});
  pieza({nombre:"medallón de la seta", tipo:"cilindro", c:[0,y-72,18], r:[31,4.5,31], rot:[90,0,0], redondeo:2.5, ...mad(nogal)});
  pieza({nombre:"aro del medallón", tipo:"toro", c:[0,y-72,22], R:27.5, r:3, ...laton});
  pieza({nombre:"pie de la seta del medallón", tipo:"silueta", c:[0,y-72,23.5], puntos:[[-8,-18],[8,-18],[5,2],[-5,2]], grosor:7, abombado:.5, color:"#fbf1da", material:"pintura"});
  pieza({nombre:"gorro de la seta del medallón", tipo:"silueta", c:[0,y-72,25], puntos:[[0,-5],[20,-2],[17,9],[9,17],[0,20],[-9,17],[-17,9],[-20,-2]], grosor:10, abombado:.7, color:rojo, material:"pintura"});
  pieza({nombre:"pinta del medallón", tipo:"elipsoide", c:[0,y-58,29], r:[3.6,3.6,2.4], radial:{n:3,eje:"z",c:[0,y-65]}, ...pinta});
  // caracol curioso encima de la tabla
  grupo({c:[62,y+h-3,17]}, () => {
    pieza({nombre:"cuerpo del caracol", tipo:"tubo", puntos:[[-25,3,0,3],[-10,5,0,6],[8,6,0,7],[20,11,0,6],[25,21,0,6.5]], color:"#d8b07a", material:"piel"});
    pieza({nombre:"concha del caracol", tipo:"elipsoide", c:[-4,20,0], r:[15,15,9], color:"#c9793f", material:"ceramica", fusion:0});
    pieza({nombre:"espiral de la concha", tipo:"tubo", c:[-4,20,0], puntos:Array.from({length:14}, (_, i) => [Math.cos(i*.65)*(13-i*.92),Math.sin(i*.65)*(13-i*.92),3+i*.48,3.8-i*.12]), espejoZ:true, color:"#8f4c26", material:"ceramica", fusion:0});
    pieza({nombre:"cuerno del caracol", tipo:"tubo", puntos:[[26,24,3,2.2],[29,32,5,2],[32,38,7,2]], espejoZ:true, color:"#d8b07a", material:"piel"});
    pieza({nombre:"ojo del caracol", tipo:"elipsoide", c:[32.5,40,7], r:[3.2,3.2,3.2], espejoZ:true, color:"#1d1512", material:"ceramica", fusion:0});
  });
});

// ───────── GÉNERO A LA PUERTA: barril con calabaza y cajón de manzanas ─────────
const [bx,bz] = polar(52, Rg+46), [cx,cz] = polar(36, Rg+116);
grupo({c:[bx,Y0+5,bz], rot:[0,20,0]}, () => {
  pieza({nombre:"barril", tipo:"torno", c:[0,0,0], perfil:[[0,30],[18,35],[45,38],[72,35],[90,30]], ...mad("#93602f", [{tipo:"rayas",color:"#4a2b14",eje:"x",tam:13,ancho:.1}])});
  pieza({nombre:"fleje del barril", tipo:"torno", c:[0,18,0], curvo:false, perfil:[[-5,36],[-4,37.6],[4,38],[5,36.5]], repite:{n:2,paso:[0,54,0]}, ...hierro});
  pieza({nombre:"tapa del barril", tipo:"cilindro", c:[0,90,0], r:[27,3.5,27], redondeo:1.5, ...mad(roble)});
  pieza({nombre:"gajo de la calabaza", tipo:"elipsoide", c:[11,102,0], r:[14,15,10.5], radial:{n:8,eje:"y",c:[0,0]}, color:"#e0812a", material:"cuero", capas:[{tipo:"suciedad",color:"#a04c14",cantidad:.6}]});
  pieza({nombre:"rabo de la calabaza", tipo:"tubo", puntos:[[0,108,0,5.5],[1,121,1,3.8],[7,129,3,3]], color:"#5d7a35", material:"madera"});
});
grupo({c:[cx,Y0+6,cz], rot:[0,24,0]}, () => {
  pieza({nombre:"fondo del cajón", tipo:"caja", c:[0,6,0], r:[40,5,27], redondeo:2, ...mad(nogal)});
  pieza({nombre:"tablilla larga del cajón", tipo:"caja", c:[0,14,28], r:[43.5,6.5,3], redondeo:2, repite:{n:3,paso:[0,16,0]}, espejoZ:true, ...mad("#bb8752")});
  pieza({nombre:"tablilla corta del cajón", tipo:"caja", c:[41,15.5,0], r:[3,6.5,26.5], redondeo:2, repite:{n:3,paso:[0,16,0]}, espejo:true, ...mad("#a87342")});
  pieza({nombre:"esquina del cajón", tipo:"caja", c:[36,27,23], r:[4,28,4], redondeo:1.5, espejo:true, espejoZ:true, ...mad(nogal)});
  pieza({nombre:"montón de manzanas", tipo:"elipsoide", c:[0,34,0], r:[35,17,23], color:"#7c1f14", material:"ceramica"});
  pieza({nombre:"manzana", tipo:"elipsoide", c:[0,0,3], r:[10,10,9], color:"#cf3a24", material:"ceramica", esparce:{sobre:"montón de manzanas", n:24, lado:[0,1,0], abre:75, varia:[.85,1.12], tonos:["#cf3a24","#e0652f","#a9b53c"]}});
});

// ───────── DETRÁS: leña, valla y enredaderas ─────────
const [lx,lz] = polar(207, Rg+42);
grupo({c:[lx,Y0+4,lz], rot:[0,207,0]}, () => {
  [[-26,13],[0,13],[26,13],[-13,35],[13,35],[0,57]].forEach(([z,y], i) => {
    const x = azar(-5,5), r = azar(12,14);
    pieza({nombre:"leño "+(i+1), tipo:"cilindro", c:[x,y,z], r:[r,44,r], rot:[0,0,90], redondeo:3, ...mad(tono("#6b4527",azar(-12,16))), relieve:{tipo:"corteza",eje:"y",tam:12,alto:1.8}});
    pieza({nombre:"corte del leño "+(i+1), tipo:"cilindro", c:[x,y,z], r:[r-2.5,46.5,r-2.5], rot:[0,0,90], redondeo:1, color:"#dcb680", material:"madera"});
  });
});
pieza({nombre:"estaca de la valla", tipo:"silueta", c:[0,0,0], puntos:[[-10,-36],[10,-36],[10,23],[0,36],[-10,23]], curvo:false, grosor:7, repite:{n:18,camino:arco(110,250,11,Rb*.92,Y0+38)}, ...mad("#d9c6a0")});
for (const s of [0, 1]) pieza({nombre:s ? "larguero alto de la valla" : "larguero bajo de la valla", tipo:"tubo", puntos:arco(108,252,13,Rb*.92-6,Y0+26+s*27,4.5), ...mad("#b89a6c")});

const liana = (n, az, giro, y1, g) => {
  const y0 = Y0 + 16;
  pieza({nombre:"enredadera "+n, tipo:"tubo", puntos:Array.from({length:8}, (_, i) => {
    const t = i/7, y = y0+(y1-y0)*t, [x,z] = polar(az+giro*t+Math.sin(t*9)*7, rT(y)+2);
    return [x,y,z,g*(1-.5*t)];
  }), ...mad("#5e4a2c")});
  pieza({nombre:"hojas de la enredadera "+n, tipo:"silueta", c:[0,0,3], puntos:[[0,-13],[9,-9],[13,1],[5,4],[0,16],[-5,4],[-13,1],[-9,-9]], grosor:4, abombado:.6, color:verdes[2], material:"cuero",
    esparce:{sobre:"enredadera "+n, n:62, hacia:[0,1,0], giro:50, varia:[.65,1.3], tonos:["#4a7a34","#5f9440","#3b6a35","#7aa548"]}});
};
liana(1, -98, -34, alto-165, 8);
liana(2, -142, 26, alto-215, 7);

// ───────── JARDÍN ─────────
[[-78,58,74,36,rojo,4],[-66,112,48,25,"#d9782c",-6],[-91,106,36,19,rojo,7],[150,54,66,32,"#d9782c",-4],[163,98,42,21,rojo,6],[80,116,42,23,"#b9533a",5]].forEach(([az,d,h,R,color,inc], i) => {
  const [x,z] = polar(az, Rg+d), n = i + 1;
  grupo({c:[x,Y0+4,z], rot:[inc,az,-inc]}, () => {
    pieza({nombre:"pie de setita "+n, tipo:"torno", c:[0,0,0], perfil:[[-6,R*.5],[h*.25,R*.34],[h*.7,R*.27],[h+2,R*.26]], color:"#f1e4c8", material:"madera", capas:[{tipo:"suciedad",color:"#7a5a34",cantidad:.6}]});
    pieza({nombre:"láminas de setita "+n, tipo:"torno", c:[0,0,0], perfil:[[h-7,R*.28],[h-2,R*.8],[h+3,R*.9]], color:"#dfc592", material:"madera"});
    pieza({nombre:"gorro de setita "+n, tipo:"torno", c:[0,0,0], perfil:[[h,R*.9],[h+R*.1,R],[h+R*.35,R*.9],[h+R*.62,R*.58],[h+R*.76,R*.22],[h+R*.78,1.5]], ...gorro, color});
    pieza({nombre:"pintas de setita "+n, tipo:"elipsoide", c:[0,0,0], r:[R*.15,R*.14,2.6], ...pinta, esparce:{sobre:"gorro de setita "+n, n:9, lado:[0,1,0], abre:72, varia:[.6,1.3]}});
  });
});
[[-28,.9,"#fbf6ea"],[-56,.93,"#c9a2e0"],[27,.93,"#fbf6ea"],[45,.94,"#f3c33f"],[96,.9,"#c9a2e0"],[-104,.88,"#fbf6ea"],[188,.8,"#f3c33f"]].forEach(([az,k,color], i) => {
  const [x,z] = polar(az, Rb*k), alt = azar(22,34);
  grupo({c:[x,Y0+4,z], rot:[0,az,0]}, () => {
    pieza({nombre:"tallo de margarita "+(i+1), tipo:"tubo", puntos:[[0,-3,0,2.4],[2,alt*.5,-1,2.2],[0,alt,2,2]], color:verdes[2], material:"tela"});
    grupo({c:[0,alt+1,3], rot:[-55,0,0]}, () => {
      pieza({nombre:"pétalos de margarita "+(i+1), tipo:"elipsoide", c:[7,0,0], r:[6.4,3.3,2], radial:{n:7,eje:"z",c:[0,0]}, color, material:"tela"});
      pieza({nombre:"centro de margarita "+(i+1), tipo:"elipsoide", c:[0,0,1.5], r:[4.4,4.4,3.4], color:"#e09a22", material:"tela"});
    });
  });
});
for (let i = 0; i < 10; i++) {
  const [x,z] = polar(76+i*25.5, Rb*azar(.79,.86)), t = azar(15,28);
  pieza({nombre:"piedra del jardín "+(i+1), tipo:"elipsoide", c:[x,Y0+6+t*.25,z], r:[t*azar(1,1.35),t*.75,t*azar(.85,1.1)], rot:[0,azar(0,180),azar(-8,8)], ...pied(elige(grises),[{tipo:"degradado",color:"#6f8f45",eje:"y",de:t*.15,a:t*.8,fuerza:.6}]), relieve:{tipo:"roca",tam:t*.8,alto:t*.22}});
}
[["izquierda",[-Rb,0,-Rb,-xE-24,160,Rb],140],["derecha",[xE+24,0,-Rb,Rb,160,Rb],140],["de atrás",[-xE-24,0,-Rb,xE+24,160,-Rg*.9],40]].forEach(([lado,zona,n]) =>
  pieza({nombre:"hierba "+lado, tipo:"silueta", c:[0,0,0], rot:[90,0,0], puntos:[[-9,-5],[-15,15],[-6,7],[-4,30],[1,9],[8,23],[7,6],[15,12],[9,-5]], curvo:false, grosor:4.5, abombado:.5, color:verdes[0], material:"tela",
    esparce:{sobre:"césped", n, lado:[0,1,0], abre:50, zona, giro:180, varia:[.8,1.6], tonos:verdes}}));` },
{ nombre: "Robot guardián", pedido: "un robot guardián oxidado de un templo perdido, con musgo y flores creciéndole en los hombros, un solo ojo de luz azul y un puño enorme", codigo: `modelo({nombre:"Guardián oxidado del templo perdido", alto:340});

// ── Medidas que se pueden tocar ──
const P = medida("Largo de piernas", 330, 280, 390);
const W = medida("Anchura de hombros", 255, 228, 295);
const F = medida("Fondo del pecho", 160, 138, 190);
const K = medida("Tamaño de la cabeza", 100, 84, 118);
const O = medida("Tamaño del ojo", 46, 36, 56);
const U = medida("Tamaño del puño", 146, 108, 162);

// ── Puntos clave (D = x positiva, el brazo del puño enorme) ──
const G = 180/Math.PI, ojo = Math.min(O, K*.5), Y0 = P+464;
const RD = Math.min(W*.47, (W-K*1.16)/1.02), RI = RD*.88;
const hD = [W,P+392,0], cD = [W+40+U*.46,P+232,-2], mD = [W+16+U*.97,P+98,24], pD = [mD[0]+U*.15,mD[1]-U*.83,mD[2]+8];
const hI = [-W,P+390,0], cI = [-W-58,P+228,-6], mI = [-W-78,P+96,30], pI = [mI[0]-2,mI[1]-34,mI[2]+8];
const ing = [W*.36,P+14,0], rod = [W*.42,P*.57,12], tob = [W*.44,96,0];
esqueleto({
  cadera:[0,P+36,0], pecho:[0,P+270,0], cuello:[0,P+440,0], cabeza:[0,Y0+10,0], coronilla:[0,Y0+K*1.76,0],
  hombroD:hD, codoD:cD, munecaD:mD, manoD:[pD[0]+U*.16,pD[1]-U*.9,pD[2]],
  hombroI:hI, codoI:cI, munecaI:mI, manoI:[pI[0],pI[1]-86,pI[2]+10],
  ingleD:ing, rodillaD:rod, tobilloD:tob, puntaD:[tob[0],28,122]
});

// ── Acabados ──
const PLACA = "#a5734f", PLACA2 = "#744b37", PLACA3 = "#8a806b", TINTA = "#2b1a12";
const viejo = (color, extra=[]) => ({color, material:"metal", capas:[
  {tipo:"manchas",color:"#74391d",tam:92,cantidad:.45,fuerza:.5,rug:.95}, {tipo:"manchas",color:"#b35a2b",tam:30,cantidad:.32,fuerza:.65,rug:.95}, {tipo:"manchas",color:"#5f9482",tam:34,cantidad:.12,fuerza:.75},
  ...extra, {tipo:"suciedad",color:"#2a180f",cantidad:.5}, {tipo:"desgaste",color:"#e8b27c",cantidad:.46}]});
const menudo = color => ({color, material:"metal", capas:[{tipo:"suciedad",color:"#2a180f",cantidad:.45}, {tipo:"desgaste",color:"#e8b27c",cantidad:.45}]}); // para lo pequeño: sin manchas que lo emborronen
const hierro = {color:"#453b34", material:"metal", capas:[{tipo:"manchas",color:"#74401f",tam:40,cantidad:.36},{tipo:"desgaste",color:"#948270",cantidad:.4}]};
const bronce = {color:"#b88f48", material:"metal", capas:[{tipo:"manchas",color:"#5a9785",tam:34,cantidad:.36},{tipo:"suciedad",color:"#35230f",cantidad:.7},{tipo:"desgaste",color:"#f2d38c",cantidad:.5}]};
const goma = {color:"#2c2826", material:"goma", capas:[{tipo:"suciedad",color:"#5b4a35",cantidad:.4}]};
const musgo = color => ({color, material:"tela", relieve:{tipo:"bultos",tam:30,alto:10}, capas:[{tipo:"manchas",color:"#87a53d",tam:30,cantidad:.4},{tipo:"suciedad",color:"#2b3c14",cantidad:.65}]});
const VERDES = ["#5d7a2e","#6f8f36","#4b6627","#89a844"], UMBRIA = ["#4b6627","#5d7a2e","#3f5722","#6f8f36"], BROTES = ["#648f36","#7ba544","#4f772b"];
const brizna = {tipo:"silueta", c:[0,0,0], puntos:[[-5,-6],[-8,10],[-5,25],[0,42],[5,25],[8,10],[5,-6]], grosor:4, abombado:.5, rot:[66,0,0], color:"#648f36", material:"tela"};

// ── Ayudas ──
const S = [[P+62,0,W*.46,F*.66],[P+130,2,W*.54,F*.78],[P+210,8,W*.69,F*.93],[P+300,12,W*.84,F],[P+372,8,W*.86,F*.96],[P+424,0,W*.7,F*.78],[P+452,-4,W*.5,F*.56]];
const sec = y => { // [y, z, medio ancho, medio fondo] del torso a esa altura
  let i = 0; while (i < S.length-2 && y > S[i+1][0]) i++;
  const a = S[i], b = S[i+1], t = Math.max(0, Math.min(1, (y-a[0])/(b[0]-a[0])));
  return a.map((v,j) => j === 0 ? y : v+(b[j]-v)*t);
};
const faja = (nombre, y0, y1, mas, acabado) => pieza({nombre, tipo:"cuerpo", eje:"y", cuadrado:.55, secciones:[0,.2,.8,1].map(t => {
  const s = sec(y0+(y1-y0)*t), m = t === 0 || t === 1 ? mas*.5 : mas; return [s[0],0,s[1],s[2]+m,s[3]+m]; }), ...acabado});
const tramo = (a, b, f) => { // dentro, y va de 0 (en a) a -L (en b)
  const d = [b[0]-a[0],b[1]-a[1],b[2]-a[2]], L = Math.hypot(d[0],d[1],d[2]);
  grupo({c:a, rot:[Math.atan2(-d[2],-d[1])*G, 0, Math.asin(d[0]/L)*G]}, () => f(L));
};
const estrella = (n, a, b) => Array.from({length:2*n}, (_,i) => { const t = i*Math.PI/n, r = i%2 ? b : a; return [Math.sin(t)*r, Math.cos(t)*r]; });
const corola = (r, n) => Array.from({length:n*6}, (_,i) => { const t = i/(n*6)*2*Math.PI, k = r*(.56+.44*Math.abs(Math.cos(n*t/2))); return [Math.cos(t)*k, Math.sin(t)*k]; });
const greca = (k, s, c, mas={}) => ({tipo:"linea", color:TINTA, puntos:[[-30,-18],[-30,18],[14,18],[14,-8],[-14,-8],[-14,5],[0,5]].map(p => [p[0]*k*s,p[1]*k]), grueso:5*k, curvo:false, c, ...mas});

// ── Torso ──
pieza({nombre:"torso", tipo:"cuerpo", eje:"y", cuadrado:.55, secciones:S.map(s => [s[0],0,s[1],s[2],s[3]]), relieve:{tipo:"bultos",tam:120,alto:4},
  ...viejo(PLACA2, [{tipo:"degradado",color:"#5b3322",eje:"y",de:P+300,a:P+70,fuerza:.6}, greca(1.25,1,[-W*.655,66]), greca(1.25,-1,[W*.655,66])])});
const yh = P+166, xh = -W*.2, zh = sec(yh)[1]+sec(yh)[3];
pieza({nombre:"boquete del vientre", tipo:"elipsoide", c:[xh,yh,zh+4], r:[46,40,58], resta:true, con:["torso"], color:"#3a2217", material:"metal"});
pieza({nombre:"eje del engranaje", tipo:"cilindro", c:[xh-10,yh-4,zh-37], r:[8,24,8], rot:[90,0,0], redondeo:2, ...hierro});
pieza({nombre:"engranaje grande", tipo:"engranaje", c:[xh-10,yh-4,zh-26], R:35, r:7, dientes:12, hondo:8, grosor:12, detalle:2, ...menudo("#e0b45c")});
pieza({nombre:"engranaje pequeño", tipo:"engranaje", c:[xh+21,yh+14,zh-14], R:21, r:5, dientes:9, hondo:5, grosor:8, detalle:2, ...menudo("#9a8a74")});
pieza({nombre:"eje del engranaje pequeño", tipo:"cilindro", c:[xh+21,yh+14,zh-27], r:[6,22,6], rot:[90,0,0], ...bronce});
for (let i = 0; i < 8; i++) { // lengüetas que nacen en el borde del boquete y se abren hacia fuera
  const a = (i*45+[0,9,-7][i%3])/G, u = Math.cos(a), v = Math.sin(a), q = .5+.6*Math.abs(u);
  pieza({nombre:\`chapa rasgada \${i+1}\`, tipo:"silueta", c:[0,0,0], puntos:[[-13,-16],[-13,16],[5*q,11],[24*q,-3],[8*q,-10]].map(p => [p[0]*u-p[1]*v,p[0]*v+p[1]*u]), curvo:false, grosor:6,
    rot:[36*v,-36*u,0], desde:[xh+u*58,yh+v*52,700], sobre:"torso", ...viejo(i%2 ? PLACA : PLACA2)});
}
pieza({nombre:"marco de la rejilla", tipo:"caja", c:[W*.24,P+166,zh-9], r:[42,42,13], redondeo:7, rot:[0,8,0], ...hierro});
pieza({nombre:"lamas de la rejilla", tipo:"caja", c:[W*.24,P+192,zh], r:[33,5,9], redondeo:3, rot:[24,8,0], repite:{n:4,paso:[0,-17,-1]}, ...bronce});
const chapa = {desde:[W*.51,P+170,700], sobre:"torso"}; // remiendo clavado torcido en el costado del vientre
pieza({nombre:"remiendo del vientre", tipo:"silueta", c:[0,0,-2.5], puntos:[[-27,-30],[-25,27],[21,31],[28,4],[17,-31]], curvo:false, grosor:17, rot:[0,0,-8], ...viejo(PLACA3), ...chapa});
[[-19,-21],[-15,19],[15,21],[11,-23]].forEach(([x,y],i) => pieza({nombre:\`remache del remiendo \${i+1}\`, tipo:"elipsoide", c:[x,y,6], r:[6,6,5], ...hierro, ...chapa}));
faja("cinturón", P+68, P+108, 10, hierro);
faja("ribete del cinturón", P+103, P+115, 14, bronce);
faja("fleje del pecho", P+221, P+241, 9, viejo(PLACA3));
faja("fleje alto", P+405, P+424, 9, bronce);
const ys = [P+248,P+292,P+350,P+398], an = [W*.28,W*.47,W*.54,W*.4];
pieza({nombre:"peto", tipo:"cuerpo", eje:"y", cuadrado:.6, secciones:ys.map((y,i) => { const s = sec(y); return [y,0,50,an[i],s[1]+s[3]+14-50]; }),
  ...viejo(PLACA, [greca(.75,1,[-W*.36,34]), greca(.75,-1,[W*.36,34]), {tipo:"linea",color:TINTA,puntos:estrella(12,96,96),grueso:4,cerrado:true}])});
const med = {desde:[0,P+326,700], sobre:"peto"};
pieza({nombre:"rayos del sol del templo", tipo:"silueta", puntos:estrella(12,80,56), curvo:false, c:[0,0,0], grosor:24, ...bronce, ...med});
pieza({nombre:"disco del sol", tipo:"cilindro", c:[0,0,4], r:[53,14,53], rot:[90,0,0], redondeo:4, detalle:2, ...viejo(PLACA2), ...med});
pieza({nombre:"anillo del sol", tipo:"toro", c:[0,0,18], R:38, r:6, detalle:2, ...bronce, ...med});
pieza({nombre:"piedra apagada", tipo:"elipsoide", c:[0,0,17], r:[21,21,12], detalle:2, color:"#3d7d75", material:"ceramica", capas:[{tipo:"suciedad",color:"#16302d",cantidad:.6}], ...med});
[[.33,386],[.45,346],[.39,298],[.21,262]].forEach(([x,y],i) => { for (const s of [1,-1])
  pieza({nombre:\`tornillo del peto \${s>0?"derecho":"izquierdo"} \${i+1}\`, tipo:"tornillo", c:[0,0,0], r:9, alto:8, desde:[s*x*W,P+y,700], sobre:"peto", ...hierro}); });
[-.54,-.36,-.18,0,.18,.36,.54].forEach((x,i) => { for (const z of [700,-700])
  pieza({nombre:\`remache del fleje \${z>0?"delante":"detrás"} \${i+1}\`, tipo:"elipsoide", c:[0,0,1], r:[7,7,6], desde:[x*W,P+231,z], sobre:"fleje del pecho", ...bronce}); });
// Hiedra que sale del boquete y trepa por el costado
const hiedra = (id, n, zona, lado) => {
  const e = {sobre:"torso", zona, lado, abre:70};
  pieza({nombre:\`tallos de hiedra \${id}\`, tipo:"tubo", puntos:[[-6,-28,0,3.5],[4,-9,3,3.5],[-4,10,3,3],[5,28,0,3]], color:"#4a5f2b", material:"madera", esparce:{...e, n:Math.ceil(n/3), hacia:[0,-1,0], giro:40, varia:[.8,1.2]}});
  pieza({nombre:\`hojas de hiedra \${id}\`, tipo:"silueta", c:[0,0,3], puntos:[[0,-8],[10,-12],[17,-2],[9,3],[8,12],[0,23],[-8,12],[-9,3],[-17,-2],[-10,-12]], grosor:4, abombado:.4, rot:[20,0,0], color:"#5f8a35", material:"tela",
    esparce:{...e, n, hacia:[0,1,0], giro:50, varia:[.65,1.2], tonos:["#5f8a35","#76a042","#48702a","#8bb04e"]}});
};
hiedra("del vientre", 26, [-W*.9,P+114,0,-W*.42,P+222,F*1.4], [-.6,0,1]);
hiedra("del costado", 15, [-W*1.05,P+242,0,-W*.6,P+302,F*1.4], [-.7,0,1]);
hiedra("de la espalda", 20, [W*.02,P+112,-F*1.4,W*.8,P+222,0], [.4,0,-1]);
pieza({nombre:"musgo junto a la gola", tipo:"elipsoide", c:[0,0,1], r:[13,13,6], color:VERDES[0], material:"tela", esparce:{sobre:"torso", n:46, lado:[.5,1,0], abre:55, zona:[W*.4,P+424,-F*.7,W*.9,P+470,F*.7], giro:80, varia:[.6,1.5], tonos:VERDES}});

// ── Espalda ──
const zm = -F*.94-10;
pieza({nombre:"caldera", tipo:"caja", c:[0,P+316,zm], r:[W*.42,88,38], redondeo:18, ...viejo(PLACA)});
pieza({nombre:"tapa de la caldera", tipo:"caja", c:[0,P+316,zm-36], r:[W*.34,70,9], redondeo:5, ...viejo(PLACA3, [greca(.8,1,[-W*.2,-38],{lado:-1}), greca(.8,-1,[W*.2,-38],{lado:-1})])});
pieza({nombre:"tornillos de la caldera", tipo:"tornillo", c:[W*.29,P+374,zm-44], r:8, alto:8, rot:[0,180,0], repite:{n:2,paso:[0,-116,0]}, espejo:true, ...hierro});
pieza({nombre:"respiradero", tipo:"caja", c:[0,P+366,zm-45], r:[W*.2,4.5,7], redondeo:2.5, rot:[-20,0,0], repite:{n:4,paso:[0,-15,0]}, ...hierro});
pieza({nombre:"eje de la válvula", tipo:"cilindro", c:[0,P+276,zm-54], r:[7,16,7], rot:[90,0,0], ...hierro});
pieza({nombre:"volante de la válvula", tipo:"toro", c:[0,P+276,zm-64], R:27, r:5, ...bronce});
pieza({nombre:"radios de la válvula", tipo:"caja", c:[14,P+276,zm-65], r:[15,4.5,5], redondeo:2, radial:{n:4,eje:"z",c:[0,P+276]}, ...bronce});
pieza({nombre:"tuerca de la válvula", tipo:"tornillo", c:[0,P+276,zm-68], r:11, alto:9, rot:[0,180,0], ...hierro});
for (const s of [1,-1]) pieza({nombre:\`chimenea \${s>0?"derecha":"izquierda"}\`, tipo:"torno", hueco:true, curvo:false, c:[s*W*.29,P+390,zm-4], rot:[-9,0,-7*s],
  perfil:s>0 ? [[118,27],[102,27],[98,21],[0,20],[0,0],[24,0],[24,13],[118,19]] : [[84,26],[70,26],[66,21],[0,20],[0,0],[24,0],[24,13],[84,18]], ...viejo(PLACA2)});
pieza({nombre:"vértebras", tipo:"caja", c:[0,P+204,-F*.9+4], r:[22,11,15], redondeo:5, repite:{n:4,paso:[0,-33,F*.06]}, ...hierro});
pieza({nombre:"zunchos de la caldera", tipo:"caja", c:[0,P+262,zm], r:[W*.42+4,8,42], redondeo:6, repite:{n:2,paso:[0,108,0]}, ...bronce});
pieza({nombre:"tuberías de la caldera", tipo:"tubo", puntos:[[W*.3,P+250,zm-5,12],[W*.31,P+204,zm-8,12],[W*.34,P+160,zm+8,12],[W*.32,P+126,-F*.5,12]], espejo:true, ...bronce});
pieza({nombre:"bridas de las tuberías", tipo:"cilindro", c:[W*.305,P+225,zm-6], r:[20,8,20], redondeo:3, espejo:true, ...hierro});
pieza({nombre:"collarines de las tuberías", tipo:"cilindro", c:[W*.33,P+143,-F*.72], r:[20,9,20], rot:[-62,0,0], redondeo:3, espejo:true, ...hierro});
pieza({nombre:"musgo de la caldera", tipo:"elipsoide", c:[0,0,2], r:[12,12,8], color:VERDES[0], material:"tela", esparce:{sobre:"caldera", n:46, lado:[0,1,-.3], abre:52, giro:80, varia:[.6,1.6], tonos:VERDES}});
grupo({c:[-W*.29,P+390,zm-4], rot:[-9,0,7]}, () => { // un pájaro ha anidado en la boca de la chimenea rota
  pieza({nombre:"nido", tipo:"torno", hueco:true, curvo:false, c:[0,0,0], perfil:[[99,27],[90,33],[78,29],[68,18],[66,0],[82,0],[84,13],[96,20]], color:"#7d5f38", material:"madera"});
  pieza({nombre:"huevos del nido", tipo:"elipsoide", c:[0,92,9], r:[7,9,7], radial:{n:3,eje:"y",c:[0,0]}, detalle:2, color:"#a5dcd6", material:"ceramica"});
});
pieza({nombre:"ramitas del nido", tipo:"capsula", a:[-17,-3,2], b:[17,4,3], ra:3, rb:2.5, color:"#8e6d42", material:"madera", esparce:{sobre:"nido", n:26, lado:[0,1,0], abre:115, giro:60, varia:[.7,1.2], tonos:["#8e6d42","#6d5030","#a88655"]}});

// ── Cadera, faldones y estandarte ──
pieza({nombre:"pelvis", tipo:"cuerpo", eje:"y", cuadrado:.5, secciones:[[P-34,0,0,W*.16,F*.34],[P,0,0,W*.38,F*.54],[P+44,0,0,W*.45,F*.63],[P+80,0,0,W*.44,F*.62]], ...hierro});
const yt = P-14, zt = F*.7+15;
pieza({nombre:"estandarte raído", tipo:"cuerpo", eje:"y", cuadrado:1, detalle:2, // tela con caída: ondea hacia delante y hacia atrás
  secciones:[[-128,3,16,52],[-96,3,7,54],[-64,2,-1,55],[-30,1,-2,56],[4,0,4,56],[38,0,7,55],[72,0,3,53],[104,0,0,52]].map(([y,x,z,w]) => [yt+y,x,zt+z,w,4.5]),
  color:"#cdb47e", material:"tela", capas:[{tipo:"manchas",color:"#8f8544",tam:50,cantidad:.2,fuerza:.6}, {tipo:"banda",color:"#7a3426",eje:"y",de:yt+64,a:yt+80},
    {tipo:"dibujo",color:"#8a3526",puntos:estrella(8,42,26),agujeros:[[0,0,15]],curvo:false,c:[0,28]}, {tipo:"dibujo",color:"#8a3526",puntos:corola(8,8),c:[0,28]},
    ...[-46,46].map(x => ({tipo:"linea",color:"#8a6a3a",puntos:[[x,-112],[x,112]],grueso:4,puntada:13,hueco:9})),
    {tipo:"degradado",color:"#5a4a2c",eje:"y",de:yt-10,a:yt-128,fuerza:.7}, {tipo:"suciedad",color:"#3a2a16",cantidad:.4}]});
pieza({nombre:"jirones del estandarte", tipo:"silueta", z:zt+8, grosor:80, curvo:false, puntos:[[-90,-160],[-90,-96],[-57,-96],[-45,-116],[-36,-104],[-26,-56],[-12,-106],[0,-124],[9,-110],[19,-70],[28,-102],[36,-96],[43,-48],[52,-80],[60,-76],[90,-76],[90,-160]].map(p => [p[0],p[1]+yt]),
  resta:true, con:["estandarte raído"], color:"#8f7a4c", material:"tela"});
pieza({nombre:"pomos de la barra", tipo:"elipsoide", c:[66,P+90,zt], r:[13,13,13], espejo:true, ...bronce});
pieza({nombre:"barra del estandarte", tipo:"cilindro", c:[0,P+90,zt], r:[9,64,9], rot:[0,0,90], redondeo:4, ...bronce});
pieza({nombre:"hebilla", tipo:"cilindro", c:[0,P+90,zt+4], r:[25,12,25], rot:[90,0,0], redondeo:5, ...bronce});
pieza({nombre:"tornillo de la hebilla", tipo:"tornillo", c:[0,P+90,zt+15], r:13, alto:9, ...hierro});
for (const s of [1,-1]) grupo({c:[s*W*.56,P+50,0], rot:[0,0,24*s]}, () => {
  const n = s>0 ? "derecho" : "izquierdo";
  pieza({nombre:\`faldón \${n}\`, tipo:"silueta", c:[0,-8,0], puntos:[[-56,34],[56,34],[66,-30],[44,-58],[-44,-58],[-66,-30]], curvo:false, grosor:15, abombado:.2, rot:[0,90,0], ...viejo(s>0?PLACA3:PLACA, [greca(1,1,[0,-10])])});
  pieza({nombre:\`tornillos del faldón \${n}\`, tipo:"tornillo", c:[s*7,10,38], r:8, alto:8, rot:[0,90*s,0], repite:{n:2,paso:[0,0,-76]}, ...hierro});
  pieza({nombre:\`bisagra del faldón \${n}\`, tipo:"cilindro", c:[0,27,0], r:[10,50,10], rot:[90,0,0], redondeo:3, ...bronce}); // lo cuelga del cinturón
});
grupo({c:[0,P+66,-F*.66-9], rot:[11,0,0]}, () => { // cuelga por dentro del cinturón
  pieza({nombre:"faldón trasero", tipo:"silueta", c:[0,-31,0], puntos:[[-64,53],[64,53],[56,-21],[24,-53],[-24,-53],[-56,-21]], curvo:false, grosor:15, abombado:.2, ...viejo(PLACA, [greca(1.15,1,[9,-10],{lado:-1})])});
  pieza({nombre:"tornillos del faldón trasero", tipo:"tornillo", c:[48,-12,-6], r:8, alto:8, rot:[0,180,0], repite:{n:2,paso:[-96,0,0]}, ...hierro});
});

// ── Piernas ──
for (const s of [1,-1]) {
  const n = s>0 ? "derecha" : "izquierda", m = s>0 ? "derecho" : "izquierdo", a = [s*ing[0],ing[1],ing[2]], b = [s*rod[0],rod[1],rod[2]], t = [s*tob[0],tob[1],tob[2]], x = t[0]+s*4;
  pieza({nombre:\`núcleo de la pierna \${n}\`, tipo:"tubo", puntos:[[...a,52],[...b,40],[...t,40]], ...hierro});
  tramo(a, b, L => {
    pieza({nombre:\`muslo \${m}\`, tipo:"cuerpo", eje:"y", cuadrado:.5, secciones:[[-L*.84,0,2,50,52],[-L*.6,0,2,62,64],[-L*.3,0,0,66,68],[-L*.04,0,0,54,58]], ...viejo(s>0?PLACA:PLACA2)});
    pieza({nombre:\`fleje del muslo \${m}\`, tipo:"cuerpo", eje:"y", cuadrado:.5, secciones:[[-L*.58,0,1,66,68],[-L*.54,0,1,71,73],[-L*.42,0,1,72,74],[-L*.38,0,1,67,69]], ...bronce});
    pieza({nombre:\`remaches del muslo \${m}\`, tipo:"elipsoide", c:[71,-L*.48,1], r:[6,8,8], radial:{n:4,eje:"y",c:[0,1]}, ...hierro});
  });
  pieza({nombre:\`rodilla \${n}\`, tipo:"cilindro", c:b, r:[45,52,45], rot:[0,0,90], redondeo:9, ...hierro});
  pieza({nombre:\`tapa de la rodilla \${n}\`, tipo:"cilindro", c:[b[0]+s*50,b[1],b[2]], r:[30,8,30], rot:[0,0,90], redondeo:4, ...bronce});
  pieza({nombre:\`tornillo de la rodilla \${n}\`, tipo:"tornillo", c:[b[0]+s*57,b[1],b[2]], r:13, alto:9, rot:[0,90*s,0], ...hierro});
  pieza({nombre:\`rodillera \${n}\`, tipo:"cuerpo", eje:"y", cuadrado:.35, secciones:[[b[1]-44,b[0],b[2]+22,18,16],[b[1]-22,b[0],b[2]+26,38,30],[b[1]+14,b[0],b[2]+26,44,34],[b[1]+42,b[0],b[2]+22,34,26],[b[1]+54,b[0],b[2]+18,16,14]], ...viejo(PLACA3, [{tipo:"dibujo",color:TINTA,puntos:estrella(6,22,10),curvo:false,lado:1}])});
  tramo(b, t, L => {
    pieza({nombre:\`espinilla \${n}\`, tipo:"cuerpo", eje:"y", cuadrado:.5, relieve:{tipo:"bultos",tam:80,alto:3}, secciones:[[-L*1.04,0,4,72,74],[-L*.7,0,4,68,70],[-L*.35,0,2,56,58],[-L*.08,0,0,44,46]], ...viejo(s>0?PLACA2:PLACA, [greca(.75,s,[s*6,-10],{lado:1})])});
    pieza({nombre:\`ribete de la espinilla \${n}\`, tipo:"cuerpo", eje:"y", cuadrado:.5, secciones:[[-L*1.14,0,4,71,73],[-L*1.08,0,4,78,80],[-L*.93,0,4,78,80],[-L*.87,0,4,71,73]], ...bronce});
    pieza({nombre:\`remaches de la espinilla \${n}\`, tipo:"elipsoide", c:[77,-L,4], r:[6,7,7], radial:{n:4,eje:"y",c:[0,4]}, ...hierro});
    pieza({nombre:\`soporte de los pistones, pierna \${n}\`, tipo:"caja", c:[0,-L*.2,-52], r:[31,8,14], redondeo:4, ...hierro});
    pieza({nombre:\`vástagos de los pistones, pierna \${n}\`, tipo:"capsula", a:[17,-L*.2,-61], b:[17,-L*.6,-72], ra:6, rb:6, repite:{n:2,paso:[-34,0,0]}, color:"#b3a894", material:"metal", capas:[{tipo:"manchas",color:"#8a4a26",tam:26,cantidad:.3}]});
    pieza({nombre:\`cilindros de los pistones, pierna \${n}\`, tipo:"capsula", a:[17,-L*.55,-71], b:[17,-L*.92,-77], ra:11, rb:11, repite:{n:2,paso:[-34,0,0]}, ...viejo(PLACA3)});
  });
  pieza({nombre:\`suela \${n}\`, tipo:"cuerpo", eje:"z", cuadrado:.75, secciones:[[-88,x,9,46,9],[-60,x,9,68,9],[20,x,9,79,9],[98,x,9,77,9],[130,x,8,68,8]], ...goma});
  pieza({nombre:\`pie \${m}\`, tipo:"cuerpo", eje:"z", cuadrado:.65, secciones:[[-82,x,36,42,28],[-52,x,46,63,41],[10,x,51,73,46],[62,x,42,73,37],[96,x,35,69,30]], ...viejo(PLACA, [{tipo:"degradado",color:"#55602c",eje:"y",de:72,a:8,fuerza:.7}])});
  for (let i = -1; i <= 1; i++) { // punteras en cuña
    const q = x+i*47, f = -7*Math.abs(i);
    pieza({nombre:\`dedo del pie \${m} \${i+2}\`, tipo:"cuerpo", eje:"z", cuadrado:.7, secciones:[[72+f,q,31,18,24],[84+f,q,32,22,28],[112+f,q,28,22,24],[133+f,q,20,19,16],[143+f,q,15,13,10]], ...viejo(i ? PLACA2 : PLACA3)});
  }
  pieza({nombre:\`remaches de las punteras, pie \${m}\`, tipo:"elipsoide", c:[x-47,45,116], r:[7,7,7], repite:{n:3,paso:[47,0,0]}, ...bronce});
  pieza({nombre:\`musgo del pie \${m}\`, tipo:"elipsoide", c:[0,0,1], r:[13,13,6], color:UMBRIA[0], material:"tela", esparce:{sobre:\`pie \${m}\`, n:s>0?36:26, lado:[-s*.4,1,-.2], abre:45, giro:80, varia:[.5,1.6], tonos:UMBRIA}});
}

// ── Cuello y cabeza ──
pieza({nombre:"cuello de fuelle", tipo:"torno", c:[0,0,0], perfil:[[P+434,K*.62],[P+442,K*.68],[P+448,K*.57],[P+455,K*.68],[P+461,K*.57],[P+468,K*.68],[P+476,K*.6]], ...goma});
pieza({nombre:"gola", tipo:"toro", c:[0,P+444,0], R:K, r:16, rot:[90,0,0], ...bronce});
pieza({nombre:"cráneo", tipo:"cuerpo", eje:"y", cuadrado:.45, secciones:[[0,8,.7,.66],[.22,10,.93,.87],[.8,8,1,.94],[1.28,4,.92,.86],[1.62,0,.68,.64],[1.76,-3,.46,.43],[1.83,-4,.2,.19]].map(s => [Y0+s[0]*K,0,s[1],s[2]*K,s[3]*K]), ...viejo(PLACA)});
pieza({nombre:"mandíbula", tipo:"cuerpo", eje:"y", cuadrado:.55, secciones:[[Y0-14,0,14,K*.5,K*.6],[Y0+K*.04,0,17,K*.68,K*.78],[Y0+K*.22,0,16,K*.74,K*.84],[Y0+K*.3,0,14,K*.7,K*.78]], ...viejo(PLACA3)});
pieza({nombre:"rejilla de la voz", tipo:"caja", c:[-K*.32,Y0+K*.12,16+K*.74], r:[4.5,K*.1,14], redondeo:3, repite:{n:5,paso:[K*.16,0,0]}, ...hierro});
pieza({nombre:"nervio central del casco", tipo:"tubo", puntos:[[0,Y0+K*1.56,K*.66,8],[0,Y0+K*1.83,K*.1,12],[0,Y0+K*1.68,-K*.52,11],[0,Y0+K*1.2,-K*.86,8]], ...bronce});
pieza({nombre:"nervios laterales del casco", tipo:"tubo", puntos:[[K*.42,Y0+K*1.46,K*.64,6],[K*.42,Y0+K*1.74,K*.08,9],[K*.42,Y0+K*1.5,-K*.6,8],[K*.42,Y0+K*1.16,-K*.8,6]], espejo:true, ...hierro});
pieza({nombre:"placa de la nuca", tipo:"caja", c:[0,Y0+K*.7,-K*.84], r:[K*.46,K*.34,15], redondeo:8, ...viejo(PLACA2)});
pieza({nombre:"ranuras de la nuca", tipo:"caja", c:[0,Y0+K*.86,-K*.84-13], r:[K*.3,4,6], redondeo:2, repite:{n:3,paso:[0,-K*.16,0]}, ...hierro});

// ── El ojo ──
const yo = Y0+K*.94, zo = 8+K*.95;
const arco = (r, a0, a1, n) => Array.from({length:n}, (_,i) => { const a = (a0+(a1-a0)*i/(n-1))/G; return [Math.cos(a)*r, Math.sin(a)*r]; });
pieza({nombre:"carcasa del ojo", tipo:"torno", c:[0,yo,zo-50], rot:[90,0,0], curvo:false, perfil:[[-12,ojo*1.3],[0,ojo*1.58],[30,ojo*1.58],[36,ojo*1.5],[52,ojo*1.5]], ...viejo(PLACA2)});
pieza({nombre:"cuenca del ojo", tipo:"cilindro", c:[0,yo,zo-10], r:[ojo*1.26,16,ojo*1.26], rot:[90,0,0], resta:true, con:["cráneo","carcasa del ojo"], color:"#10151b", material:"metal"});
pieza({nombre:"aro del ojo", tipo:"toro", c:[0,yo,zo+2], R:ojo*1.35, r:ojo*.17, detalle:2, ...bronce});
pieza({nombre:"garras del aro", tipo:"caja", c:[0,yo+ojo*1.38,zo+5], r:[ojo*.13,ojo*.17,ojo*.2], redondeo:3, radial:{n:6,eje:"z",c:[0,yo]}, ...hierro});
pieza({nombre:"halo del ojo", tipo:"toro", c:[0,yo,zo-22], R:ojo*1.13, r:5, color:"#7ed6ff", luz:true, detalle:2});
pieza({nombre:"ojo de luz", tipo:"elipsoide", c:[0,yo,zo-16], r:[ojo,ojo,ojo*.56], color:"#1e9bff", luz:true, detalle:2});
pieza({nombre:"iris", tipo:"toro", c:[0,yo,zo-16+ojo*.45], R:ojo*.62, r:ojo*.065, color:"#0b3f94", material:"metal", detalle:2});
pieza({nombre:"pupila de luz", tipo:"elipsoide", c:[0,yo,zo-16+ojo*.5], r:[ojo*.34,ojo*.34,ojo*.14], color:"#c4f0ff", luz:true, detalle:2});
pieza({nombre:"brillo del ojo", tipo:"elipsoide", c:[-ojo*.32,yo+ojo*.34,zo-16+ojo*.52], r:[ojo*.1,ojo*.1,ojo*.06], color:"#ffffff", luz:true});
pieza({nombre:"párpado de hierro", tipo:"silueta", puntos:arco(ojo*1.2,30,150,11), c:[0,yo,zo+6], grosor:10, rot:[0,0,-6], ...viejo(PLACA3)});
grupo({c:[0,yo-3,zo-ojo*.54], rot:[18,0,0]}, () => { // visera de media luna: nace de la carcasa, cae hacia delante como un ceño y muere en los lados
  const punto = g => { const a = g/G, q = Math.cos(a); return [Math.sin(a)*ojo*1.68, q*ojo*1.68, q*q*ojo*1.15, q]; };
  pieza({nombre:"visera", tipo:"cuerpo", cuadrado:.6, secciones:[-68,-60,-44,-22,0,22,44,60,68].map(g => {
    const [x,y,v,q] = punto(g), f = Math.abs(g) > 65 ? .55 : 1; return [x,y,v*.45-14,Math.min(13,6.5/q)*f,(8+v*.55)*f]; }), ...viejo(PLACA3)});
  pieza({nombre:"ribete de la visera", tipo:"tubo", puntos:[-64,-42,-21,0,21,42,64].map(g => { const [x,y,v] = punto(g); return [x,y,v-7,5]; }), ...bronce});
});
for (const s of [1,-1]) {
  const n = s>0 ? "derecha" : "izquierda";
  pieza({nombre:\`oreja \${n}\`, tipo:"cilindro", c:[s*K*.98,yo-4,0], r:[K*.36,17,K*.36], rot:[0,0,90], redondeo:5, detalle:2, ...bronce});
  pieza({nombre:\`tapa de la oreja \${n}\`, tipo:"cilindro", c:[s*(K*.98+16),yo-4,0], r:[K*.23,8,K*.23], rot:[0,0,90], redondeo:3, detalle:2, ...viejo(PLACA2)});
  pieza({nombre:\`tornillo de la oreja \${n}\`, tipo:"tornillo", c:[s*(K*.98+23),yo-4,0], r:12, alto:8, rot:[0,90*s,0], ...hierro});
}
pieza({nombre:"antena", tipo:"tubo", puntos:[[-K*1.02,yo+K*.26,-8,7],[-K*1.1,yo+K*.62,-14,5],[-K*1.02,yo+K*1.0,-24,4]], ...hierro});
pieza({nombre:"bola de la antena", tipo:"elipsoide", c:[-K*1.02,yo+K*1.02,-24], r:[10,10,10], ...bronce});
pieza({nombre:"antena rota", tipo:"tubo", curvo:false, puntos:[[K*1.02,yo+K*.26,-8,7],[K*1.08,yo+K*.46,-12,5.5],[K*1.2,yo+K*.52,-10,4]], ...hierro});
pieza({nombre:"manto de musgo del casco", tipo:"elipsoide", c:[K*.53,Y0+K*1.4,-K*.06], r:[K*.46,K*.34,K*.58], rot:[0,0,-42], ...musgo(VERDES[0])});
pieza({nombre:"almohadillas del casco", tipo:"elipsoide", c:[0,0,2], r:[11,11,7], color:VERDES[1], material:"tela", esparce:{sobre:"manto de musgo del casco", n:34, lado:[.75,1,0], abre:62, giro:80, varia:[.6,1.4], tonos:VERDES}});
pieza({nombre:"brotes del casco", ...brizna, esparce:{sobre:"manto de musgo del casco", n:9, lado:[.6,1,0], abre:50, hacia:[0,1,0], giro:70, varia:[.5,.8], tonos:BROTES}});

// ── Hombros con su jardín ──
const FLORES = [["#fbf5e6","#f3dc86","#f0ab2c",8,6.5],["#ee82ab","#b63d72","#f4c23c",5,11],["#f8d04c","#ee8f2c","#8a4416",6,9]]; // pétalo, su base, corazón, cuántos pétalos y su medio ancho
const flor = (id, p, mira, t, k) => { // nace en p y mira hacia "mira"; dentro del tramo, el tallo es el eje y
  const m = Math.hypot(...mira)/(34*t), [petalo,base,centro,n,w] = FLORES[k];
  tramo(p.map((v,i) => v+mira[i]/m), p, L => {
    pieza({nombre:\`tallo de la flor \${id}\`, tipo:"tubo", puntos:[[4,-L-14,0,4],[3,-L*.5,2,3.5],[0,0,0,3.5]], color:"#4c7030", material:"tela"});
    pieza({nombre:\`pétalos de la flor \${id}\`, tipo:"elipsoide", c:[0,3*t,14.5*t], r:[w*t,4,13*t], rot:[-20,0,0], radial:{n,eje:"y",c:[0,0]}, detalle:2, color:petalo, material:"tela",
      capas:[{tipo:"degradado",color:base,eje:"z",de:19*t,a:6*t}]});
    pieza({nombre:\`corazón de la flor \${id}\`, tipo:"elipsoide", c:[0,5*t,0], r:[9*t,6.5*t,9*t], detalle:2, color:centro, material:"tela"});
  });
};
const MANTO = [[105,0],[98,.32],[78,.67],[48,.93],[30,1]]; // perfil del musgo de los hombros: altura y radio en partes de R
const enManto = (a, k, R, s) => { // punto del musgo en el rumbo a, y hacia dónde mira allí la superficie
  let i = 0; while (i < MANTO.length-2 && k > MANTO[i+1][1]) i++;
  const [ya,ra] = MANTO[i], [yb,rb] = MANTO[i+1], u = Math.cos(a/G)*s, v = Math.sin(a/G);
  return [[u*R*k, ya+(yb-ya)*(k-ra)/(rb-ra), v*R*k], [u*(ya-yb), (rb-ra)*R, v*(ya-yb)]];
};
const hombro = (lado, h, R, s, matas, ramo, lenguas) => {
  const manto = \`manto de musgo \${lado}\`;
  pieza({nombre:\`rótula del hombro \${lado}\`, tipo:"elipsoide", c:h, r:[R*.68,R*.66,R*.66], ...hierro});
  grupo({c:[h[0],h[1]-6,h[2]], rot:[0,0,-15*s]}, () => {
    pieza({nombre:\`hombrera \${lado}\`, tipo:"torno", c:[0,0,0], perfil:[[-40,R*.84],[-35,R],[-16,R*1.07],[6,R*1.03],[44,R*.88],[74,R*.62],[92,R*.3],[98,0]], ...viejo(s>0?PLACA:PLACA3)});
    pieza({nombre:\`ribete de la hombrera \${lado}\`, tipo:"toro", c:[0,-20,0], R:R*1.06, r:10, rot:[90,0,0], ...bronce});
    pieza({nombre:\`remaches de la hombrera \${lado}\`, tipo:"elipsoide", c:[R*1.04,4,0], r:[6,7,7], radial:{n:16,eje:"y",c:[0,0]}, ...hierro});
    pieza({nombre:manto, tipo:"torno", c:[0,0,0], perfil:[[18,R*.94],[30,R*1.0],[48,R*.93],[78,R*.67],[98,R*.32],[105,0]], ...musgo(VERDES[0])});
    ramo.forEach(([a,k,t,c],i) => flor(\`\${lado} \${i+1}\`, ...enManto(a, k, R, s), t, c));
    lenguas.forEach(([a,fin,g],i) => { // el musgo rebosa por encima del ribete y cuelga, cada lengua con su largo
      const u = Math.cos(a/G)*s, v = Math.sin(a/G);
      pieza({nombre:\`lengua de musgo \${lado} \${i+1}\`, tipo:"tubo", puntos:[[.88,44,.9],[1.01,14,1],[1.09,-18,.85],[1.1,fin,.45]].map(([k,y,q]) => [u*R*k,y,v*R*k,g*q]), ...musgo(VERDES[i%3]), relieve:{tipo:"bultos",tam:24,alto:6}});
    });
    for (let i = 0; i < matas; i++) {
      const a = (i+azar(-.3,.3))/matas*2*Math.PI;
      pieza({nombre:\`colgajo de musgo \${lado} \${i+1}\`, tipo:"elipsoide", c:[Math.cos(a)*R*.9,azar(6,22),Math.sin(a)*R*.9], r:[azar(20,30),azar(18,30),azar(20,30)], ...musgo(VERDES[i%3])});
    }
  });
  pieza({nombre:\`almohadillas de musgo \${lado}\`, tipo:"elipsoide", c:[0,0,2], r:[11,11,8], color:VERDES[1], material:"tela", esparce:{sobre:manto, n:s>0?130:100, lado:[0,1,0], abre:80, giro:90, varia:[.6,1.4], tonos:VERDES}});
  pieza({nombre:\`hojas tiernas \${lado}\`, tipo:"elipsoide", c:[0,9,9], r:[8,15,4], rot:[38,0,0], color:"#7fae45", material:"tela", esparce:{sobre:manto, n:44, lado:[0,1,0], abre:82, hacia:[0,1,0], giro:60, varia:[.8,1.35], tonos:["#7fae45","#93bf55","#649638"]}});
  pieza({nombre:\`florecillas \${lado}\`, tipo:"capsula", a:[0,0,0], b:[0,0,17], ra:4, rb:7.5, color:"#fff7e0", material:"tela", esparce:{sobre:manto, n:24, lado:[0,1,0], abre:80, giro:40, varia:[.7,1.15], tonos:["#fff7e0","#f7c4d6","#ffe38c"]}});
  pieza({nombre:\`helechos \${lado}\`, ...brizna, esparce:{sobre:manto, n:s>0?36:28, lado:[0,1,0], abre:72, hacia:[0,1,0], giro:70, varia:[.7,1.3], tonos:BROTES}});
  lenguas.forEach(([a],i) => pieza({nombre:\`almohadillas de la lengua \${lado} \${i+1}\`, tipo:"elipsoide", c:[0,0,2], r:[10,10,7], color:VERDES[1], material:"tela",
    esparce:{sobre:\`lengua de musgo \${lado} \${i+1}\`, n:14, lado:[Math.cos(a/G)*s,.3,Math.sin(a/G)], abre:95, giro:90, varia:[.6,1.3], tonos:VERDES}}));
};
// Cada flor: rumbo (90 = delante, 0 = hacia fuera), distancia al centro, tamaño y clase. Cada lengua: rumbo, hasta dónde cuelga y grosor
hombro("derecho", hD, RD, 1, 9, [[97,.86,1.25,0],[58,.8,1.05,1],[76,.4,1.05,2],[136,.8,1,1],[17,.84,1.15,0],[156,.36,.95,0],[334,.8,1.05,2],[304,.42,1.1,1],[266,.85,1.2,0],[228,.6,1,1],[296,.88,.95,2]],
  [[97,-64,22],[48,-46,19],[262,-66,21],[306,-42,18]]);
hombro("izquierdo", hI, RI, -1, 7, [[86,.85,1.15,1],[44,.82,1.05,0],[64,.34,1,2],[126,.76,1,0],[6,.8,1.1,2],[322,.76,1,1],[272,.84,1.15,1],[222,.55,1,0]],
  [[84,-56,20],[128,-40,17],[262,-58,19]]);
flor("del casco", [K*.74,Y0+K*1.63,K*.04], [.67,.74,.2], 1, 0);
flor("del casco, detrás", [K*.73,Y0+K*1.6,-K*.36], [.64,.7,-.32], .85, 1);
flor("de la caldera", [W*.02,P+400,zm-10], [.1,1,-.5], 1.1, 2);

// ── Lianas ──
const liana = (id, pts, cada = 34) => { // cada: distancia entre hojas
  let largo = 0;
  for (let i = 1; i < pts.length; i++) largo += Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1], pts[i][2]-pts[i-1][2]);
  pieza({nombre:\`liana \${id}\`, tipo:"tubo", puntos:pts, color:"#4a5f2b", material:"madera"});
  // dos juegos de hojas anchas, cruzados: la liana se ve frondosa desde cualquier lado
  [48,-42].forEach((g,j) => pieza({nombre:\`hojas de la liana \${id}, \${j ? "envés" : "haz"}\`, tipo:"silueta", c:[0,0,0], puntos:[[-5,0],[-4,11],[5,23],[18,28],[23,19],[17,8],[8,0],[17,-8],[23,-19],[18,-28],[5,-23],[-4,-11]], grosor:6, abombado:.5, rot:[g,0,0], detalle:2,
    color:j ? "#587f30" : "#74a03c", material:"tela", repite:{n:Math.max(4,Math.round(largo/cada))-j, camino:pts.map(p => [p[0],p[1],p[2]])}}));
};
const colgante = (id, h, R, ang, largo) => liana(id, [[.78,34,5],[1.1,4,6],[1.17,-largo*.4,5],[1.08,-largo*.75,4.5],[1.13,-largo,3]].map(([k,y,r]) => [h[0]+Math.cos(ang/G)*R*k, h[1]+y, h[2]+Math.sin(ang/G)*R*k, r]));
colgante("del hombro derecho, delante", hD, RD, 112, 190);
colgante("del hombro derecho, corta", hD, RD, 70, 105);
colgante("del hombro derecho, detrás", hD, RD, 252, 170);
colgante("del hombro izquierdo, delante", hI, RI, 74, 135);
colgante("del hombro izquierdo, detrás", hI, RI, 285, 180);
tramo(cD, mD, L => liana("enroscada en el antebrazo", Array.from({length:7}, (_,i) => { // se apoya en los nervios y mete las puntas en la chapa
  const t = .42+i*.055, a = (75-i*45)/G, r = U*(.57+.2*t)+(i%6 ? 8 : -14);
  return [Math.cos(a)*r, -L*t, Math.sin(a)*r, i<6 ? 6 : 4]; }), 62));

// ── Brazo del puño enorme ──
pieza({nombre:"núcleo del brazo derecho", tipo:"tubo", puntos:[[...hD,46],[...cD,43],[...mD,U*.42]], ...hierro});
tramo(hD, cD, L => {
  pieza({nombre:"brazo derecho", tipo:"cuerpo", eje:"y", cuadrado:0, secciones:[[-L*.88,0,0,48,48],[-L*.72,0,0,59,59],[-L*.48,0,0,61,61],[-L*.28,0,0,50,50]], ...viejo(PLACA2)});
  pieza({nombre:"anillo del brazo derecho", tipo:"torno", c:[0,0,0], curvo:false, perfil:[[-L*.68,56],[-L*.665,67],[-L*.575,67],[-L*.56,56]], ...bronce});
});
pieza({nombre:"codo derecho", tipo:"cilindro", c:cD, r:[53,60,53], rot:[0,0,90], redondeo:10, ...hierro});
pieza({nombre:"tapa del codo derecho", tipo:"cilindro", c:[cD[0]+59,cD[1],cD[2]], r:[36,8,36], rot:[0,0,90], redondeo:4, ...bronce});
pieza({nombre:"tornillo del codo derecho", tipo:"tornillo", c:[cD[0]+66,cD[1],cD[2]], r:16, alto:10, rot:[0,90,0], ...hierro});
tramo(cD, mD, L => {
  pieza({nombre:"antebrazo derecho", tipo:"cuerpo", eje:"y", cuadrado:.25, secciones:[[-L*1.05,0,0,U*.6,U*.57],[-L*.92,0,0,U*.7,U*.67],[-L*.62,0,0,U*.68,U*.65],[-L*.36,0,0,U*.55,U*.53],[-L*.15,0,0,U*.4,U*.4]], ...viejo(PLACA, [greca(U/108,1,[U*.075,-3],{lado:1})])});
  pieza({nombre:"nervios del antebrazo", tipo:"tubo", puntos:[[U*.5,-L*.28,0,6],[U*.65,-L*.5,0,7],[U*.71,-L*.72,0,7],[U*.7,-L*.9,0,6]], radial:{n:6,eje:"y",c:[0,0]}, ...hierro});
  pieza({nombre:"aro del antebrazo", tipo:"torno", c:[0,0,0], curvo:false, perfil:[[-L*.37,U*.48],[-L*.355,U*.62],[-L*.265,U*.57],[-L*.25,U*.42]], ...bronce});
  pieza({nombre:"brazalete derecho", tipo:"torno", c:[0,0,0], curvo:false, perfil:[[-L*1.11,U*.6],[-L*1.1,U*.8],[-L*1.06,U*.83],[-L*1.02,U*.79],[-L*.93,U*.79],[-L*.89,U*.83],[-L*.85,U*.8],[-L*.84,U*.62]], ...bronce});
  pieza({nombre:"remaches del brazalete", tipo:"elipsoide", c:[U*.79,-L*.975,0], r:[7,7,7], radial:{n:14,eje:"y",c:[0,0]}, ...hierro});
});
pieza({nombre:"manguera del brazo", tipo:"tubo", puntos:[[W-20,P+372,-RD*.6,10],[cD[0]-14,P+304,-82,10],[cD[0]+4,cD[1]-6,-74,10],[cD[0]+30,cD[1]-64,-U*.4,10]], ...goma});
pieza({nombre:"manguera fina del brazo", tipo:"tubo", puntos:[[W+16,P+368,-RD*.62,7],[cD[0]+18,P+296,-80,7],[cD[0]+30,cD[1]-4,-66,7],[cD[0]+44,cD[1]-62,-U*.36,7]], color:"#7a3426", material:"goma"});

// ── El puño ──
grupo({c:pD, rot:[0,-12,10]}, () => {
  pieza({nombre:"puño: palma", tipo:"cuerpo", eje:"y", cuadrado:.75, secciones:[[-U*.56,0,0,U*.78,U*.46],[-U*.42,0,0,U*.86,U*.55],[U*.36,0,0,U*.88,U*.6],[U*.7,0,0,U*.74,U*.55],[U*.96,0,0,U*.56,U*.48]], ...viejo(PLACA2)});
  pieza({nombre:"puño: interior de los dedos", tipo:"cuerpo", eje:"y", cuadrado:.8, secciones:[[-U,0,0,U*.78,U*.3],[-U*.72,0,0,U*.81,U*.37],[-U*.4,0,0,U*.81,U*.42]], ...hierro});
  pieza({nombre:"puño: placa de la palma", tipo:"caja", c:[0,U*.2,-U*.57], r:[U*.64,U*.32,U*.1], redondeo:U*.07, ...viejo(PLACA, [greca(U/125,1,[-U*.22,0],{lado:-1}), greca(U/125,-1,[U*.22,0],{lado:-1})])});
  pieza({nombre:"puño: tornillos de la palma", tipo:"tornillo", c:[U*.54,U*.42,-U*.66], r:U*.05, alto:U*.06, rot:[0,180,0], repite:{n:2,paso:[0,-U*.44,0]}, espejo:true, ...hierro});
  pieza({nombre:"puño: placa lateral", tipo:"caja", c:[U*.87,-U*.03,0], r:[U*.07,U*.31,U*.42], redondeo:U*.05, ...viejo(PLACA)});
  pieza({nombre:"puño: tornillos de la placa lateral", tipo:"tornillo", c:[U*.93,U*.19,U*.32], r:U*.05, alto:U*.06, rot:[0,90,0], repite:{n:2,paso:[0,-U*.44,0]}, espejoZ:true, ...hierro});
  pieza({nombre:"puño: engranaje lateral", tipo:"engranaje", c:[U*.95,-U*.03,0], R:U*.26, r:U*.06, dientes:10, hondo:U*.06, grosor:U*.1, rot:[0,90,0], detalle:2, ...bronce});
  pieza({nombre:"puño: tornillo lateral", tipo:"tornillo", c:[U*.99,-U*.03,0], r:U*.1, alto:U*.07, rot:[0,90,0], ...hierro});
  pieza({nombre:"puño: placa del dorso", tipo:"caja", c:[0,U*.18,U*.57], r:[U*.7,U*.37,U*.13], redondeo:U*.08, ...viejo(PLACA3, [greca(U/120,1,[-U*.34,0]), greca(U/120,-1,[U*.34,0]), {tipo:"dibujo",color:TINTA,puntos:estrella(8,U*.13,U*.07),curvo:false,c:[0,U*.02]}])});
  pieza({nombre:"puño: tornillos del dorso", tipo:"tornillo", c:[U*.6,U*.45,U*.69], r:U*.055, alto:U*.06, repite:{n:2,paso:[0,-U*.54,0]}, espejo:true, ...hierro});
  for (let i = 0; i < 4; i++) {
    const x = U*(-.66+.44*i), w = U*.2, k = [.96,1.05,1.02,.92][i], tono = [PLACA,PLACA3,PLACA2,PLACA][i], d = \`dedo \${i+1}\`;
    const chaflan = lista => lista.map(p => [U*p[0],x,U*p[1],w*p[2],U*p[3]]);
    const grabada = lado => viejo(tono, [{tipo:"linea",color:TINTA,puntos:[[-w*.5,-U*.14],[-w*.5,U*.14],[w*.5,U*.14],[w*.5,-U*.14]],grueso:4,curvo:false,cerrado:true,lado}]);
    pieza({nombre:\`puño: nudillo \${i+1}\`, tipo:"cilindro", c:[x,-U*.38,U*.44], r:[U*.28*k,w*.9,U*.28*k], rot:[0,0,90], redondeo:U*.05, ...hierro});
    pieza({nombre:\`puño: remate del nudillo \${i+1}\`, tipo:"elipsoide", c:[x,-U*.33,U*(.44+.27*k)], r:[U*.11,U*.11,U*.09], ...bronce});
    pieza({nombre:\`puño: \${d}, primera falange\`, tipo:"cuerpo", eje:"y", cuadrado:.75, secciones:chaflan([[-1.1,.43,.82,.15],[-1,.45,1,.21*k],[-.64,.47,1,.25*k],[-.5,.46,.84,.17]]), ...grabada(1)});
    pieza({nombre:\`puño: \${d}, bisagra\`, tipo:"cilindro", c:[x,-U*1.05,U*.42], r:[U*.2,w*.86,U*.2], rot:[0,0,90], redondeo:U*.04, ...bronce});
    pieza({nombre:\`puño: \${d}, segunda falange\`, tipo:"cuerpo", eje:"z", cuadrado:.75, secciones:chaflan([[-.42,-1.02,.82,.16],[-.3,-1.04,.97,.22*k],[.24,-1.05,.97,.23*k],[.4,-1.02,.82,.16]]), ...viejo(tono)});
    pieza({nombre:\`puño: \${d}, punta\`, tipo:"cuerpo", eje:"y", cuadrado:.75, secciones:chaflan([[-1.1,-.42,.78,.12],[-1,-.46,.94,.19],[-.58,-.47,.92,.2*k],[-.42,-.45,.72,.12]]), ...grabada(-1)});
  }
  pieza({nombre:"puño: base del pulgar", tipo:"elipsoide", c:[-U*.88,U*.2,U*.14], r:[U*.27,U*.3,U*.31], ...hierro});
  pieza({nombre:"puño: pulgar, primera falange", tipo:"caja", c:[-U*1.02,-U*.18,U*.24], r:[U*.17,U*.33,U*.21], redondeo:U*.08, rot:[-12,0,-5], ...viejo(PLACA3)});
  pieza({nombre:"puño: pulgar, bisagra", tipo:"cilindro", c:[-U*1.02,-U*.5,U*.32], r:[U*.19,U*.145,U*.19], rot:[0,0,90], redondeo:U*.04, ...bronce});
  pieza({nombre:"puño: pulgar, punta", tipo:"caja", c:[-U*.99,-U*.76,U*.38], r:[U*.155,U*.27,U*.18], redondeo:U*.09, rot:[-10,0,6], ...viejo(PLACA)});
  pieza({nombre:"mata de musgo del puño", tipo:"elipsoide", c:[U*.66,U*.5,-U*.04], r:[U*.44,U*.32,U*.52], rot:[0,0,-56], ...musgo(VERDES[2])});
  flor("del puño 1", [U*.91,U*.66,-U*.02], [.8,.6,.05], 1.2, 1);
  flor("del puño 2", [U*.86,U*.62,U*.3], [.73,.49,.47], .95, 0);
  flor("del puño 3", [U*.94,U*.46,-U*.34], [.9,.13,-.43], .95, 2);
});
pieza({nombre:"almohadillas del puño", tipo:"elipsoide", c:[0,0,3], r:[13,13,9], color:VERDES[0], material:"tela", esparce:{sobre:"mata de musgo del puño", n:64, lado:[1,.7,0], abre:80, giro:90, varia:[.6,1.5], tonos:UMBRIA}});
pieza({nombre:"musgo suelto del puño", tipo:"elipsoide", c:[0,0,1], r:[11,11,6], color:UMBRIA[0], material:"tela", esparce:{sobre:"puño: placa lateral", n:18, lado:[1,.4,0], abre:55, zona:[pD[0]+U*.4,pD[1]+U*.14,pD[2]-U*.7,pD[0]+U*1.4,pD[1]+U*.6,pD[2]+U*.7], giro:90, varia:[.5,1.4], tonos:UMBRIA}});
pieza({nombre:"brotes del puño", ...brizna, esparce:{sobre:"mata de musgo del puño", n:16, lado:[.8,1,0], abre:60, hacia:[0,1,0], giro:70, varia:[.6,1.1], tonos:BROTES}});

// ── Brazo fino ──
pieza({nombre:"núcleo del brazo izquierdo", tipo:"tubo", puntos:[[...hI,38],[...cI,29],[...mI,23]], ...hierro});
tramo(hI, cI, L => {
  pieza({nombre:"brazo izquierdo", tipo:"cuerpo", eje:"y", cuadrado:0, secciones:[[-L*.88,0,0,35,35],[-L*.66,0,0,45,45],[-L*.46,0,0,45,45],[-L*.28,0,0,38,38]], ...viejo(PLACA)});
  pieza({nombre:"anillo del brazo izquierdo", tipo:"torno", c:[0,0,0], curvo:false, perfil:[[-L*.63,42],[-L*.615,51],[-L*.54,51],[-L*.525,42]], ...bronce});
});
pieza({nombre:"codo izquierdo", tipo:"cilindro", c:cI, r:[38,42,38], rot:[0,0,90], redondeo:8, ...hierro});
pieza({nombre:"tapa del codo izquierdo", tipo:"cilindro", c:[cI[0]-41,cI[1],cI[2]], r:[25,7,25], rot:[0,0,90], redondeo:3, ...bronce});
pieza({nombre:"tornillo del codo izquierdo", tipo:"tornillo", c:[cI[0]-47,cI[1],cI[2]], r:11, alto:8, rot:[0,-90,0], ...hierro});
tramo(cI, mI, L => {
  pieza({nombre:"antebrazo izquierdo", tipo:"cuerpo", eje:"y", cuadrado:.35, secciones:[[-L*.98,0,0,42,40],[-L*.72,0,0,49,47],[-L*.42,0,0,43,42],[-L*.14,0,0,31,31]], ...viejo(PLACA3, [greca(.8,1,[0,-6])])});
  pieza({nombre:"brazalete izquierdo", tipo:"torno", c:[0,0,0], curvo:false, perfil:[[-L*1.02,38],[-L*1.0,56],[-L*.86,56],[-L*.84,40]], ...bronce});
  pieza({nombre:"remaches del brazalete izquierdo", tipo:"elipsoide", c:[56,-L*.93,0], r:[5,5,5], radial:{n:10,eje:"y",c:[0,0]}, ...hierro});
});
grupo({c:pI, rot:[-8,14,0]}, () => {
  pieza({nombre:"palma izquierda", tipo:"cuerpo", eje:"y", cuadrado:.6, secciones:[[-32,0,2,31,17],[-6,0,0,37,22],[22,0,0,32,21],[42,0,0,23,18]], ...viejo(PLACA2)});
  pieza({nombre:"placa de la mano izquierda", tipo:"caja", c:[0,2,20], r:[25,20,7], redondeo:5, ...viejo(PLACA3)});
  const LATON = "#b08a45"; // falanges con chaflán, como las del puño grande, y colores limpios
  const hueso = (nombre, a, b, g, color) => tramo(a, b, L => pieza({nombre, tipo:"cuerpo", eje:"y", cuadrado:.6, detalle:2,
    secciones:[[-L-g*.5,0,0,g*.5,g*.5],[-L*.95,0,0,g*.82,g*.82],[-L*.3,0,0,g,g],[g*.3,0,0,g*.8,g*.8]], ...menudo(color)}));
  for (const [n,x,k] of [["meñique",-27,.88],["medio",0,1.08],["índice",27,1]]) {
    hueso(\`\${n}: falange\`, [x,-28,4], [x*1.16,-60*k,13], 14, PLACA);
    pieza({nombre:\`\${n}: articulación\`, tipo:"cilindro", c:[x*1.16,-64*k,14], r:[13,12,13], rot:[0,0,90], redondeo:3, ...menudo(LATON)});
    hueso(\`\${n}: punta\`, [x*1.16,-68*k,14], [x*1.1,-98*k,5], 12.5, PLACA2);
  }
  hueso("pulgar izquierdo: falange", [31,8,4], [50,-20,16], 14, PLACA);
  pieza({nombre:"pulgar izquierdo: articulación", tipo:"elipsoide", c:[51,-24,17], r:[13,13,13], ...menudo(LATON)});
  hueso("pulgar izquierdo: punta", [51,-28,18], [45,-54,22], 12.5, PLACA2);
});` },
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
  })));` },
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
{ nombre: "Vikinga guerrera", pedido: "una vikinga guerrera de dibujos, con trenzas rubias largas, capa de piel de lobo, falda de cuero con tiras, antebrazos y botas vendados, un hacha de dos filos y un escudo redondo pintado", codigo: String.raw`modelo({nombre:"Vikinga guerrera", alto:172});

// ---------- MEDIDAS ----------
const yC = medida("Largo de piernas", 440, 385, 495);
const a = medida("Corpulencia", 100, 90, 116) / 100;
const kc = medida("Tamaño de la cabeza", 100, 90, 112) / 100;
const largoTrenza = medida("Largo de las trenzas", 330, 230, 400);
const Re = medida("Radio del escudo", 150, 122, 182);
const kh = medida("Filo del hacha", 100, 82, 124) / 100;
const yB = yC + 42, yM = yC + 300; // cinturón y barbilla

// ---------- AYUDAS ----------
const rad = g => g * Math.PI / 180;
const suma = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
const entre = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
const uni = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
const gira = (p, r) => {
  let [x, y, z] = p;
  const [A, B, C] = r.map(rad);
  [x, y] = [x * Math.cos(C) - y * Math.sin(C), x * Math.sin(C) + y * Math.cos(C)];
  [x, z] = [x * Math.cos(B) + z * Math.sin(B), z * Math.cos(B) - x * Math.sin(B)];
  [y, z] = [y * Math.cos(A) - z * Math.sin(A), y * Math.sin(A) + z * Math.cos(A)];
  return [x, y, z];
};
const arcos = (rx, rz, n) => {
  const L = [0];
  for (let i = 1; i <= 360; i++) L.push(L[i - 1] + Math.hypot(rx * (Math.sin(rad(i)) - Math.sin(rad(i - 1))), rz * (Math.cos(rad(i)) - Math.cos(rad(i - 1)))));
  return Array.from({length:n}, (_, k) => rad(L.findIndex(v => v >= L[360] * k / n)));
};
const h = (x, y, z) => [x * kc, yM + y * kc, z * kc]; // puntos de la cabeza, desde la barbilla

// ---------- MATERIALES ----------
const sucio = (c, k = .5) => ({tipo:"suciedad", color:c, cantidad:k});
const gasto = (c, k = .45) => ({tipo:"desgaste", color:c, cantidad:k});
const piel = {color:"#f9cbab", material:"piel"};
const cuero = {color:"#7b4a2a", material:"cuero", capas:[sucio("#3a2013"), gasto("#b98655")]};
const cueroOsc = {color:"#54301f", material:"cuero", capas:[sucio("#26140c"), gasto("#8f5f3c")]};
const bronce = {color:"#d19c41", material:"metal", capas:[sucio("#5a3c14", .6), gasto("#f8dc94", .5)]};
const acero = {color:"#aab4bc", material:"metal", capas:[sucio("#434c54", .5), gasto("#e9eff3", .5)]};
const hierro = {color:"#666f77", material:"metal", capas:[sucio("#2b3035", .6), gasto("#a9b3bb", .5)]};
const rubio = ["#efba48", "#e7ae3b", "#f4c95f"];
const pelo = c => ({color:c, material:"pelo"});
const lino = ["#e8dabd", "#d8c7a3", "#f0e5cc"];
const rojo = "#bf3529", azul = "#2f86c9", oro = "#e5bd63";
const tela = {color:"#2c7180", material:"tela"};
const sombraTela = {tipo:"degradado", color:"#1c4a58", eje:"y", de:yC + 175, a:yC + 10};

// ---------- TÚNICA ----------
pieza({nombre:"túnica", tipo:"cuerpo", eje:"y", cuadrado:.15, puntas:.2, fusion:16, ...tela, secciones:[
  [yC - 12, 0, -2, 86 * a, 64 * a], [yC + 30, 0, 0, 90 * a, 66 * a], [yC + 85, 0, 2, 75 * a, 56 * a], [yC + 140, 0, 4, 86 * a, 62 * a],
  [yC + 192, 0, 5, 97 * a, 66 * a], [yC + 236, 0, -1, 98 * a, 56 * a], [yC + 264, 0, -6, 62 * a, 44 * a], [yC + 280, 0, -6, 42 * a, 36 * a]],
  capas:[sombraTela,
    {tipo:"dibujo", color:piel.color, puntos:[[-35 * a, 154], [35 * a, 154], [0, 90]], lado:1, curvo:false},
    {tipo:"linea", color:oro, puntos:[[-38 * a, 154], [0, 87], [38 * a, 154]], grueso:8, lado:1, curvo:false},
    {tipo:"linea", color:oro, puntos:Array.from({length:21}, (_, i) => [(i - 10) * 9.5 * a, -36 + (i % 2 ? 6 : -6)]), grueso:4, curvo:false},
    {tipo:"linea", color:oro, puntos:[[-98 * a, -23], [98 * a, -23]], grueso:3.6, curvo:false},
    {tipo:"linea", color:oro, puntos:[[-98 * a, -49], [98 * a, -49]], grueso:3.6, curvo:false}]});
pieza({nombre:"busto", tipo:"elipsoide", c:[37 * a, yC + 182, 42 * a], r:[38 * a, 33, 31 * a], fusion:24, con:["túnica"], espejo:true, ...tela, capas:[sombraTela]});

// ---------- BRAZOS, MANOS Y VENDAS ----------
const brazos = [
  {s:-1, n:"del hacha", H:[-(150 * a + 96), yC + 32, 92], rot:[4, -12, 17], E:[-(106 * a + 82), yC + 122, -10]},
  {s:1, n:"del escudo", H:[150 * a + 92, yC + 6, 72], rot:[0, 28, 0], E:[106 * a + 84, yC + 116, -16]}
];
for (const b of brazos) {
  const {s, n, H, rot, E} = b;
  const S = b.S = [s * 106 * a, yC + 228, -4];
  const W = b.W = suma(H, gira([s * 13, 7, -32], rot));
  const P = suma(H, gira([s * 15, 1, -12], rot));
  b.D = suma(H, gira([s * 6, 0, 16], rot));
  grupo({c:H, rot}, () => {
    pieza({nombre:"palma " + n, tipo:"elipsoide", c:[s * 16, 0, -8], r:[15, 33, 25], fusion:8, ...piel});
    [22, 7.5, -7, -20.5].forEach((y, j) => {
      const g = 1 - j * .045;
      pieza({nombre:("dedo " + (j + 1) + " " + n), tipo:"tubo", fusion:5, con:["palma " + n], ...piel, puntos:[
        [s * 21, y, 2, 9.4 * g], [s * 15, y, 17, 9.3 * g], [0, y - 1, 21, 8.8 * g], [-s * 15, y - 1, 13, 8.2 * g], [-s * 17, y - 1, -2, 7 * g]]});
    });
    pieza({nombre:"pulgar " + n, tipo:"tubo", fusion:6, con:["palma " + n], ...piel, puntos:[
      [s * 12, 24, -18, 10.5], [-s * 6, 33, -14, 10], [-s * 19, 31, 2, 9], [-s * 14, 27, 18, 7.5]]});
    pieza({nombre:"uña del pulgar " + n, tipo:"elipsoide", c:[-s * 12, 29, 24], r:[5, 4.5, 2.5], rot:[-20, -s * 20, 0], color:"#fbdcc8", material:"hueso"});
  });
  pieza({nombre:"brazo " + n, tipo:"tubo", ...piel, con:["palma " + n], puntos:[
    [...S, 36 * a], [...entre(S, E, .5), 32 * a], [...E, 26], [...suma(entre(E, W, .38), [s * 3, 0, 0]), 28], [...W, 19], [...P, 17]]});
  pieza({nombre:"manga " + n, tipo:"tubo", fusion:16, con:["túnica"], ...tela, capas:[sombraTela], puntos:[
    [s * 84 * a, yC + 232, -4, 40 * a], [...S, 43 * a], [...entre(S, E, .24), 43.5 * a], [...entre(S, E, .4), 44.5 * a]]});
  // puño grueso: tapa el borde donde la manga deja salir el brazo
  const dB = uni([E[0] - S[0], E[1] - S[1], E[2] - S[2]]);
  pieza({nombre:"puño de la manga " + n, tipo:"toro", c:suma(entre(S, E, .4), dB.map(v => v * 27 * a)), R:35 * a, r:8.5, rot:[Math.atan2(-dB[1], dB[2]) * 180 / Math.PI, Math.asin(dB[0]) * 180 / Math.PI, 0], color:"#225b6b", material:"tela"});
  pieza({nombre:"ribete de la manga " + n, tipo:"cinta", sobre:"manga " + n, rodea:.93, ancho:13, grosor:5, color:oro, material:"tela", capas:[{tipo:"costura", color:"#8f6420", margen:3, puntada:7, hueco:5}]});
  for (let i = 0; i < 6; i++)
    pieza({nombre:("venda " + (i + 1) + " " + n), tipo:"cinta", sobre:"brazo " + n, rodea:.54 + i * .068, ancho:20, grosor:5, inclina:[0, 0, i % 2 ? 9 : -9], color:lino[i % 3], material:"tela", capas:[sucio("#8c7448", .4)]});
  const q = enPiel("brazo " + n, suma(entre(E, W, .22), [s * 70, 0, 20]));
  pieza({nombre:"cinta del vendaje " + n, tipo:"tubo", rz:7, puntos:[[q[0] - s * 2, q[1], q[2], 3], [q[0] + s * 9, q[1] - 16, q[2] + 2, 3], [q[0] + s * 7, q[1] - 38, q[2] + 5, 2.5]], color:lino[1], material:"tela"});
}

// ---------- PIERNAS Y BOTAS ----------
for (const s of [1, -1]) {
  const n = s > 0 ? "izquierda" : "derecha", X = v => s * v * 1.1 * a;
  pieza({nombre:"pierna " + n, tipo:"tubo", ...piel, fusion:12, con:["palma del hacha"], puntos:[[X(46), yC + 10, 0, 50 * a], [X(53), yC * .76, 3, 46 * a], [X(58), yC * .64, 5, 39], [X(60), yC * .555, 6, 32], [X(62), yC * .42, -5, 37], [X(66), yC * .17, -6, 25]]});
  pieza({nombre:"rodilla " + n, tipo:"elipsoide", c:[X(60), yC * .565, 26], r:[23, 28, 14], fusion:22, con:["pierna " + n], ...piel});
  pieza({nombre:"bota " + n, tipo:"cuerpo", eje:"y", puntas:.15, fusion:14, con:["palma del hacha"], ...cuero, secciones:[
    [16, X(66), -4, 37, 42], [60, X(66), -8, 36, 39], [yC * .25, X(65), -7, 38, 40], [yC * .36, X(63), -4, 43, 44], [yC * .445, X(62), -2, 47, 48]]});
  pieza({nombre:"empeine " + n, tipo:"cuerpo", eje:"z", puntas:.9, fusion:14, con:["bota " + n], ...cuero, secciones:[
    [-50, X(62), 30, 27, 24], [-20, X(65), 38, 36, 34], [22, X(69), 37, 38, 33], [64, X(75), 29, 41, 27], [98, X(80), 25, 35, 21], [120, X(83), 22, 19, 13]]});
  pieza({nombre:"puntera " + n, tipo:"cuerpo", eje:"z", puntas:.85, ...cueroOsc, secciones:[[72, X(76), 28, 42.5, 28.5], [98, X(80), 25, 37.5, 23], [124, X(83.5), 22, 20, 14]]});
  pieza({nombre:"suela " + n, tipo:"cuerpo", eje:"z", cuadrado:.7, puntas:.6, color:"#3a281d", material:"cuero", capas:[{tipo:"rayas", color:"#1d130d", eje:"z", tam:17, ancho:.35}], secciones:[
    [-56, X(61), 9, 31, 9], [-12, X(66), 9, 39, 9], [60, X(74.5), 9, 46, 9], [104, X(81), 9, 40, 9], [131, X(84.5), 9, 19, 9]]});
  pieza({nombre:"correa del empeine " + n, tipo:"cinta", sobre:"empeine " + n, rodea:.52, ancho:17, grosor:6, ...cueroOsc});
  for (let i = 0; i < 5; i++)
    pieza({nombre:("venda de bota " + n + " " + (i + 1)), tipo:"cinta", sobre:"bota " + n, rodea:.32 + i * .125, ancho:25, grosor:5, inclina:[0, 0, i % 2 ? 8 : -8], color:lino[(i + 1) % 3], material:"tela", capas:[sucio("#8c7448", .45)]});
  const helice = sg => Array.from({length:17}, (_, k) => {
    const t = k / 16, y = yC * .355 - t * (yC * .355 - 62), g = rad(90 + sg * t * 720), d = [Math.cos(g), 0, Math.sin(g)];
    const p = enPiel("bota " + n, [X(64) + d[0] * 200, y, -5 + d[2] * 200], [-d[0], 0, -d[2]]);
    return [p[0] + d[0] * 6, p[1], p[2] + d[2] * 6, 3.6];
  });
  pieza({nombre:"cordón " + n + " 1", tipo:"tubo", puntos:helice(1), ...cueroOsc});
  pieza({nombre:"cordón " + n + " 2", tipo:"tubo", puntos:helice(-1), ...cueroOsc});
  const [lx, ly, lz] = helice(1)[0];
  pieza({nombre:"nudo " + n, tipo:"elipsoide", c:[lx, ly, lz + 2], r:[7, 6, 5], ...cueroOsc});
  for (const l of [-1, 1])
    pieza({nombre:("lazada " + n + " " + (l > 0 ? 1 : 2)), tipo:"tubo", cerrado:true, puntos:[[lx, ly, lz + 2, 3], [lx + l * 13, ly + 8, lz + 1, 3], [lx + l * 20, ly - 1, lz - 3, 3], [lx + l * 11, ly - 6, lz + 1, 3]], ...cueroOsc});
  pieza({nombre:"ribete de piel " + n, tipo:"toro", c:[X(62), yC * .445, -2], R:45, r:13, rot:[90, 0, 0], fusion:8, con:["palma del hacha"], ...pelo("#cdc3b5"), capas:[{tipo:"manchas", color:"#a89f94", tam:26, cantidad:.4}]});
  pieza({nombre:"pelo de bota " + n, tipo:"mechon", largo:36, ancho:14, grueso:10, levanta:6, riza:5, material:"pelo", esparce:{sobre:"ribete de piel " + n, n:56, hacia:[0, -1, 0], giro:13, varia:[.7, 1.2]}});
}

// ---------- FALDA DE CUERO CON TIRAS ----------
pieza({nombre:"falda", tipo:"cuerpo", eje:"y", puntas:.05, ...cueroOsc, secciones:[
  [yC - 106, 0, 0, 123 * a, 101 * a], [yC - 70, 0, 0, 118 * a, 96 * a], [yC - 10, 0, 0, 106 * a, 84 * a], [yC + 46, 0, 0, 91 * a, 69 * a]]});
pieza({nombre:"hueco de la falda", tipo:"cuerpo", eje:"y", puntas:.3, resta:true, con:["falda"], color:"#2a1810", secciones:[
  [yC - 130, 0, 0, 117 * a, 95 * a], [yC - 70, 0, 0, 109 * a, 87 * a], [yC - 24, 0, 0, 84 * a, 64 * a]]});
arcos(112 * a, 90 * a, 16).forEach((t, i) => {
  const L = 80 + azar(-5, 8), cy = (62 - L) / 2;
  grupo({desde:[Math.sin(t) * 672 * a, yC - 38, Math.cos(t) * 540 * a], sobre:"falda", hacia:"centro"}, () => {
    pieza({nombre:("tira " + (i + 1)), tipo:"silueta", z:3.5, grosor:9, abombado:.25, puntos:[[-17 * a, 62], [17 * a, 62], [20.5 * a, 20 - L], [0, -L], [-20.5 * a, 20 - L]],
      color:["#8a5531", "#74441f", "#9b6339"][i % 3], material:"cuero", capas:[
        {tipo:"linea", color:"#dcbd8c", puntos:[[-12 * a, 58 - cy], [-14.5 * a, 24 - L - cy], [0, 9 - L - cy], [14.5 * a, 24 - L - cy], [12 * a, 58 - cy]], grueso:3, puntada:8, hueco:6, curvo:false, lado:1},
        sucio("#3a2013"), gasto("#c4935f", .5)]});
    pieza({nombre:("remache de tira " + (i + 1)), tipo:"elipsoide", c:[0, 34, 8], r:[5.5, 5.5, 4], ...bronce});
    pieza({nombre:("rombo de tira " + (i + 1)), tipo:"caja", c:[0, 36 - L, 8], r:[7.5, 7.5, 3], rot:[0, 0, 45], redondeo:2, ...bronce});
  });
});

// ---------- CINTURÓN, HEBILLA, BANDOLERA ----------
pieza({nombre:"cinturón", tipo:"cinta", sobre:["túnica", "falda"], rodea:{eje:"y", en:yB}, ancho:50, grosor:12, color:"#40251a", material:"cuero", capas:[{tipo:"costura", color:"#e8c68e", margen:6, puntada:10, hueco:7}, sucio("#1c0f09"), gasto("#8a5c3a")]});
arcos(100 * a, 78 * a, 14).forEach((t, i) => {
  if (Math.cos(t) > .72) return;
  pieza({nombre:("remache del cinturón " + i), tipo:"elipsoide", r:[7, 7, 4.5], desde:[Math.sin(t) * 600 * a, yB, Math.cos(t) * 468 * a], sobre:"cinturón", hacia:"centro", ...bronce});
});
grupo({desde:[0, yB, 500], sobre:"cinturón"}, () => {
  pieza({nombre:"hebilla", tipo:"aro", c:[0, 0, 4], R:38, r:0, grosor:11, color:"#4b2f1b", material:"metal", rug:.6, capas:[gasto("#80572a", .4)]});
  pieza({nombre:"marco de la hebilla", tipo:"toro", c:[0, 0, 9], R:37, r:6.5, ...bronce});
  pieza({nombre:"cordoncillo de la hebilla", tipo:"toro", c:[0, 0, 9], R:28.5, r:2.2, ...bronce});
  pieza({nombre:"huella, almohadilla", tipo:"elipsoide", c:[0, -8, 10], r:[12.5, 9.5, 7], color:"#ffd978", material:"metal", rug:.3});
  [[-16, 3], [-6.2, 13], [6.2, 13], [16, 3]].forEach(([x, y], i) => pieza({nombre:("huella, dedo " + (i + 1)), tipo:"elipsoide", c:[x, y, 10], r:[5, 6.6, 6], rot:[0, 0, -x * 1.2], color:"#ffd978", material:"metal", rug:.3}));
  pieza({nombre:"placa lateral de la hebilla", tipo:"caja", c:[50, 0, 0], r:[10, 20, 5], redondeo:3, rot:[0, 22, 0], espejo:true, ...bronce});
});
// punta del cinturón, que cuelga por delante de las tiras
// las tiras cuelgan a plomo desde media falda: la punta va apoyada en su cara de delante
const zT = enPiel("falda", [16 * a, yC - 38, 500], [0, 0, -1])[2] + 11.5;
pieza({nombre:"punta del cinturón", tipo:"tubo", rx:11, puntos:[[13 * a, yC - 5, zT, 3.5], [15 * a, yC - 38, zT + 1, 3.5], [18 * a, yC - 74, zT + 1.5, 3.5]], color:"#40251a", material:"cuero", capas:[gasto("#8a5c3a")]});
pieza({nombre:"trabilla del cinturón", tipo:"caja", c:[13 * a, yC - 4, zT - 3], r:[14, 5.5, 8.5], redondeo:4, ...bronce});
pieza({nombre:"remate del cinturón", tipo:"caja", c:[18.5 * a, yC - 80, zT + 1.5], r:[13, 10, 5.5], rot:[0, 0, 5], redondeo:4, ...bronce});
pieza({nombre:"bandolera", tipo:"cinta", sobre:["túnica", "busto"], cerrado:true, ancho:38, grosor:9, color:"#4c2b1b", material:"cuero", puntos:[
  [-72 * a, yC + 256, 45 * a], [-52 * a, yC + 206, 115 * a], [-4 * a, yC + 150, 118 * a], [54 * a, yC + 96, 96 * a],
  [104 * a, yC + 62, 5], [56 * a, yC + 105, -90 * a], [-10 * a, yC + 180, -100 * a], [-62 * a, yC + 245, -72 * a]],
  capas:[{tipo:"costura", color:"#efcf98", margen:5, puntada:10, hueco:6}, sucio("#22120a"), gasto("#96653f")]});
[[-43, 195], [7, 140], [60, 91]].forEach(([x, y], i) => pieza({nombre:("tachuela de la bandolera " + (i + 1)), tipo:"elipsoide", r:[6, 6, 4.5], desde:[x * a, yC + y, 500], sobre:"bandolera", ...bronce}));
grupo({desde:[-19 * a, yC + 167, 500], sobre:"bandolera"}, () => grupo({rot:[0, 0, -48]}, () => {
  pieza({nombre:"hebilla de la bandolera", tipo:"tubo", cerrado:true, curvo:false, puntos:[[-14, -24, 3, 4.2], [14, -24, 3, 4.2], [14, 24, 3, 4.2], [-14, 24, 3, 4.2]], ...bronce});
  pieza({nombre:"aguja de la bandolera", tipo:"capsula", a:[-14, 0, 5], b:[15, 0, 6], ra:3.2, rb:2.6, ...bronce});
}));
grupo({desde:[33 * a, yC + 117, 500], sobre:"bandolera"}, () => {
  pieza({nombre:"saquito", tipo:"caja", c:[0, -3, 7], r:[18, 18, 11], redondeo:8, ...cuero});
  pieza({nombre:"tapa del saquito", tipo:"caja", c:[0, 7, 10], r:[20, 11, 11], redondeo:7, ...cueroOsc});
  pieza({nombre:"botón del saquito", tipo:"elipsoide", c:[0, 0, 21], r:[5, 5, 3.5], ...bronce});
});

// ---------- CUERNO DE BEBER Y BOLSA ----------
grupo({c:[-(106 * a + 14), yC - 2, 48 * a], rot:[0, -35, 0]}, () => {
  pieza({nombre:"cuerno de beber", tipo:"tubo", puntos:[[0, 24, 0, 17], [-2, 0, 3, 15], [2, -32, 9, 11], [12, -58, 20, 6.5], [26, -74, 34, 2.5]], color:"#efe1c2", material:"hueso", capas:[{tipo:"degradado", color:"#5a3f2c", eje:"largo", de:.5, a:.95}]});
  pieza({nombre:"boca del cuerno", tipo:"cilindro", c:[0, 36, 0], r:[19.5, 8, 19.5], redondeo:4, ...bronce});
  pieza({nombre:"hidromiel", tipo:"cilindro", c:[0, 44, 0], r:[14, 2, 14], redondeo:1, color:"#c9821f", material:"ceramica", rug:.15});
  pieza({nombre:"anilla del cuerno", tipo:"cilindro", c:[1, -28, 8], r:[13.5, 4, 13.5], rot:[-14, 0, 6], redondeo:3, ...bronce});
  pieza({nombre:"correa del cuerno", tipo:"tubo", puntos:[[-14, 34, -8, 3.5], [-8, 52, -20, 3.5], [8, 52, -20, 3.5], [14, 34, -8, 3.5]], ...cueroOsc});
});
grupo({c:[102 * a, yC + 12, -48 * a], rot:[0, 115, 0]}, () => {
  pieza({nombre:"bolsa", tipo:"caja", c:[0, 0, 6], r:[26, 27, 15], redondeo:12, ...cuero});
  pieza({nombre:"solapa de la bolsa", tipo:"caja", c:[0, 13, 10], r:[28, 17, 14], redondeo:9, ...cueroOsc});
  pieza({nombre:"botón de la bolsa", tipo:"elipsoide", c:[0, 0, 24], r:[6, 6, 4], ...bronce});
});

// ---------- CABEZA ----------
// pintura de guerra: va pintada de verdad en la cara y en la mejilla (mismos trazos, cada uno desde el centro de su pieza)
const raya = (x0, y0, x1, y1, g) => ({tipo:"linea", color:azul, puntos:[[x0 * kc, y0 * kc], [x1 * kc, y1 * kc]], grueso:g * kc, lado:1, curvo:false});
const pintada = (s, cx, cy) => [raya(s * 50 - cx, 74 - cy, s * 91 - cx, 66 - cy, 10), raya(s * 55 - cx, 58 - cy, s * 86 - cx, 50 - cy, 8)];
pieza({nombre:"cabeza", tipo:"cuerpo", eje:"y", detalle:2, fusion:12, con:["palma del hacha"], ...piel, capas:[...pintada(1, 0, 111), ...pintada(-1, 0, 111)], secciones:[
  [0, 26, 24, 22], [14, 21, 51, 47], [36, 13, 78, 72], [62, 6, 95, 89], [98, 0, 103, 99], [146, -3, 105, 104], [190, -8, 86, 90], [222, -12, 36, 40]].map(([y, z, w, d]) => [yM + y * kc, 0, z * kc, w * kc, d * kc])});
pieza({nombre:"barbilla", tipo:"elipsoide", c:h(0, 16, 51), r:[25 * kc, 15 * kc, 19 * kc], fusion:18, con:["cabeza"], ...piel});
pieza({nombre:"mejilla", tipo:"elipsoide", c:h(56, 66, 55), r:[31 * kc, 25 * kc, 27 * kc], fusion:18, con:["cabeza"], espejo:true, material:"piel", color:"#f8c0a3", capas:pintada(1, 56, 66)});
const enCara = (x, y, sale = 0) => { const p = enPiel("cabeza", [x * kc, yM + y * kc, 400], [0, 0, -1]); return [p[0], p[1], p[2] + sale * kc]; };
const zb = enCara(2, 46)[2], esc = ps => ps.map(([x, y]) => [x * kc, y * kc]);
const boca = [[-31, 9], [-15, 4], [1, 2.5], [17, 5], [35, 14], [27, -5], [11, -15], [-6, -15], [-21, -5]];
pieza({nombre:"boca", tipo:"silueta", c:[2 * kc, yM + 46 * kc, zb], puntos:esc(boca), grosor:42 * kc, resta:true, con:["cabeza"], color:"#6b1d23"});
pieza({nombre:"dientes", tipo:"silueta", c:[2 * kc, yM + 46 * kc, zb - 12 * kc], puntos:esc([[-28, 8.5], [-14, 4.5], [1, 3], [16, 5.5], [32, 13], [27, 4], [14, -3.5], [1, -6], [-12, -4.5], [-22, 1]]), grosor:9 * kc, abombado:.3, color:"#fdf8ec", material:"hueso", rug:.3});
pieza({nombre:"lengua", tipo:"elipsoide", c:[5 * kc, yM + 35 * kc, zb - 13 * kc], r:[14 * kc, 6 * kc, 10 * kc], color:"#dc6a70", material:"piel", fusion:0});
pieza({nombre:"labios", tipo:"tubo", cerrado:true, detalle:2, fusion:0, color:"#d67b6c", material:"piel", puntos:boca.map(([x, y], i) => [...enCara(x + 2, y + 46, .4), [2.2, 2.8, 3.2, 2.8, 2.2, 3.4, 4.4, 4.4, 3.4][i] * kc])});
pieza({nombre:"nariz", tipo:"elipsoide", c:h(0, 81, 105), r:[13 * kc, 11 * kc, 16 * kc], fusion:10, con:["cabeza"], material:"piel", color:"#f7b797"});
pieza({nombre:"puente de la nariz", tipo:"tubo", puntos:[[...h(0, 112, 98), 6 * kc], [...h(0, 98, 103), 7 * kc], [...h(0, 85, 110), 8 * kc]], fusion:10, con:["cabeza", "nariz"], ...piel});
pieza({nombre:"aleta de la nariz", tipo:"elipsoide", c:h(10.5, 76, 100), r:[7.5 * kc, 6.5 * kc, 9 * kc], fusion:7, con:["cabeza", "nariz"], espejo:true, material:"piel", color:"#f7b797"});
pieza({nombre:"oreja", tipo:"elipsoide", c:h(109, 110, -4), r:[11 * kc, 25 * kc, 16 * kc], rot:[-10, 0, 0], fusion:8, con:["cabeza"], cuelga:false, espejo:true, ...piel});
pieza({nombre:"hueco de la oreja", tipo:"elipsoide", c:h(117, 111, -1), r:[5 * kc, 15 * kc, 9 * kc], rot:[-10, 0, 0], fusion:0, cuelga:false, espejo:true, color:"#e09376", material:"piel"});
pieza({nombre:"pendiente", tipo:"toro", c:h(118, 78, 0), R:10 * kc, r:2.8, rot:[0, 60, 0], espejo:true, ...bronce});
[[21, 88], [30, 81], [38, 89], [47, 80], [13, 95]].forEach(([x, y], i) => { for (const s of [1, -1])
  pieza({nombre:("peca " + (i * 2 + (s > 0 ? 1 : 2))), tipo:"elipsoide", r:[2.7 * kc, 2.7 * kc, 1.6], desde:[s * (x + azar(-2, 2)) * kc, yM + (y + azar(-2, 2)) * kc, 500], sobre:"cabeza", fusion:0, color:"#cb8259", material:"piel"}); });

for (const s of [1, -1]) {
  // ojos más metidos en la cara, mirada despierta y una ceja levantada
  const l = s > 0 ? "izquierdo" : "derecho", o = enCara(s * 42, 118), yP = s > 0 ? 17.5 : 14, k = Math.sqrt(1 - yP * yP / 992);
  grupo({c:[o[0], o[1], o[2] - 5 * kc], rot:[0, s * 17, 0], escala:kc}, () => {
    pieza({nombre:"globo del ojo " + l, tipo:"elipsoide", c:[0, 0, 0], r:[25, 30, 13], color:"#fffdf7", material:"ceramica", rug:.2});
    pieza({nombre:"borde del iris " + l, tipo:"elipsoide", c:[-s * 4, -1, 10.2], r:[16.5, 19, 4], color:"#17507f", material:"ceramica", rug:.2});
    pieza({nombre:"iris " + l, tipo:"elipsoide", c:[-s * 4, -1.5, 11], r:[13.8, 16.2, 4.2], color:"#46a6e2", material:"ceramica", rug:.15});
    pieza({nombre:"pupila " + l, tipo:"elipsoide", c:[-s * 4, -1, 13], r:[7.8, 9.8, 3.4], color:"#141218", material:"ceramica", rug:.1});
    pieza({nombre:"brillo del ojo " + l, tipo:"elipsoide", c:[-s * 4 - 5, 6, 15], r:[5, 6, 2.6], color:"#ffffff", luz:true});
    pieza({nombre:"brillo pequeño " + l, tipo:"elipsoide", c:[-s * 4 + 5, -8, 14.4], r:[2.6, 3, 1.9], color:"#ffffff", luz:true});
    pieza({nombre:"párpado " + l, tipo:"elipsoide", c:[0, 0, 0], r:[26.5, 31.5, 16], fusion:0, detalle:2, color:"#f4b799", material:"piel"});
    pieza({nombre:"corte del párpado " + l, tipo:"caja", c:[0, yP - 40, 0], r:[45, 40, 40], rot:[0, 0, s * 3], resta:true, con:["párpado " + l], color:"#e09c7e"});
    pieza({nombre:"pestañas " + l, tipo:"tubo", color:"#4a2a18", material:"pelo", fusion:0, puntos:[...[-.97, -.6, 0, .6, .94].map(u => [s * u * 26.5 * k, yP + u * 26.5 * k * .052, 16 * k * Math.sqrt(1 - u * u) + .8, 2.2 + (u + 1) * .8]), [s * 33, yP + 9, 0, 1.3]]});
    pieza({nombre:"pestaña de abajo " + l, tipo:"tubo", color:"#4a2a18", material:"pelo", fusion:0, puntos:[[s * 22, yP - 1, 7, 2], [s * 29, yP + 1, 2, 1.8], [s * 34, yP + 2, -2, 1]]});
    pieza({nombre:"párpado inferior " + l, tipo:"tubo", fusion:0, color:"#f4bb9d", material:"piel", puntos:[205, 238, 270, 302, 335].map(g => [25 * Math.cos(rad(g)), 30 * Math.sin(rad(g)), 1.2, 1.8])});
  });
  const c = s > 0 ? [[13, 158], [34, 171], [57, 171], [76, 157]] : [[12, 152], [34, 159], [57, 158], [75, 148]];
  pieza({nombre:"ceja " + l, tipo:"tubo", fusion:0, ...pelo("#c08431"), puntos:c.map(([x, y], i) => [...enCara(s * x, y, 1), [4.2, 6.6, 5.6, 2.2][i] * kc])});
}
pieza({nombre:"cuello", tipo:"tubo", puntos:[[0, yC + 256, -10, 33], [0, yC + 286, -6, 31], [...h(0, 14, -2), 32]], fusion:10, con:["cabeza"], ...piel});

// ---------- PELO ----------
// baja por detrás hasta la nuca: que no quede calva por la espalda
pieza({nombre:"pelo base", tipo:"cuerpo", eje:"y", fusion:8, con:["palma del hacha"], ...pelo("#e2a93f"), secciones:[
  [4, -40, 56, 36], [26, -40, 80, 54], [54, -34, 95, 72], [84, -26, 106, 87], [120, -20, 113, 99], [160, -18, 115, 104], [192, -14, 106, 99], [222, -15, 82, 80], [242, -17, 50, 50], [254, -18, 18, 18]].map(([y, z, w, d]) => [yM + y * kc, 0, z * kc, w * kc, d * kc])});
// superficie del pelo sacada de sus propias secciones: arriba del todo los mechones y la corona quedaban hundidos
const SP = [[4, -40, 56, 36], [26, -40, 80, 54], [54, -34, 95, 72], [84, -26, 106, 87], [120, -20, 113, 99], [160, -18, 115, 104], [192, -14, 106, 99], [222, -15, 82, 80], [242, -17, 50, 50], [254, -18, 18, 18]];
const enPelo = (d, hunde = 3) => {
  const u = uni(d);
  let t = 170;
  for (; t > 45; t -= .5) {
    const y = 140 + u[1] * t, j = SP.findIndex(q => q[0] > y);
    if (j < 1) continue;
    const q = entre(SP[j - 1], SP[j], (y - SP[j - 1][0]) / (SP[j][0] - SP[j - 1][0]));
    if (Math.hypot(u[0] * t / q[2], (u[2] * t - 16 - q[1]) / q[3]) <= 1) break;
  }
  t -= hunde;
  return h(u[0] * t, 140 + u[1] * t, u[2] * t - 16);
};
let nm = 0;
// 13 mechones por lado, de la raya del pelo a la raíz de cada trenza, con puntos de sobra para que ninguno se hunda
for (const s of [1, -1]) for (let i = 0; i < 13; i++) {
  const f = rad(34 + i * 16.5), ini = [s * .07, Math.sin(f), Math.cos(f)], fin = [s * .85, -.52, -.1];
  const via = (i < 3 ? [ini, [s * .93, .24 + i * .1, .22 - i * .14], [s * (.93 - i * .03), .05, -.28 - i * .08], fin] : [ini, fin]).map(uni);
  const enVia = t => { const j = Math.min(via.length - 2, Math.floor(t * (via.length - 1))); return entre(via[j], via[j + 1], t * (via.length - 1) - j); };
  pieza({nombre:("mechón peinado " + (++nm)), tipo:"tubo", fusion:4, con:["pelo base"], ...pelo(rubio[(i + (s > 0 ? 0 : 1)) % 3]),
    puntos:[0, .17, .34, .5, .66, .83, 1].map((t, j) => [...enPelo(enVia(t), [8, 5, 4, 4, 4, 4, 5][j]), [10, 13, 14, 14, 13, 11, 8][j] * kc])});
}
for (const s of [1, -1]) {
  const l = s > 0 ? "izquierda" : "derecha", b = s > 0 ? 0 : 14;
  pieza({nombre:"mechón suelto " + l, tipo:"tubo", fusion:0, ...pelo(rubio[2]), puntos:[[...h(s * 50, 192, 70), 5 * kc], [...h(s * 85, 160, 60), 9 * kc], [...h(s * 103, 110, 44), 8.5 * kc], [...h(s * 102, 74 - b, 48), 5.5 * kc], [...h(s * 93, 48 - b, 58), 1.6 * kc]]});
  // trenza larga: nace tras la oreja, cae por delante del manto
  const G = h(s * 106, 74, -20), y3 = yC + 236, yE = Math.min(G[1] - largoTrenza, y3 - 50), xE = s * 104 * a, zE = 122 * a;
  pieza({nombre:"trenza " + l, tipo:"tubo", ...pelo("#eab440"), fusion:0, relieve:{tipo:"trenza", tam:50, alto:9}, puntos:[
    [...G, 20 * kc], [s * 119 * kc, yM + 32 * kc, 10, 23], [s * (108 * a + 5), yC + 302, 62 * a, 24.5], [s * 103 * a, y3, 113 * a, 24], [s * 100 * a, (y3 + yE) / 2, 122 * a, 22], [xE, yE, zE, 17.5]],
    capas:[{tipo:"degradado", color:"#f8d77c", eje:"largo", de:.45, a:1}]});
  pieza({nombre:"lazo alto de la trenza " + l, tipo:"cinta", sobre:"trenza " + l, rodea:.1, ancho:13, grosor:5, color:rojo, material:"tela"});
  pieza({nombre:"anilla de la trenza " + l, tipo:"cinta", sobre:"trenza " + l, rodea:.6, ancho:15, grosor:6, ...bronce});
  pieza({nombre:"lazo de la trenza " + l, tipo:"cinta", sobre:"trenza " + l, rodea:.95, ancho:18, grosor:7, color:rojo, material:"tela"});
  pieza({nombre:"punta de la trenza " + l, tipo:"tubo", ...pelo(rubio[2]), fusion:0, puntos:[[xE, yE - 6, zE, 14], [xE + s * 2, yE - 30, zE + 2, 18], [xE + s * 5, yE - 56, zE + 5, 11], [xE + s * 9, yE - 80, zE + 10, 2]]});
}
// corona trenzada de oreja a oreja, con tres anillas de bronce
const corona = [[-.97, .06, -.24], [-.92, .34, .1], [-.7, .62, .34], [-.37, .77, .5], [0, .82, .55], [.37, .77, .5], [.7, .62, .34], [.92, .34, .1], [.97, .06, -.24]];
pieza({nombre:"diadema trenzada", tipo:"tubo", cuelga:false, fusion:0, ...pelo("#f4c65a"), relieve:{tipo:"trenza", tam:42, alto:7}, puntos:corona.map(d => [...enPelo(d, -8), 14 * kc])});
[.3, .5, .7].forEach((t, i) => pieza({nombre:("anilla de la diadema " + (i + 1)), tipo:"cinta", sobre:"diadema trenzada", rodea:t, ancho:13, grosor:7, ...bronce}));

// ---------- MANTO Y CAPA DE PIEL DE LOBO ----------
const gris = {color:"#a59d93", material:"pelo"};
const pts = [[18, 208, 80, 12], [2, 230, 83, 15], [-44, 246, 72, 25], [-90, 254, 42, 33], [-116, 256, -6, 38], [-82, 264, -50, 39], [0, 268, -64, 40]];
const mitad = pts.slice(0, 6).reverse().map(([x, y, z, r], i) => [-x, y, z + (i > 3 ? 13 : 0), r]);
pieza({nombre:"manto de lobo", tipo:"tubo", fusion:10, con:["pelo base"], ...gris, puntos:[...pts, ...mitad].map(([x, y, z, r]) => [x * a, yC + y, z * a, r]),
  capas:[{tipo:"manchas", color:"#887f77", tam:60, cantidad:.4}, {tipo:"manchas", color:"#c3baae", tam:44, cantidad:.3}]});
for (const s of [1, -1]) for (let i = -1; i <= 1; i++) {
  const x = s * 18 * a + i * 9, y = yC + 197 - (i ? 0 : 3), z = (s > 0 ? 82 : 95) * a + 6;
  pieza({nombre:("dedo de zarpa " + (s > 0 ? "A" : "B") + (i + 2)), tipo:"elipsoide", c:[x, y, z], r:[6.5, 8, 7], fusion:4, con:["manto de lobo"], ...pelo("#d9d1c4")});
  pieza({nombre:("garra " + (s > 0 ? "A" : "B") + (i + 2)), tipo:"tubo", puntos:[[x, y - 5, z + 4, 3], [x, y - 13, z + 5, 1.2]], color:"#3a322d", material:"hueso"});
}
grupo({c:[0, yC + 234, 113 * a]}, () => {
  pieza({nombre:"broche", tipo:"aro", c:[0, 0, 0], R:22, r:0, grosor:12, ...bronce, color:"#a87428"});
  pieza({nombre:"aro del broche", tipo:"toro", c:[0, 0, 5], R:21, r:4.5, ...bronce});
  pieza({nombre:"gema del broche", tipo:"elipsoide", c:[0, 0, 6], r:[11, 11, 7], color:"#3aa7e0", material:"cristal", rug:.1});
  pieza({nombre:"bolita del broche", tipo:"elipsoide", c:[0, 15.5, 6], r:[2.6, 2.6, 2.6], radial:{n:8, eje:"z", c:[0, 0]}, ...bronce});
});
// cabeza de lobo sobre el hombro del hacha
grupo({c:[-166 * a, yC + 274, 26], rot:[14, -36, 14], escala:1.16}, () => {
  pieza({nombre:"cráneo de lobo", tipo:"elipsoide", c:[0, 0, 0], r:[39, 29, 40], fusion:10, con:["manto de lobo"], color:"#a29a90", material:"pelo", capas:[{tipo:"degradado", color:"#6f6862", eje:"y", de:2, a:26}]});
  pieza({nombre:"hocico de lobo", tipo:"cuerpo", eje:"z", secciones:[[6, 0, -4, 28, 21], [32, 0, -7, 19, 15], [56, 0, -9, 13.5, 11.5], [72, 0, -8, 9, 8]], fusion:10, con:["cráneo de lobo"], ...pelo("#cdc5b8"), capas:[{tipo:"degradado", color:"#7b7570", eje:"y", de:-4, a:10}]});
  pieza({nombre:"trufa de lobo", tipo:"elipsoide", c:[0, -3, 73], r:[8.5, 6.5, 6], color:"#241f1f", material:"cuero", rug:.3, fusion:0});
  for (const s of [1, -1]) {
    const l = s > 0 ? "A" : "B";
    pieza({nombre:"oreja de lobo " + l, tipo:"silueta", c:[s * 24, 34, -8], grosor:13, abombado:.8, rot:[-22, s * 14, -s * 16], puntos:[[-15, -18], [15, -18], [9, 6], [1, 24], [-9, 6]], cuelga:false, ...pelo("#6f6965")});
    pieza({nombre:"interior de oreja de lobo " + l, tipo:"silueta", c:[s * 24, 32, -3], grosor:8, abombado:.6, rot:[-22, s * 14, -s * 16], puntos:[[-8, -14], [8, -14], [0, 14]], cuelga:false, fusion:0, color:"#c99a88", material:"piel"});
    pieza({nombre:"ojo cerrado de lobo " + l, tipo:"tubo", puntos:[[s * 9, 8, 36, 2.4], [s * 17, 3, 35, 3.2], [s * 26, 8, 28, 2.4]], color:"#2a2422", material:"cuero"});
    pieza({nombre:"colmillo de lobo " + l, tipo:"tubo", puntos:[[s * 9, -15, 56, 4], [s * 9, -24, 58, 2.8], [s * 8, -31, 58, 1]], color:"#fbf4e2", material:"hueso"});
  }
});
pieza({nombre:"pelo de cabeza de lobo", tipo:"mechon", largo:32, ancho:12, grueso:9, levanta:7, riza:4, material:"pelo", esparce:{sobre:"cráneo de lobo", n:60, hacia:[.4, -.3, -1], giro:14, varia:[.7, 1.2], sin:["hocico de lobo", "ojo cerrado de lobo A", "ojo cerrado de lobo B"], margen:3}});
// capa que cae por la espalda
pieza({nombre:"capa de lobo", tipo:"cuerpo", eje:"y", puntas:.1, fusion:10, con:["manto de lobo"], ...gris, secciones:[
  [-190, -84, 164, 102], [-90, -74, 152, 98], [20, -62, 136, 88], [120, -48, 122, 74], [215, -38, 112, 58], [262, -34, 70, 40]].map(([y, z, w, d]) => [yC + y, 0, z * a, w * a, d * a]),
  capas:[ // solo por fuera (lado -1): bajo claro y lomo oscuro; el forro queda limpio
    {tipo:"dibujo", color:"#d8cfc2", lado:-1, puntos:[[-210 * a, -235], [210 * a, -235], [210 * a, -176], [145 * a, -160], [92 * a, -182], [42 * a, -158], [0, -180], [-46 * a, -158], [-96 * a, -184], [-146 * a, -160], [-210 * a, -176]]},
    {tipo:"dibujo", color:"#756d66", lado:-1, puntos:[[-36 * a, 232], [36 * a, 232], [50 * a, 60], [34 * a, -110], [0, -172], [-34 * a, -110], [-50 * a, 60]]}]});
pieza({nombre:"forro de la capa", tipo:"cuerpo", eje:"y", puntas:0, resta:true, con:["capa de lobo"], color:"#6a3f2a", secciones:[
  [-206, -44, 173, 118], [-90, -36, 158, 112], [20, -26, 142, 100], [120, -14, 128, 84], [215, -6, 118, 66], [270, -2, 82, 52]].map(([y, z, w, d]) => [yC + y, 0, z * a, w * a, d * a])});
// recorta solo los cantos de la capa, que acababan en filo: dos cajas pequeñas, porque una grande dejaba sin pelo todo lo que tenía dentro
for (const s of [1, -1])
  pieza({nombre:("canto de la capa " + (s > 0 ? 1 : 2)), tipo:"caja", c:[s * 142 * a, yC - 8, -50 * a], r:[47 * a, 208, 20 * a], rot:[7.5, 0, 0], resta:true, con:["capa de lobo"], color:"#7d5139"});
// cola de lobo colgando por detrás
pieza({nombre:"cola de lobo", tipo:"tubo", cuelga:.6, fusion:10, con:["palma del hacha"], ...pelo("#91897f"), puntos:[
  [0, yC - 96, -166 * a, 9], [1, yC - 146, -190 * a, 16], [6, yC - 204, -205 * a, 23], [14, yC - 262, -208 * a, 23], [22, yC - 312, -202 * a, 14], [27, yC - 338, -194 * a, 4]],
  capas:[{tipo:"degradado", color:"#4f4842", eje:"largo", de:.6, a:.92}]});
pieza({nombre:"pelo de la cola de lobo", tipo:"mechon", largo:48, ancho:15, grueso:11, levanta:12, riza:6, material:"pelo", esparce:{sobre:"cola de lobo", n:66, hacia:"final", giro:14, varia:[.7, 1.2]}});
// mechones estrechos y largos: anchos parecían plumas
pieza({nombre:"pelaje del manto", tipo:"mechon", largo:54, ancho:15, grueso:12, levanta:11, riza:6, material:"pelo", esparce:{sobre:"manto de lobo", n:280, hacia:[0, -1, 0], giro:16, varia:[.7, 1.25], zona:[-400, 0, -400, 400, 2000, 14 * a], sin:["cráneo de lobo", "hocico de lobo"], margen:4}});
pieza({nombre:"pelaje del pecho", tipo:"mechon", largo:36, ancho:14, grueso:11, levanta:8, riza:5, material:"pelo", esparce:{sobre:"manto de lobo", n:150, hacia:[0, -1, 0], giro:14, varia:[.7, 1.2], zona:[-400, 0, 14 * a, 400, 2000, 400], sin:["broche", "cráneo de lobo", "hocico de lobo"], margen:4}});
pieza({nombre:"pelaje de la capa", tipo:"mechon", largo:72, ancho:17, grueso:12, levanta:9, riza:7, material:"pelo", esparce:{sobre:"capa de lobo", n:320, lado:[0, 0, -1], abre:92, hacia:[0, -1, 0], giro:12, varia:[.7, 1.25], sin:["cola de lobo"], margen:2}});
pieza({nombre:"pelo suelto de la capa", tipo:"mechon", largo:62, ancho:14, grueso:11, levanta:15, riza:9, material:"pelo", esparce:{sobre:"capa de lobo", n:140, lado:[0, 0, -1], abre:92, hacia:[0, -1, 0], giro:22, varia:[.7, 1.2], tonos:["#bfb6aa", "#978e84", "#857c74"], sin:["cola de lobo"], margen:2}});
pieza({nombre:"flecos de la capa", tipo:"mechon", largo:84, ancho:18, grueso:12, levanta:7, riza:7, material:"pelo", esparce:{sobre:"capa de lobo", n:76, lado:[0, 0, -1], abre:92, zona:[-240 * a, yC - 200, -260 * a, 240 * a, yC - 150, 20], hacia:[0, -1, 0], giro:12, varia:[.8, 1.25], tonos:["#e0d8cb", "#cec5b8", "#bbb2a6"]}});

// ---------- HACHA DE DOS FILOS ----------
grupo({c:brazos[0].H, rot:brazos[0].rot}, () => {
  const yF = 262, medio = [[15, 25], [42, 31], [66, 54], [84, 94], [106, 48], [114, 0], [106, -48], [84, -94], [66, -54], [42, -31], [15, -25]].map(([x, y]) => [x * kh, y * kh]);
  const otro = ps => ps.map(([x, y]) => [-x, y]);
  const filo = medio.slice(3, 8), dibujo = [[34, 17], [58, 31], [76, 48], [88, 0], [76, -48], [58, -31], [34, -17]].map(([x, y]) => [x * kh, y * kh]);
  pieza({nombre:"mango del hacha", tipo:"tubo", puntos:[[0, -196, 0, 11], [0, -110, 2, 10], [0, 0, 0, 10.5], [0, 140, -2, 11], [0, 300, 0, 12.5]], color:"#8d5c35", material:"madera", rug:.45, capas:[sucio("#3c2412"), gasto("#c79663", .4)]});
  pieza({nombre:"cuero del mango", tipo:"tubo", puntos:[[0, -150, 2, 13], [0, -95, 2, 13], [0, -46, 1, 13]], color:"#5b2f22", material:"cuero", capas:[{tipo:"rayas", color:"#c79a63", eje:"largo", tam:20, ancho:.28, espiral:1}]});
  pieza({nombre:"pomo del hacha", tipo:"torno", c:[0, -216, 0], perfil:[[0, 4], [6, 15], [18, 18], [27, 13], [33, 15], [40, 15]], ...bronce});
  pieza({nombre:"hojas del hacha", tipo:"silueta", c:[0, yF, 0], grosor:20, abombado:.85, puntos:[...medio, ...otro(medio).reverse()], color:"#9fabb5", material:"metal", rug:.3, capas:[
    {tipo:"linea", color:"#eef3f6", puntos:filo, grueso:17 * kh}, {tipo:"linea", color:"#eef3f6", puntos:otro(filo), grueso:17 * kh},
    {tipo:"linea", color:"#c8923a", puntos:dibujo, grueso:4.5, cerrado:true}, {tipo:"linea", color:"#c8923a", puntos:otro(dibujo), grueso:4.5, cerrado:true}, sucio("#3f4a53", .4)]});
  pieza({nombre:"ojo del hacha", tipo:"caja", c:[0, yF, 0], r:[20, 36 * kh, 18], redondeo:8, ...hierro});
  pieza({nombre:"aro del hacha", tipo:"cilindro", c:[0, yF + 35 * kh, 0], r:[22, 6, 20], redondeo:4, repite:{n:2, paso:[0, -70 * kh, 0]}, ...bronce});
  pieza({nombre:"clavo del hacha", tipo:"tornillo", c:[0, yF, 17], r:9, alto:6, espejoZ:true, ...bronce});
  pieza({nombre:"punta del hacha", tipo:"torno", c:[0, yF + 38 * kh, 0], perfil:[[0, 15], [8, 16], [17, 10], [54, 2]], ...acero});
  pieza({nombre:"anilla del mango", tipo:"cilindro", c:[0, yF - 74 * kh - 8, 0], r:[16, 8, 16], redondeo:4, ...bronce});
  const yL = yF - 74 * kh - 28;
  pieza({nombre:"nudo rojo del hacha", tipo:"toro", c:[0, yL, 0], R:13, r:5.5, rot:[90, 0, 0], color:rojo, material:"tela"});
  pieza({nombre:"cinta roja 1", tipo:"tubo", rx:8, puntos:[[8, yL, 13, 3], [20, yL - 24, 18, 3], [15, yL - 52, 20, 3], [25, yL - 80, 16, 2.5]], color:rojo, material:"tela"});
  pieza({nombre:"cinta roja 2", tipo:"tubo", rx:7, puntos:[[-6, yL, 14, 3], [-16, yL - 20, 20, 3], [-12, yL - 42, 22, 3], [-20, yL - 62, 18, 2.5]], color:"#a62c22", material:"tela"});
});

// ---------- ESCUDO REDONDO PINTADO ----------
grupo({c:brazos[1].H, rot:brazos[1].rot}, () => {
  const z = 44, pol = (r, g) => [r * Math.cos(rad(g)), r * Math.sin(rad(g))];
  const aspa = k => { const A = [], B = []; for (let t = 0; t <= 4; t++) { const r = Re * (.3 + .167 * t); A.push(pol(r, k * 90 + t * 11)); B.unshift(pol(r, k * 90 + 45 + t * 11)); } return [...A, pol(Re * .968, k * 90 + 59), pol(Re * .968, k * 90 + 74), ...B]; };
  pieza({nombre:"tablas del escudo", tipo:"aro", c:[0, 0, z], R:Re, r:0, grosor:16, color:"#f0e2c0", material:"madera", veta:"y", capas:[
    ...[0, 1, 2, 3].map(k => ({tipo:"dibujo", color:rojo, puntos:aspa(k), lado:1})),
    {tipo:"linea", color:"#1f5a68", puntos:Array.from({length:16}, (_, i) => pol(Re * .46, i * 22.5)), grueso:8, cerrado:true, lado:1},
    {tipo:"rayas", color:"#5a3a22", eje:"x", tam:Re * .27, ancho:.08}, gasto("#a9794a", .55), sucio("#4a2f1b", .45)]});
  pieza({nombre:"tajo del escudo 1", tipo:"tubo", puntos:[[-Re * .66, Re * .5, z + 9, 2], [-Re * .54, Re * .38, z + 9, 5], [-Re * .4, Re * .28, z + 9, 2]], resta:true, con:["tablas del escudo"], color:"#7a5230"});
  pieza({nombre:"tajo del escudo 2", tipo:"tubo", puntos:[[Re * .42, -Re * .7, z + 9, 2], [Re * .54, -Re * .56, z + 9, 4.5], [Re * .7, -Re * .46, z + 9, 2]], resta:true, con:["tablas del escudo"], color:"#7a5230"});
  pieza({nombre:"trasera del escudo", tipo:"aro", c:[0, 0, z - 9], R:Re - 5, r:0, grosor:9, color:"#9a6a3e", material:"madera", veta:"y", capas:[{tipo:"rayas", color:"#4a2f1b", eje:"x", tam:Re * .27, ancho:.08}, sucio("#3c2412")]});
  pieza({nombre:"canto del escudo", tipo:"toro", c:[0, 0, z - 1], R:Re, r:10.5, ...hierro});
  pieza({nombre:"grapa del canto", tipo:"caja", c:[0, Re - 5, z - 1], r:[10, 15, 13.5], redondeo:4, radial:{n:8, eje:"z", c:[0, 0]}, ...bronce});
  pieza({nombre:"clavo del escudo", tipo:"elipsoide", c:[Re * .8 * Math.sin(rad(22.5)), Re * .8 * Math.cos(rad(22.5)), z + 8], r:[6, 6, 4], radial:{n:8, eje:"z", c:[0, 0]}, ...hierro});
  pieza({nombre:"base del umbo", tipo:"aro", c:[0, 0, z + 9], R:Re * .37, r:0, grosor:8, ...bronce});
  pieza({nombre:"umbo", tipo:"torno", c:[0, 0, z + 10], rot:[90, 0, 0], perfil:[[0, Re * .29], [6, Re * .285], [22, Re * .25], [36, Re * .16], [43, Re * .05], [44, 0]], ...acero});
  pieza({nombre:"remache del umbo", tipo:"elipsoide", c:[0, Re * .33, z + 13], r:[4.5, 4.5, 3.5], radial:{n:10, eje:"z", c:[0, 0]}, ...hierro});
  pieza({nombre:"travesaño del escudo", tipo:"caja", c:[0, -Re * .45, z - 16], r:[Re * .8, 11, 6], redondeo:4, color:"#7d5230", material:"madera", repite:{n:2, paso:[0, Re * .9, 0]}});
  pieza({nombre:"asa del escudo", tipo:"tubo", puntos:[[0, -88, 32, 9], [0, -56, 9, 9.5], [0, 0, 0, 10], [0, 56, 9, 9.5], [0, 88, 32, 9]], ...cueroOsc});
});

// ---------- ESQUELETO ----------
const [bh, be] = brazos;
esqueleto({cadera:[0, yC + 18, 0], pecho:[0, yC + 170, 0], cuello:[0, yC + 266, -8], cabeza:h(0, 18, -4), coronilla:h(0, 222, -10),
  hombroD:be.S, codoD:be.E, munecaD:be.W, manoD:be.D, hombroI:bh.S, codoI:bh.E, munecaI:bh.W, manoI:bh.D,
  ingleD:[51 * a, yC, 0], rodillaD:[66 * a, yC * .555, 5], tobilloD:[72.6 * a, yC * .15, -6], puntaD:[90 * a, 20, 104]});` },
{ nombre: "Zorro explorador", pedido: "un zorro explorador de dibujos, con pelaje frondoso, bufanda y una mochila de aventurero", codigo: String.raw`modelo({nombre:"Zorro explorador", alto:62});

// ───────── MEDIDAS ─────────
const L     = medida("Largo del cuerpo", 300, 275, 360);
const patas = medida("Largo de las patas", 225, 180, 290);
const kCab  = medida("Tamaño de la cabeza", 107, 92, 118) / 100;
const kOre  = medida("Tamaño de las orejas", 100, 80, 130) / 100;
const kCola = medida("Tamaño de la cola", 100, 80, 122) / 100;
const kMoch = medida("Tamaño de la mochila", 118, 95, 130) / 100;

// ───────── COLORES Y MATERIALES ─────────
const NARANJA = "#e2742a", CLARO = "#ea7e34", OSCURO = "#cb6021", CREMA = "#ffebcf", CREMA2 = "#fcd9ad", VIENTRE = "#ffe0b6", MARRON = "#3b2219";
const pelo = (color, capas) => capas ? {color, material:"pelo", capas} : {color, material:"pelo"};
const lona    = {color:"#76863f", material:"tela", capas:[{tipo:"suciedad", color:"#39421c", cantidad:.5}, {tipo:"desgaste", color:"#a9b36c", cantidad:.35}]};
const lonaOsc = {color:"#58672f", material:"tela", capas:[{tipo:"suciedad", color:"#2c3516", cantidad:.5}, {tipo:"desgaste", color:"#93a05a", cantidad:.35}]};
const cuero   = {color:"#8c5229", material:"cuero", capas:[{tipo:"suciedad", color:"#3c200d", cantidad:.5}, {tipo:"desgaste", color:"#c98f58", cantidad:.45}]};
const laton   = {color:"#d4a548", material:"metal", rug:.3, capas:[{tipo:"suciedad", color:"#5a3d12", cantidad:.5}]};
const LANA = "#1b9b95", MOSTAZA = "#f3c24f";
const lana = {color:LANA, material:"tela", capas:[{tipo:"rayas", color:"#147772", eje:"y", tam:15, ancho:.35}]};

// ───────── AYUDAS ─────────
const rad = g => g * Math.PI / 180;
const norma = v => { const m = Math.hypot(...v) || 1; return v.map(n => n / m); };
// punto [x,y,z,radio] de la curva suave que pasa por los puntos P, con t de 0 a 1
const curva = (P, t) => {
  const n = P.length - 1, s = Math.min(Math.max(t, 0), .9999) * n, i = Math.floor(s), f = s - i;
  const p = j => P[Math.min(Math.max(j, 0), n)];
  return [0, 1, 2, 3].map(k => {
    const a = p(i - 1)[k], b = p(i)[k], c = p(i + 1)[k], d = p(i + 2)[k];
    return b + .5 * f * (c - a + f * (2*a - 5*b + 4*c - d + f * (3*(b - c) + d - a)));
  });
};
// los dos ejes que salen hacia fuera de la curva en t
const marco = (P, t) => {
  const a = curva(P, t - .02), b = curva(P, t + .02);
  const T = norma([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), N = norma([T[1], -T[0], 0]);
  return [N, [T[1]*N[2] - T[2]*N[1], T[2]*N[0] - T[0]*N[2], T[0]*N[1] - T[1]*N[0]]];
};
// una corona de mechones alrededor de la curva: nacen dentro y la punta se despega
// forma: distancia al eje y grosor de cada punto del mechón (1 = el radio que hay ahí)
const SUELTO = [[.55,.32],[.8,.31],[1,.2],[1.22,.03]], MEDIO = [[.62,.3],[.82,.27],[.96,.17],[1.1,.035]], RASO = [[.5,.36],[.66,.42],[.8,.32],[1,.1]];
const corona = (nombre, P, t, n, largo, forma, colores, dosLados) => {
  const giro = azar(0, 6.28);
  for (let i = 0; i < n; i++) {
    const a = giro + i / n * 2 * Math.PI, l = largo * azar(.82, 1.14);
    const en = (u, k, g) => {
      const c = curva(P, u), [N, B] = marco(P, u);
      return [0, 1, 2].map(j => c[j] + (N[j]*Math.cos(a) + B[j]*Math.sin(a)) * c[3] * k).concat(Math.max(2.6, c[3] * g));
    };
    pieza({nombre:nombre + " " + (i + 1), tipo:"tubo", fusion:6, espejoZ:!!dosLados,
      puntos:[-.4, .15, .6, 1].map((v, j) => en(t + l*v, forma[j][0] * (j > 2 ? azar(.94, 1.06) : 1), forma[j][1])),
      ...pelo(colores[i % colores.length])});
  }
};
const enAltura = (P, y) => { let t = 0; while (t < .98 && curva(P, t)[1] > y) t += .01; return t; };
// un solo mechón a lo largo de la curva de una pata: 0 grados mira atrás, 180 delante y 270 hacia fuera
const mechonEn = (nombre, P, t, grados, l, forma, color) => {
  const a = rad(grados);
  pieza({nombre, tipo:"tubo", fusion:8, espejoZ:true, puntos:[-.4, .15, .6, 1].map((v, j) => {
    const c = curva(P, t + l*v), [N, B] = marco(P, t + l*v);
    return [0, 1, 2].map(q => c[q] + (N[q]*Math.cos(a) + B[q]*Math.sin(a)) * c[3] * forma[j][0]).concat(Math.max(2.8, c[3] * forma[j][1]));
  }), ...pelo(color)});
};

// ───────── CUERPO ─────────
const xC = -L/2, xP = L/2, yB = patas + 92;               // cadera, pecho y centro del tronco
const S = [[xC-58, yB+26, 0, 38, 36], [xC-28, yB+19, 0, 78, 72], [xC+22, yB+11, 0, 92, 86], [0, yB+8, 0, 81, 75],
           [xP-52, yB+6, 0, 99, 88], [xP+8, yB+20, 0, 106, 90], [xP+52, yB+46, 0, 78, 68]];
const secc = x => {                                        // sección del tronco en x
  let i = 0;
  while (i < S.length - 2 && x > S[i+1][0]) i++;
  const f = Math.min(Math.max((x - S[i][0]) / (S[i+1][0] - S[i][0]), 0), 1);
  return S[i].map((v, k) => v + (S[i+1][k] - v) * f);
};
const enPiel = (x, g, e) => { const s = secc(x), t = rad(g); return [x, s[1] + (s[3] + e)*Math.cos(t), (s[4] + e)*Math.sin(t)]; };
const enLomo = (x, z, e) => { const s = secc(x); return [x, s[1] + s[3]*Math.sqrt(Math.max(0, 1 - (z/s[4])**2)) + e, z]; };

pieza({nombre:"tronco", tipo:"cuerpo", secciones:S, ...pelo(NARANJA, [
  {tipo:"degradado", color:OSCURO, eje:"y", de:yB+35, a:yB+108, fuerza:.6},
  {tipo:"degradado", color:VIENTRE, eje:"y", de:yB-34, a:yB-62}])});
pieza({nombre:"cuello", tipo:"tubo", puntos:[[xP-6,yB+46,0,84],[xP+34,yB+104,0,77],[xP+72,yB+165,0,74],[xP+92,yB+200,0,68]], fusion:20, ...pelo(NARANJA)});
const PE = [[yB-80,xP+2,0,32,38],[yB-30,xP+30,0,48,60],[yB+30,xP+46,0,52,66],[yB+88,xP+50,0,44,58]];
pieza({nombre:"pechera", tipo:"cuerpo", eje:"y", secciones:PE, fusion:20, ...pelo(CREMA)});
// punto del frente de la pechera a la altura y, separado e de su superficie
const enPecho = (y, z, e) => {
  let i = 0;
  while (i < PE.length - 2 && y > PE[i+1][0]) i++;
  const f = Math.min(Math.max((y - PE[i][0]) / (PE[i+1][0] - PE[i][0]), 0), 1);
  const s = PE[i].map((v, k) => v + (PE[i+1][k] - v) * f);
  return [s[1] + s[3]*Math.sqrt(Math.max(.1, 1 - (z/s[4])**2)) + e, y, z];
};
// mechones del pecho en tejadillo, de abajo arriba, pegados a la pechera
[[17,-32,0],[-17,-32,0],[0,-8,1],[35,-5,0],[-35,-5,0],[18,20,1],[-18,20,1],[51,23,0],[-51,23,0]].forEach(([z, dy, tono], i) =>
  pieza({nombre:"mechón del pecho " + (i + 1), tipo:"tubo", fusion:5, puntos:[[...enPecho(yB+dy+30, z*.9, -18), 21],[...enPecho(yB+dy+2, z, -6), 20],[...enPecho(yB+dy-28, z*1.02, 3), 12],[...enPecho(yB+dy-60, z*1.02, 12), 3]], ...pelo([CREMA, CREMA2][tono])}));

// ───────── PATAS (z positiva; la otra sale por espejo) ─────────
const PD = [[xP-8,yB+14,48,61],[xP-4,patas+30,57,47],[xP-12,patas*.72,63,32],[xP-2,patas*.44,65,25],[xP+4,patas*.24,66,23],[xP+10,28,67,24]];
const PT = [[xC+8,yB+6,42,77],[xC+26,patas+26,55,62],[xC+34,patas*.7,65,40],[xC+4,patas*.47,69,26.5],[xC-20,patas*.3,70,22.5],[xC-12,28,70,23]];
const calcetin = [{tipo:"degradado", color:MARRON, eje:"y", de:patas*.58, a:patas*.48}];
pieza({nombre:"pata delantera", tipo:"tubo", puntos:PD, espejoZ:true, fusion:18, ...pelo(NARANJA, calcetin)});
pieza({nombre:"pata trasera", tipo:"tubo", puntos:PT, espejoZ:true, fusion:18, ...pelo(NARANJA, calcetin)});
corona("mechón de pata delantera", PD, enAltura(PD, patas*.64), 6, .17, RASO, [NARANJA, CLARO], true);
corona("mechón de pata trasera", PT, enAltura(PT, patas*.64), 6, .17, RASO, [NARANJA, CLARO], true);
// muslo y hombro: filas en tejadillo por la cara de fuera, como en la cola pero más pegadas
const PM = [[xC+2,yB+70,30,50], PT[0], PT[1], PT[2]], PH = [[xP-14,yB+72,28,42], PD[0], PD[1], PD[2]];
[[PM, "muslo", .08, .46, [200,240,280,318]], [PM, "muslo", .27, .46, [186,222,258,294,330]], [PM, "muslo", .46, .44, [204,240,276,312,348]],
 [PH, "hombro", .1, .4, [228,266,304]], [PH, "hombro", .32, .4, [208,246,284,322]], [PH, "hombro", .54, .38, [228,266,304,342]]].forEach(([P, sitio, t, l, angulos], f) =>
  angulos.forEach((g, i) => mechonEn("mechón del " + sitio + " " + (f + 1) + "." + (i + 1), P, t, g + azar(-7, 7), l * azar(.88, 1.12), MEDIO, [NARANJA, CLARO, OSCURO][(f + i) % 3])));
[["mechón medio del muslo", CLARO, [[xC-16,yB-34,54,28],[xC-38,yB-64,58,20],[xC-49,yB-90,60,11],[xC-56,yB-116,61,3]]],
 ["mechón bajo del muslo", NARANJA, [[xC+4,patas*.92,58,25],[xC-15,patas*.8,62,16],[xC-23,patas*.71,64,9],[xC-29,patas*.62,65,3]]],
 ["mechón del codo", NARANJA, [[xP-24,patas*.92,60,22],[xP-43,patas*.79,63,15],[xP-53,patas*.68,64,8],[xP-58,patas*.57,64,3]]]].forEach(([nombre, color, puntos]) =>
  pieza({nombre, tipo:"tubo", puntos, espejoZ:true, fusion:8, ...pelo(color)}));

const pie = (cual, x, z) => grupo({c:[x,0,z], espejoZ:true}, () => {
  pieza({nombre:"pie " + cual, tipo:"cuerpo", secciones:[[-30,26,0,21,22],[-4,28,0,25,29],[20,24,0,21,34],[38,19,0,15,31]], fusion:14, ...pelo(MARRON)});
  pieza({nombre:"dedos centrales " + cual, tipo:"elipsoide", c:[43,18.5,9.8], r:[19,16.5,11.8], espejoZ:true, fusion:3, ...pelo("#452a20")});
  pieza({nombre:"dedos laterales " + cual, tipo:"elipsoide", c:[31,17,28.5], r:[18,15.5,11.5], espejoZ:true, fusion:3, ...pelo("#452a20")});
  pieza({nombre:"uñas centrales " + cual, tipo:"tubo", puntos:[[52,15.5,10,4.8],[59,12,10.1,4.2],[64,8.5,10.2,2.8]], espejoZ:true, color:"#a48c6c", material:"hueso"});
  pieza({nombre:"uñas laterales " + cual, tipo:"tubo", puntos:[[40,14.5,29,4.6],[47,11,29.5,4],[52,8,29.9,2.7]], espejoZ:true, color:"#a48c6c", material:"hueso"});
  // almohadillas de piel fundida: se doblan con el pie y no se despegan al andar
  pieza({nombre:"almohadilla " + cual, tipo:"elipsoide", c:[10,6,0], r:[19,6,20], color:"#9a625a", material:"piel", fusion:2});
  pieza({nombre:"almohadillas de los dedos centrales " + cual, tipo:"elipsoide", c:[44,5,10], r:[9,5,7.5], espejoZ:true, color:"#9a625a", material:"piel", fusion:2});
  pieza({nombre:"almohadillas de los dedos laterales " + cual, tipo:"elipsoide", c:[32,5,27.5], r:[9,5,7.5], espejoZ:true, color:"#9a625a", material:"piel", fusion:2});
});
pie("delantero", xP + 12, 67);
pie("trasero", xC - 8, 70);

// ───────── COLA ENORME ─────────
const qx = xC - 36, qy = yB + 38;
const CO = [[0,0,36],[-64,-20,54],[-142,-12,82],[-212,48,112],[-244,146,131],[-228,254,131],[-186,352,112],[-150,440,80],[-152,520,43],[-186,580,8]]
  .map(([dx, dy, r]) => [qx + dx*kCola, qy + dy*kCola, 0, r*kCola]);
pieza({nombre:"cola", tipo:"tubo", puntos:CO, fusion:16, ...pelo(NARANJA, [
  {tipo:"degradado", color:OSCURO, eje:"y", de:qy+90*kCola, a:qy-50*kCola, fuerza:.6},
  {tipo:"degradado", color:CREMA, eje:"y", de:curva(CO, .655)[1], a:curva(CO, .7)[1]}])});
// filas en tejadillo: la punta de cada una monta sobre el arranque de la siguiente
[[.155,7,.12],[.235,8,.14],[.325,9,.15],[.42,10,.15],[.52,10,.15],[.61,9,.15]].forEach(([t, n, l], j) =>
  corona("mechón naranja de la cola, fila " + (j + 1) + ",", CO, t, n, l, SUELTO, j % 2 ? [CLARO, NARANJA, OSCURO] : [NARANJA, OSCURO, NARANJA, CLARO]));
[[.71,8,.13],[.8,7,.12],[.885,5,.1]].forEach(([t, n, l], j) =>
  corona("mechón blanco de la cola, fila " + (j + 1) + ",", CO, t, n, l, SUELTO, [CREMA, CREMA2, CREMA]));

// ───────── CABEZA (origen en el centro del cráneo, crece desde el cuello) ─────────
const xN = xP + 72, yN = yB + 165, hx = xN + 40*kCab, hy = yN + 62*kCab;
const H = (x, y, z) => [hx + x*kCab, hy + y*kCab, z*kCab];
grupo({c:[hx, hy, 0], escala:kCab}, () => {
  pieza({nombre:"cabeza", tipo:"elipsoide", c:[0,0,0], r:[118,110,132], detalle:2, fusion:16, ...pelo(NARANJA, [
    {tipo:"degradado", color:OSCURO, eje:"y", de:45, a:112, fuerza:.6},
    {tipo:"dibujo", color:"#b04d18", eje:"x", lado:1, fuerza:.55, puntos:[[0,14],[9,42],[17,72],[9,98],[0,108],[-9,98],[-17,72],[-9,42]]},
    {tipo:"dibujo", color:CREMA, eje:"x", lado:1, puntos:[[-142,-10],[-114,2],[-92,-10],[-70,-22],[-48,-25],[-33,-13],[0,-32],[33,-13],[48,-25],[70,-22],[92,-10],[114,2],[142,-10],[142,-130],[-142,-130]]}])});
  pieza({nombre:"nuca", tipo:"elipsoide", c:[-44,-24,0], r:[84,84,110], fusion:24, ...pelo(NARANJA)});
  pieza({nombre:"mejilla", tipo:"elipsoide", c:[36,-46,76], r:[60,48,48], espejoZ:true, fusion:20, ...pelo(CREMA)});
  pieza({nombre:"mandíbula", tipo:"cuerpo", secciones:[[44,-86,0,30,50],[88,-101,0,24,40],[126,-110,0,18,31],[156,-113,0,12,21]], detalle:2, fusion:12, con:["mejilla","cabeza"], ...pelo(CREMA)});
  pieza({nombre:"hocico", tipo:"cuerpo", secciones:[[50,-40,0,54,66],[95,-44,0,44,52],[135,-48,0,34,39],[172,-48,0,27,30],[196,-46,0,20,23]], detalle:2, fusion:20, con:["cabeza","mejilla"], ...pelo(CREMA, [
    {tipo:"linea", color:MARRON, eje:"x", lado:1, puntos:[[0,0],[0,-40]], grueso:4}])});
  // franja naranja que baja de la frente a la nariz, un poco por encima del hocico
  pieza({nombre:"puente del hocico", tipo:"cuerpo", secciones:[[56,-3,0,23,46],[100,-15,0,21,31],[140,-26,0,17,21],[174,-28.5,0,13,15],[196,-31,0,10,11]], detalle:2, fusion:6, con:["hocico","cabeza"], ...pelo(NARANJA)});
  pieza({nombre:"interior de la boca", tipo:"cuerpo", secciones:[[56,-82,0,15,42],[96,-88,0,13,35],[122,-90,0,10,28],[138,-92,0,6,18]], color:"#7a2329", material:"piel", fusion:0});
  pieza({nombre:"lengua", tipo:"tubo", rz:17, puntos:[[84,-86,0,5,14],[116,-90,0,6,19],[144,-95,0,6.5,19],[164,-101,0,5.5,15],[177,-110,0,4.5,10]], color:"#ec7f8b", material:"piel", rug:.35, fusion:0, detalle:2});
  pieza({nombre:"colmillos", tipo:"tubo", puntos:[[148,-67,19,4.6],[149,-76,19.5,3.4],[149.5,-82,19.5,2]], espejoZ:true, color:"#fffaf0", material:"hueso"});
  pieza({nombre:"nariz", tipo:"elipsoide", c:[204,-34,0], r:[19,17,25], color:"#2a1917", material:"plastico", rug:.25, detalle:2});
  pieza({nombre:"orificios de la nariz", tipo:"elipsoide", c:[216,-39,10], r:[5,4,5], espejoZ:true, color:"#0f0807", material:"plastico"});
  // mechones de las mejillas, del más alto al más bajo
  [[[-14,24,106,27],[-46,16,134,20],[-76,5,154,11],[-100,-6,168,3]],
   [[4,-8,104,29],[-24,-14,138,22],[-54,-18,164,12],[-80,-20,184,3]],
   [[16,-38,98,33],[-6,-54,132,23],[-30,-64,160,12],[-52,-68,182,3]],
   [[24,-70,74,30],[10,-92,102,21],[-6,-108,126,11],[-20,-116,146,3]]].forEach((puntos, i) =>
    pieza({nombre:"mechón de mejilla " + (i + 1), tipo:"tubo", puntos, espejoZ:true, fusion:8, ...pelo([CLARO, NARANJA, CREMA, CREMA2][i])}));
  // flequillo
  [[[26,82,0,28],[50,115,3,20],[77,134,9,10],[98,139,15,3]], [[18,84,-26,23],[32,117,-35,15],[47,137,-48,3]], [[18,84,26,23],[30,119,33,15],[41,145,43,3]], [[-12,90,0,24],[-8,125,-4,15],[0,149,-9,3]]].forEach((puntos, i) =>
    pieza({nombre:"flequillo " + (i + 1), tipo:"tubo", puntos, fusion:10, ...pelo([CLARO, NARANJA, OSCURO, NARANJA][i])}));
  // melena de la nuca: cae por encima de la bufanda y rompe la bola de la cabeza
  [[0,1],[-34,.96],[34,.96],[-67,.86],[67,.86]].forEach(([z, k], i) =>
    pieza({nombre:"mechón de la nuca " + (i + 1), tipo:"tubo", fusion:9, puntos:[[-84+Math.abs(z)*.3, 14, z, 32*k],[-124+Math.abs(z)*.3, -8, z*1.05, 27*k],[-152+Math.abs(z)*.32, -34, z*1.08, 15*k],[-176+Math.abs(z)*.34, -60, z*1.1, 3.2]], ...pelo([NARANJA, CLARO, CLARO, OSCURO, OSCURO][i])}));
  // orejas
  grupo({c:[-18,78,70], rot:[20,-18,4], escala:kOre, espejoZ:true}, () => {
    pieza({nombre:"oreja", tipo:"cuerpo", eje:"y", secciones:[[-34,0,0,27,48],[12,0,0,27,62],[66,-4,2,23,58],[122,-9,6,16,41],[168,-13,10,8.5,20],[202,-15,13,3.5,5]], fusion:14, ...pelo(NARANJA, [{tipo:"degradado", color:MARRON, eje:"y", de:106, a:146}])});
    pieza({nombre:"hueco de la oreja", tipo:"cuerpo", eje:"y", secciones:[[12,20,0,19,44],[60,16,2,16,45],[112,7,6,11.5,31],[158,-4,10,6.5,14]], resta:true, con:["oreja"], color:"#ffbd9a", material:"piel"});
    [[-36,.62],[36,.66],[-19,.95],[19,1],[0,1.15]].forEach(([z, k], i) =>
      pieza({nombre:"pelillo interior " + (i + 1), tipo:"tubo", puntos:[[12,-10,z*.9,13],[18,20*k,z*.86,10],[15,52*k,z*.7,6],[7,86*k,z*.5,2.6]], fusion:6, ...pelo(i > 1 && i < 4 ? CREMA2 : CREMA)}));
  });
});
[[126,-58],[146,-51],[144,-66]].forEach(([x, y], i) =>
  pieza({nombre:"peca del hocico " + (i + 1), tipo:"elipsoide", c:[0,0,0], r:[3.6*kCab,3.6*kCab,2.4*kCab], desde:H(x, y, 260), sobre:"hocico", hacia:"z", espejoZ:true, color:"#6b3a22", material:"plastico"}));

pieza({nombre:"surco del hocico", tipo:"tubo", puntos:[[0,10*kCab,-1,2.4],[0,0,.8,2.7],[0,-9*kCab,-1,2.2]], desde:H(420, -60, 0), sobre:"hocico", color:MARRON, material:"piel", fusion:0});

// ───────── OJOS: caen sobre el cráneo, mirando hacia fuera ─────────
for (const s of [1, -1]) {
  const lado = s > 0 ? "derecho" : "izquierdo";
  grupo({desde:H(420, 20, s*68), sobre:"cabeza", escala:kCab}, () => {
    pieza({nombre:"contorno del ojo " + lado, tipo:"elipsoide", c:[0,0,-3], r:[33.5,40.5,11], color:"#2c1811", material:"piel", fusion:0});
    pieza({nombre:"globo del ojo " + lado, tipo:"elipsoide", c:[0,0,0], r:[29,36,12.5], color:"#fffaf2", material:"ceramica", rug:.12});
    pieza({nombre:"iris del ojo " + lado, tipo:"elipsoide", c:[2.5*s,-2,4.5], r:[24,30.5,10.5], color:"#8a4712", material:"ceramica", rug:.1, capas:[{tipo:"degradado", color:"#f7b548", eje:"y", de:8, a:-24}]});
    pieza({nombre:"pupila del ojo " + lado, tipo:"elipsoide", c:[2.5*s,-1,8.5], r:[17.5,23,8.2], color:"#140b08", material:"ceramica", rug:.08});
    pieza({nombre:"brillo grande del ojo " + lado, tipo:"elipsoide", c:[9,12,14], r:[8,9,4.6], color:"#ffffff", material:"ceramica", rug:.05});
    pieza({nombre:"brillo pequeño del ojo " + lado, tipo:"elipsoide", c:[-7,-12,14], r:[4.6,4.6,3.6], color:"#ffffff", material:"ceramica", rug:.05});
    pieza({nombre:"párpado " + lado, tipo:"elipsoide", c:[0,34,-3], r:[33.5,22,13.5], fusion:6, con:["cabeza"], ...pelo(NARANJA)});
    pieza({nombre:"línea del párpado " + lado, tipo:"tubo", puntos:[[s*28,10,3,2.2],[s*17,22,7.5,3],[0,26,10,3.6],[-s*17,22,7.5,4],[-s*29,13,2.5,4.2],[-s*39,17,-5,3.2],[-s*47,23,-12,2]], color:"#2c1811", material:"piel", fusion:0});
    pieza({nombre:"ceja " + lado, tipo:"tubo", puntos:[[s*17,63,-15,4.5],[0,70,-18,7],[-s*19,65,-21,3.5]], color:"#7c3510", material:"pelo", fusion:3});
  });
}

// ───────── BUFANDA: dos vueltas en el cuello, nudo y dos puntas con flecos ─────────
const bX = xP + 46, bY = yB + 116, gB = rad(-29);
const vuelta = (R, y, r, f) => Array.from({length:16}, (_, i) => {
  const a = i / 16 * 2 * Math.PI;
  return [R*Math.cos(a)*(1 + .03*Math.sin(3*a + f)), y + 5*Math.sin(2*a + f), R*Math.sin(a), r + 3.5*Math.sin(4*a + f)];
});
grupo({c:[bX, bY, 0], rot:[0,0,-29]}, () => {
  pieza({nombre:"bufanda 1", tipo:"tubo", cerrado:true, puntos:vuelta(90, -24, 27, 0), ...lana});
  pieza({nombre:"bufanda 2", tipo:"tubo", cerrado:true, puntos:vuelta(80, 17, 24, 2.2), ...lana});
  pieza({nombre:"nudo de la bufanda", tipo:"elipsoide", c:[70,-30,82], r:[28,26,25], relieve:{tipo:"bultos", tam:24, alto:3}, ...lana});
  pieza({nombre:"vuelta del nudo", tipo:"toro", c:[70,-30,82], R:21, r:10, rot:[90,0,0], color:"#22aaa3", material:"tela"});
});
grupo({c:[bX + 72*Math.cos(gB) + 36*Math.sin(gB), bY + 72*Math.sin(gB) - 36*Math.cos(gB), 84], rot:[0,32,0]}, () => {
  const franjas = y => [...lana.capas, {tipo:"banda", color:CREMA, eje:"y", de:y+12, a:y+24}, {tipo:"banda", color:MOSTAZA, eje:"y", de:y+30, a:y+37}, {tipo:"banda", color:CREMA, eje:"y", de:y+43, a:y+55}];
  const fleco = (nombre, x, y, z, paso) => pieza({nombre, tipo:"tubo", puntos:[[x,y,z,3.8],[x-1,y-16,z+1,3.6],[x+1,y-30,z,2.8]], repite:{n:6, paso:[paso,0,0]}, color:CREMA2, material:"tela"});
  pieza({nombre:"punta larga de la bufanda", tipo:"tubo", rx:30, puntos:[[0,4,-4,10,15],[-8,-34,14,9,23],[-16,-88,18,8,28],[-14,-146,11,8,30]], color:LANA, material:"tela", capas:franjas(-150)});
  pieza({nombre:"punta corta de la bufanda", tipo:"tubo", rx:27, puntos:[[4,4,0,10,15],[22,-30,12,9,22],[36,-70,14,8,26],[42,-108,8,8,27]], color:LANA, material:"tela", capas:franjas(-112)});
  fleco("flecos de la punta larga", -39, -150, 11, 10);
  fleco("flecos de la punta corta", 20, -112, 8, 9);
});

// ───────── ARNÉS DE CUERO ─────────
const xM = -22, yM = enLomo(xM, 0, 0)[1];
pieza({nombre:"cincha", tipo:"tubo", cerrado:true, rx:11, puntos:Array.from({length:20}, (_, i) => [...enPiel(xM, i*18, 5), 5]), ...cuero});
pieza({nombre:"tirantes", tipo:"tubo", rz:9, puntos:[xM+20, xM+60, xP-60, xP-26].map(x => [...enLomo(x, 30, 8), 5]), espejoZ:true, ...cuero});
pieza({nombre:"correa de la barriga", tipo:"tubo", rz:9, puntos:[xM, xM+50, xP-50, xP, xP+26].map(x => [...enPiel(x, 180, 5), 5]), ...cuero});
grupo({desde:[xM, yB-8, 340], sobre:"tronco", espejoZ:true}, () => {
  pieza({nombre:"hebilla de la cincha", tipo:"tubo", cerrado:true, curvo:false, puntos:[[-15,-12,10.5,3.4],[15,-12,10.5,3.4],[15,12,10.5,3.4],[-15,12,10.5,3.4]], ...laton});
  pieza({nombre:"pasador de la cincha", tipo:"tubo", puntos:[[0,-12,12,2.6],[0,12,13,2.6]], ...laton});
});
[[34, "alto"],[-42, "bajo"]].forEach(([dy, cual]) => grupo({desde:[xM, yB+dy, 340], sobre:"tronco", espejoZ:true}, () => {
  pieza({nombre:"remache " + cual + " de la cincha", tipo:"elipsoide", c:[0,0,10], r:[4.4,4.4,3.4], ...laton});
}));

// ───────── MOCHILA PEQUEÑA (origen en el lomo) ─────────
grupo({c:[xM, yM, 0], escala:kMoch}, () => {
  // recorrido de la tela que cae por los dos costados, separada d de la bolsa
  const caida = (x, d, bajo, r) => [[bajo,63],[70,62],[93,46],[101,0],[93,-46],[70,-62],[bajo,-63]].map(([y, z]) =>
    [x, y + (y > 100 ? d : y > 90 ? d*.7 : 0), z + Math.sign(z) * (y > 90 ? d*.7 : d), r]);
  const pespunte = p => ({tipo:"linea", color:"#e0cf96", eje:"z", puntos:p, cerrado:true, curvo:false, grueso:3, puntada:7, hueco:5});
  pieza({nombre:"mochila", tipo:"cuerpo", eje:"y", cuadrado:.55, puntas:.4, secciones:[[-48,0,0,38,45],[-20,0,0,44,53],[6,0,0,46.5,57],[44,0,0,47,58],[78,0,0,42,52],[94,0,0,35,44]], ...lona});
  pieza({nombre:"solapa de la mochila", tipo:"tubo", rx:43, puntos:caida(0, 0, 42, 4.5), ...lonaOsc});
  pieza({nombre:"ribete lateral de la solapa", tipo:"tubo", puntos:caida(43, 0, 42, 5.4), espejo:true, ...cuero});
  pieza({nombre:"ribete bajo de la solapa", tipo:"tubo", puntos:[[-43,41,63,5.4],[43,41,63,5.4]], espejoZ:true, ...cuero});
  pieza({nombre:"correas de la mochila", tipo:"tubo", rx:6.5, puntos:caida(28, 7, 24, 3), espejo:true, ...cuero});
  grupo({c:[28,42,73], espejo:true, espejoZ:true}, () => {
    pieza({nombre:"hebilla de la mochila", tipo:"tubo", cerrado:true, curvo:false, puntos:[[-10,-8,0,2.6],[10,-8,0,2.6],[10,8,0,2.6],[-10,8,0,2.6]], ...laton});
    pieza({nombre:"pasador de la mochila", tipo:"tubo", puntos:[[0,-8,1.5,2],[0,8,2,2]], ...laton});
  });
  pieza({nombre:"bolsillo", tipo:"caja", c:[0,8,64], r:[32,20,12], redondeo:9, espejoZ:true, ...lona, capas:[...lona.capas, pespunte([[-25,-13],[25,-13],[25,9],[-25,9]])]});
  pieza({nombre:"tapa del bolsillo", tipo:"caja", c:[0,24,65], r:[34,7,14], redondeo:6, espejoZ:true, ...lonaOsc});
  pieza({nombre:"botón del bolsillo", tipo:"elipsoide", c:[0,23,79], r:[5,5,3], ...laton});
  pieza({nombre:"asa de la mochila", tipo:"tubo", puntos:[[40,82,-15,4],[54,94,-12,4.5],[57,97,0,5],[54,94,12,4.5],[40,82,15,4]], ...cuero});

  // manta enrollada con franjas, en caracol por los extremos
  const mx = -16, my = 128;
  const franja = (color, a, b) => [{tipo:"banda", color, eje:"z", de:a, a:b}, {tipo:"banda", color, eje:"z", de:-b, a:-a}];
  pieza({nombre:"manta enrollada", tipo:"cuerpo", eje:"z", puntas:.25, secciones:[[-76,mx,my,20,20],[-66,mx,my,25,25],[-40,mx,my,23,23],[0,mx,my,26.5,26.5],[40,mx,my,23,23],[66,mx,my,25,25],[76,mx,my,20,20]], color:"#f3e5c6", material:"tela", capas:[...franja(LANA, 54, 62), ...franja("#c8453a", 20, 28), ...franja(MOSTAZA, 7, 13)]});
  pieza({nombre:"caracol de la manta", tipo:"tubo", puntos:Array.from({length:15}, (_, k) => [mx + Math.cos(k*.8)*(2.5 + k*1.25), my + Math.sin(k*.8)*(2.5 + k*1.25), 78, 2.4]), espejoZ:true, color:"#c9ad7c", material:"tela"});
  pieza({nombre:"correa de la manta", tipo:"toro", c:[mx,my,40], R:24, r:4.2, espejoZ:true, ...cuero});
  // mapa enrollado delante de la manta
  pieza({nombre:"mapa enrollado", tipo:"cilindro", c:[21,113,0], r:[10.5,86,10.5], redondeo:3, rot:[90,0,0], color:"#f4e2b4", material:"papel", capas:[{tipo:"suciedad", color:"#a87b3c", cantidad:.5}]});
  pieza({nombre:"hueco del mapa", tipo:"elipsoide", c:[21,113,86], r:[5.5,5.5,2.5], espejoZ:true, color:"#7a5626", material:"papel"});
  pieza({nombre:"cinta del mapa", tipo:"toro", c:[21,113,58], R:10.5, r:2.8, espejoZ:true, color:"#c8453a", material:"tela"});

  // brújula en el costado que mira a z
  grupo({c:[0,64,67]}, () => {
    pieza({nombre:"caja de la brújula", tipo:"aro", c:[0,0,2], R:17, r:0, grosor:8, detalle:2, ...laton});
    pieza({nombre:"esfera de la brújula", tipo:"aro", c:[0,0,6], R:13.5, r:0, grosor:3, detalle:2, color:"#fdf6e3", material:"ceramica"});
    pieza({nombre:"aguja roja de la brújula", tipo:"silueta", c:[0,0,8.5], puntos:[[-3.2,0],[0,11.5],[3.2,0]], curvo:false, grosor:3.4, rot:[0,0,-28], color:"#d8372b", material:"pintura"});
    pieza({nombre:"aguja azul de la brújula", tipo:"silueta", c:[0,0,8.5], puntos:[[-3.2,0],[0,-11.5],[3.2,0]], curvo:false, grosor:3.4, rot:[0,0,-28], color:"#27465e", material:"pintura"});
    pieza({nombre:"eje de la brújula", tipo:"elipsoide", c:[0,0,10.5], r:[2.6,2.6,2], ...laton});
    pieza({nombre:"anilla de la brújula", tipo:"toro", c:[0,20,2], R:5, r:2.2, ...laton});
  });
  // parche con una huella y cuerda enrollada en el otro costado
  const bola = (x, y, r) => ({tipo:"dibujo", color:MARRON, puntos:Array.from({length:8}, (_, i) => [x + r*Math.cos(i*Math.PI/4), y + r*Math.sin(i*Math.PI/4)])});
  pieza({nombre:"parche con huella", tipo:"aro", c:[0,64,-69], R:17, r:0, grosor:6, detalle:2, color:MOSTAZA, material:"tela", capas:[
    {tipo:"dibujo", color:MARRON, puntos:[[-7,-7],[0,-10],[7,-7],[5,0],[0,2.5],[-5,0]]}, bola(-9,3,2.8), bola(-3.5,8,3), bola(3.5,8,3), bola(9,3,2.8)]});
  const cuerda = {color:"#dcbb80", material:"tela", capas:[{tipo:"rayas", color:"#a8854c", eje:"x", tam:8, ancho:.35}]};
  [[21,-78],[13,-79],[17,-84]].forEach(([R, z], i) =>
    pieza({nombre:"vuelta de cuerda " + (i + 1), tipo:"toro", c:[0,1,z], R, r:4.3, ...cuerda}));
  pieza({nombre:"atado de la cuerda", tipo:"toro", c:[0,19,-81], R:9, r:3, rot:[0,90,0], ...cuero});
  pieza({nombre:"cabo de la cuerda", tipo:"tubo", puntos:[[11,-15,-80,4],[17,-26,-81,4],[13,-37,-80,4],[15,-44,-80,5]], ...cuerda});
  // farolillo colgado detrás
  pieza({nombre:"trabilla del farol", tipo:"tubo", puntos:[[-42,72,0,3.4],[-56,75,0,3.4],[-64,68,0,3.4]], ...cuero});
  pieza({nombre:"anilla del farol", tipo:"toro", c:[-64,64,0], R:6, r:2.2, ...laton});
  pieza({nombre:"tejadillo del farol", tipo:"torno", c:[-64,14,0], curvo:false, perfil:[[29,11],[32,15],[41,7],[47,4]], ...laton});
  pieza({nombre:"base del farol", tipo:"torno", c:[-64,14,0], curvo:false, perfil:[[0,13],[5,15],[9,11]], ...laton});
  pieza({nombre:"cristal del farol", tipo:"torno", c:[-64,14,0], perfil:[[8,9],[19,12],[30,9]], color:"#ffeebb", material:"cristal", transparente:true});
  pieza({nombre:"llama del farol", tipo:"elipsoide", c:[-64,32,0], r:[5,9,5], color:"#ffb52e", luz:true});
  pieza({nombre:"varillas del farol", tipo:"tubo", puntos:[[-52,20,0,2],[-50.5,33,0,2],[-52,45,0,2]], radial:{n:4, eje:"y", c:[-64,0]}, ...laton});
});

// ───────── PELAJE DEL TRONCO: mechones anchos en tejadillo hacia atrás, sin pisar la cincha ─────────
const mechonTronco = (nombre, x, g, largo, color) => {
  const baja = Math.sign(g);
  pieza({nombre, tipo:"tubo", fusion:8, espejoZ:g !== 0, puntos:[[...enPiel(x + largo*.4, g, -20), 22],[...enPiel(x, g + baja*2, -12), 21],[...enPiel(x - largo*.5, g + baja*6, -2), 13],[...enPiel(x - largo, g + baja*11, 7), 3]], ...pelo(color)});
};
[[xP-84, [58,80,101], 52], [xM-24, [46,67,88,108], 54], [xM-62, [0,27], 54], [xC+38, [14,41], 48]].forEach(([x, angulos, largo], f) =>
  angulos.forEach((g, i) => mechonTronco("mechón del tronco " + (f + 1) + "." + (i + 1), x + azar(-5, 5), g ? g + azar(-4, 4) : 0, largo * azar(.9, 1.1), [NARANJA, CLARO, OSCURO][(f + i) % 3])));

// ───────── ESQUELETO ─────────
esqueleto({
  cadera:[xC+14, yB+14, 0], pecho:[xP-30, yB+16, 0], cuello:[xP+30, yB+96, 0], cabeza:[xN, yN, 0], coronilla:H(-10, 92, 0),
  hombroD:[xP-8, yB-6, 50], codoD:[xP-12, patas*.72, 63], munecaD:[xP+9, 36, 66], manoD:[xP+58, 15, 67],
  ingleD:[xC+12, yB-10, 46], rodillaD:[xC+34, patas*.7, 65], tobilloD:[xC-15, 42, 70], puntaD:[xC+38, 15, 70],
  cola1:curva(CO, .08).slice(0, 3), cola2:curva(CO, .42).slice(0, 3), cola3:curva(CO, .85).slice(0, 3)
});` }
];
if (typeof module !== "undefined") module.exports = EJEMPLOS_TEXTO;
