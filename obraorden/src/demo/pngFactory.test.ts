import { readPngChunks } from '@/files/testing/png';

import { createDemoPhoto } from './pngFactory';

describe('fotografías de muestra', () => {
  it('produce un PNG válido del tamaño pedido', () => {
    const png = createDemoPhoto(1, 64, 48);
    expect(Array.from(png.subarray(0, 8))).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

    const ihdr = readPngChunks(png).find((entry) => entry.type === 'IHDR')!;
    const view = new DataView(ihdr.data.buffer, ihdr.data.byteOffset, ihdr.data.byteLength);
    expect(view.getUint32(0)).toBe(64);
    expect(view.getUint32(4)).toBe(48);
  });

  it('genera imágenes distintas para semillas distintas', () => {
    const a = createDemoPhoto(1, 64, 48);
    const b = createDemoPhoto(2, 64, 48);
    expect(Buffer.from(a).equals(Buffer.from(b))).toBe(false);
  });

  it('usa el tamaño por defecto cuando no se indica', () => {
    const png = createDemoPhoto(3);
    const ihdr = readPngChunks(png).find((entry) => entry.type === 'IHDR')!;
    const view = new DataView(ihdr.data.buffer, ihdr.data.byteOffset, ihdr.data.byteLength);
    expect(view.getUint32(0)).toBe(720);
    expect(view.getUint32(4)).toBe(540);
  });
});
