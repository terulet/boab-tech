# HANDOFF — ObraOrden → Codex (objetivo: TestFlight)

Última actualización: 2026-09-15.

---

## 0. Aviso importante sobre la naturaleza del proyecto

**Esto no es un proyecto de Xcode versionado.** Es una app **Expo (managed workflow)** en
React Native + TypeScript. El proyecto de Xcode **no está en Git**: se genera con un comando,
igual que `node_modules`. Es intencionado y coherente con la regla de la infraestructura
(«fuera de Git y solo en el Crucial: dependencias y compilaciones»).

Consecuencias para quien recibe el proyecto:

- No busques un `.xcodeproj` ni un `.xcworkspace` en el repositorio: no existen hasta que los
  generes (§4).
- La fuente de verdad de la configuración nativa (permisos, iconos, identificador, versión) es
  **`app.json`**, no Xcode. Si editas el proyecto nativo a mano, el siguiente `prebuild` lo
  sobrescribe.
- Hay **dos caminos** a TestFlight. El recomendado (§5) no necesita Xcode en absoluto.

---

## 1. Ruta y repositorio

| Concepto | Valor |
| --- | --- |
| Repositorio | `https://github.com/terulet/boab-tech` |
| Rama | `claude/new-session-6ehtww` |
| Raíz de la app | subcarpeta `obraorden/` del repositorio |
| Ruta prevista en el Mac Server | `/Volumes/Crucial X9/Proyectos/boab-tech` |

El repositorio contiene además un sitio estático anterior (*Procasa Next Live*) en la raíz. No
tiene relación con la app y no se ha tocado.

**[EN MAC SERVER]**

```bash
mkdir -p "/Volumes/Crucial X9/Proyectos"
cd "/Volumes/Crucial X9/Proyectos"
git clone https://github.com/terulet/boab-tech.git
cd boab-tech
git checkout claude/new-session-6ehtww
cd obraorden
npm install
```

> Las comillas en `/Volumes/Crucial X9` son obligatorias: la ruta tiene un espacio.

`node_modules/` (~1 GB) se queda solo en el Crucial. No se copia a MacBoab.

---

## 2. Qué archivo abrir en Xcode

Solo si eliges el camino B (§6). Tras generar el proyecto nativo e instalar los pods:

```
/Volumes/Crucial X9/Proyectos/boab-tech/obraorden/ios/ObraOrden.xcworkspace
```

**Abre siempre el `.xcworkspace`, nunca el `.xcodeproj`**: el proyecto usa CocoaPods y el
`.xcodeproj` solo no compila. El `.xcworkspace` lo crea `pod install`, no `prebuild`.

- Esquema: `ObraOrden`
- Target: `ObraOrden`
- Destino mínimo: **iOS 16.4**

---

## 3. Estado actual y funcionalidades terminadas

MVP funcional de extremo a extremo, con almacenamiento local real (SQLite + archivos propios).

**Terminado:**

- Proyectos: alta, búsqueda, edición, borrado con confirmación, logotipo opcional.
- Visitas: alta con fecha y hora actuales, edición, borrado, estado en curso/finalizada.
- Fotografías: cámara y fototeca (importación múltiple), copia a un directorio propio de la
  app, miniaturas, fecha EXIF, bandeja «Sin clasificar» con selección múltiple.
- Incidencias: título, descripción, planta, zona, categoría, prioridad, responsable, fecha
  límite, estado, nota interna y fotografías reordenables.
- Sugerencias locales por reglas de texto (sin IA, sin red): proponen planta, zona, categoría,
  prioridad, responsable y fecha; el usuario confirma cada una.
- Pendientes: vista global y por proyecto, agrupables y filtrables, críticas y vencidas
  primero, resolver desde la lista.
- Informe PDF: opciones de contenido, vista previa del documento real y compartición nativa.
- Borradores: si la app se cierra escribiendo, al volver ofrece recuperar lo escrito.
- Datos de demostración con imágenes PNG generadas por la propia app.

**Arquitectura** (detalle en `ARQUITECTURA.md`):

- Dominio puro en `src/domain/`, sin React ni Expo.
- SQLite tras la interfaz `SqlDriver`; en producción `expo-sqlite`, en pruebas `sql.js`, de
  modo que las migraciones y el SQL reales se ejecutan en cada `npm test`.
- Migraciones versionadas en `src/data/migrations.ts` (3 aplicadas).

---

## 4. Compilar y probar

### Comprobaciones (multiplataforma, sin Xcode)

**[EN MAC SERVER]**

```bash
cd "/Volumes/Crucial X9/Proyectos/boab-tech/obraorden"
npm run check
```

Encadena `tsc --noEmit`, `eslint .` y `jest`. Resultado esperado: **0 errores de TypeScript,
0 de lint, todas las pruebas en verde** (el número de pruebas ha ido creciendo desde este
documento; el que importa es el que imprime el propio comando, no una cifra fija aquí).

### Probar sin compilar nada nativo

```bash
npx expo start
```

> **Actualización posterior a este documento:** desde que existe el dictado por voz
> (`expo-speech-recognition`), **Expo Go ya no basta** — ese módulo no está entre los que Expo Go
> trae de fábrica. Ver el README (sección «Abrir la aplicación en el iPhone») para el paso
> único de instalar una compilación de desarrollo propia con `eas build --profile development`.
> Lo que sigue describía el estado anterior a ese cambio.

Se abría con **Expo Go** en el iPhone (misma red wifi): todos los módulos nativos que usaba la
app estaban incluidos en Expo Go, así que el recorrido completo funcionaba. Si la red aísla
clientes: `npx expo start --tunnel`.

Limitación: en Expo Go la app corre dentro del contenedor de Expo Go, con su icono y su
identificador. Para probar la app **como app real** hace falta TestFlight (§5).

### Generar el proyecto nativo de Xcode

```bash
cd "/Volumes/Crucial X9/Proyectos/boab-tech/obraorden"
npx expo prebuild --platform ios --clean
cd ios
pod install
open ObraOrden.xcworkspace
```

`prebuild` regenera `ios/` desde `app.json`. Es un artefacto: está en `.gitignore` a propósito
y **no debe confirmarse en Git**.

> `prebuild` modifica los scripts `ios` y `android` de `package.json` (`expo start --ios` pasa a
> `expo run:ios`). Si no vas a usar el flujo nativo, revierte ese cambio: `git checkout package.json`.

---

## 5. Camino recomendado a TestFlight: EAS Build (sin Xcode)

Los servidores de Expo compilan en macOS. Es el camino probado y el que documenta
`DESPLIEGUE.md` paso a paso.

Está automatizado en `scripts/subir-a-testflight.sh`, que es reanudable y se detiene en los
puntos donde hace falta decidir o introducir credenciales:

**[EN MAC SERVER]**

```bash
cd "/Volumes/Crucial X9/Proyectos/boab-tech/obraorden"
./scripts/subir-a-testflight.sh
```

Equivale a esta secuencia manual:

**[EN MAC SERVER]**

```bash
npm install -g eas-cli
cd "/Volumes/Crucial X9/Proyectos/boab-tech/obraorden"
eas login
eas init
eas build --platform ios --profile production
eas submit --platform ios --profile production
```

`eas init` añade `extra.eas.projectId` a `app.json`: **hay que confirmarlo en Git**.

Perfiles definidos en `eas.json`:

| Perfil | Para qué |
| --- | --- |
| `production` | App Store y TestFlight |
| `preview` | Reparto interno (iOS ad-hoc, APK en Android) |
| `simulador` | Simulador de iOS |

`appVersionSource` es `"remote"`: **EAS lleva el número de compilación**. No hay que tocarlo
entre subidas.

---

## 6. Camino alternativo: compilar y subir desde Xcode

Válido si se prefiere no depender de la cola de EAS. Tras §4:

1. Abrir `ios/ObraOrden.xcworkspace`.
2. En *Signing & Capabilities*, seleccionar el equipo de desarrollo.
3. *Product → Archive* con el destino en «Any iOS Device».
4. En el Organizer, *Distribute App → App Store Connect → Upload*.

Requiere gestionar certificados y perfiles manualmente (§8).

---

## 7. Identificador, versión y compilación

| Concepto | Valor | Dónde se define |
| --- | --- | --- |
| Bundle Identifier (iOS) | `com.obraorden.app` | `app.json` → `ios.bundleIdentifier` |
| Package (Android) | `com.obraorden.app` | `app.json` → `android.package` |
| Nombre visible | `ObraOrden` | `app.json` → `name` |
| Slug de Expo | `obraorden` | `app.json` → `slug` |
| Esquema de enlaces | `obraorden://` | `app.json` → `scheme` |
| Versión (`CFBundleShortVersionString`) | **1.0.0** | `app.json` → `version` |
| Número de compilación (`CFBundleVersion`) | **lo asigna EAS** | `eas.json` → `appVersionSource: "remote"` |
| Destino mínimo | iOS 16.4 | lo fija el SDK 57 |

> El Bundle Identifier es **permanente** una vez creada la app en App Store Connect. Si hay que
> cambiarlo, hacerlo **antes** de crear la ficha.

En el camino B (Xcode), al no existir el contador remoto de EAS hay que subir `CFBundleVersion`
a mano en cada subida; Apple rechaza dos compilaciones con el mismo número.

---

## 8. Firma, certificados y perfiles

**Estado actual: nada generado todavía.** No existe ningún certificado ni perfil para este
proyecto, y no hay credenciales guardadas en el repositorio.

- **Camino A (EAS):** en el primer `eas build`, responder **sí** a que EAS gestione las
  credenciales. Crea y custodia el certificado de distribución y el perfil de aprovisionamiento,
  y registra `com.obraorden.app` en la cuenta de Apple si no existe.
- **Camino B (Xcode):** *Automatically manage signing* con el equipo seleccionado.
- **Para `eas submit`** Apple pide una clave de API de App Store Connect (Issuer ID + Key ID +
  archivo `.p8`) o una contraseña específica de aplicación. Si el Apple ID tiene rol *Admin* o
  *Account Holder*, EAS ofrece crear la clave automáticamente.

**Ninguna credencial, clave privada ni código de verificación debe escribirse en este archivo,
en el repositorio ni en el chat.** El `.p8`, si se descarga, va fuera de Git.

---

## 9. Dependencias y servicios externos

**En ejecución: ninguno.** La app no hace ninguna llamada de red. No hay cuentas, servidor,
sincronización, analítica ni telemetría. Todo vive en el dispositivo. Por eso `app.json`
declara `ios.config.usesNonExemptEncryption: false`.

**En desarrollo y publicación:**

| Servicio | Para qué | Obligatorio |
| --- | --- | --- |
| Cuenta de Expo (expo.dev) | EAS Build y EAS Submit | Sí, para el camino A |
| Apple Developer Program | Firma y TestFlight | Sí (99 €/año) |
| npm registry | Dependencias | Sí |

Módulos nativos que usa **en la fecha de este documento** (todos oficiales de Expo, incluidos en
Expo Go): `expo-camera`, `expo-image-picker`, `expo-image-manipulator`, `expo-file-system`,
`expo-sqlite`, `expo-print`, `expo-sharing`, `expo-crypto`, `expo-router`,
`expo-splash-screen`, `expo-system-ui`, `react-native-safe-area-context`,
`react-native-screens`, `react-native-webview`.

Permisos declarados en el `Info.plist` generado (verificado con `expo prebuild`) **en la fecha
de este documento**: `NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`,
`NSPhotoLibraryAddUsageDescription`. **No** se declara micrófono: se retiró a propósito porque
la app no graba audio (el dictado lo hace el teclado de iOS, que no usa el permiso de la app).
El lector de códigos de barras de `expo-camera` también está desactivado.

> **Actualización posterior:** con el dictado por voz en la propia aplicación se añadieron
> `expo-speech-recognition`, `expo-dev-client` y `react-native-svg` (del croquis, sección
> anterior) a la lista de módulos nativos, y sí se declaran ya `NSMicrophoneUsageDescription` y
> el permiso de reconocimiento de voz — con el propio texto de la app pidiéndolos, no un permiso
> heredado de la cámara. Contenido de `app.json`, siempre actualizado, en vez de esta lista.

---

## 10. Errores conocidos y limitaciones

Ninguno bloquea la subida a TestFlight.

- **El PDF no lleva numeración de páginas.** `expo-print` usa el motor del sistema y los
  contadores de página de CSS no funcionan en WebKit. El informe lleva la fecha de generación
  en el pie.
- **Sin copia de seguridad ni exportación.** Si se desinstala la app, los datos se pierden.
- **Coordenadas GPS solo si vienen en el EXIF** de la foto importada; la app no pide permiso de
  ubicación.
- **Reordenar fotos es con botones** (subir/bajar), no arrastrando.
- **Sin edición de fotos** (recorte, anotaciones) ni plantillas de informe.
- **El modo web es solo ayuda de desarrollo.** `expo-file-system` no existe en web, así que allí
  las fotos se guardan como `data:` URI. No afecta a iOS.

### Verificado y no verificado

Lo comprobado automáticamente: TypeScript, lint, la batería de pruebas de Jest (creciente; ver
la nota de la sección 4), el bundle de producción de iOS y
la generación del `Info.plist`. El recorrido completo se ejercitó en Chromium sobre la versión
web (crear proyecto, visita e incidencias, persistencia tras recargar, pendientes, informe con
fotos incrustadas).

**Nunca se ha ejecutado en un iPhone físico ni en el simulador.** Falta por comprobar en
dispositivo: cámara real, fototeca, diálogos de permisos, la conversión a PDF de `expo-print` y
el menú nativo para compartir. Es justamente lo que motiva la subida a TestFlight; la lista de
qué probar está al final de `DESPLIEGUE.md`.

---

## 11. Pendientes para llegar a TestFlight

1. Crear la cuenta de Expo, si no la hay.
2. `eas login` y `eas init`; **confirmar en Git** el `projectId` que añade a `app.json`.
3. Decidir si `com.obraorden.app` es el identificador definitivo, **antes** de crear la ficha.
4. Crear la app en App Store Connect: iOS, Español (España), ID de paquete
   `com.obraorden.app`, SKU `obraorden-001`. Si el nombre «ObraOrden» está ocupado, usar una
   variante (no afecta al nombre que se ve en el iPhone).
5. `eas build --platform ios --profile production`, dejando que EAS gestione las credenciales.
6. `eas submit --platform ios --profile production`.
7. En TestFlight, grupo de **pruebas internas** (hasta 100 personas, sin revisión de Apple) y
   añadir a los probadores.

**Solo para pruebas externas o publicación** (no hace falta para las internas): política de
privacidad en una URL pública, cuestionario de privacidad de App Store Connect (se puede
responder «no se recopilan datos» en todo), capturas de 6,7" y 6,5", descripción y categoría.

---

## 12. Documentación del proyecto

| Archivo | Contenido |
| --- | --- |
| `README.md` | Instalación, ejecución, pruebas, limitaciones |
| `ARQUITECTURA.md` | Decisiones técnicas y sus motivos |
| `DESPLIEGUE.md` | Guía paso a paso a TestFlight y qué probar en el dispositivo |
| `HANDOFF.md` | Este archivo |
