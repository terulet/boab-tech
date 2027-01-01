#!/bin/bash
# cola.sh: hornea y pinta de dos en dos. líneas: modelo tri tex vox jaula opciones-de-pinta
cd "$(dirname "$0")"; export SALIDA="$PWD/../../mod" PYTHONWARNINGS=ignore PYTHONPATH="$PWD" HILOS=2
uno(){ set -- $1; m=$1; { [ b/$m.pk -nt $m.py ] || v/bin/python $m.py; v/bin/python hornea.py $m $2 $3 $4 $5 2; v/bin/python pinta.py $m "${@:6}"; v/bin/python verl.py $m "-35,.28" "150,.4"; } > b/$m.log 2>&1; echo "$m $(grep -c Traceback b/$m.log) $(grep triáng b/$m.log | tr '\n' ' ')" >> b/cola.txt; }
export -f uno; printf '%s\n' "$@" | xargs -P ${P:-2} -d '\n' -I{} bash -c 'uno "{}"'; echo FIN >> b/cola.txt
