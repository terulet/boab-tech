/**
 * Fondo para un croquis en blanco: una hoja clara con una cuadrícula tenue,
 * generada por código igual que las fotos de demostración. No es una foto
 * real, así que no lleva EXIF ni orientación que tener en cuenta.
 */

import { createPalettePng } from './pngEncoder';

export const BLANK_SKETCH_WIDTH = 1600;
export const BLANK_SKETCH_HEIGHT = 1200;

/** Separación de la cuadrícula, en píxeles del lienzo generado. */
const GRID_STEP = 80;

const BACKGROUND: [number, number, number] = [250, 250, 248];
const GRID_LINE: [number, number, number] = [223, 223, 218];
const BORDER: [number, number, number] = [201, 201, 194];

export function createBlankSketchBackground(
  width: number = BLANK_SKETCH_WIDTH,
  height: number = BLANK_SKETCH_HEIGHT
): Uint8Array {
  return createPalettePng({
    width,
    height,
    palette: [BACKGROUND, GRID_LINE, BORDER],
    paint: (x, y) => {
      const onBorder = x < 3 || y < 3 || x > width - 4 || y > height - 4;
      if (onBorder) return 2;

      const onGrid = x % GRID_STEP < 1 || y % GRID_STEP < 1;
      return onGrid ? 1 : 0;
    },
  });
}
