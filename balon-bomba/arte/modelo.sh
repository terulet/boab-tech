#!/bin/bash
# Un modelo de principio a fin, dentro de taller/:  ./modelo.sh nombre triángulos textura vóxel jaula [opciones de pinta.py]
#   dron pequeño:  ./modelo.sh dron 2600 1024 .012 .022 --color 512 --relieve 512 --rug 256 --escala .6 --polvo 0
#   enemigo medio: ./modelo.sh tanque 9000 2048 .02 .045        jefe: ./modelo.sh jefe 18000 2048 .045 .09 --color 2048 --relieve 1536 --rug 1024 --escala 1.5 --calidad 80
# GR=1.7 hace un boceto rápido. HILOS=2 si hay otros trabajos. Un jefe a la vez: dos juntos agotan 15 GB de memoria.
set -e -o pipefail
cd "$(dirname "$0")"; export PYTHONWARNINGS=ignore PYTHONPATH="$PWD"; n=$1; tri=$2; tex=$3; vox=$4; jau=$5; shift 5
limpio() { grep --line-buffered -vE "^Info|^Fra|Saved|^$|Warning" || true; }
G="$n.py"; [ -f "$G" ] || G="ejemplos/$n.py"
v/bin/python -u "$G" 2>&1 | limpio
v/bin/python -u ver.py "$n" "-30,.15" "150,.35" 2>&1 | limpio
v/bin/python -u hornea.py "$n" "$tri" "$tex" "$vox" "$jau" "${HILOS:-4}" 2>&1 | limpio
v/bin/python -u pinta.py "$n" "$@" 2>&1 | limpio
v/bin/python -u verl.py "$n" "-30,.15" "150,.35" 2>&1 | limpio
echo "Mira b/${n}0.png y b/${n}1.png (forma) y b/l${n}0.png y b/l${n}1.png (terminado)."
