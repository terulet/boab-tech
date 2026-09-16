# ObraOrden

Aplicación móvil para que arquitectos y arquitectos técnicos documenten **visitas de obra**
con fotografías, notas e incidencias, y generen un **informe PDF** presentable en pocos minutos.

Todo funciona **en el dispositivo**: sin cuenta, sin servidor y sin conexión.

---

## Qué hace hoy

Recorrido completo, de extremo a extremo, con almacenamiento local real:

1. **Bienvenida** — la primera vez que se abre, pide el nombre (o estudio) y el correo del
   arquitecto, con un logotipo opcional. Se rellena una sola vez y se puede editar después
   desde **Ajustes → Mis datos**. Sirve para prellenar los proyectos nuevos y para enviar los
   informes por correo.
2. **Proyectos** — crear, buscar, editar y eliminar; nombre, dirección, cliente, código
   interno, estudio, logotipo y notas.
3. **Visitas** — fecha y hora (con el momento actual por defecto), nombre, asistentes y
   condiciones generales. Cada visita queda «en curso» o «finalizada», y se puede editar o
   eliminar después.
4. **Fotografías** — cámara del sistema o importación múltiple desde la fototeca. Cada foto se
   copia a un directorio propio de la aplicación, conserva su fecha de captura (EXIF cuando
   está disponible) y genera una miniatura.
5. **Bandeja «Sin clasificar»** — las fotos recién hechas o importadas se pueden seguir
   acumulando y asignarse después, varias a la vez, a una incidencia nueva o existente.
6. **Incidencias** — título, descripción, planta, zona, categoría, prioridad, responsable,
   fecha límite, estado, nota interna y fotografías reordenables.
7. **Croquis acotados** — desde una incidencia, se puede añadir una medida tocando dos puntos
   sobre una fotografía ya hecha o sobre una hoja en blanco con cuadrícula. Las líneas casi
   horizontales o verticales se enderezan solas, la medida se escribe en metros y se guarda al
   momento, y el croquis resultante entra en el informe como una fotografía más, con la medida
   dibujada encima.
8. **Dictado por voz** — las notas de la incidencia, la nota interna y las condiciones
   generales de la visita tienen su propio botón de **micrófono**: se pulsa, se habla y el
   texto reconocido se añade a lo ya escrito, sin sustituirlo. Se puede alternar libremente
   entre teclear y dictar.
9. **Sugerencias locales** — a partir del texto escrito o dictado, la aplicación **propone**
   planta, zona, categoría, prioridad, responsable y fecha límite. Son reglas de texto que se
   ejecutan en el propio dispositivo; el usuario decide cuáles aplica. No hay ningún modelo de
   IA ni ninguna llamada de red.
10. **Pendientes** — vista global y por proyecto, agrupada por proyecto, responsable o
   ubicación, con filtros y las incidencias críticas y vencidas primero. Se resuelven desde la
   propia lista.
11. **Informe PDF** — opciones de contenido, vista previa del documento real, menú nativo para
   compartir o guardar, y un botón para **enviarlo por correo** directamente: abre el cliente
   de correo del sistema con el destinatario habitual (el tuyo, guardado en «Mis datos»), el
   asunto y un resumen ya escritos, y el PDF adjunto. La revisión final la hace siempre el
   propio cliente de correo antes de enviar; nada se envía en silencio.
12. **Borradores** — lo que se escribe en un proyecto o una incidencia nuevos se guarda solo.
   Si la aplicación se cierra antes de tiempo, al volver se ofrece recuperar el borrador.
13. **Datos de demostración** — un proyecto de ejemplo con dos visitas, seis incidencias y
    fotografías generadas por la propia aplicación, que se puede eliminar sin tocar los
    proyectos reales.

---

## Instalación y ejecución

Requisitos:

- **Node.js 20 o superior** (`node --version` para comprobarlo).
- **Git**.
- Una compilación de desarrollo propia en el iPhone — **ya no vale Expo Go** (ver más abajo
  por qué) —, o Xcode / Android Studio si prefieres un simulador.

Escribe **cada comando en su propia línea**. La aplicación vive en la subcarpeta `obraorden/`
del repositorio, así que hay que entrar en ella antes de instalar.

### macOS y Linux

```bash
git clone https://github.com/terulet/boab-tech.git
cd boab-tech/obraorden
npm install
npm start          # abre Metro y muestra el código QR
```

### Windows (PowerShell)

```powershell
git clone https://github.com/terulet/boab-tech.git
cd boab-tech\obraorden
npm install
npm start
```

> En **Windows PowerShell 5.1** (el que trae Windows por defecto) el operador `&&` no existe:
> encadenar `cd obraorden && npm install` da el error
> *«El token '&&' no es un separador de instrucciones válido en esta versión»*. Ejecuta los
> comandos uno a uno, o usa `;` como separador. En PowerShell 7 y en el símbolo del sistema
> (`cmd`) sí funciona `&&`.

### Abrir la aplicación en el iPhone

Desde que existe el dictado por voz, la app usa un módulo nativo
(`expo-speech-recognition`) que **Expo Go no lleva incorporado** — Expo Go solo ejecuta el
conjunto fijo de módulos que trae de fábrica, y este no es uno de ellos. Para seguir probando
en el iPhone con la misma comodidad de antes (escanear un QR, recarga en caliente) hace falta
instalar **una vez** una compilación de desarrollo propia; después el día a día no cambia.

**Paso único, la primera vez** (requiere una cuenta gratuita en [expo.dev](https://expo.dev) y
`npx eas login`):

```bash
npx eas build --profile development --platform ios
```

Al terminar, EAS da un enlace o un código QR: ábrelo desde el iPhone e instálalo como se instala
una TestFlight. Queda un icono de **ObraOrden (dev)** en el iPhone, junto a la app normal.

**Cada vez que quieras probar cambios**, ya no se abre Expo Go: se abre esa app instalada.

1. `npm start` en el ordenador, igual que siempre.
2. En el iPhone, abre el icono de **ObraOrden (dev)** (no Expo Go) y usa **«Scan QR code»** para
   leer el código que muestra la terminal, o escribe a mano la URL junto a `Metro:` si el QR sale
   deformado (por ejemplo `exp://192.168.1.148:8081`).
3. El iPhone y el ordenador tienen que estar **en la misma red wifi**.

Solo hace falta repetir el paso único de arriba si cambia algún módulo nativo (una dependencia
nueva como esta, no el código de la aplicación); para el resto de cambios basta con guardar el
archivo y Metro recarga solo, exactamente igual que con Expo Go.

Si prefieres no montar una compilación de desarrollo, la otra vía es probar directamente una
compilación de TestFlight (ver [`DESPLIEGUE.md`](./DESPLIEGUE.md)); lo único que se pierde es la
recarga en caliente al guardar un archivo.

### Otras formas de abrirla

- **Simulador de iOS:** `npm run ios` (requiere macOS con Xcode).
- **Android:** `npm run android`.
- **Navegador (solo para desarrollo):** `npm run web`. Ver
  [limitaciones del modo web](#modo-web-solo-para-desarrollo).

La primera vez que se abre, la aplicación crea la base de datos SQLite y aplica las
migraciones. Para probar el flujo sin datos propios: **Ajustes → Cargar datos de ejemplo**.

### Problemas frecuentes

| Síntoma | Causa y solución |
| --- | --- |
| El iPhone dice que no hay ninguna app para abrir el QR | Falta la compilación de desarrollo. Instala **ObraOrden (dev)** siguiendo [los pasos de arriba](#abrir-la-aplicación-en-el-iphone) — **Expo Go por sí solo ya no basta**, desde que existe el dictado por voz. |
| Se abre Expo Go en vez de ObraOrden (dev) | Expo Go interpreta el QR igual que antes, pero esta app ya no funciona ahí. Abre primero **ObraOrden (dev)** y escanea el QR desde su propio lector, no desde Expo Go. |
| El QR se lee, pero se queda cargando o da error de red | El móvil y el ordenador no se ven en la red. Para Metro (`Ctrl+C`) y arranca con `npx expo start --tunnel`: enruta por internet y funciona con wifi que aíslan clientes, aunque va más lento. |
| `El token '&&' no es un separador de instrucciones válido` | Windows PowerShell 5.1. Escribe los comandos uno por línea. |
| `1 package may need updating` | Aviso de versiones. `npx expo install --check` indica cuál y lo corrige. |
| `The tsconfig.json#include property has been updated` | Expo ajusta el `tsconfig.json` al arrancar. Es normal y no rompe nada; solo deja tu copia con un cambio local. |
| Cambios que no se reflejan al guardar | Pulsa `r` en la terminal de Metro para recargar, o agita el móvil y elige «Reload». |

### Comprobaciones

```bash
npm run typecheck   # TypeScript en modo estricto
npm run lint        # ESLint (configuración de Expo)
npm test            # Jest: dominio, repositorios y componentes
npm run check       # las tres anteriores, en orden
```

`npm run check` encadena las tres con `&&`, que **npm ejecuta con su propio intérprete**, así
que funciona igual en Windows, macOS y Linux.

---

## Arquitectura

```
obraorden/
├── app/                    Rutas de expo-router (una pantalla por archivo)
│   ├── _layout.tsx         Proveedores globales y pila de navegación
│   ├── proyectos/          Listado, alta, detalle, edición, pendientes y visitas
│   ├── incidencia/         Alta y edición de incidencias
│   ├── pendientes.tsx      Pendientes de todos los proyectos
│   └── ajustes.tsx         Datos de ejemplo, almacenamiento y privacidad
└── src/
    ├── domain/             Lógica pura, sin React ni Expo (la más probada)
    │   ├── issues.ts       Filtrado, orden por urgencia, agrupación y recuentos
    │   ├── photos.ts       Orden cronológico, manual y bandeja sin clasificar
    │   ├── sketch.ts       Geometría del croquis: enderezar, detectar toque, medidas
    │   ├── report/         Modelo del informe y generación del HTML (incluida la
    │   │                   superposición SVG de las medidas)
    │   ├── ai/             Interfaz de sugerencias + implementación local por reglas
    │   ├── dates.ts        Formatos en castellano y vencimientos
    │   └── text.ts         Normalización y escapado de HTML
    ├── data/               SQLite: driver, migraciones, mapeadores y repositorios
    ├── files/              Almacén de fotos, miniaturas e informes; impresión; PNG por
    │                       código; permisos y arranque/parada del dictado por voz
    ├── state/              Contexto de base de datos, `useQuery`, entrada de fotos y
    │                       sesión de dictado por voz
    ├── ui/                 Sistema visual y componentes reutilizables
    └── demo/               Datos de demostración e imágenes PNG generadas por código
```

Las decisiones y sus motivos están en [`ARQUITECTURA.md`](./ARQUITECTURA.md). Para llevarla al
iPhone como aplicación real (TestFlight), [`DESPLIEGUE.md`](./DESPLIEGUE.md). Para entregar el
proyecto a otra persona o herramienta, [`HANDOFF.md`](./HANDOFF.md).

### Ideas principales

- **El dominio no sabe que existe React.** Ordenar incidencias, decidir qué entra en el
  informe o escapar el HTML son funciones puras que se prueban en Node en milisegundos.
- **La base de datos se usa a través de una interfaz** (`SqlDriver`), no de `expo-sqlite`
  directamente. En producción la implementa `expo-sqlite`; en las pruebas, `sql.js`, de modo
  que el SQL real y las migraciones se ejecutan de verdad en cada `npm test`.
- **Migraciones versionadas.** El esquema evoluciona añadiendo migraciones al final de
  `src/data/migrations.ts`. Nunca hace falta borrar los datos para cambiarlo.
- **Un solo camino para escribir.** Todas las escrituras pasan por `mutate()`, que incrementa
  una revisión y hace que las consultas activas se relean. No hay estado duplicado.
- **Las fotos son de la aplicación.** Al entrar, se copian a un directorio propio. El original
  de la fototeca no se modifica ni se borra nunca. Si la copia falla —archivo inaccesible o
  poco espacio libre— se avisa y **no** se crea la fila: nunca queda una referencia rota.

---

## Modo web (solo para desarrollo)

La experiencia objetivo es iOS. El modo web existe para poder revisar el recorrido desde un
ordenador y está adaptado donde hace falta:

| Área | En iOS / Android | En navegador |
| --- | --- | --- |
| Base de datos | `expo-sqlite` nativo | `expo-sqlite` sobre wa-sqlite (OPFS) |
| Fotografías | archivos copiados al almacén de la app | `data:` URI dentro de la propia fila |
| Vista previa | `react-native-webview` | `iframe` |
| PDF | `expo-print` genera el archivo | el navegador imprime o guarda como PDF |
| Compartir | menú nativo del sistema | pestaña nueva del navegador |

`expo-file-system` no está soportado en web, por eso el almacén de archivos tiene una
implementación distinta (`src/files/mediaStore.web.ts`). La limpieza de huérfanos y el espacio
libre en disco solo tienen sentido en el móvil.

---

## Privacidad

- No hay cuentas, servidores ni sincronización: los datos viven en el dispositivo.
- Las sugerencias de campos son **reglas de texto locales**, no un modelo de IA. Nada sale del
  teléfono.
- El dictado por voz usa el reconocimiento de voz del propio sistema (Siri en iOS, Google en
  Android): el audio se trata exactamente igual que al dictar con el micrófono del teclado, con
  los mismos ajustes de privacidad del sistema operativo. ObraOrden no tiene servidor propio ni
  añade ningún envío adicional.
- La aplicación pide permiso de cámara, fototeca, micrófono y reconocimiento de voz solo cuando
  se usan, y explica qué hacer si se deniegan.
- No hay claves ni secretos en el repositorio.

---

## Limitaciones conocidas

- **Sin numeración de páginas en el PDF.** `expo-print` usa el motor del sistema y los
  contadores de página de CSS no están soportados en WebKit. El informe lleva la fecha de
  generación en el pie, pero no «página 1 de 4».
- **Sin sincronización ni multiusuario.** Si se desinstala la aplicación, los datos se pierden.
  No hay copia de seguridad automática ni exportación de la base de datos.
- **Las coordenadas GPS solo se guardan** si vienen en el EXIF de la foto importada; la
  aplicación no pide permiso de ubicación por su cuenta.
- **Sin reconocimiento visual.** La aplicación nunca afirma reconocer una estancia: las
  sugerencias vienen del texto que escribe o dicta el usuario y siempre son editables.
- **La reordenación de fotos es con botones** (subir/bajar), no arrastrando.
- **Sin edición de fotos** (recorte, flechas, texto libre): lo único que se puede dibujar
  encima de una fotografía son las líneas de medida del croquis.
- **El croquis solo mide**: una línea recta entre dos puntos y un valor en metros. No calcula
  superficies ni perímetros, y no hay más unidad que el metro.
- **Sin plantillas de informe**: hay un único diseño con opciones.
- **El dictado necesita conexión** salvo que el dispositivo tenga descargado el reconocimiento
  local de voz para castellano; es la misma limitación que ya tenía el dictado del teclado, no
  una nueva.
- **El dictado no funciona en Expo Go**: hace falta una compilación de desarrollo propia (ver
  [Abrir la aplicación en el iPhone](#abrir-la-aplicación-en-el-iphone)). El resto de la
  aplicación no ha cambiado ese requisito.
- El modo web es una ayuda de desarrollo, no un producto: ver la tabla anterior.

---

## Próximos pasos

1. Copia de seguridad y exportación/importación del proyecto (ZIP con base de datos y fotos).
2. Sincronización opcional con backend propio, manteniendo el modo local como origen de verdad.
3. Extracción de campos a partir de lo dictado (planta, zona, prioridad…), reutilizando
   `SuggestionProvider` (`src/domain/ai/types.ts`) con el texto ya transcrito por el dictado.
4. Anotaciones libres sobre la fotografía (flechas, círculos, texto) y recorte — distinto de
   las medidas del croquis, que ya existen.
5. Plantillas de informe y personalización de la portada por estudio.
6. Comparación entre visitas: qué se resolvió desde la anterior.

---

## Sobre este directorio

ObraOrden vive en `obraorden/` dentro de un repositorio que ya contenía el sitio estático
*Procasa Next Live*. Ese material se ha dejado intacto: la aplicación no comparte con él
configuración, dependencias ni herramientas.
