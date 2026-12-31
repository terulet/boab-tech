#!/bin/bash
# Compila el juego y lo manda a TestFlight. En el Mac:  ./subir.sh ABCDE12345   (tu Team ID de Apple Developer)
set -e
cd "$(dirname "$0")"
# El rsync de Homebrew hace fallar la exportación ("Copy failed"): solo herramientas del sistema.
export PATH=/usr/bin:/bin:/usr/sbin:/sbin
TEAM="$1"; [ -z "$TEAM" ] && { echo "Falta el Team ID. Está en developer.apple.com > Account > Membership. Uso: ./subir.sh ABCDE12345"; exit 1; }
python3 monta.py ../web   # mete siempre la última versión del juego dentro de la app
BUILD=$(date +%Y%m%d%H%M); OUT="build/$BUILD"; mkdir -p "$OUT"
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS' \
  -archivePath "$OUT/App.xcarchive" -derivedDataPath build/DerivedData -clonedSourcePackagesDirPath build/paquetes -allowProvisioningUpdates DEVELOPMENT_TEAM="$TEAM" CODE_SIGN_IDENTITY="Apple Development" CURRENT_PROJECT_VERSION="$BUILD" archive
# En discos ExFAT macOS deja archivos ._* dentro de la app: fuera antes de exportar.
find "$OUT/App.xcarchive/Products/Applications" -name '._*' -type f -delete
cat > "$OUT/export.plist" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>method</key><string>app-store-connect</string><key>destination</key><string>upload</string><key>teamID</key><string>$TEAM</string><key>signingStyle</key><string>automatic</string></dict></plist>
P
xcodebuild -exportArchive -archivePath "$OUT/App.xcarchive" -exportOptionsPlist "$OUT/export.plist" -exportPath "$OUT" -allowProvisioningUpdates
echo "Subido (build $BUILD). Apple tarda unos minutos en procesarlo; luego aparece en la app TestFlight."
