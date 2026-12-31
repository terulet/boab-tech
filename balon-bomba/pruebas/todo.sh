#!/bin/bash
# Las 60 misiones en el navegador, de tres en tres tandas:  bash pruebas/todo.sh
cd "$(dirname "$0")/.."; T=$(mktemp -d); r=0; for g in "0 10|10 20|20 30" "30 40|40 50|50 60"; do IFS='|' read -ra L <<< "$g"; P=(); for x in "${L[@]}"; do node pruebas/todo.mjs $x > "$T/${x%% *}" 2>&1 & P+=($!); done; for p in "${P[@]}"; do wait $p || r=1; done; done; for x in 0 10 20 30 40 50; do cat "$T/$x"; done; rm -rf "$T"; exit $r
