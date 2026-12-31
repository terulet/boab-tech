#!/bin/sh
# sh todos.sh CARPETA_MOD : rehace las versiones ligeras de todos los modelos (después de volver a hornear uno)
cd "$(dirname "$0")" && ATR=3 node aligera.mjs "$1" bruto:.025,0,.045 avispa:.025,0,.05 yunque:.025,0,.045 cometa:.025,0,.045 topadora:.025,0,.045 tiburon:.025,0,.045 triturador:0,0,.11 quitanieves:0,0,.11 espectro:0,0,.08 magmatron:0,0,.1 devorador:0,0,.1 bomba:.025,0,.05 armas:0,0,.05 fort0:0,0,.09 fort1:0,0,.09 fort2:0,0,.08 fort3:.02,0,.08 fort4:0,0,.08 barril:.025,0,.04 neum:.045,0,0 pecio:.06,0,0 gene:.03,0,0 pared:.04,0,0
