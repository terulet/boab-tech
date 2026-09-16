# Publicar ObraOrden en TestFlight

Guía para subir la aplicación a TestFlight desde **Windows**, usando **EAS Build** (los
servidores de Expo compilan en macOS, así que no hace falta un Mac).

---

## Antes de empezar

| Necesitas | Dónde | Coste |
| --- | --- | --- |
| Cuenta de **Expo** | [expo.dev](https://expo.dev/signup) | Gratuita |
| **Apple Developer Program** | [developer.apple.com/programs](https://developer.apple.com/programs/) | 99 €/año |
| Acceso a **App Store Connect** | [appstoreconnect.apple.com](https://appstoreconnect.apple.com) | Incluido |

> **El identificador del paquete es permanente.** Ahora es `com.obraorden.app`
> (`ios.bundleIdentifier` en `app.json`). Si prefieres otro —por ejemplo
> `com.tuestudio.obraorden`— **cámbialo antes** de crear la app en App Store Connect: después
> obliga a registrar una app nueva desde cero.

---

## Atajo: un solo comando

Todo lo que viene después está automatizado en un script. Es reanudable: si lo vuelves a
lanzar, salta los pasos ya hechos.

**[EN MAC SERVER]**

```bash
cd "/Volumes/Crucial X9/Proyectos/boab-tech/obraorden"
./scripts/subir-a-testflight.sh
```

Comprueba el entorno, pasa typecheck, lint y pruebas, inicia sesión en Expo, enlaza el
proyecto, compila y sube. Se detiene y te avisa en los puntos donde tienes que decidir o
introducir credenciales. El resto de esta guía explica paso a paso lo mismo, por si prefieres
hacerlo a mano o algo falla.

---

## 1. Instalar EAS CLI

```powershell
npm install -g eas-cli
eas --version
```

## 2. Iniciar sesión y enlazar el proyecto

```powershell
cd C:\Users\TeRuLeT\Documents\boab-tech\obraorden

eas login
eas init
```

`eas init` crea el proyecto en tu cuenta de Expo y añade su identificador a `app.json`
(`extra.eas.projectId`). **Confirma ese cambio en git** cuando termine.

## 3. Compilar para la App Store

```powershell
eas build --platform ios --profile production
```

La primera vez te preguntará por las credenciales de Apple. Lo más cómodo es dejar que **EAS
las gestione**: inicia sesión con tu Apple ID y EAS crea y guarda por ti el certificado de
distribución y el perfil de aprovisionamiento. También registrará el identificador
`com.obraorden.app` en tu cuenta de desarrollador si no existe.

La compilación tarda entre 10 y 30 minutos según la cola (en el plan gratuito la espera es
mayor). El progreso se sigue desde la terminal o desde [expo.dev](https://expo.dev).

## 4. Crear la app en App Store Connect

Mientras compila, en [App Store Connect](https://appstoreconnect.apple.com) →
**Apps** → **+** → **Nueva app**:

- **Plataforma:** iOS
- **Nombre:** ObraOrden *(debe ser único en toda la App Store; si está cogido, usa una variante)*
- **Idioma principal:** Español (España)
- **ID del paquete:** `com.obraorden.app`
- **SKU:** `obraorden-001` (uso interno, cualquier texto vale)

## 5. Subir la compilación

```powershell
eas submit --platform ios --profile production
```

Elige la compilación recién terminada. EAS la sube a App Store Connect. Apple tarda entre 5 y
30 minutos en procesarla; hasta entonces aparece como «En proceso» en la pestaña **TestFlight**.

## 6. Invitarte como probador

En App Store Connect → tu app → **TestFlight**:

- **Pruebas internas** (recomendado para empezar): hasta 100 personas del propio equipo, **sin
  revisión de Apple**, disponible en minutos. Crea un grupo, añade tu Apple ID y activa la
  compilación.
- **Pruebas externas**: hasta 10 000 personas, pero requiere **revisión de Apple** (Beta App
  Review, uno o dos días) y rellenar la información de privacidad.

Después, instala **TestFlight** desde la App Store en el iPhone, acepta la invitación que te
llega por correo e instala ObraOrden.

---

## Qué probar en el dispositivo

Estas cosas **no se pueden comprobar en Expo Go ni en el navegador**, así que son las que
justifican el viaje a TestFlight:

1. **Permiso de cámara**: acéptalo y haz varias fotos seguidas sin salir de la visita.
2. **Permiso de cámara denegado**: recházalo a propósito y comprueba que el mensaje explica
   cómo activarlo en Ajustes.
3. **Fototeca con acceso limitado**: en Ajustes › ObraOrden › Fotos elige «Fotos
   seleccionadas» e importa varias a la vez.
4. **Importación cancelada**: abre la fototeca y sal sin elegir nada.
5. **Fotos verticales y horizontales** en el mismo informe: comprueba que no se deforman.
6. **Dictado por voz**: pulsa el botón de micrófono en descripción, nota interna o notas de la
   visita, acepta los permisos de micrófono y de reconocimiento de voz la primera vez, habla y
   comprueba que el texto se añade solo. Prueba también a denegar el permiso a propósito, y a
   dictar dos veces seguidas para ver que se acumula en vez de sustituir lo anterior.
7. **Generar el PDF** y abrir el menú nativo para compartir: enviarlo por correo, guardarlo en
   Archivos, imprimirlo.
8. **Cerrar la app por completo** (deslizar hacia arriba en el selector de apps) y volver a
   abrirla: no debe perderse nada.
9. **Modo avión** durante toda una visita: todo debe funcionar igual.
10. **Tamaño de texto grande** en Ajustes › Pantalla y brillo › Tamaño del texto.

---

## Siguientes compilaciones

```powershell
eas build --platform ios --profile production --auto-submit
```

`--auto-submit` compila y sube en un solo paso. El número de compilación lo lleva EAS
automáticamente (`appVersionSource: "remote"` en `eas.json`), así que no hay que tocar nada.

Para subir de versión visible (la que ve el usuario), cambia `version` en `app.json`:
`1.0.0` → `1.1.0`.

---

## Perfiles de compilación disponibles

`eas.json` define tres:

| Perfil | Para qué | Comando |
| --- | --- | --- |
| `production` | App Store y TestFlight | `eas build -p ios --profile production` |
| `preview` | Reparto interno directo (iOS ad-hoc con los dispositivos registrados; APK en Android) | `eas build -p ios --profile preview` |
| `simulador` | Simulador de iOS, si tienes acceso a un Mac | `eas build -p ios --profile simulador` |

---

## Problemas frecuentes

| Síntoma | Solución |
| --- | --- |
| `Invalid bundle identifier` | El identificador ya está registrado en otra cuenta. Cambia `ios.bundleIdentifier` en `app.json` por uno tuyo y vuelve a compilar. |
| El nombre «ObraOrden» no está disponible en App Store Connect | El nombre de la app es único en toda la App Store. Usa una variante; no afecta al nombre que se ve en el iPhone (`name` en `app.json`). |
| Apple pregunta por el cumplimiento de exportación en cada subida | Ya está resuelto: `ios.config.usesNonExemptEncryption: false` en `app.json`, porque la app no usa cifrado ni red. |
| La compilación falla con `Missing credentials` | Vuelve a lanzarla y elige que **EAS gestione las credenciales**. |
| Cola de compilación muy larga | Es el plan gratuito de Expo. El plan de pago da prioridad. |
| `eas submit` no encuentra la app | Créala primero en App Store Connect (paso 4) con el mismo ID de paquete. |

---

## Lo que aún no está preparado

Para **pruebas externas** o para publicar en la App Store harán falta, además:

- **Política de privacidad** accesible en una URL pública. El texto es sencillo porque la app
  no recoge nada: todo se queda en el dispositivo, no hay cuentas, ni analítica, ni red.
- El **cuestionario de privacidad** de App Store Connect: se puede responder «No se recopilan
  datos» en todas las categorías.
- **Capturas de pantalla** de 6,7" y 6,5", descripción, palabras clave y categoría.
- Un **icono definitivo** si quieres algo distinto del actual (`assets/marca.svg` es el
  original editable del que salen todos los PNG).
