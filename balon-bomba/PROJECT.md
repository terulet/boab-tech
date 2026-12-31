# Balón Bomba

**Qué es.** Coches que empujan una bomba gigante hasta la puerta rival antes de que explote. Partidas de 60 a 120 segundos, un dedo para conducir y un botón de turbo.
**Qué lo hace distinto.** La bomba tiene mecha: explota siempre, y donde explote rompe un trozo de fortaleza.
**Qué hace repetir.** Revancha en un toque, 3 estrellas por misión, coches, reto del día, sin fin y piques con amigos.

## Hecho
- 5 estadios con lugar, luz, mecánica y jefe propios: Desguace (rampas), Banquisa (resbala), Azotea Neón (portales), Volcán (lava y géiseres), Órbita (poca gravedad, dos bombas, vórtice).
- 7 modos: duelo, 2 contra 2, demolición, patata caliente, resiste, jefe y dos en el mismo móvil. Liga de 30 misiones.
- 6 coches con habilidad propia, 10 pinturas, 5 estelas. Las pinturas y estelas no dan ventaja.
- 6 armas. Repetición de la mejor jugada. 14 logros. Monedas solo jugando: no hay compras.
- Reto a un amigo sin servidor: código `BB1.` con semilla, daño y recorrido (sale su fantasma).
- Segunda versión del arte, aspecto adulto: 6 coches, 5 jefes y la bomba rehechos de cero (coches 11.000 a 15.000 triángulos; jefes 15.000 a 18.000). Pintura a dos tonos con brillo metálico, dorsales, faros, remaches y desgaste.
- Suelos, metales, hormigón, hielo y roca salen de fotos reales de materiales; cielos de fotos panorámicas.
- Fortalezas distintas en cada estadio, público esculpido, grúas, focos, chatarra y cajas nuevas. Los bloques caen, ruedan y se quedan.
- Tu fortaleza se transparenta cuando tapa el coche o la bomba.
- Todo se esculpe por código en `arte/` (taller) y se hornea en `web/mod/`. Música y efectos por código. Cero créditos gastados.
- 7 idiomas. Funciona sin internet. Guardado `balonbomba` versión 1.
- Proyecto de iPhone en `iphone/` (id `com.boabtech.balonbomba`, se puede cambiar solo antes de crear la ficha).

## Decidido
- Los rivales automáticos se llaman «Robot …»: nunca se hacen pasar por personas.
- Cámara fija detrás de tu lado; no gira nunca.
- La bomba no sube de 8 m, para que siempre se vea.

## Rechazado
- Las dos primeras tandas de ideas. Quiere géneros muy vendibles: coches, deporte, guerra, plataformas y piques.
- Objetos con aspecto de juguete, plastilina, muñecos o cubos lisos. Los coches son lo que más mira: siempre serios y con detalle.

## Medido (simulador, 40 partidas por misión, piloto medio)
- Gana entre 33 % y 98 %; las 30 misiones acaban siempre. Partida típica: 45 a 90 s.
- Sin tocar nada: 0 a 8 % en solitario; hasta 25 % en 2 contra 2, porque el compañero también juega.
- Con el arte nuevo: 40 a 91 dibujos y 235.000 a 441.000 triángulos por fotograma (lo más cargado: Desguace, y 2 contra 2 en apaisado). Se pasa del objetivo de 350.000 en parte: si un iPhone va justo, bajar primero el público y las grúas.
- Las 30 misiones seguidas: sin errores y memoria estable (30 a 52 texturas).
- Carpeta `web/`: unos 26 MB.

## Sin comprobar
- Nada se ha probado en un iPhone real: fluidez, calor, tacto, vibración y volumen del sonido.
- La app de iPhone no se ha compilado (hace falta un Mac con Xcode).
- `dedo.mjs` dio un «MAL» una vez con otras pruebas a la vez (no se vio en qué paso); después, 6 de 6 bien, 3 de ellas con carga. Si vuelve, mirar primero las esperas fijas de la prueba.
- La dificultad se ha medido con pilotos automáticos, no con personas.

## Siguiente paso
0. Detalles de pintura por pulir: aletas del Bruto y el texto de la puerta del Yunque.
1. Que lo juegues en tu iPhone y digas qué falla.
2. TestFlight desde el Mac: `cd iphone && python3 monta.py ../web && ./subir.sh TEAM_ID`.
3. En directo por internet: hace falta servidor (tiene coste). No empezado.

## Pruebas
`bash pruebas/liga.sh 40 .5` equilibrio · `node pruebas/todo.mjs` 30 misiones en navegador · `node pruebas/iphone.mjs web fotos` · `node pruebas/dedo.mjs fotos` · `node pruebas/idioma.mjs fotos` · `node pruebas/sonidos.mjs` · `node pruebas/sombras.mjs`

## Licencias
- Three.js 0.170: MIT. Letra Barlow Condensed: OFL 1.1 (`web/letra/LICENSE-OFL.txt`).
- Fotos de materiales, cielos y algún objeto escaneado de Poly Haven (polyhaven.com): CC0, uso comercial libre. Los nombres están en `arte/fuentes/`.
- Todo lo demás (modelos, sonidos, textos) está hecho para este juego.

## Taller de arte
Modelo: `arte/<nombre>.py` esculpe, `hornea.py` hornea en Blender (bpy), `pinta.py` pinta con `arte/dibujos/<nombre>.py`. Las fotos se bajan con `arte/fuentes/baja.py` y `baja2.py` (no se guardan en Git); `texturas.py` y `cielo.py` las preparan.
