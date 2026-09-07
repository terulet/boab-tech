/**
 * Generador de imágenes PNG de muestra.
 *
 * Los datos de demostración necesitan fotografías, y no se incluye ninguna
 * imagen de terceros: estas se dibujan por código (PNG con paleta y bloques
 * deflate sin comprimir), así que son material propio y no dependen de
 * ninguna licencia externa.
 */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = (CRC_TABLE[(crc ^ byte) & 0xff] as number) ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function adler32(bytes: Uint8Array): number {
  let a = 1;
  let b = 0;
  for (const byte of bytes) {
    a = (a + byte) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}

function u32(value: number): Uint8Array {
  return new Uint8Array([(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff]);
}

function concat(chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = new Uint8Array([...type].map((char) => char.charCodeAt(0)));
  const body = concat([typeBytes, data]);
  return concat([u32(data.length), body, u32(crc32(body))]);
}

/** Envuelve los datos en un flujo zlib usando bloques «stored» (sin comprimir). */
function zlibStored(data: Uint8Array): Uint8Array {
  const blocks: Uint8Array[] = [new Uint8Array([0x78, 0x01])];
  const MAX = 65535;
  for (let offset = 0; offset < data.length; offset += MAX) {
    const slice = data.subarray(offset, Math.min(offset + MAX, data.length));
    const isLast = offset + MAX >= data.length ? 1 : 0;
    const length = slice.length;
    blocks.push(
      new Uint8Array([
        isLast,
        length & 0xff,
        (length >>> 8) & 0xff,
        ~length & 0xff,
        (~length >>> 8) & 0xff,
      ])
    );
    blocks.push(slice);
  }
  blocks.push(u32(adler32(data)));
  return concat(blocks);
}

export type Rgb = [number, number, number];

export interface DemoImageSpec {
  width: number;
  height: number;
  /** Paleta de como máximo 256 colores. */
  palette: Rgb[];
  /** Devuelve el índice de paleta de cada píxel. */
  paint: (x: number, y: number) => number;
}

/** Crea un PNG de 8 bits con paleta a partir de una función de dibujo. */
export function createPalettePng(spec: DemoImageSpec): Uint8Array {
  const { width, height, palette, paint } = spec;

  const raw = new Uint8Array((width + 1) * height);
  let cursor = 0;
  for (let y = 0; y < height; y += 1) {
    raw[cursor] = 0; // filtro «None»
    cursor += 1;
    for (let x = 0; x < width; x += 1) {
      raw[cursor] = Math.max(0, Math.min(palette.length - 1, paint(x, y)));
      cursor += 1;
    }
  }

  const ihdr = concat([
    u32(width),
    u32(height),
    new Uint8Array([8, 3, 0, 0, 0]), // 8 bits, color type 3 (paleta)
  ]);

  const plte = new Uint8Array(palette.length * 3);
  palette.forEach((color, index) => plte.set(color, index * 3));

  return concat([
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('PLTE', plte),
    chunk('IDAT', zlibStored(raw)),
    chunk('IEND', new Uint8Array(0)),
  ]);
}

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
