/**
 * Almacén de archivos para el modo de desarrollo en navegador.
 *
 * `expo-file-system` no está disponible en web, así que las imágenes se guardan
 * como `data:` URI dentro de la propia base de datos. Es suficiente para probar
 * el recorrido completo desde un ordenador; en iOS y Android se usa
 * `mediaStore.ts`, que copia archivos reales.
 */

import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { MediaStoreError, type CleanupResult, type StoredImage } from './mediaStoreTypes';

export { MediaStoreError } from './mediaStoreTypes';
export type { CleanupResult, StoredImage } from './mediaStoreTypes';

const THUMBNAIL_WIDTH = 480;
const REPORT_IMAGE_WIDTH = 1400;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const CHUNK = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + CHUNK));
  }
  return btoa(binary);
}

async function toDataUri(uri: string, width: number, compress: number): Promise<string | null> {
  try {
    const context = ImageManipulator.manipulate(uri);
    context.resize({ width });
    const rendered = await context.renderAsync();
    const saved = await rendered.saveAsync({ compress, format: SaveFormat.JPEG, base64: true });
    return saved.base64 ? `data:image/jpeg;base64,${saved.base64}` : saved.uri;
  } catch {
    return null;
  }
}

export async function storeImage(
  sourceUri: string,
  options: { projectId: string; id: string; width?: number | null; height?: number | null }
): Promise<StoredImage> {
  const localUri = (await toDataUri(sourceUri, REPORT_IMAGE_WIDTH, 0.8)) ?? sourceUri;
  if (!localUri) {
    throw new MediaStoreError('No se ha podido preparar la fotografía en el navegador.');
  }
  return {
    localUri,
    thumbnailUri: await toDataUri(sourceUri, THUMBNAIL_WIDTH, 0.6),
    width: options.width ?? null,
    height: options.height ?? null,
  };
}

export async function storeGeneratedImage(
  bytes: Uint8Array,
  _options: { projectId: string; id: string }
): Promise<string> {
  try {
    return `data:image/png;base64,${bytesToBase64(bytes)}`;
  } catch (error) {
    throw new MediaStoreError('No se ha podido preparar la imagen de ejemplo.', error);
  }
}

export function removeStoredImage(_localUri: string, _thumbnailUri: string | null): void {
  // En web la imagen vive dentro de la propia fila, no hay archivo que borrar.
}

export async function imageAsDataUri(
  localUri: string,
  sourceWidth?: number | null
): Promise<string | null> {
  if (localUri.startsWith('data:')) return localUri;
  const width =
    sourceWidth && sourceWidth > 0 ? Math.min(REPORT_IMAGE_WIDTH, sourceWidth) : REPORT_IMAGE_WIDTH;
  return toDataUri(localUri, width, 0.7);
}

export async function storeReport(temporaryUri: string, _fileName: string): Promise<string> {
  return temporaryUri;
}

export function removeOrphanFiles(_knownUris: string[]): CleanupResult {
  return { inspected: 0, removed: 0 };
}

export function availableDiskSpace(): number | null {
  return null;
}
