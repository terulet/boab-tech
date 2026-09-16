/** Utilidad de pruebas: lee los bloques de un PNG generado por `pngEncoder`. */

export interface PngChunk {
  type: string;
  data: Uint8Array;
}

export function readPngChunks(png: Uint8Array): PngChunk[] {
  const chunks: PngChunk[] = [];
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
