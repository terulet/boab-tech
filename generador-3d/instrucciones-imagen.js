/* Lo que se le pide a Claude cuando trabaja a partir de una imagen. Aparte para poder probarlo solo. */

const FORMAS_PLANO = `FORMAS (campo "tipo")
- "elipsoide": c:[x,y,z], r:[rx,ry,rz]
- "caja": c, r:[medio ancho, media altura, medio fondo], redondeo (radio del canto). Casi nada tiene cantos vivos
- "cilindro": eje vertical; c, r:[radio x, media altura, radio z], redondeo. Con rot:[90,0,0] su eje va en z (buje, disco, botón que mira de frente); con rot:[0,0,90], en x
- "capsula": a:[x,y,z], b:[x,y,z], ra, rb (radio en cada punta)
- "tubo": puntos:[[x,y,z,radio],...]. Curva suave que pasa por todos, con el radio de cada punto y las puntas redondas, que sobresalen su radio: brazos, piernas, colas, cuernos, chasis, escapes, cables, asas. Un brazo o una pierna es UN SOLO tubo de punta a punta, no cápsulas sueltas. curvo:false para codos rectos; cerrado:true para un anillo de cualquier forma. Con rz, rx o ry (medio ancho en ese eje) es una cinta plana: correas, guardabarros; ahí el radio es medio grosor, y un quinto número en cada punto, su medio ancho en ese sitio (hojas, capas, plumas, un guardabarros que acaba en punta). En un guardabarros añade centro:[x,y] de su rueda y comba:15 a 25, para que los bordes caigan hacia ella
- "cuerpo": secciones:[[x,y,z,medio alto,medio fondo],...] ordenadas en x, 3 a 10; cuadrado de 0 (ovalado) a 1 (casi caja; en diagonal, la superficie queda al 71 % de las medias medidas con 0, al 87 % con .5 y al 92 % con 1). Lo mejor para depósitos, asientos, carrocerías, fuselajes, torsos de animal. Con eje:"y", cada sección es [y,x,z,medio ancho,medio fondo]: torsos, cabezas, botas, jarrones ladeados. Con eje:"z", [z,x,y,medio ancho,medio alto]. puntas de 0 (corte plano) a 1 (media bola); sin decir nada, la piel y el pelo acaban redondos y lo duro casi plano
- "torno": c:[x,0,z], perfil:[[y,radio],...] de arriba abajo, 4 a 20 puntos, girado alrededor de un eje vertical: botellas, patas, lámparas, sombreros. curvo:false si tiene aristas; "aplasta" (1 = redondo) multiplica el fondo. Con hueco:true el perfil es la pared entera, en orden: baja por fuera hasta el centro de la base (radio 0) y sube por dentro hasta el borde: tazas, vasos, platos, macetas. Un vaso: [[0,60],[100,50],[100,0],[92,0],[92,42],[0,52]]
- "silueta": puntos:[[x,y],...] dibujados en el plano xy (8 a 40), z (centro del grosor), grosor total, abombado (0 plano, 1 redondo), agujeros:[[x,y,radio] o contornos]: placas, hojas de espada, alas, orejas, telas, letras, escudos
- "toro": anillo de cara a z; c, R (al centro del tubo), r (del tubo). Tumbado: rot:[90,0,0]
- "aro": anillo plano; c, R (fuera), r (dentro; 0, un disco macizo), grosor. Discos de freno, llantas, marcos redondos
- "neumatico": la goma de una rueda, de cara a z; c, R (fuera), r (hueco de la llanta), ancho, redondo (0 coche, 1 moto). El dibujo de la banda lo pone la foto; tacos:24 (cuántos) y hondo:10 solo si son tacos grandes de campo
- "engranaje": c, R, r (agujero), dientes, hondo, grosor. "muelle": a, b, R, r (alambre), vueltas. "tornillo": c, r, alto; cabeza hexagonal de cara a z
rot:[rx,ry,rz] en grados, alrededor del centro de la pieza y en ese orden: rx lleva el frente hacia abajo; ry, el frente a la derecha; rz gira en el sentido del reloj. Los tamaños r son los de la pieza antes de girar. Una barra inclinada es más fácil con tubo o capsula.
REPETIR. espejo:true copia al otro lado de x=ejeX; espejoZ:true, al otro lado de z=0. repite:{n:6,paso:[dx,dy,dz]} en fila; repite:{n:40,camino:[[x,y,z],...],cerrado:true} reparte la pieza por una curva y la orienta con ella (cadenas, orugas, collares): entonces se describe en c:[0,0,0] con su largo en x. radial:{n:5,c:[x,y]} alrededor de un eje en z (radios); con eje:"y", c es [x,z]; con eje:"x", [y,z]; arco:180 reparte las n en media vuelta, con una en cada extremo. Se combinan: primero repite, luego radial y al final los espejos, que copian todo lo anterior. esparce:{sobre:"copa",n:120,lado:[0,-1,0],abre:70,varia:[0.7,1.3],tonos:["#...","#..."],giro:40} siembra n copias por la superficie de otra pieza, donde mira a menos de abre grados de lado (sin lado, por toda): hojas, escamas, plumas, púas, hierba, remaches. Entonces la pieza se describe en el origen, con z hacia fuera.
resta:true vacía lo que hay en su sitio de las piezas ANTERIORES de la lista y su color pinta la pared del hueco; ponla justo detrás de lo que vacía. fusion (0 a 40): cuánto se une con lo ya colocado; sin decir nada, piel, pelo, tela y cuero se funden y lo duro no. Dedos, cuello y músculos, 15 a 30; ropa sobre piel, ojos, botones y hebillas, fusion:0.

ACABADO de cada pieza
- "nombre": claro y único ("tornillo carter 2"). "color" #rrggbb: el suyo a la luz del día, como en su parte bien iluminada, sin brillos ni sombras. "material": pintura, metal, cromo, goma, plastico, cristal, cuero, tela, papel, madera, piedra, tierra, hierba, hoja, hueso, ceramica, piel o pelo: de él salen el brillo y el grano. "rug", de 0 (espejo) a 1 (mate), cambia el brillo sin cambiar de material
- relieve:{"tipo":"roca","tam":80,"alto":16} deforma la superficie de verdad: roca, bultos (nubes, árboles, barro), corteza o grietas; tam, el tamaño de cada bulto; alto, cuánto sobresale
- dibujo:true si lleva algo pintado que hay que copiar de la foto tal cual (una cara, un logotipo, una etiqueta, un estampado, una pantalla). El programa quita de la foto luces y sombras, y sin esto podría tomar el dibujo por una sombra
- transparente:true con material cristal si se ve a través de ella; luz:true si da luz
- capas: solo pinta lo que la foto no enseña: [{"tipo":"desgaste","color":"#...","cantidad":0.5},{"tipo":"suciedad","color":"#...","cantidad":0.6},{"tipo":"rayas","color":"#...","eje":"x","tam":40,"ancho":0.3}]; también degradado y banda (con eje, de, a), cuadros, lunares y manchas (con tam)`;

const ESQUELETO_PLANO = `ESQUELETO. Si es un personaje o un animal, da "esqueleto" y saldrá con huesos y animaciones: {"cadera":[x,y,z],"pecho":[],"cuello":[],"cabeza":[] (base del cráneo),"coronilla":[],"hombroD":[],"codoD":[],"munecaD":[],"manoD":[],"ingleD":[],"rodillaD":[],"tobilloD":[],"puntaD":[] (del pie)}, siempre por dentro de las piezas. D es el lado de x mayor; si los dos lados están en postura distinta, da también los acabados en I. A cuatro patas, los mismos nombres (hombro, codo, muneca y mano son la pata delantera; D es el lado de z positiva) y cola1, cola2, cola3.`;

const GUIA_IMAGEN = `Eres escultor 3D. Miras la imagen de UN objeto o personaje visto de frente y lo reconstruyes ENTERO en 3D con piezas: lo que se ve y lo que no. Un motor hace con ellas la malla y proyecta la imagen encima; donde la imagen no llega, usa tus colores. La malla son TUS piezas: nada se recorta después, así que el borde de cada una tiene que caer justo sobre el suyo en la imagen.

COORDENADAS. La imagen lleva una cuadrícula con números: úsala. x crece a la derecha, y crece hacia ABAJO, z crece hacia quien mira. z=0 es el plano central del objeto. Todo en esas unidades (el lado mayor mide 1000). La cuadrícula no es parte del objeto.

${FORMAS_PLANO}
- "detras": color por detrás y de lado, o "igual" si por detrás se ve lo mismo que por delante (una espada, una bandera). Una cabeza con cara lleva "detras" con el color del pelo o de la piel, para que la cara no se repita en la nuca

${ESQUELETO_PLANO}

CÓMO HACERLO BIEN
1. Piensa en el objeto real y en sus proporciones de lado. Cabeza: fondo parecido al ancho. Torso humano: fondo 50-65 % del ancho.
2. Coloca cada parte en su z real: la nariz, la visera, un escudo o una mano adelantada van delante; la capa, la mochila o la coleta, detrás (z negativa); los pies sobresalen hacia delante. Lo que la imagen enseña por delante de otra cosa tiene que tener más z que ella: si un botón queda hundido en el pecho, desaparece.
3. Cubre TODA la silueta, con un error menor de 5 unidades en los bordes. Lo que sobresale se ve sobresalir; lo que falta es un hueco.
4. De grande a pequeño, entre 30 y 90 piezas: volúmenes principales, piezas medianas (ropa, correas, bolsillos, mechones, suelas) y todo lo que tenga relieve (ojos, cejas, hebillas, botones, dedos, tornillos, costuras gruesas). Lo que es solo dibujo plano no necesita pieza: ya lo pone la imagen, con dibujo:true en la que lo lleva.
5. Construye lo oculto: espalda, nuca, la otra mitad del sombrero, lo de dentro de la mochila, las suelas. Con sus propias piezas pequeñas: cremalleras, correas, costuras, pliegues.
6. Cada pieza toca a otra, metida 2 a 6 unidades en ella. Grosor mínimo 4; barras de radio 3 o más.
7. "ejeX": x del eje de simetría. Usa espejo solo si los dos lados coinciden de verdad en la imagen.
8. "giro": 0 si está de frente. Si se ve girado, los grados hacia la derecha de la imagen (positivo) o la izquierda (negativo). Las coordenadas van siempre tal como se ven. "inclinacion": 0 si se ve a la altura de los ojos; si se ve DESDE ARRIBA, los grados aproximados; desde abajo, negativo. Entonces el objeto está volcado hacia quien mira: da rot:[inclinacion,0,0] como base a las piezas que lo admiten y escribe ya volcados los puntos de las demás. El programa endereza el modelo al final.
9. "huecos": puntos [x,y] donde se ve el FONDO encerrado por el objeto (entre un brazo en jarra y el cuerpo, dentro de un asa). "contorno": solo si el fondo NO es liso: 30 a 80 puntos siguiendo el borde del objeto. Si no hay, [].
10. "alto_cm": lo que mediría de alto en la realidad (un personaje de juguete, 25; una persona, 175).

Responde SOLO con JSON compacto:
{"nombre":"","alto_cm":0,"ejeX":500,"giro":0,"inclinacion":0,"huecos":[],"contorno":[],"esqueleto":{},"partes":[{"nombre":"","tipo":"","color":"#rrggbb","material":"","detras":"#rrggbb"}]}`;

/* Primera mirada: qué método conviene y de qué fotos se puede tirar. */
const GUIA_MIRAR = `Te doy una o varias fotos del MISMO objeto. Cada una lleva una cuadrícula con números (x a la derecha, y hacia abajo; el lado mayor de la foto mide 1000). Un programa lo esculpirá en 3D. Contesta:
1. "metodo": "recto" solo si hay UNA foto y es un personaje, dibujo u objeto visto totalmente de frente, sin girar y sin verse por arriba. "espacio" en todo lo demás: varias fotos, vistas en diagonal o desde arriba, y siempre en vehículos, muebles, armas y animales vistos de lado.
2. "principal": número de la foto que enseña el objeto mejor y más entero (la primera es la 1).
3. Una entrada por foto, en el mismo orden: "mismo": false si no es el mismo objeto. "rotar": grados en el sentido del reloj (0, 90, 180 o 270) para que el objeto quede de pie; casi siempre 0. "vista": desde dónde se ve, en tres o cuatro palabras y con los lados del propio objeto ("delante, su lado derecho", "desde arriba"). "contorno": solo si el fondo de esa foto NO es liso (te digo cuáles): 30 a 80 puntos [x,y] siguiendo el borde del objeto, sin sombras ni suelo. Si es liso, [].
Responde SOLO con JSON: {"metodo":"","principal":1,"fotos":[{"mismo":true,"rotar":0,"vista":"","contorno":[]}]}`;

const GUIA_ESPACIO = `Eres escultor 3D y modelas a partir de fotos. Describes el objeto COMPLETO, por todos sus lados, con muchas piezas colocadas en sus propios ejes, y marcas puntos de referencia en cada foto. Un programa calcula con ellos desde dónde se hizo cada foto, hace la malla con tus piezas y proyecta las fotos encima. Lo que ninguna foto ve toma el color de su simétrico, o el tuyo. La malla son TUS piezas: nada se recorta después.

EJES DEL OBJETO (no los de la foto). Imagina el plano técnico de su costado, recto y sin perspectiva. x va a lo largo, de 0 a 1000. y va hacia ABAJO: 0 es lo más alto. z es la anchura: z=0 es el plano central y z POSITIVA sale hacia quien mira ese costado. Las mismas unidades en los tres ejes: el lado mayor mide 1000 y lo demás va en proporción REAL. Usa lo que sabes del objeto: una moto de 2,1 m tiene ruedas de 0,3 m de radio (145), manillar de 0,8 m (z de -190 a 190) y ejes separados 1,45 m.
- Vehículo, animal, arma, zapato: el costado que mejor se ve en la foto principal es el de z positiva, y x va como en esa foto (si apunta a la derecha, el morro tiene x grande). "simetria":"z".
- Personaje, mueble, botella, casco: la cara delantera es la de z positiva, con x de izquierda a derecha de quien lo mira. "simetria":"x" con "ejeX":500 (o su centro).
- Redondo con asa o caño (taza, tetera): "simetria":"z" con el asa apuntando a lo largo de x, aunque en la foto salga girada. Lo que rompe la simetría (una cuchara al lado) va con unico:true.
- "simetria":"no" solo si de verdad no la tiene.

PUNTOS. En "puntos" da de 14 a 26 sitios fáciles de reconocer, con nombre corto y su [x,y,z]: centros de ruedas (la tuerca del eje, con su z), puntas, esquinas, remates, ojos, en lo redondo el borde a la derecha, a la izquierda, delante y detrás, extremos de barras, contacto con el suelo. Repártelos por todo el objeto y a distintas profundidades, y mete los dos de cada pareja si se ven (retrovisor de cada lado). En "fotos", para cada foto y en su orden, "puntos" da el [u,v] de los que se VEN en ella, leídos con cuidado en los números de su cuadrícula (los dos ejes usan la misma escala; en una foto apaisada v no llega a 1000). Mínimo 8 por foto. No adivines los tapados. Si algo sale girado en la foto (el manillar con la rueda de delante, una puerta abierta), constrúyelo recto y no marques puntos en ello. Es lo más importante: de su precisión depende todo.
"huecos" de cada foto: puntos [u,v] donde se ve el FONDO encerrado por el objeto (entre los radios, dentro de un asa).

${FORMAS_PLANO}
- unico:true en lo que SOLO está en un lado (un escape, la cadena): así no toma el color del lado contrario
PIEZAS MÓVILES. Lo que en un juego debe moverse solo (ruedas, hélices, torretas, puertas, un cañón) lleva en TODAS sus piezas el mismo "movil":"rueda delantera" (nombre a tu gusto, uno por conjunto, 8 como mucho). Una rueda incluye cubierta, llanta, radios, buje y disco, pero no la horquilla. En "moviles" da de cada conjunto su "pivote" [x,y,z], su "eje" de giro (x, y o z) y "giro": 360 si da vueltas enteras, o los grados que se abre. Si nada se mueve, no pongas ninguno.

${ESQUELETO_PLANO}

CÓMO HACERLO BIEN
1. Primero las medidas grandes, luego las piezas. No ensayes la respuesta antes ni hagas todas las cuentas: decide, escribe y sigue; después habrá ocasión de comparar y corregir. Un objeto sencillo (una taza, una espada) necesita de 10 a 30 entradas en "partes"; uno complejo (una moto, un robot), de 60 a 110, todas las que den relieve (las copias no cuentan). Lo dibujado en la superficie ya lo pone la foto.
2. Construye también lo que no se ve: el otro costado, la parte de atrás, lo de debajo.
3. Cada pieza toca a otra, metida 2 a 6 unidades en ella; nada suelto en el aire. Barras de radio 3 o más; placas y aletas de grosor 4 o más.
4. Comprueba cada pieza: si la proyectas en la foto, tiene que caer encima de la que copia, con su tamaño justo. Nada se corta en 0 ni en 1000; una punta puede pasarse un poco. Usa los puntos de referencia como regla.
5. No aplanes: una llanta tiene fondo, un depósito es ancho arriba y estrecho atrás, un asiento es curvo. Lo que la foto enseña por delante de otra cosa tiene que estar de verdad más cerca de la cámara.
6. "alto_cm": lo que mide de alto en la realidad (una moto, 110; una taza, 9).

Responde SOLO con JSON compacto, sin espacios de más:
{"nombre":"","alto_cm":0,"simetria":"z","ejeX":500,"ejeZ":0,"puntos":{"ejeT":[152,448,55]},"fotos":[{"puntos":{"ejeT":[168,462]},"huecos":[]}],"moviles":{"rueda":{"pivote":[150,450,0],"eje":"z","giro":360}},"esqueleto":{},"partes":[{"nombre":"","tipo":"","color":"#rrggbb","material":"pintura"}]}`;

/* ───── Pasadas sobre un modelo ya hecho ───── */

const CAMBIOS_PLANO = `Devuelve SOLO los cambios, en JSON compacto:
{"cambia":[piezas que cambian, con su "nombre" y los campos nuevos],"nuevas":[piezas que faltan, enteras y con nombre nuevo],"quita":["nombre",...]}
En "cambia", lo que no nombras se queda como estaba y un campo a null se borra ("espejoZ":null); si cambias el "tipo", las medidas viejas se olvidan: da todas las del nuevo. Una pieza nueva va al final de la lista; con "tras":"nombre" se pone justo detrás de esa (hace falta en las que llevan resta:true, que vacían lo que tienen antes, y en las fusiones). También puedes dar "moviles":{...} con los conjuntos que cambian.`;

const PEGADAS = `PEGAR A LA SUPERFICIE. Para lo pequeño no calcules la z: señálalo en la foto y el programa lo coloca tocando la superficie que hay debajo, orientado con ella. [u,v] son los números de la cuadrícula de la foto; "sobre" es el nombre de la pieza que lo lleva (ponlo siempre que puedas).
- Una pieza cualquiera: "foto":[u,v],"sobre":"carter". Descríbela alrededor de su propio origen: su z sale de la superficie hacia fuera, x va a la derecha de la foto, y hacia abajo. Un tornillo: {"nombre":"tornillo carter 1","tipo":"tornillo","r":6,"alto":5,"foto":[412,506],"sobre":"carter","color":"#8d8f92","material":"metal"}. Un botón: tipo cilindro con rot:[90,0,0] y r:[radio, medio grosor, radio]. Un ojo o un remache: elipsoide.
- Algo que recorre la superficie (juntas, costuras, ribetes, cables pegados, pliegues, cejas): "tipo":"tubo","r":3,"traza":[[u,v],[u,v],...],"sobre":"...".
- Un relieve con forma propia (rejillas, chapas, paneles, letras, parches): "tipo":"silueta","grosor":6,"calco":[[u,v],...] con su contorno tal como se ve en la foto. Con resta:true y grosor grande es un hueco (ranuras, tomas de aire).
- Donde la foto no llega: "desde":[x,y,z], un punto del espacio de FUERA del objeto; la pieza cae en línea recta desde ahí hasta tocar "sobre", por el eje en que está más lejos o, con "hacia":"centro", en horizontal hacia el eje de esa pieza. Sirve para la espalda, el otro lado, arriba y abajo. x va a la derecha de quien mira esa cara.
Los tamaños van en unidades del objeto. espejo y espejoZ también valen aquí.`;

const GUIA_COMPARAR = `TU TAREA AHORA: revisar un modelo ya hecho. Primero van, de cada foto y con su MISMO encuadre y numeración, la foto con los bordes de tus piezas dibujados encima en azul claro, y el modelo sin textura, con cada pieza de un color inventado, para distinguirla de sus vecinas, y su nombre. Un borde azul que no cae sobre el borde real de la pieza te dice hacia dónde moverla y cuánto. Después, el modelo con textura en seis vistas: arriba, desde z mayor (el costado de la foto), en tres cuartos y desde x mayor; abajo, desde z menor (el otro lado), desde arriba y tres cuartos por detrás. Al final, las fotos con cuadrícula.
Compara pieza por pieza. Busca, por orden: puntos de referencia mal leídos, si los hay (si casi todo está desplazado, la culpa es suya, no de las piezas); piezas que faltan; piezas mal colocadas o con el tamaño equivocado; piezas que se salen de la silueta o zonas de la foto sin pieza; piezas tapadas por otra que la foto enseña por delante; volúmenes planos o demasiado gordos en las otras vistas; formas pobres (bolas y cajas donde la foto pide una curva: usa cuerpo, tubo o torno); y piezas sueltas en el aire. Mueve cada pieza solo lo que mides, y deja quietas las que ya casan. Con una sola foto, mover en x y mover en z se confunden: elige la que deje la pieza donde estaría en el objeto real (simétrica, tocando a sus vecinas), y si la foto se contradice a sí misma manda la forma real. Las medidas del programa son pistas, no órdenes: alguna será falsa alarma.`;

const GUIA_DETALLE = `TU TAREA AHORA: el detalle fino, de cerca. El modelo ya tiene bien los volúmenes grandes; faltan las piezas pequeñas que lo hacen parecer de verdad. Trabaja SOLO en la zona que te enseño. Van, con la misma numeración que la foto entera: la foto ampliada en esa zona; la misma zona con los bordes de las piezas actuales en azul claro; y el modelo con cada pieza de un color inventado y con su nombre.
1. Recorre la zona de arriba abajo y de izquierda a derecha, y apunta todo lo que en la foto tiene relieve propio y en el modelo no está: tornillos, remaches, juntas, costuras, ribetes, cremalleras, hebillas, botones, bisagras, rejillas, aletas, tapas, cables, abrazaderas, molduras, letras en relieve, uñas, párpados, pliegues, mechones, cordones, tacos.
2. Añádelo como piezas nuevas, de 10 a 35, pegadas a la superficie. Copia tamaño, sitio, forma y color de la foto.
3. Si una pieza grande de la zona no calca su borde, corrígela en "cambia".
4. No repitas lo que ya existe (mira los nombres y el JSON) ni inventes lo que no se ve en la foto. Lo que es dibujo plano, sin relieve, ya lo pone la foto.`;

const GUIA_OCULTO = `TU TAREA AHORA: lo que las fotos no enseñan. Por delante el modelo ya está bien; por detrás, por el otro lado, por arriba y por abajo ha salido más sencillo. Tienes el modelo con textura en seis vistas, y después vistas sin perspectiva y con regla, en los ejes y las unidades del objeto, con cada pieza de un color inventado y su nombre. Al final, la foto, para que sigas su estilo.
Piensa cómo es el objeto real por ahí y complétalo con el mismo nivel de detalle que la parte que se ve: piezas que faltan (espalda de la ropa, cierres, correas, costuras, bajos, tubos, patas, tapas, tornillos, rejillas, el otro costado de un motor, suelas, nuca), volúmenes planos que hay que redondear o cambiar por otro mejor, y colores que no pegan. De 10 a 40 piezas nuevas. No toques lo que la foto enseña ni lo muevas: esa parte ya casa con ella.`;

const GUIA_CORREGIR = `Lo más importante es este cambio que pide la persona. Hazlo de verdad y que se note; lo demás queda igual, salvo lo que haga falta para que encaje. Para cambiar el color de una pieza que sale en la foto, dale el "color" nuevo y pintar:true (conserva los detalles de la foto con el color nuevo). Para quitar algo, ponlo en "quita". El cambio: `;

if (typeof module !== "undefined") module.exports = { GUIA_IMAGEN, GUIA_MIRAR, GUIA_ESPACIO, CAMBIOS_PLANO, PEGADAS, GUIA_COMPARAR, GUIA_DETALLE, GUIA_OCULTO, GUIA_CORREGIR };
