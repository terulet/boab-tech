# Balón Bomba

**Qué es.** Coches que empujan una bomba gigante hasta la puerta rival antes de que explote. Partidas de 60 a 120 segundos, un dedo para conducir y un botón de turbo.
**Qué lo hace distinto.** La bomba tiene mecha: explota siempre, y donde explote rompe un trozo de fortaleza.
**Qué hace repetir.** Revancha en un toque, 3 estrellas por misión, coches, reto del día, sin fin y piques con amigos.

## Hecho
- 5 estadios con lugar, luz, mecánica y jefe propios: Desguace (rampas), Banquisa (resbala), Azotea Neón (portales), Volcán (lava y géiseres), Órbita (poca gravedad, dos bombas, vórtice).
- 7 modos: duelo, 2 contra 2, demolición, patata caliente, resiste, jefe y dos en el mismo móvil. Liga de 60 misiones: 30 normales y 30 de Pesadilla, cada una con su rival, su reto y a veces una regla (mecha corta, bombas enormes, luna, hielo, turbo libre, dos bombas).
- 6 coches con habilidad propia, 12 pinturas (cromo y lava solo se ganan jugando), 5 estelas. Las pinturas y estelas no dan ventaja.
- 6 armas. Repetición de la mejor jugada. Monedas solo jugando: no hay compras.
- Reto a un amigo sin servidor: código `BB1.` con semilla, daño y recorrido (sale su fantasma).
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
- **Sin fin con tramos**: cada cinco rondas queda guardado el punto y hay premio; al perder se sigue desde ahí o desde la ronda 1. El reto del día crece con tus estrellas.
- Un guardado dañado se repara solo; si el juego no arranca, ofrece empezar de cero y guarda copia.

## Decidido
- Los rivales automáticos se llaman «Robot …»: nunca se hacen pasar por personas.
- Cámara fija detrás de tu lado; no gira nunca.
- La bomba no sube de 8 m, para que siempre se vea.

## Rechazado
- Las dos primeras tandas de ideas. Quiere géneros muy vendibles: coches, deporte, guerra, plataformas y piques.
- Objetos con aspecto de juguete, plastilina, muñecos o cubos lisos. Los coches son lo que más mira: siempre serios y con detalle.

## Medido (simulador, piloto medio)
- Liga: las 60 misiones acaban siempre. La dificultad se ajusta con `pruebas/afina.mjs`: el mismo piloto medio gana del 93 % al principio al 53 % en el último jefe normal, y del 65 % al 40 % en Pesadilla (40 partidas por misión; error de unos 8 puntos). Tercera estrella: entre el 3 % y el 57 %.
- Los seis coches en duelo (60 partidas): ganan entre 62 % y 70 %.
- Triángulos por fotograma, sombra incluida: hasta 222.000 en duelo y 268.000 en 2 contra 2; hasta 93 dibujos. Antes llegaba a 550.000.
- Calidad en 8 niveles: baja sola si el móvil va justo y vuelve a subir. La resolución se toca a partir del cuarto.
- El juego se recupera si iOS le quita los gráficos (comprobado forzándolo en el simulador).

## Sin comprobar
- Nada se ha probado en un iPhone real: fluidez, calor, tacto, vibración y volumen del sonido.
- La app de iPhone no se ha compilado (hace falta un Mac con Xcode).
- (Antes de los súper) `dedo.mjs` dio un «MAL» una vez con otras pruebas a la vez (no se vio en qué paso); después, 6 de 6 bien, 3 de ellas con carga. Si vuelve, mirar primero las esperas fijas de la prueba.
- La dificultad se ha medido con pilotos automáticos, no con personas.

## Siguiente paso
0. Detalles de pintura por pulir: aletas del Bruto y el texto de la puerta del Yunque.
1. Que lo juegues en tu iPhone y digas qué falla.
2. TestFlight desde el Mac: `cd iphone && python3 monta.py ../web && ./subir.sh TEAM_ID`.
3. En directo por internet: hace falta servidor (tiene coste). No empezado.

## Pruebas
`bash pruebas/liga.sh 40 .5` equilibrio · `bash pruebas/todo.sh` 60 misiones en navegador · `node pruebas/reglas.mjs` reglas y ataques de jefe · `node pruebas/fallos.mjs` guardados dañados, coches fantasma, códigos · `node pruebas/afina.mjs ESTADIO` ajusta la dificultad · `node pruebas/diario.mjs` racha, encargos, tienda y sin fin · `node pruebas/peso.mjs` triángulos y contexto gráfico · `node pruebas/iphone.mjs web fotos` · `node pruebas/dedo.mjs fotos` · `node pruebas/idioma.mjs fotos` · `node pruebas/sonidos.mjs` · `node pruebas/sombras.mjs` · `node pruebas/coches.mjs 60` equilibrio entre coches · `node pruebas/super.mjs fotos 0` fotos de un súper

## Licencias
- Three.js 0.170: MIT. Letra Barlow Condensed: OFL 1.1 (`web/letra/LICENSE-OFL.txt`).
- Fotos de materiales, cielos y algún objeto escaneado de Poly Haven (polyhaven.com): CC0, uso comercial libre. Los nombres están en `arte/fuentes/`.
- Todo lo demás (modelos, sonidos, textos) está hecho para este juego.

## Taller de arte
Modelo: `arte/<nombre>.py` esculpe, `hornea.py` hornea en Blender (bpy), `pinta.py` pinta con `arte/dibujos/<nombre>.py`. Si se vuelve a hornear un modelo: `sh arte/ligeros/todos.sh RUTA_COMPLETA/web/mod` (versiones ligeras para sombras y lejos). Las fotos se bajan con `arte/fuentes/baja.py` y `baja2.py` (no se guardan en Git); `texturas.py` y `cielo.py` las preparan.
