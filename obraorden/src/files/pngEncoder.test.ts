import zlib from 'node:zlib';

import { createPalettePng } from './pngEncoder';
import { readPngChunks } from './testing/png';

describe('codificador PNG con paleta', () => {
  it('produce una firma PNG válida y los bloques obligatorios', () => {
    const png = createPalettePng({
      width: 10,
      height: 8,
      palette: [[0, 0, 0]],
      paint: () => 0,
    });

    expect(Array.from(png.subarray(0, 8))).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(readPngChunks(png).map((entry) => entry.type)).toEqual(['IHDR', 'PLTE', 'IDAT', 'IEND']);
  });

  it('declara en la cabecera el tamaño y el tipo de color por paleta', () => {
    const png = createPalettePng({ width: 120, height: 90, palette: [[0, 0, 0]], paint: () => 0 });
    const ihdr = readPngChunks(png).find((entry) => entry.type === 'IHDR')!;
    const view = new DataView(ihdr.data.buffer, ihdr.data.byteOffset, ihdr.data.byteLength);

    expect(view.getUint32(0)).toBe(120);
    expect(view.getUint32(4)).toBe(90);
    expect(ihdr.data[8]).toBe(8); // profundidad de bits
    expect(ihdr.data[9]).toBe(3); // color type 3 = paleta
  });

  it('escribe la paleta completa en el bloque PLTE', () => {
    const palette: [number, number, number][] = [
      [10, 20, 30],
      [200, 210, 220],
    ];
    const png = createPalettePng({ width: 4, height: 4, palette, paint: () => 0 });
    const plte = readPngChunks(png).find((entry) => entry.type === 'PLTE')!;

    expect(Array.from(plte.data)).toEqual([10, 20, 30, 200, 210, 220]);
  });

  it('genera un flujo zlib que se puede descomprimir con el zlib de Node', () => {
    const width = 32;
    const height = 16;
    const png = createPalettePng({
      width,
      height,
      palette: [
        [0, 0, 0],
        [255, 255, 255],
      ],
      paint: (x) => (x % 2 === 0 ? 0 : 1),
    });

    const idat = readPngChunks(png).find((entry) => entry.type === 'IDAT')!;
    const raw = zlib.inflateSync(Buffer.from(idat.data));

    expect(raw.length).toBe((width + 1) * height);
    expect(raw[0]).toBe(0); // byte de filtro
    expect(raw[1]).toBe(0);
    expect(raw[2]).toBe(1);
  });

  it('recorta el índice de paleta a un valor válido', () => {
    const png = createPalettePng({
      width: 3,
      height: 1,
      palette: [[0, 0, 0], [1, 1, 1]],
      paint: (x) => (x === 0 ? -5 : x === 1 ? 99 : 1),
    });
    const idat = readPngChunks(png).find((entry) => entry.type === 'IDAT')!;
    const raw = zlib.inflateSync(Buffer.from(idat.data));
    // raw[0] es el filtro; los tres píxeles empiezan en raw[1].
    expect(Array.from(raw.subarray(1, 4))).toEqual([0, 1, 1]);
  });
});
