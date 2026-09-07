import zlib from 'node:zlib';

import { createDemoPhoto, createPalettePng } from './pngFactory';

function readChunks(png: Uint8Array): { type: string; data: Uint8Array }[] {
  const chunks: { type: string; data: Uint8Array }[] = [];
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  let offset = 8;
  while (offset < png.length) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(...png.subarray(offset + 4, offset + 8));
    chunks.push({ type, data: png.subarray(offset + 8, offset + 8 + length) });
    offset += 12 + length;
  }
  return chunks;
}

describe('generador de imágenes de demostración', () => {
  it('produce una firma PNG válida y los bloques obligatorios', () => {
    const png = createDemoPhoto(1, 64, 48);
    expect(Array.from(png.subarray(0, 8))).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

    const types = readChunks(png).map((entry) => entry.type);
    expect(types).toEqual(['IHDR', 'PLTE', 'IDAT', 'IEND']);
  });

  it('declara el tamaño solicitado en la cabecera', () => {
    const png = createDemoPhoto(2, 120, 90);
    const ihdr = readChunks(png).find((entry) => entry.type === 'IHDR');
    const view = new DataView(ihdr!.data.buffer, ihdr!.data.byteOffset, ihdr!.data.byteLength);
    expect(view.getUint32(0)).toBe(120);
    expect(view.getUint32(4)).toBe(90);
    expect(ihdr!.data[8]).toBe(8); // profundidad de bits
    expect(ihdr!.data[9]).toBe(3); // paleta
  });

  it('genera un flujo zlib que zlib de Node puede descomprimir', () => {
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

    const idat = readChunks(png).find((entry) => entry.type === 'IDAT')!;
    const raw = zlib.inflateSync(Buffer.from(idat.data));

    expect(raw.length).toBe((width + 1) * height);
    expect(raw[0]).toBe(0); // byte de filtro
    expect(raw[1]).toBe(0);
    expect(raw[2]).toBe(1);
  });

  it('genera imágenes distintas para semillas distintas', () => {
    const a = createDemoPhoto(1, 64, 48);
    const b = createDemoPhoto(2, 64, 48);
    expect(Buffer.from(a).equals(Buffer.from(b))).toBe(false);
  });
});
