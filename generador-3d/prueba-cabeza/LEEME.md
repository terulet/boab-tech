# Prueba: cabeza realista a partir de una malla humana

Prototipo suelto; el generador no lo usa. Ajusta la malla de MakeHuman a una foto de frente, la pinta con la foto y le siembra pelo y barba.

1. `ajusta.py`: cámara y formas de la cara (mínimos cuadrados) a partir de los puntos marcados a mano.
2. `cabeza.py`: lleva los puntos a su sitio exacto y suaviza la malla.
3. `pinta.py` y `pelo.py`: textura desde la foto, piel de relleno, pelo, barba y cuello de la camisa.
4. `mira.js`: lo enseña con el visor del generador. `todo.sh` lo hace todo seguido.

No incluye los datos de MakeHuman ni la foto. Los puntos de la foto y varios ajustes del pelo son de una sola cara.
Las formas salieron de MakeHuman 1.3.2 (CC0) y la malla base de un paquete antiguo (1.1.1) marcado como AGPL: para el generador hay que usar la malla de la versión nueva.

`datos.py` y `saca.py` fabrican `../cabeza-datos.js`, lo que lleva el generador: `MAKEHUMAN=carpeta python saca.py`.
