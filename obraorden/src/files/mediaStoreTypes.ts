/** Tipos compartidos por las dos implementaciones del almacén de archivos. */

export class MediaStoreError extends Error {
  constructor(
    message: string,
    override readonly cause?: unknown
  ) {
    super(message);
    this.name = 'MediaStoreError';
  }
}

export interface StoredImage {
  localUri: string;
  thumbnailUri: string | null;
  width: number | null;
  height: number | null;
}

export interface CleanupResult {
  inspected: number;
  removed: number;
}
