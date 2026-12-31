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
  pieza({ nombre: "tablon delante " + (i + 1), tipo: "caja", c: [0, y, Z - t / 2], r: [X - 4, h / 2 - 1.5, t / 2], redondeo: 5, color: tono, material: "madera", capas: desgaste });
  pieza({ nombre: "tablon detras " + (i + 1), tipo: "caja", c: [0, y, -Z + t / 2], r: [X - 4, h / 2 - 1.5, t / 2], redondeo: 5, color: tono, material: "madera", capas: desgaste });
  pieza({ nombre: "tablon lado " + (i + 1), tipo: "caja", c: [X - t / 2, y, 0], r: [t / 2, h / 2 - 1.5, Z - t], redondeo: 5, color: tono, material: "madera", capas: desgaste, espejo: true });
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
pieza({ nombre: "monton", tipo: "elipsoide", c: [0, cima - 124, 0], r: [X - 34, 112, Z - 30], color: "#b98424", material: "metal" });
for (let i = 0; i < 90; i++) {
  const a = azar(0, 6.283), r = Math.sqrt(azar()) * .97, x = Math.cos(a) * r * (X - 62), z = Math.sin(a) * r * (Z - 58);
  pieza({ nombre: "moneda " + (i + 1), tipo: "cilindro", c: [x, altura(x, z) + azar(-4, 12), z], r: [25, 4, 25], redondeo: 2, rot: [z / Z * 34 + azar(-20, 20), 0, -x / X * 34 + azar(-20, 20)], color: azar() > .28 ? "#e8b53e" : "#dcd9d2", material: "metal" });
}
pieza({ nombre: "rubi", tipo: "torno", c: [120, 0, 60], perfil: [[cima - 22, 4], [cima + 6, 26], [cima + 16, 22], [cima + 18, 0]], curvo: false, color: "#d91f3c", material: "cristal" });
pieza({ nombre: "esmeralda", tipo: "caja", c: [-40, cima + 4, 110], r: [19, 13, 15], redondeo: 4, rot: [14, 30, 8], color: "#18a558", material: "cristal" });
grupo({ c: [-150, cima - 6, -10], rot: [12, 0, 20] }, () => {
  pieza({ nombre: "caliz", tipo: "torno", c: [0, 0, 0], hueco: true, perfil: [[118, 48], [80, 45], [58, 26], [50, 11], [16, 10], [8, 36], [0, 40], [0, 0], [54, 0], [62, 20], [82, 39], [118, 43]], color: "#edc04a", material: "metal", capas: [{ tipo: "suciedad", color: "#6b4611", cantidad: .6 }] });
  pieza({ nombre: "gema del caliz", tipo: "elipsoide", c: [0, 86, 45], r: [9, 11, 6], color: "#2b6fe0", material: "cristal", radial: { n: 6, eje: "y", c: [0, 0] } });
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
pieza({ nombre: "asa lateral", tipo: "tubo", puntos: [[X + 6, alto * .62, 60], [X + 40, alto * .55, 50], [X + 44, alto * .45, 0], [X + 40, alto * .55, -50], [X + 6, alto * .62, -60]], r: 8, color: hierro, material: "metal", espejo: true });` }
];
if (typeof module !== "undefined") module.exports = EJEMPLOS_TEXTO;
