import { createBlankSketchBackground } from './sketchBackground';
import { readPngChunks } from './testing/png';

describe('fondo del croquis en blanco', () => {
  it('genera un PNG válido con el tamaño por defecto', () => {
    const png = createBlankSketchBackground();
    expect(Array.from(png.subarray(0, 8))).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

    const ihdr = readPngChunks(png).find((entry) => entry.type === 'IHDR')!;
    const view = new DataView(ihdr.data.buffer, ihdr.data.byteOffset, ihdr.data.byteLength);
    expect(view.getUint32(0)).toBe(1600);
    expect(view.getUint32(4)).toBe(1200);
  });

  it('admite un tamaño distinto', () => {
    const png = createBlankSketchBackground(400, 300);
    const ihdr = readPngChunks(png).find((entry) => entry.type === 'IHDR')!;
    const view = new DataView(ihdr.data.buffer, ihdr.data.byteOffset, ihdr.data.byteLength);
    expect(view.getUint32(0)).toBe(400);
    expect(view.getUint32(4)).toBe(300);
  });

  it('es determinista: el mismo tamaño produce siempre el mismo resultado', () => {
    expect(createBlankSketchBackground(200, 150)).toEqual(createBlankSketchBackground(200, 150));
  });
});
