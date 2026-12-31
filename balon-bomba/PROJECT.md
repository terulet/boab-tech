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
- 12 modelos esculpidos por código (`arte/`), horneados en `web/mod/`. Música y efectos por código.
- 7 idiomas. Funciona sin internet. Guardado `balonbomba` versión 1.
- Proyecto de iPhone en `iphone/` (id `com.boabtech.balonbomba`, se puede cambiar solo antes de crear la ficha).

## Decidido
- Los rivales automáticos se llaman «Robot …»: nunca se hacen pasar por personas.
- Cámara fija detrás de tu lado; no gira nunca.
- La bomba no sube de 8 m, para que siempre se vea.

## Rechazado
- Las dos primeras tandas de ideas. Quiere géneros muy vendibles: coches, deporte, guerra, plataformas y piques.

## Medido (simulador, 40 partidas por misión, piloto medio)
- Gana entre 33 % y 98 %; las 30 misiones acaban siempre. Partida típica: 45 a 90 s.
- Sin tocar nada: 0 a 8 % en solitario; hasta 25 % en 2 contra 2, porque el compañero también juega.
- 38 a 68 dibujos y 140.000 a 306.000 triángulos por fotograma.
- Carpeta `web/`: unos 7 MB.

## Sin comprobar
- Nada se ha probado en un iPhone real: fluidez, calor, tacto, vibración y volumen del sonido.
- La app de iPhone no se ha compilado (hace falta un Mac con Xcode).
- La dificultad se ha medido con pilotos automáticos, no con personas.

## Siguiente paso
1. Que lo juegues en tu iPhone y digas qué falla.
2. TestFlight desde el Mac: `cd iphone && python3 monta.py ../web && ./subir.sh TEAM_ID`.
3. En directo por internet: hace falta servidor (tiene coste). No empezado.

## Pruebas
`bash pruebas/liga.sh 40 .5` equilibrio · `node pruebas/todo.mjs` 30 misiones en navegador · `node pruebas/iphone.mjs web fotos` · `node pruebas/dedo.mjs fotos` · `node pruebas/idioma.mjs fotos` · `node pruebas/sonidos.mjs` · `node pruebas/sombras.mjs`

## Licencias
- Three.js 0.170: MIT. Letra Barlow Condensed: OFL 1.1 (`web/letra/LICENSE-OFL.txt`).
- Todo lo demás (modelos, texturas, sonidos, textos) está hecho para este juego.
