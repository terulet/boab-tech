# Landing de inmueble (plantilla)

Página de presentación de un inmueble para enviar a compradores. Funciona sin servidor ni compilación: HTML, CSS y JS.

- Abrir: `landing/index.html` (o `landing/?inmueble=ejemplo-roses&lang=fr`).
- Idiomas: ES, CA, EN y FR. Se elige solo según el navegador del visitante, o con `?lang=`.
- Secciones: portada con precio y datos, "por qué te vas a enamorar", galería con visor, vídeo y tour 360 (si hay URL), la vivienda y datos clave con certificado energético, entorno con distancias y tiempos, "un día aquí", calculadora de cuota y coste total (ITP por tramos de Catalunya), contacto por WhatsApp o email.

## Rellenarla con un inmueble del listado

1. Copia `inmuebles/ejemplo-roses.js` como `inmuebles/<id>.js`.
2. Pon `"ejemplo": false` y rellena los campos. Los textos pueden ser un texto simple o `{ "es": …, "fr": … }`; si falta un idioma se usa el español.
3. Fotos: pon la URL o ruta en `"src"`. Sin `src` se muestra una ilustración marcada como "Foto de ejemplo".
4. `video_url` y `tour_360_url` aceptan enlaces para incrustar (YouTube/Vimeo embed, Matterport, Kuula…).
5. `entorno`: lugares con `lat`/`lng`. La distancia y el tiempo se calculan solos; se pueden fijar con `minutos_pie` o `minutos_coche`.
6. Marca: `marca.nombre` y `marca.logo` son opcionales. Vacíos, la página no muestra ninguna marca, solo un distintivo neutro con la población.
7. Abre `landing/?inmueble=<id>`.

El inmueble `ejemplo-roses` es ficticio: precio, datos, agente y teléfono son inventados. La calculadora es orientativa.
