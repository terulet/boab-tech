#!/usr/bin/env bash
#
# Compila ObraOrden y la sube a TestFlight usando EAS Build.
#
# Uso:   ./scripts/subir-a-testflight.sh
#
# El script se detiene en cuanto algo falla y es reanudable: si lo vuelves a
# lanzar, salta los pasos que ya estaban hechos. No guarda ni pide credenciales
# por su cuenta: quien las pide es la herramienta oficial de Expo.

set -euo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$RAIZ"

azul() { printf '\n\033[1;34m%s\033[0m\n' "$1"; }
verde() { printf '\033[0;32m%s\033[0m\n' "$1"; }
aviso() { printf '\033[0;33m%s\033[0m\n' "$1"; }
error() { printf '\033[0;31m%s\033[0m\n' "$1" >&2; }

confirmar() {
  local respuesta
  read -r -p "$1 [s/N] " respuesta
  [[ "$respuesta" =~ ^[sSyY]$ ]]
}

# ---------------------------------------------------------------- 1. Entorno
azul "1/7  Comprobando el entorno"

command -v node >/dev/null || { error "Falta Node.js. Instálalo y vuelve a intentarlo."; exit 1; }
verde "  Node $(node --version)"

if ! command -v eas >/dev/null; then
  aviso "  eas-cli no está instalado."
  confirmar "  ¿Lo instalo ahora (npm install -g eas-cli)?" || { error "Sin eas-cli no se puede continuar."; exit 1; }
  npm install -g eas-cli
fi
verde "  eas-cli $(eas --version 2>/dev/null | head -1)"

[[ -d node_modules ]] || { azul "  Instalando dependencias"; npm install; }

# ------------------------------------------------------------------- 2. Git
azul "2/7  Comprobando Git"

if [[ -n "$(git status --porcelain)" ]]; then
  aviso "  Hay cambios sin confirmar:"
  git status --short
  aviso "  EAS compila lo que está en Git: los cambios sin confirmar NO se incluyen."
  confirmar "  ¿Continuar igualmente?" || { error "Confirma los cambios y vuelve a lanzarlo."; exit 1; }
else
  verde "  Árbol limpio en $(git branch --show-current) · $(git rev-parse --short HEAD)"
fi

# --------------------------------------------------------- 3. Comprobaciones
azul "3/7  Ejecutando typecheck, lint y pruebas"
npm run check
verde "  Todo en verde"

# ------------------------------------------------------------- 4. Cuenta Expo
azul "4/7  Cuenta de Expo"

if eas whoami >/dev/null 2>&1; then
  verde "  Sesión iniciada como $(eas whoami 2>/dev/null)"
else
  aviso "  No hay sesión iniciada. Se abrirá el inicio de sesión de Expo."
  eas login
fi

# ------------------------------------------------------ 5. Proyecto en Expo
azul "5/7  Proyecto en EAS"

if node -e "process.exit(require('./app.json').expo?.extra?.eas?.projectId ? 0 : 1)" 2>/dev/null; then
  verde "  El proyecto ya está enlazado con EAS"
else
  aviso "  El proyecto todavía no está enlazado. Se ejecutará 'eas init'."
  eas init
  aviso "  'eas init' ha añadido extra.eas.projectId a app.json: confírmalo en Git al terminar."
fi

# ---------------------------------------------------------- 6. Compilación
azul "6/7  Compilando para la App Store"

cat <<'NOTA'
  Si pregunta por las credenciales de Apple, responde:
    · ¿Iniciar sesión en tu cuenta de Apple?          -> Sí
    · ¿Registrar el identificador com.obraorden.app?  -> Sí
    · ¿Generar certificado y perfil?                  -> Sí (que los gestione EAS)

  La compilación ocurre en los servidores de Expo y tarda entre 10 y 30 minutos.
NOTA

confirmar "  ¿Lanzar la compilación?" || { aviso "Cancelado antes de compilar."; exit 0; }
eas build --platform ios --profile production
verde "  Compilación terminada"

# ------------------------------------------------------------- 7. Subida
azul "7/7  Subida a App Store Connect"

cat <<'NOTA'
  Antes de subir, la app debe existir en App Store Connect:
    https://appstoreconnect.apple.com  ->  Apps  ->  +  ->  Nueva app

    Plataforma:      iOS
    Idioma:          Español (España)
    ID del paquete:  com.obraorden.app
    SKU:             obraorden-001

  Si el nombre "ObraOrden" está ocupado, usa una variante: no cambia el
  nombre que se ve en el iPhone.
NOTA

confirmar "  ¿Está ya creada la ficha en App Store Connect?" || {
  aviso "Créala y vuelve a lanzar el script: saltará directo a este paso."
  exit 0
}

eas submit --platform ios --profile production

azul "Listo"
cat <<'FINAL'
  Apple tarda entre 5 y 30 minutos en procesar la compilación.

  Después, en App Store Connect -> ObraOrden -> TestFlight:
    1. Crea un grupo de Pruebas internas (hasta 100 personas, sin revisión de Apple).
    2. Añádete como probador.
    3. Activa la compilación.

  Te llegará un correo. Instala la app TestFlight en el iPhone y acepta la invitación.

  Si 'eas init' modificó app.json, confirma el cambio:
    git add app.json
    git commit -m "Enlazar el proyecto con EAS"
    git push
FINAL
