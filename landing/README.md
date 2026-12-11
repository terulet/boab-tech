# Landing de inmueble (plantilla)

Página de presentación de un inmueble para enviar a compradores. Funciona sin servidor ni compilación: HTML, CSS y JS.

- Abrir: `landing/index.html` (o `landing/?inmueble=ejemplo-roses&lang=fr`).
- Idiomas: ES, CA, EN y FR. Se elige solo según el navegador del visitante, o con `?lang=`.
- Secciones: portada con precio y datos, "por qué te vas a enamorar", galería con visor, vídeo y tour 360 (si hay URL), la vivienda y datos clave con certificado energético, entorno con distancias y tiempos, "un día aquí", calculadora de cuota y coste total (ITP por tramos de Catalunya), contacto por WhatsApp o email.

## Generarla desde el buscador (recomendado)

1. En el buscador, marca los inmuebles con ★ *Elegir para landing* y usa *Exportar → Elegidos para landing (JSON)*. También vale el listado completo indicando `--id` o `--ref`.
2. Ejecuta:
   ```bash
   python3 landing/generar.py elegidos-landing-AAAA-MM-DD.json --agente "Tu nombre" --telefono +34600000000 --email tu@correo.com
   ```
3. Abre `landing/?inmueble=<id>` (el script te da la dirección exacta).

El generador rellena título y tipo en los 4 idiomas, datos, fotos, descripción (en español, con mayúsculas corregidas y cortada en la última frase completa), equipamiento y destacados detectados en el texto, distancia a la playa y un entorno con puntos de cada población (más Figueres, el AVE, la frontera, Perpiñán, el aeropuerto y Barcelona). Redondea las coordenadas a unos 100 m y quita las frases que nombran a la agencia de origen.

Después conviene repasar el archivo y añadir a mano la traducción de la descripción (`"fr"`, `"en"`, `"ca"`), un título con más gancho y, si los hay, vídeo y tour 360.

Los archivos generados (`landing/inmuebles/*.js`, salvo el ejemplo) **no se suben a GitHub** porque llevan fotos y textos de terceros y el repositorio es público.

## Modo cine (el scroll es la cámara)

Con `"experiencia": "cine"` y una lista `"recorrido"` en los datos, la portada da paso a un recorrido a pantalla completa por capítulos (llegada, entrada, salón…): la cámara avanza hacia el `"foco"` de cada foto y la atraviesa hacia la siguiente, con rótulos grandes (`*texto*` sale en cursiva). `"tema": "oscuro"` pone el resto de la página en estilo editorial oscuro.

Para elegir qué foto va en cada capítulo, abre la landing con `&editar=1`, pulsa *Elegir fotos* en el capítulo que quieras y luego *Copiar configuración*: copia la lista de números de foto para pegarla en `"recorrido"`.

### Con vídeo generado por IA

Añade `"video_recorrido": { "src": "videos/<id>.mp4", "src_movil": "videos/<id>-movil.mp4", "poster": "videos/<id>.jpg" }`. El vídeo son los clips de cada capítulo encadenados (uno por capítulo, misma duración) y el scroll lo reproduce adelante y atrás. Para que el avance sea fluido hay que codificarlo con keyframes muy seguidos:

```bash
ffmpeg -f concat -safe 0 -i lista.txt -an -c:v libx264 -preset slow -crf 28 -g 4 -keyint_min 4 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart videos/<id>.mp4
```

Mientras carga se ven las fotos; la página avisa de que el recorrido está recreado con IA. Los vídeos (`landing/videos/`) no se suben a GitHub.

## Rellenarla a mano

1. Copia `inmuebles/ejemplo-roses.js` como `inmuebles/<id>.js`.
2. Pon `"ejemplo": false` y rellena los campos. Los textos pueden ser un texto simple o `{ "es": …, "fr": … }`; si falta un idioma se usa el español.
3. Fotos: pon la URL o ruta en `"src"`. Sin `src` se muestra una ilustración marcada como "Foto de ejemplo".
4. `video_url` y `tour_360_url` aceptan enlaces para incrustar (YouTube/Vimeo embed, Matterport, Kuula…).
5. `entorno`: lugares con `lat`/`lng`. La distancia y el tiempo se calculan solos; se pueden fijar con `minutos_pie` o `minutos_coche`.
6. Marca: `marca.nombre` y `marca.logo` son opcionales. Vacíos, la página no muestra ninguna marca, solo un distintivo neutro con la población.
7. Abre `landing/?inmueble=<id>`.

El inmueble `ejemplo-roses` es ficticio: precio, datos, agente y teléfono son inventados. La calculadora es orientativa.

## Recorrido 2.5D solo con fotos reales (sin IA)

`recorrido25d.py` genera el vídeo del recorrido a partir de las fotos del inmueble, sin inventar nada:
cada foto se trata como suelo + fondo + techo y una cámara virtual avanza dentro de ella, con fundidos
entre estancias. En los datos, `video_recorrido.aviso: "fotos"` muestra el aviso «hecho solo con las fotos reales».
