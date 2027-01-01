# Balón Bomba

**Qué es.** Coches que empujan una bomba gigante hasta la puerta rival antes de que explote. Partidas de 60 a 120 segundos, un dedo para conducir y un botón de turbo.
**Qué lo hace distinto.** La bomba tiene mecha: explota siempre, y donde explote rompe un trozo de fortaleza.
**Qué hace repetir.** Revancha en un toque, 3 estrellas por misión, coches, reto del día, sin fin y piques con amigos.

## Hecho
- 5 estadios con lugar, luz, mecánica y jefe propios: Desguace (rampas), Banquisa (resbala), Azotea Neón (portales), Volcán (lava y géiseres), Órbita (poca gravedad, dos bombas, vórtice).
- 9 modos: duelo, 2 contra 2, solo contra dos, caza (sin puertas: gana quien revienta coches), demolición, patata caliente, resiste, jefe y dos en el mismo móvil. Liga de 60 misiones: 30 normales y 30 de Pesadilla, cada una con su rival, su reto y a veces una regla (mecha corta, bombas enormes, luna, hielo, turbo libre, dos bombas).
- 6 coches con habilidad propia, 15 pinturas y 6 estelas; seis premios no se venden, solo se ganan, y hay además una pintura distinta cada temporada de cuatro semanas (se gana con dos copas). Las pinturas y estelas no dan ventaja.
- 6 armas. Repetición de la mejor jugada. Monedas solo jugando: no hay compras.
- Reto a un amigo sin servidor, en el estadio que elijas: duelo o caza a puntos (código corto `BB2.`, 16 letras, misma semilla y mismo rival) o demolición (código `BB1.` con el recorrido: sale su fantasma). Si el juego está en una web, el mensaje lleva enlace y abre el reto directamente; la dirección se fija en `ENLACE` (`datos.js`, ahora vacía).
- Segunda versión del arte, aspecto adulto: 6 coches, 5 jefes y la bomba rehechos de cero (coches 11.000 a 15.000 triángulos; jefes 15.000 a 18.000). Pintura a dos tonos con brillo metálico, dorsales, faros, remaches y desgaste.
- Suelos, metales, hormigón, hielo y roca salen de fotos reales de materiales; cielos de fotos panorámicas.
- **Súper de cada coche** (se carga golpeando): Bruto martillazo, Avispa tornado, Yunque ametralladora, Cometa reactor con rastro de fuego, Topadora terremoto, Tiburón ocho misiles. Botón encima del turbo; en teclado, Q y coma.
- **Los coches se rompen**: 100 de chasis (arco en el aro del suelo), se queman, echan humo, revientan y vuelven cayendo del cielo. En patata caliente no.
- Presentación de los dos coches antes de cada partida (se salta con un toque y no sale en la revancha), cámara más cerca y golpe de cámara a la puerta al marcar.
- Explosiones por capas: fuego, lenguas, columna de humo, anillo de polvo y luz propia. Pintura con reflejos de estudio. 16 logros.
- Fortalezas distintas en cada estadio, público esculpido, grúas, focos, chatarra y cajas nuevas. Los bloques caen, ruedan y se quedan.
- Tu fortaleza se transparenta cuando tapa el coche o la bomba.
- Todo se esculpe por código en `arte/` (taller) y se hornea en `web/mod/`. Música y efectos por código. Cero créditos gastados.
- 7 idiomas. Funciona sin internet. Guardado `balonbomba` versión 1.
- Proyecto de iPhone en `iphone/` (id `com.boabtech.balonbomba`, se puede cambiar solo antes de crear la ficha).

- **Gol en el último segundo**: marcar con menos de 3 s de mecha pega la mitad más.
- **Ataque propio de cada jefe** desde la fase 2: imán gigante, ventisca, salir por el portal, rastro de fuego y tragarse la bomba (se le embiste para que reviente dentro).
- El tornado atrapa la bomba y se lanza al tocar otra vez; el terremoto deja un muro de rocas 4 s. Al ganar, la fortaleza entera se derrumba.
- Cada día: racha de 7 días, tres encargos, reto del día y premio a la primera victoria. Récord por misión. Sin fin sin tope de rondas.
- Pantallas nuevas: inicio, Hoy, liga con fotos de los estadios y retratos de jefes, misión, resultado, garaje con prueba de pintura antes de comprar.
- Música propia de cada estadio, del menú y de los jefes; mezcla nueva con el motor más bajo y el aviso de la mecha más alto.
- **Taller**: cada coche se mejora con monedas en tres partes de cinco niveles (motor, parachoques, blindaje) y sube de nivel jugando (hasta 20); al nivel 10, aro dorado en la pista.
- **Ayuda cuando te atascas**: a partir de la segunda derrota seguida en una misión el rival afloja un 14 % cada vez, hasta cuatro veces, y se ofrece otra misión. En patata, además, una vida más.
- **Pesadilla distinta**: otros rivales, otros retos y jefes que usan también el ataque de otro jefe, desde la primera fase.
- **Sin fin con tramos**: en la ronda 3 y cada cinco queda guardado el punto y hay premio; al perder se sigue desde ahí o desde la ronda 1. El reto del día crece con tus estrellas.
- Un guardado dañado se repara solo; si el juego no arranca, ofrece empezar de cero y guarda copia.

- **Copa semanal**: siete pruebas seguidas, tres vidas y dos reglas a la vez. Cambia cada lunes; ganarla sube de división (hasta 20) y la siguiente es más dura.
- **Punto débil de cada jefe**: Triturador (mareado tras chocar con la pared), Quitanieves (su pala devuelve la bomba: por detrás o de lado), Espectro (se recalienta tras disparar), Magmatron (dos embestidas con turbo abren la coraza), Devorador (se traga la bomba y se le embiste). Se avisa en la ficha, en pantalla y con brillo.
- Los estadios de la liga y de Pesadilla llevan los modos en distinto orden y con otras reglas. Reto del día con modo distinto cada día.
- Coches mucho más distintos entre sí en velocidad, giro y peso. En 2 contra 2 el compañero defiende y no gana solo.
- Primer gol en propia: explica cómo colocarse. Flecha en el suelo hacia la puerta rival mientras aprendes.
- Sin fin guarda cada ronda ganada. Pausa con cuenta atrás al volver, aviso si no se puede guardar, opción para zurdos, y copia del guardado fuera de la web en la app (sin compilar).
- Cielos, fotos de los estadios, Espectro y rocas del terremoto rehechos; en apaisado la cámara va más cerca.

- **Primeras partidas más amables**: en las tres primeras victorias de liga (y tras cada derrota) se frena el toque hacia tu propia puerta, tu base aguanta más y el rival corre menos. La guía ya no se atasca y recuerda el súper hasta que lo usas.
- **Al marcar, la explosión te devuelve volando al campo**; si revientas dos veces en 14 s, vuelves con más protección y medio súper.
- **Dos en el mismo móvil**: cada uno elige coche (los seis, aunque no los tengas), duelo, caza o patata, estadio y al mejor de tres con tanteo. Marcador en el lateral y avisos del derecho para cada jugador.
- **Garaje nuevo**: nave oscura con plataforma, luces y reflejos. Coches repintados a doble resolución. Bomba y fortaleza se vuelven translúcidas con una trama limpia. Público desenfocado de cerca.
- Tras cada partida sale cuánto falta para el siguiente coche. Precios: 400, 1.200, 3.000, 6.000 y 12.000; los dos últimos piden además ganar a Espectro y a Devorador.
- Salir no evita perder: la copa y el sin fin cuentan la partida empezada (un reintento), y cambiar la fecha del móvil no vuelve a pagar premios.

- **Motivos para seguir**: tres metas de la semana (400 cada una y 1.000 por las tres) y una pintura propia en cada división de la copa. Copa y Sin fin se abren al ganar al primer jefe.
- **La derrota explica qué falló**: bombas en propia, mechas que explotaron en tu lado, goles recibidos, coches que faltaban, y cuánto le quedaba al rival.
- Quien empieza va del menú a la partida en un toque. Tras la repetición se puede compartir la foto del golpe.
- Si una bomba va a explotar lejos, la cámara se abre hacia ella; si aun así no se ve, la cuenta atrás sale junto a la flecha. El jefe, cuando no se ve, sale con su retrato en el borde.
- Fuera del primer estadio el saque sale desviado: ir recto no basta. Con bombas gigantes, mechas cortas o dos bombas cada gol quita menos, para que mande la habilidad.
- **Patata caliente con círculo que se cierra**: no se puede ir a esconder, la mecha es más corta, quien lleva la bomba corre cada vez más y estar cerca recarga turbo y súper.
- La bomba vuelve a caer en menos de un segundo tras una mecha y en 1,2 tras un gol; un anillo y la flecha dicen dónde cae.
- **Golpe perfecto con dos bordes**: turbo ni muy lejos ni pegado a la bomba. La franja es ancha al empezar y se estrecha con los estadios. El aro de la bomba y el botón de turbo se encienden en verde en el momento justo, y si fallas te dice si fue pronto o tarde.
- Retos con nombre y marcador contra cada amigo (guardado en el móvil, cada código cuenta una vez). Sin fin trae un jefe distinto por tramo.
- Repetición encuadrada en el hueco que deja el resultado, con tu coche siempre dentro. En apaisado la cámara enseña la puerta rival, y contra jefes se abre para que se vea la bomba.
- Un enlace de reto roto, un guardado cortado, quedarse sin red al cargar o no tener 3D enseñan un aviso; ninguno deja la pantalla en negro. Una pausa pedida mientras carga se cumple al terminar.
- El resultado no se puede cerrar sin querer si estabas pulsando al acabar. El calendario aguanta cambios de fecha sin pagar dos veces ni perder la racha.

- Caza: todo choque fuerte contra un rival le quita vida y se ve el número; la segunda estrella pide que no te revienten más de una vez.
- Ganar suma puntos (1.000 y 40 por segundo que sobre), así un reto ganado marca más que uno perdido. Ese plus no da dinero.
- Contra jefes, pegarle en su momento débil quita el doble; fuera de él, bastante menos de la mitad. Al quedar débil cae una bomba entre los dos, el jefe no se desliza y la puntería ayuda más: el piloto automático aprovecha ahora entre un 30 y un 60 % de esos momentos (antes un 6 %).
- **Resiste por oleadas**: cada una trae más disparos y deja un respiro; devolver bombas a la puerta rival quita mucha vida y puede acabar antes la partida.
- Demolición: un gol suelto quita como mucho el 40 % de la meta, y si la única bomba queda lejos cae otra cerca. Caza: vuelves antes y no te pueden dejar aturdido seguido. Patata: círculo más pequeño, menos vueltas sin nada que hacer.
- **La puntería manda**: desde el segundo estadio, solo el cañonazo perfecto lleva ayuda entera; empujar o disparar mal apenas se corrige. En Demolición el perfecto hace casi el triple que un empujón. Una bomba atrapada entre dos coches y la pared salta al centro.
- Jefes: cada derrota seguida les quita un 10 % de vida (hasta un 40 %) y alarga el momento débil del Devorador.
- Dos en un móvil: las tres primeras veces, instrucciones para cada lado durante la cuenta atrás. Retos: Caza es el modo que sale elegido, porque es donde más manda la habilidad.
- Repetición encuadrada desde el primer instante en el hueco que deja el panel; al marcar, la puerta baja del marcador; bomba con aro blanco en Volcán; jefe débil con aro verde en el suelo en vez de teñirse entero.
- Calidad automática: tras comprobar que el móvil no está en bajo consumo, baja de uno en uno desde donde estaba, y recuerda el nivel entre sesiones. Un corte de red breve se reintenta solo. Dos pestañas abiertas comparten la partida.
- **Guía por modo**: el objetivo sale siempre en la cuenta atrás; cada paso se enseña solo donde sirve. Si el turbo se ahoga lo explica (las cuatro primeras veces), y el aro del turbo lleva una marca donde ya hay cañonazo.
- El jefe se vuelve transparente cuando tapa tu coche. El fuego del suelo parece fuego. El público lleva zonas con los colores de cada equipo, hace la ola y tira fotos.
- Botones: solo se aclaran si tu coche pasa por debajo; el aro de carga se ve siempre.
- Guardado con copia buena anterior: si el archivo sale cortado, se recupera y lo dice. Si el móvil no devuelve los gráficos en 4 s, botón para volver a abrir. Cada meta semanal se paga una vez aunque se mueva la fecha.
- Ajustes explica la privacidad: no se recoge nada. `PRIVA` en `datos.js` queda para la página web de privacidad.
- Dos en un móvil: cuenta atrás de la bomba para los dos lados, aros de color más gruesos y botón de otra ronda en el lado rojo.
- Red de seguridad: barra de carga real, botón para salir si un archivo no llega en 12 s, un corte de red ya no estropea un estadio, «Empezar de cero» pide confirmación y la copia se recupera en Ajustes. Un reto propio sin jugar no paga, y la racha pide ganar o hacer 400 puntos.
- Modelos mínimos para la calidad baja (desde el quinto nivel): entre un 25 y un 45 % menos de triángulos.
- **Aporrear ya no renta tanto**: con menos de un tercio de turbo, o pulsando otra vez sin haber dado a nada, el arranque sale ahogado (sin tirón ni cañonazo); el súper tirado lejos dura la mitad; empujar a toquecitos seguidos empuja menos; la ayuda de puntería se retira poco a poco (entera en Desguace, casi nada en Pesadilla).
- **Tres pruebas propias de cada coche** (18 en total) desde el garaje. Se juegan con ese coche aunque no sea tuyo, dan monedas y, con las tres, la pintura «Edición» del coche. Datos en `PRUEBAS` (`datos.js`).
- **Retos iguales de verdad**: mismo coche (sin taller), mismas bombas y mismas cajas para los dos, con azar propio para cada cosa. En caza manda el resultado: ganar suma 5000, más el tiempo que sobra. En duelo se juega el minuto entero, las puertas no caen y cuenta todo el daño hecho menos el recibido, más los golpes perfectos.
- **Demolición** premia acertar: +15 % por gol seguido, los tiros rápidos hacen casi el doble y dejarla morir al lado hace solo 4.
- **Saques variados**: la bomba nueva cae en sitios distintos, siempre a la misma distancia de las dos puertas.
- **Menos espera**: la presentación entera sale solo la primera vez con cada rival, «Siguiente» juega ya y el panel del final llega 0,8 s antes.
- La primera vez que coges cada arma, el juego dice en una frase qué hace.
- **Cámara**: ángulo menos abierto (la bomba ya no se ve ovalada en los bordes) y comprobación final para que la bomba más cercana quepa junto a tu coche.
- Si el móvil pierde los gráficos, la partida se pausa y lo dice. La calidad automática recuerda el nivel que falló y no vuelve a él en 2,5 minutos.
- iPhone: enlaces `balonbomba://CODIGO` abren el reto, la pantalla solo se queda encendida al jugar y la vibración está preparada de antes (sin compilar todavía).

- **Campos con otra forma** en duelo, 2 contra 2, solo y caza: paso estrecho en el centro, rocas en las esquinas o cuatro rocas que rebotan. Salen en 21 misiones, cada semana en la copa y al azar en partida rápida.
- **Segundo súper por coche al nivel 10**, con su pega (doble martillazo, huracán, balas de hielo, rastro de fuego, tres grietas, misiles a la bomba). Se cambia en el garaje; en los retos no vale.
- **Patata con habilidad**: turbo justo antes del choque hace pase redondo (acorta la mecha y para al rival); si te persiguen, te la quitas de encima.
- **Resiste** ya no se gana quieto: la ayuda de principiante crece con los toques que das.
- Si te revientan, una línea dice de qué fue y cómo evitarlo (tres veces por causa). En la primera partida solo se enseña mover, empujar y turbo; cajas y armas, en la segunda.
- Jefe débil con la bomba lejos: cae otra cerca. Empate en caza a dos: gana quien más daño ha hecho.
- **Retos**: el primer intento es el que cuenta; reiniciar o salir es derrota y la pausa lo avisa. No valen marcas de 0. El código copiado se pega solo si el móvil deja.
- **Copa**: si la app se cierra sola en plena partida, se devuelve la vida una vez por prueba.
- Texturas a la mitad en móviles justos o si se pierden los gráficos (en el menú, de 155 a 40 MB). Con tres modelos de coche o más, los rivales van a la mitad (2 contra 2 en Desguace, de 269 a 183 MB). Ajuste «Letra grande».
- Jefe débil sin transparencia, repetición mejor encuadrada, lava más oscura para que el amarillo sea de la bomba.
- **El gol perfecto manda**: pasadas las primeras victorias, meterla con el cañonazo perfecto quita hasta 1,75 veces y empujarla sin más, algo más de la mitad; también contra jefes. Quien solo aporrea casi nunca hace uno. El cartel del gol lo dice.
- **Bomba lejos**: en duelo, equipo y solo contra dos, si se te va lejos cae otra a tu lado.
- **Dos en un móvil, parejo**: el rojo carga turbo y súper igual que el azul y de frente gana quien llega más rápido (`pruebas/reglas.mjs` lo vigila).
- **Retos justos**: cuenta el primer intento con nombre o sin él, y repetir un reto propio cambia de partida. Un nombre raro ya no cuelga el resultado.
- Jefes: a cada derrota se quedan con menos vida (82, 68, 57 y 48 %; los dos últimos, 78, 60, 46 y 36 %). La copa y Sin fin suben más suave.
- **Cada jefe con su guion** (`GUION` en `sim.js`): Triturador embiste y atrae; Quitanieves barre el campo por carriles y deja un hueco, y tras la ventisca queda agotado; Espectro solo carga saliendo de un portal; Magmatron salta encima y deja fuego; Devorador ya no embiste: traga y escupe.
- **Aporrear no renta**: con el motor ahogado, durante 0,7 s se empuja y se choca más flojo, no se pasa la patata y el súper pierde carga (pasadas las primeras victorias). Dar turbo dos veces seguidas sin tocar nada quita el golpe perfecto siguiente. La ayuda por derrota frena al rival y protege tu base, pero ya no corrige la puntería.
- **Sin fin con siete modos** (`rondaSF` en `datos.js`): el orden cambia en cada tramo.
- **Menos ratos lejos**: otra bomba cae a tu lado antes, y en Resiste cae una suelta en cada respiro. En patata y caza el hielo te para 0,6 s y no pueden pasarle la bomba a un coche congelado.
- **Tu coche siempre visible**: el fuego y el humo se encogen entre tu coche y la cámara, y las rocas grandes se abren en hueco. Los coches congelados conservan su color. Grietas del Volcán más oscuras.
- Arreglado: al aterrizar de un salto faltaban el polvo y el sonido (dos sucesos se llamaban igual).
- Arreglado: en dos en un móvil, tumbarlo, pausar y ponerlo de pie dejaba la pantalla bloqueada (`pruebas/toques.mjs` lo mide). Quien no hable ninguno de los siete idiomas ve el juego en inglés.  Al seguir tras la pausa la pantalla no se apaga. La portada de arranque pesa 1 MB en vez de 7,8.
- **Repetición**: la cámara sigue a la bomba cuando no cabe con el coche, y puerta, jefe y escombros vuelven a como estaban antes del golpe. La foto para compartir busca que salgan el rival y la puerta.
- **Primer estadio al atardecer**: suelo más limpio y cálido, líneas de campo más claras.
- **Devorador que se defiende**: de frente se come la bomba y muerde; hay que reventarle por detrás. Ataque nuevo desde su segunda fase.
- **Más cosas que hacer**: Demolición y 2 contra 2 con dos bombas, más cajas en patata, y otra bomba cerca cuando te quedas lejos (también contra jefes).
- **Coches hasta el nivel 50**, con ventajas en el 10, 15, 25, 35 y 50. Los estadios se abren con 0, 8, 18, 30 y 42 estrellas.
- **Retos con los mismos intentos**: el código lleva cuántos usaste (hasta 9) y tu amigo tiene los mismos. Salir o reiniciar gasta uno; si la app se cierra sola, se devuelve.
- **Reloj del móvil**: cada día con premio gasta uno de una bolsa de siete, que se guarda y se rellena acabando partidas (una de cada tres). Adelantar 20 días seguidos no da 20 premios.
- **Copa, pruebas de coche y Sin fin reajustados**: resistir y jefes eran demasiado duros; caza y patata, demasiado fáciles.
- Nombres de coches y jefes traducidos a los siete idiomas. La ficha de misión tumbada es más ancha y JUGAR se ve siempre entero. La letra grande agranda también botones. Aviso si la partida no se puede leer.
- La copa devuelve la vida tras un cierre inesperado también en semanas posteriores. Un reto de demolición sin tocar la bomba no puntúa ni cuenta como encargo.
- **Evento de la semana** (pantalla Hoy): diez eventos que van rotando, con reglas que no salen en la liga (coches gigantes, lluvia de fuego, bombas con metralla, solo cuenta el golpe perfecto, sin turbo). Tres escalones con premio (200, 400 y 900) y tu mejor marca de la semana.
- **Prueba maestra**: cuarta prueba de cada coche, 800 monedas; con tres superadas, estela Maestra.
- Partida rápida con los ocho modos, jefes ya vencidos incluidos, y **Sorpresa**, que cambia de modo, campo y regla en cada revancha.
- Caza: los seis coches quedan más parejos, dos coches pegados y parados se sueltan solos con un rebote y los choques contra el Yunque también le hacen daño.
- Si pierdes contra un jefe sin haber usado su punto débil, el mensaje te lo explica. El Devorador escupe más flojo y hacia un lado en su primera fase. Contra jefes, como mucho dos bombas al principio.
- Si pasas un rato sin tocar nada, te sale una caja en el camino.
- Bomba más urgente con aro fuerte y las demás apagadas; gol con más fuego; líneas del hielo en azul oscuro; rocas que tapan el coche recortadas en redondo, sin puntitos; cámara más alta junto a tu puerta. Logros, copa y Hoy con fotos y medallas con relieve.
- Si no llega el código del juego, la página lo dice y deja reintentar. La copia del guardado va siempre una acción por detrás, no cinco. Cada guardado lleva un número (`nv`) y la app se queda con el más nuevo. Las flechas del borde respetan la isla del iPhone. Los encargos gastan de la misma bolsa de días que la racha. «Letra grande» ya no corta palabras en los botones del garaje ni de dos en un móvil.
- **Ascenso**: modo con seis ligas (Chatarra, Hierro, Acero, Cromo, Titanio y Leyenda) de tres pasos. Ganar suma puntos, perder o salir a medias resta, y cada paso trae rivales más duros y reglas nuevas. Temporada de cuatro semanas con premio por liga; tres estelas que solo se ganan ahí.
- **Primera partida**: la bomba y el rival esperan quietos, con la puerta cerrada, hasta tu primer cañonazo (o 48 segundos).
- Como mucho tres consejos por partida y nunca dos en menos de 8 segundos; el de «va a explotar» y los de los mandos pasan siempre. El consejo se aclara si tapa tu coche o la bomba.
- Repetición con cámara nueva: busca un sitio desde el que se vean tu coche y el golpe, sin rocas ni bombas delante. La foto para compartir elige entre cuatro instantes y evita bombas y rivales delante del coche.
- Avisos de peligro solo con el borde hasta el último momento; remolino más suave; avisos ya vistos más pequeños. Fuego del suelo con forma de llama. Público lejano apagado. Tu coche más claro en Neón, Volcán y Órbita. Muros con piedras de distinto largo. Presentación con tu coche entero.
- Dos en un móvil: en iPhone pequeño los botones ya no tapan las puertas; coches más parejos en caza. Menús tumbados a dos columnas.
- **Si la partida no llega a cargar no se pierde nada**: ni vida de copa, ni ronda, ni intento de reto, ni puntos de Ascenso.
- **Premios semanales**: el del evento se paga una sola vez por semana aunque se cambie el reloj, y adelantar semanas gasta de una bolsa de cuatro que se rellena jugando.
- La calidad solo baja tras 3 segundos seguidos malos; un tirón suelto ya no cuenta. Restos del Desguace con texturas más ligeras.
- Robots con nombre en los siete idiomas. Un archivo mal descargado ya no ofrece empezar de cero. La pausa no tapa Ajustes. Pantallas muy pequeñas tumbadas recolocadas. Icono y descripción en la versión web.
- Dos en un móvil: ahora gana quien juega mejor y no quien aporrea el turbo (medido: el medio gana al que aporrea cerca del 65 %, el bueno el 83 %).
- Resiste con menos ratos vacíos (de 36-56 % a 30-50 % del tiempo). Devorador lanza como mucho dos bombas; las ayudas contra los jefes finales son más fuertes.
- En apaisado tu coche ya no se sale por abajo. «Recuperar copia» funciona aunque la copia sea más antigua. Un cierre inesperado en Ascenso devuelve los puntos, y sus premios se cobran una vez.
- En 2 contra 2 ya no se gana sin tocar la pantalla: si no conduces, tu compañero casi no hace daño (0 de 18). La primera partida, sin cajas.
- Jefes: a partir de la segunda derrota, sus avisos duran más y el momento débil también.

## Decidido
- Los rivales automáticos se llaman «Robot …»: nunca se hacen pasar por personas.
- Cámara fija detrás de tu lado; no gira nunca.
- La bomba no sube de 8 m, para que siempre se vea.

## Rechazado
- Las dos primeras tandas de ideas. Quiere géneros muy vendibles: coches, deporte, guerra, plataformas y piques.
- Objetos con aspecto de juguete, plastilina, muñecos o cubos lisos. Los coches son lo que más mira: siempre serios y con detalle.

## Medido (simulador, piloto medio)
- Habilidad (unas 12 partidas por misión, sin la ayuda de las primeras partidas), quien aporrea / flojo / medio / bueno: misiones 1 a 30, 46 / 65 / 79 / 90 %; en Pesadilla (unas 7 por misión), 20 / 34 / 58 / 78 %.
- Retos con la misma semilla (90 parejas): el muy bueno gana al medio el 84 % en duelo, el 76 % en caza y el 66 % en demolición; al que aporrea, el 100 % en caza y el 89 % en demolición.
- Dos personas con la misma semilla ven las bombas en el mismo sitio el 95-100 % de las veces (antes el 9 %).
- Una hora desde cero (3 veces por piloto): el medio gana las 30 pruebas normales y abre el quinto estadio a los 30-38 minutos; el flojo y el que aporrea se quedan entre 22 y 24.
- La bomba más cercana queda fuera de la pantalla entre el 1 y el 8 % del tiempo (antes hasta el 17 %).
- Móvil simulado que no aguanta: entre 2 y 8 cambios de calidad en 10 minutos (antes unos 70).
- Liga, dificultad ajustada misión a misión (50 partidas cada una, piloto medio): del 94 % en la primera al 68 % en la 30; en Pesadilla, del 78 al 46 % (`pruebas/afina.mjs`; error de unos 7 puntos).
- Ratos de más de 4 s sin que te pase nada, misiones 1 a 30: 19 % del tiempo (antes 26 %); en Pesadilla, 20 %.
- Golpe perfecto por habilidad (flojo / medio / bueno): 32 / 42 / 61 % de los cañonazos.
- Ascenso, 120 partidas seguidas: el flojo acaba en Acero, el medio en Titanio y el bueno en Leyenda.
- Texturas en memoria: unos 164 MB en el primer duelo y contra el jefe del Desguace (antes 193).
- Primera misión con un jugador simulado que solo persigue la bomba: gana el 90 % con la ayuda (32 % sin ella).
- Sin tocar nada se gana como mucho un 20 % de las veces en una misión (Resiste: entre 0 y 15 %, 40 partidas por misión).
- Copa (piloto medio, coche sin mejorar, cada prueba suelta): división 1, entre el 60 y el 100 %; división 10, del 53 al 68 %; división 20, del 41 al 68 % (24 partidas por prueba en cuatro semanas).
- Habilidad en Pesadilla (60 partidas): piloto flojo, medio y bueno ganan 35, 52 y 62 % en la prueba 54 (mecha corta y bomba gigante) y 38, 48 y 77 % en la 46.
- Los seis coches en duelo (120 partidas cada uno): ganan entre el 47 % (Tiburón) y el 62 % (Yunque).
- Tras una explosión se vuelve a tocar la bomba en unos 2,1 s de mediana (antes de 3,5 a 4,2). En patata, lejos de la bomba o sin ella un tercio del tiempo (antes la mitad).
- Triángulos por fotograma, sombra incluida, a calidad máxima: hasta 271.000 en vertical y 324.000 en apaisado (cuatro coches y rocas en Desguace); hasta 128 dibujos. Con cuatro coches se usan antes los modelos ligeros y, en apaisado, también el decorado ligero.
- Calidad en 8 niveles: baja sola si el móvil va justo y vuelve a subir. La resolución se toca a partir del tercero, poco a poco.
- En la calidad mínima, 2 contra 2 tumbado: hasta 157.000 triángulos en Desguace y 155.000 en Volcán; el resto, menos de 112.000 (antes, 221.000 en Desguace en la misma jugada que ahora da 150.000). Lo vigila `pruebas/peso.mjs`.
- Caza: el rato más largo sin que te pase nada baja a unos 5 s de mediana (antes entre 6 y 14).
- El juego se recupera si iOS le quita los gráficos (comprobado forzándolo en el simulador).

## Sin comprobar
- Una versión anterior va fluida en el iPhone del dueño (TestFlight). Sin datos de calor, tacto, vibración ni volumen, ni de los últimos cambios.
- La app ya está subida a TestFlight desde el Mac (lo dice el dueño). Sin probar aquí la copia del guardado de `SceneDelegate.swift`.
- La dificultad se ha medido con pilotos automáticos, no con personas.

## Siguiente paso
1. Que lo juegues en tu iPhone con TestFlight y digas qué falla.
2. Siguiente subida desde el Mac: `cd iphone && python3 monta.py ../web && ./subir.sh TEAM_ID`.
3. Clasificación mundial y avisos: Game Center, necesita tu cuenta de Apple. No empezado.
4. En directo por internet: hace falta servidor (tiene coste). No empezado.

## Pruebas
`node pruebas/cuenta.mjs` retos a medias, copa y texturas ligeras · `node pruebas/idioma.mjs SALIDA mini` textos en 320×568 · `node pruebas/rescate.mjs` cortes de red, archivos colgados, copia y retos sin jugar · `node pruebas/bordes.mjs` enlaces rotos, pausa al cargar, guardados con basura · `bash pruebas/liga.sh 40 .5` equilibrio · `bash pruebas/todo.sh` 60 misiones en navegador · `node pruebas/toques.mjs` toques al acabar y cambios de fecha · `node pruebas/reglas.mjs` reglas y ataques de jefe · `node pruebas/fallos.mjs` guardados dañados, coches fantasma, códigos · `node pruebas/afina.mjs ESTADIO` ajusta la dificultad · `node pruebas/diario.mjs` racha, encargos, tienda y sin fin · `node pruebas/copa.mjs` copa semanal · `node pruebas/trampas.mjs` salir a medias, fechas y dos jugadores · `node pruebas/peso.mjs` triángulos y contexto gráfico · `node pruebas/iphone.mjs web fotos` · `node pruebas/dedo.mjs fotos` · `node pruebas/idioma.mjs fotos` · `node pruebas/sonidos.mjs` · `node pruebas/sombras.mjs` · `node pruebas/coches.mjs 60` equilibrio entre coches · `node pruebas/super.mjs fotos 0` fotos de un súper

## Licencias
- Three.js 0.170: MIT. Letra Barlow Condensed: OFL 1.1 (`web/letra/LICENSE-OFL.txt`).
- Fotos de materiales, cielos y algún objeto escaneado de Poly Haven (polyhaven.com): CC0, uso comercial libre. Los nombres están en `arte/fuentes/`.
- Todo lo demás (modelos, sonidos, textos) está hecho para este juego.

## Taller de arte
Modelo: `arte/<nombre>.py` esculpe, `hornea.py` hornea en Blender (bpy), `pinta.py` pinta con `arte/dibujos/<nombre>.py`. Si se vuelve a hornear un modelo: `sh arte/ligeros/todos.sh RUTA_COMPLETA/web/mod` (versiones ligeras para sombras y lejos). Las fotos se bajan con `arte/fuentes/baja.py` y `baja2.py` (no se guardan en Git); `texturas.py` y `cielo.py` las preparan.
