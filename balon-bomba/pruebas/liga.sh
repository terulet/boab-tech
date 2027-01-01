#!/bin/bash
# Los cinco estadios a la vez:  bash pruebas/liga.sh [partidas=40] [humano=0.5]
cd "$(dirname "$0")/.."; T=$(mktemp -d); P=(); for e in 0 1 2 3 4; do node pruebas/liga.mjs "${1:-40}" "${2:-.5}" - $e > "$T/$e" 2>&1 & P+=($!); done; r=0; for p in "${P[@]}"; do wait $p || r=1; done; cat "$T"/*; rm -rf "$T"; exit $r
