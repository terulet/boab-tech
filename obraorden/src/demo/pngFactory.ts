/**
 * Fotografías de muestra para los datos de demostración.
 *
 * Dibuja imágenes reconocibles (fondo, banda diagonal y marco) usando el
 * codificador PNG compartido de `src/files/pngEncoder.ts`, así que son
 * material propio de la aplicación y no dependen de ninguna licencia externa.
 */

import { createPalettePng, type Rgb } from '@/files/pngEncoder';

const PALETTES: Rgb[][] = [
  [
    [214, 209, 200],
    [163, 155, 143],
    [95, 104, 118],
    [46, 52, 64],
  ],
  [
    [206, 214, 219],
    [141, 160, 171],
    [86, 110, 124],
    [38, 52, 62],
  ],
  [
    [219, 208, 190],
    [176, 152, 118],
    [124, 96, 66],
    [58, 45, 33],
  ],
  [
    [212, 214, 208],
    [150, 158, 146],
    [104, 118, 100],
    [44, 54, 44],
  ],
];

/**
 * Imagen de muestra reconocible: fondo, banda diagonal y marco, con una
 * variación distinta por `seed` para que las fotos no parezcan iguales.
 */
export function createDemoPhoto(seed: number, width = 720, height = 540): Uint8Array {
  const palette = PALETTES[seed % PALETTES.length] ?? PALETTES[0]!;
  const bandOffset = ((seed * 37) % 200) - 100;
  const blockSize = 90 + (seed % 3) * 40;

  return createPalettePng({
    width,
    height,
    palette,
    paint: (x, y) => {
      const border = x < 6 || y < 6 || x > width - 7 || y > height - 7;
      if (border) return 3;

      const diagonal = (x + y + bandOffset) % 260;
      if (diagonal >= 0 && diagonal < 46) return 2;

      const inBlock =
        x > width - blockSize - 40 && x < width - 40 && y > height - blockSize - 40 && y < height - 40;
      if (inBlock) return 1;

      const grid = x % 120 < 3 || y % 120 < 3;
      return grid ? 1 : 0;
    },
  });
}
