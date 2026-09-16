# Arquitectura y decisiones

Documento breve sobre **por qué** ObraOrden está construida así. El README explica qué hace y
cómo ejecutarla.

---

## 1. Punto de partida

El objetivo del MVP es concreto: durante la visita hay poco tiempo y las manos ocupadas, y
después hay que entregar un documento presentable. Todo lo demás es secundario. De ahí tres
prioridades que ordenan las decisiones técnicas:

1. **Capturar rápido** sin obligar a rellenar formularios.
2. **No perder nada** aunque no haya cobertura ni se complete un campo.
3. **Producir un PDF que parezca un informe**, no una captura de pantalla.

---

## 2. Stack

| Decisión | Motivo |
| --- | --- |
| **Expo SDK 57 + React Native** | Cámara, fototeca, SQLite, impresión y compartir son módulos oficiales y bien mantenidos. Se puede probar en un iPhone real con Expo Go, sin cadena de firma. |
| **TypeScript estricto** (`strict`, `noUncheckedIndexedAccess`) | El dominio tiene bastantes uniones (`priority`, `status`, `category`) y el compilador evita estados imposibles. |
| **expo-router** | Rutas por archivos: cada pantalla es un archivo y las URL describen la jerarquía (proyecto → visita → incidencia). Facilita enlaces profundos futuros. |
| **SQLite** | Los datos son relacionales (proyecto → visita → incidencia → foto) y las consultas de resumen (pendientes por proyecto) son triviales en SQL y penosas en memoria. |
| **Componentes propios** | La interfaz es pequeña y muy específica. Una biblioteca visual grande habría añadido peso y una estética genérica que el producto no quiere. |
| **Sin biblioteca de estado** | Un contexto con una revisión y un `useQuery` cubren todo el MVP. Añadir Redux/Zustand habría sido complejidad sin beneficio. |

### Lo que se ha evitado deliberadamente

- **`react-native-reanimated` y `react-native-gesture-handler`**: ninguna pantalla los necesita
  y añaden configuración nativa y riesgo de incompatibilidades.
- **Selector de fecha nativo**: `DateField` es un calendario propio de ~200 líneas que funciona
  igual en iOS, Android y web, y evita una dependencia nativa más.
- **Cámara integrada en la app** (`CameraView`): se usa la cámara del sistema a través de
  `expo-image-picker`. Es la que el usuario ya conoce, gestiona permisos y orientación por
  nosotros, y deja la pantalla de visita centrada en clasificar.

---

## 3. Capas

```
app/  (pantallas)
  ↓ usa
src/state/  (contexto de BD, useQuery, entrada de fotos)
  ↓ usa
src/data/  (repositorios → SqlDriver → SQLite)      src/files/  (fotos, miniaturas, PDF)
  ↓ usa                                                   ↓ usa
src/domain/  (lógica pura: sin React, sin Expo)
```

La regla es simple: **el dominio no importa nada de React ni de Expo**. Todo lo que decide algo
—qué incidencias entran en un informe, en qué orden aparecen las fotos, si una fecha ha
vencido, cómo se escapa el texto del usuario— vive ahí y se prueba en Node.

### `src/domain`

- `types.ts` — entidades y uniones del dominio.
- `catalogs.ts` — etiquetas en castellano y pesos de orden.
- `issues.ts` — filtrado, orden por urgencia, agrupación, recuentos, numeración estable.
- `photos.ts` — orden cronológico, orden manual, bandeja «sin clasificar», reordenación.
- `sketch.ts` — geometría del croquis acotado: enderezar una línea a horizontal o vertical,
  detectar si un toque cae sobre una línea existente, y el formato/parseo de una medida en
  metros con coma decimal.
- `dates.ts` — formatos españoles, claves `YYYY-MM-DD` y vencimientos.
- `text.ts` — normalización (acentos, mayúsculas) y escapado de HTML.
- `report/` — `options` (qué pide el usuario), `model` (qué se incluye y en qué orden) y
  `html` (cómo se ve). Separar modelo y HTML permite probar la selección sin generar un
  documento.
- `ai/` — la interfaz `SuggestionProvider` y su única implementación actual, por reglas.

### `src/data`

- `sql/driver.ts` define la superficie mínima que necesita la aplicación: `execAsync`,
  `runAsync`, `getAllAsync`, `getFirstAsync`, `withTransactionAsync`, `closeAsync`.
- `sql/expoDriver.ts` la implementa con `expo-sqlite` (iOS, Android y web).
- `sql/testing/sqlJsDriver.ts` la implementa con `sql.js` **solo para las pruebas**.

Esta indirección es la decisión con más retorno del proyecto: permite ejecutar las migraciones
reales y el SQL real de los repositorios en Jest, sin simulador. Los 14 tests de
`repositories.test.ts` cubren cascadas de borrado, orden incremental, `resolvedAt` y el
vocabulario del proyecto contra un motor SQLite auténtico.

- `migrations.ts` — lista ordenada de migraciones y `runMigrations`, que registra lo aplicado
  en `schema_migrations`. Para cambiar el esquema se añade una migración al final; nunca se
  borran datos.
- `mappers.ts` — traduce filas `snake_case` a entidades del dominio y valida las uniones
  (`oneOf`), de modo que un valor corrupto en la base de datos degrada a un valor por defecto
  en lugar de romper la interfaz.
- `repositories/` — una función por operación, todas reciben el driver como primer argumento.
  Sin clases ni singletons: son fáciles de probar y de componer dentro de una transacción.

### `src/state`

`DatabaseProvider` abre la base de datos, aplica las migraciones y expone:

- `mutate(fn)` — ejecuta una escritura y **sube una revisión**.
- `useQuery(fn, deps)` — lee y vuelve a leer cuando cambia la revisión o las dependencias.

Al refrescar no se vuelve a poner el estado en «cargando»: la pantalla sigue mostrando los
datos anteriores mientras llegan los nuevos, así no parpadea al volver de un formulario.

Es un modelo de invalidación deliberadamente grosero (cualquier escritura relee todo lo
visible). Con los volúmenes de una visita —decenas de incidencias, cientos de fotos— es
instantáneo, y evita toda una capa de caché y claves.

### `src/files`

- `mediaStore.ts` copia cada foto a `documentDirectory/obraorden/fotos/<proyecto>/`, genera una
  miniatura reducida y ofrece una versión comprimida en `data:` URI para el PDF. Si la copia
  falla lanza `MediaStoreError` y **no** se crea la fila: nunca queda una referencia rota.
- `mediaStore.web.ts` ofrece la misma interfaz en navegador guardando `data:` URI.
- `printer.ts` / `printer.web.ts` aíslan lo único que cambia al generar el PDF.
- `reportService.ts` es común: resuelve imágenes, construye el HTML y guarda el archivo.

---

## 4. Decisiones de producto que afectan al código

### La foto nunca queda suelta

Toda foto pertenece a una visita desde el primer momento (`visit_id` es obligatorio,
`issue_id` es anulable). La bandeja «Sin clasificar» no es un limbo: es una consulta,
`issue_id IS NULL`. Por eso al **borrar una incidencia las fotos no se borran**: vuelven a la
bandeja. Perder trabajo por una pulsación sería peor que dejar fotos sin clasificar.

### Numeración estable en el informe

Las incidencias se numeran sobre **todas** las de la visita, no sobre las que entran en el
informe. Así el número de una incidencia no cambia al activar un filtro, y dos informes de la
misma visita hablan de «la incidencia 3» refiriéndose a la misma.

### Sugerir, no inventar

`suggestFromText` devuelve `Suggestion<T>` con `value`, `confidence` y `reason` legible
(«Detectado "planta 1" en el texto»). La interfaz muestra las propuestas como pastillas y
**no rellena nada** hasta que el usuario toca una. El texto de la pantalla dice explícitamente
que son reglas locales. La interfaz `SuggestionProvider` deja hueco a un proveedor real más
adelante sin tocar el formulario.

### La posición de una foto en la visita

`sort_order` guarda el orden **dentro de una incidencia**, que es el único que el usuario
decide a mano. La posición dentro de la visita no se duplica en una columna: se deriva de
`captured_at` con `created_at` como desempate, así que es estable aunque dos fotos compartan
segundo. Del mismo modo, la planta y la zona de una foto no se copian: se leen a través de su
incidencia, de forma que cambiar la ubicación de la incidencia no deja fotos desincronizadas.

### No perder lo escrito

Los formularios de proyecto e incidencia nuevos guardan su contenido en la tabla `drafts` con
un retardo de 700 ms desde la última tecla. Si la aplicación se cierra de forma inesperada, al
volver aparece un aviso con la hora del borrador y dos botones: **Recuperar** o **Descartar**.
No se restaura nada de forma automática: sustituir en silencio lo que el usuario ve en pantalla
sería peor que perder el borrador.

### Confirmar antes de destruir

Borrar un proyecto, una visita, una incidencia o una foto pide confirmación y **enumera lo que
se va a perder** («se eliminarán 2 visitas, sus incidencias y las fotografías guardadas por la
aplicación»). También se aclara siempre que la fototeca del sistema no se toca.

---

## 5. El informe

`renderReportHtml` es una función pura: recibe el modelo y un resolutor de imágenes, y devuelve
una cadena. Todo el texto del usuario pasa por `escapeHtml`, con una prueba específica que
comprueba que un `<script>` en el nombre del proyecto no llega al documento.

Detalles de maquetación que importan en papel:

- `page-break-inside: avoid` en cada incidencia, para que el título no quede al final de una
  página y las fotos al principio de la siguiente.
- `width: 100%; height: auto` en las imágenes: nunca se deforman.
- Las fotos se reducen a 1400 px de ancho como máximo **y nunca se amplían**, para que el PDF
  no crezca sin control ni pierda nitidez.
- Pie de foto identificativo («Incidencia 3 · foto 1 de 2»), que hace el documento citable.

Lo que **no** se ha podido hacer: numerar las páginas. `expo-print` delega en el motor del
sistema y los contadores de página de CSS no funcionan en WebKit. Está anotado como limitación
en lugar de simularlo.

---

## 5-bis. Bienvenida y envío por correo

**El perfil del estudio es una fila única** (`studio_profile`, id fijo `"default"`), no una
tabla de usuarios: la aplicación sigue sin cuentas ni login. Solo guarda nombre, correo y
logotipo, y una marca de `onboarding_completed` para decidir si `/` redirige a `/bienvenida` o
a `/proyectos`. `LogoPicker` se extrajo como componente compartido porque el logotipo del
proyecto y el del estudio usan exactamente la misma lógica de selección y guardado; solo cambia
la etiqueta.

**El estudio se propone, nunca se impone.** Al crear un proyecto, su nombre y logotipo parten
de los del perfil, pero son solo el valor inicial del formulario: el usuario puede cambiarlos
por proyecto (un cliente que pide su propio membrete, por ejemplo) sin que eso toque el perfil.
Por la misma razón que en `visita-nueva.tsx`, sembrar ese valor inicial desde una consulta
asíncrona no encaja en un `useState` con inicializador perezoso (el perfil aún no ha llegado en
el primer render): la pantalla usa el mismo patrón «cargador → formulario con `key`» que
`EditProjectScreen` o `EditIssueScreen`, en vez de un efecto que llame a `setState`.

**El correo lo construye una función pura.** `buildReportEmail` (en `src/domain/email.ts`)
genera el asunto y el cuerpo a partir del `ReportModel`, sin tocar nada de red ni de UI, así que
se prueba igual que el resto del dominio. El envío en sí vive en `src/files/mailer.ts`, con la
misma separación nativa/web que `mediaStore.ts` y `printer.ts`: en iOS y Android abre el
compositor de correo de `expo-mail-composer` con el PDF adjunto; en web se informa de que el
navegador no puede adjuntar archivos a un `mailto:` en vez de abrir un correo sin el informe.

Se decidió **no ocultar el botón «Enviar por email» según la disponibilidad**, ni en web ni
cuando el dispositivo no tiene ninguna cuenta de correo configurada: el botón siempre está, y
si el envío no es posible, `notify()` muestra el motivo exacto que devuelve `sendReportEmail`.
Ocultar el botón habría exigido mantener un texto de aviso aparte, y la primera versión de esa
idea acabó mostrando en el navegador una explicación pensada para iOS («configura una cuenta de
correo en los Ajustes del sistema»). Un solo mensaje, generado en el mismo sitio que intenta el
envío, no se puede desincronizar de la plataforma real.

Tampoco se genera el PDF y se comparte automáticamente al pulsar «Generar informe»: se generaba
y se abría el menú de compartir en el mismo gesto. Ahora generar solo genera, y el usuario elige
después «Enviar por email» o «Compartir de nuevo» — coherente con el principio de «revisión
antes de compartir» del propio documento del producto.

---

## 5-ter. Croquis acotado

**Es una fotografía más, no una entidad nueva.** `photos` gana una columna `sketch_data`
(JSON, anulable) en vez de crear una tabla de croquis aparte. La decisión de producto fue
explícita: un croquis, venga de una foto o de una hoja en blanco, entra en el informe con el
mismo trato que cualquier otra fotografía de la incidencia — misma miniatura, mismo pie de
foto, mismo orden — solo que con medidas dibujadas encima. `useSketchIntake` crea siempre una
`Photo` **nueva** (nunca modifica la original): `createFromPhoto` copia el archivo con
`storeImage` y `createBlank` genera una hoja en blanco con `createBlankSketchBackground`. La
foto de origen queda intacta para quien prefiera conservarla sin medidas.

**La geometría vive en `sketch.ts`, con coordenadas en fracción (0 a 1) de la imagen** — el
mismo criterio que ya usaba el resto de la aplicación para no depender de la resolución real
del archivo. `snapEndpoint` decide si el segundo punto se ajusta a horizontal o vertical
comparando el ángulo contra `SNAP_TOLERANCE_DEGREES` (7°), corrigiendo antes la relación de
aspecto de la imagen: sin esa corrección, una diagonal en una foto apaisada se mediría con un
ángulo distinto al que se ve en pantalla. `findLineNearPoint` (con `HIT_TEST_TOLERANCE`, un
2,5 % de la imagen) permite tocar una línea ya puesta para editarla en vez de crear una nueva.

**Dos decisiones para no interponerse:** las medidas se guardan siempre en **metros**, con coma
decimal y sin selector de unidad — la arquitectura ya usa el sistema métrico en todo lo demás,
y añadir un selector era una pantalla más para un dato que casi nunca cambia. Y cada línea se
guarda **al momento** de confirmarla (`persist()` llama a `mutate()` en cada alta, edición o
borrado): no existe un botón de «guardar croquis» aparte, así que cerrar la pantalla o pasar a
otra incidencia nunca pierde una medida ya puesta.

**El mismo dibujo en la pantalla y en el PDF.** `DimensionCanvas.tsx` (editor interactivo) y
`renderDimensionOverlay` (en `src/domain/report/html.ts`) dibujan la misma línea, los mismos
dos puntos y la misma etiqueta redondeada, uno con `react-native-svg` y el otro con un `<svg>`
de HTML — pero ambos a partir de las mismas coordenadas en fracción de `DimensionLine`, así que
no hay dos fórmulas de posición que puedan desincronizarse. En el informe, la foto con croquis
añade « · con medidas» a su pie.

**El hueco de React Native Web.** En iOS y Android, el toque sobre un `Pressable` trae
`locationX`/`locationY` ya calculados por el gestor nativo, relativos al propio componente. En
React Native Web, `Pressable.onPress` entrega el `MouseEvent` del navegador tal cual: esas dos
propiedades no existen (`event.nativeEvent.locationX` es `undefined`), y por eso las primeras
versiones de `DimensionCanvas` colocaban las medidas en coordenadas `NaN`. La solución no es un
`.web.tsx` aparte —el dibujo es idéntico en las dos plataformas, solo cambia de dónde sale el
punto—: `handlePress` usa `locationX`/`locationY` cuando existen y, si no, calcula la
posición a mano con `clientX`/`clientY` del evento y `getBoundingClientRect()` de una `ref` al
propio lienzo. `offsetX`/`offsetY` habría sido más directo, pero su comportamiento no está bien
definido cuando el elemento tocado es una forma SVG (una medida ya puesta, por ejemplo) en vez
del contenedor; `clientX`/`clientY` más el rectángulo real evita depender de sobre qué elemento
exacto cayó el toque.

---

## 5-quater. Dictado por voz

**Transcripción real, no solo un aviso.** El teclado de iOS ya trae dictado de serie, así que la
opción más barata habría sido limitarse a hacer más visible ese hecho. Se descartó a propósito:
ninguna app puede activar por código el micrófono del teclado del sistema —solo el usuario puede
tocarlo—, así que un simple botón que «apunte» al teclado no es un botón de dictado de verdad,
solo enfoca el campo. Puesto a elegir, y ya que el pedido explícito era «un botón de micro» que
se viera bien, se optó por transcripción real dentro de la aplicación, con el coste que eso
implica (el punto siguiente).

**Coste asumido: dejar de poder probar en Expo Go.** `expo-speech-recognition` es un módulo
nativo de verdad (TurboModule, compatible con la New Architecture que ya usa el proyecto —a
diferencia de alternativas más veteranas como `@react-native-voice/voice`, que fallan en
silencio bajo la New Architecture por seguir apoyadas en el puente antiguo—), y Expo Go solo
carga el conjunto fijo de módulos que trae de fábrica. Desde este cambio, probar en un iPhone
durante el desarrollo exige una compilación de desarrollo propia (`eas build --profile
development`, perfil añadido a `eas.json`) en vez de Expo Go; el README explica el paso único
que hace falta. Es el primer punto en toda la aplicación en el que se cruza esa frontera —los
bloques anteriores (incluido `react-native-svg` del croquis) se mantuvieron siempre dentro de lo
que Expo Go ya trae— y se ha preferido señalarlo con claridad antes que evitarlo a base de
recortar el propio botón de dictado.

**Ni más ni menos privado que el dictado del teclado.** `ExpoSpeechRecognitionModule.start()` se
llama sin forzar `requiresOnDeviceRecognition`: por defecto puede usar el servicio de voz del
sistema (Siri, Google), tal como ya hace el dictado del propio teclado del móvil. Forzar
reconocimiento local habría sido más vistoso en el README, pero no es honesto si además falla en
cuanto el idioma o el dispositivo no tienen el modelo descargado; se prefirió no prometer más
privacidad de la que hay, e igualar el dictado propio a un mecanismo que el usuario ya usa hoy
sin pensarlo.

**Un permiso que otro plugin borraba sin querer.** `app.json` ya traía
`["expo-camera", { "microphonePermission": false, ... }]` de antes de este bloque: con la cámara
usada solo para fotos, se evitaba a propósito que `expo-camera` añadiera un permiso de
micrófono que no hacía falta. El valor `false` en ese plugin no significa «no toques esta
clave»: `applyPermissions` (en `@expo/config-plugins`) la **borra explícitamente** de
`Info.plist`. El problema es de orden: `expo-speech-recognition` escribe
`NSMicrophoneUsageDescription` de forma **inmediata**, al evaluarse el plugin, mientras que el
de `expo-camera` usa un *mod* de `Info.plist` que se aplica **después**, una vez evaluados todos
los plugins — así que el borrado de `expo-camera` llegaba después y se comía el permiso que
`expo-speech-recognition` acababa de poner, aunque este estuviera declarado más abajo en la
lista. Se detectó con `npx expo config --type introspect` (compara el `Info.plist` resuelto sin
llegar a generar el proyecto nativo), no en tiempo de ejecución: con la clave ausente, iOS
habría cerrado la aplicación en cuanto intentara pedir el micrófono. La solución fue quitar
`"microphonePermission": false` de `expo-camera` — ya no hace falta ocultar ese permiso, puesto
que ahora sí se pide, y de forma legítima.

**Dos módulos, mismo reparto que el resto de la aplicación.** `src/files/voiceDictation.ts`
pide permiso, arranca y para el reconocimiento, y traduce cada código de error a un mensaje en
castellano —el mismo papel que ya hace `photoPicker.ts` para la cámara—. `src/state/
useVoiceDictation.ts` es el hook que engancha los eventos nativos (`start`, `result`, `error`,
`end`) al estado de React; no decide dónde se muestra el texto ni el error, solo entrega un
`onFinalResult` y un `onError` a quien lo use, igual que `usePhotoIntake` deja que sea la
pantalla quien decida cómo avisar de un permiso denegado. `DictationField` es la única pieza que
sabe de interfaz: envuelve un `Field` multilínea, añade el botón y la vista previa de lo que se
está diciendo, y decide cómo se une el texto nuevo al que ya hubiera (siempre se **añade**,
nunca se sustituye, para poder alternar entre teclear y dictar sin perder nada).

**Sin selector de idioma.** El reconocimiento se pide siempre en `es-ES`
(`DICTATION_LOCALE`): la aplicación entera está en castellano y no hay precedente de
configuración de idioma en ningún otro sitio, así que añadir un selector aquí habría sido una
pantalla más para un dato que en la práctica nunca cambia.

**Un mock global para un módulo que Jest no puede cargar.** `expo-speech-recognition` intenta
resolver un módulo nativo de verdad en cuanto se importa; bajo Jest, sin ningún dispositivo
detrás, eso rompe con «Cannot find native module» a cualquier pantalla que use
`DictationField` (`IssueForm`, `VisitForm` y todo lo que las use). Se resolvió igual que ya
existía para `expo-crypto`: un mock por defecto en `jest.setup.ts`, inofensivo (el
reconocimiento se declara no disponible), que las pruebas propias del dictado sustituyen por uno
con `jest.fn()` para poder simular permisos, resultados y errores.

**Una lección de la propia versión de la librería de pruebas.** Al escribir esas pruebas
apareció un `act()` síncrono que no reflejaba el cambio de estado hasta el siguiente ciclo: en
la versión de `@testing-library/react-native` que usa el proyecto, `render`, `renderHook`,
`unmount` y cualquier `act()` que dispare una actualización de estado **hay que esperarlos**
(`await`), incluso cuando el cambio en sí es síncrono. Un `act(() => emit('start'))` sin `await`
compilaba y no fallaba con un error claro; simplemente el estado no se actualizaba a tiempo para
la siguiente aserción. Vale para cualquier prueba futura de un hook de este proyecto, no solo
para el dictado.

**Lo que no se ha podido comprobar en el entorno de desarrollo.** El botón y el flujo de
permisos se han verificado en Chromium (aparece, pide permiso, llama a `start()` con las
opciones correctas), pero una transcripción real no: hasta la propia `webkitSpeechRecognition`
del navegador, invocada directamente y sin pasar por la aplicación, se queda esperando sin
emitir ni el evento `start`, porque el entorno de desarrollo no tiene salida de red hacia los
servidores de reconocimiento de Google. No es un fallo de la aplicación —se comprobó
precisamente aislando la API del navegador de todo el código propio—, sino la misma clase de
límite que ya tienen la cámara o la fototeca: solo se puede verificar de verdad en un
dispositivo.

---

## 6. Imágenes de demostración

Los datos de ejemplo necesitan fotos y no se ha querido incluir imágenes de terceros. En su
lugar, `src/demo/pngFactory.ts` **escribe PNG por código**: cabecera, paleta de cuatro colores
y bloques deflate «stored» (sin comprimir), con CRC32 y Adler32 propios. Son unas 150 líneas,
no añaden ninguna dependencia, y el resultado es material propio sin ninguna duda de licencia.
La prueba correspondiente descomprime el `IDAT` generado con el `zlib` de Node para verificar
que el flujo es válido.

---

## 7. Iconos y marca

`assets/marca.svg` es el original editable: un encuadre fotográfico con una insignia de
validación, dibujado con los colores de `src/ui/theme.ts`. De él salen los cuatro PNG que
usa la aplicación (`icon.png`, `splash-icon.png`, `android-icon-foreground.png` y
`favicon.png`), exportados renderizando el SVG y codificando el PNG con `zlib`.

El icono de iOS se exporta a 1024 × 1024 en color verdadero **sin canal alfa**, que es lo que
exige App Store Connect. La versión para la pantalla de arranque invierte los colores para
leerse sobre el fondo claro, y la de Android deja zona de seguridad porque el sistema recorta
el icono adaptativo.

No se usa ninguna imagen de terceros: los iconos de la plantilla de Expo se sustituyeron
precisamente para no distribuir marca ajena.

---

## 8. Pruebas

208 pruebas en 22 archivos, repartidas en tres niveles:

1. **Dominio** (Node puro, milisegundos): filtros, orden, recuentos, agrupación, fechas,
   escapado, reglas de sugerencia, selección y HTML del informe (incluida la superposición SVG
   de medidas), construcción del correo, geometría del croquis (enderezar, detectar toque,
   formato y parseo de metros) y la codificación PNG (fondo del croquis en blanco y fotos de
   demostración, con el mismo codificador).
2. **Repositorios** (SQLite real vía `sql.js`): migraciones, cascadas, orden incremental,
   transiciones de estado, vocabulario del proyecto, perfil del estudio.
3. **Componentes y estado** (`@testing-library/react-native`): el formulario de incidencia
   (incluida la confirmación de sugerencias), el formulario del perfil del estudio, el listado
   de pendientes (filtros, agrupación, resolver), el selector de fecha, la entrada de
   fotografías —permiso denegado, importación cancelada, fallo de copia y resultado parcial— y
   el dictado por voz —permisos, disponibilidad, resultados parciales y finales, cada código de
   error, y que el botón añada el texto sin sustituir lo ya escrito— con los módulos nativos
   sustituidos por dobles controlables.

Además, durante el desarrollo se ha ejercitado el recorrido completo en Chromium sobre la
versión web: bienvenida obligatoria en el primer arranque (con su validación), persistencia
tras recargar, crear proyecto y visita con el estudio prellenado, crear incidencias, resolver
pendientes, generar la vista previa del informe con las fotografías incrustadas y el envío por
correo (incluido el mensaje de aviso específico de cada plataforma cuando no es posible). El
croquis se ha probado igual, de extremo a extremo: crearlo desde una hoja en blanco y desde una
fotografía real de la incidencia, enderezar líneas casi horizontales o verticales, guardar y
editar una medida tocando la línea, la validación al guardar vacío, y que la superposición SVG
llegue correcta hasta el HTML del informe y su versión impresa en PDF. Del dictado por voz se ha
comprobado lo que el propio entorno de desarrollo permite: que el botón aparece bien visible, que
pide permiso y arranca el reconocimiento con las opciones correctas; la transcripción real solo
se puede comprobar en un dispositivo (ver 5-quater).

Lo que **no** cubren las pruebas automáticas y solo se puede verificar en un dispositivo:
cámara, fototeca, permisos del sistema, la transcripción real del dictado por voz, la conversión
real a PDF de `expo-print` y el menú nativo para compartir.

---

## 9. Preparado para lo siguiente

- **Sincronización**: los repositorios ya reciben el driver como argumento; una capa remota
  encajaría detrás de la misma interfaz, y las entidades tienen `createdAt`/`updatedAt` para
  resolver conflictos.
- **IA**: `SuggestionProvider` es asíncrona y declara `usesNetwork`, precisamente para que la
  interfaz pueda pedir consentimiento explícito antes de usar un proveedor remoto. El texto que
  entrega el dictado por voz llega al mismo campo que el texto tecleado, así que ya se le puede
  pasar a `suggestFromText` sin ningún cambio.
- **Esquema**: cualquier campo nuevo entra como migración; los mapeadores toleran filas
  antiguas.
