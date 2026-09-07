/**
 * Almacén de archivos administrado por la aplicación (iOS y Android).
 *
 * Todas las fotografías que entran en ObraOrden (cámara o fototeca) se copian a
 * un directorio propio dentro del almacenamiento de la app. Así el informe sigue
 * funcionando aunque el usuario mueva o borre el original, y **nunca** se
 * modifica ni se borra el archivo original de la fototeca.
 *
 * `mediaStore.web.ts` ofrece la misma interfaz para el modo de desarrollo en
 * navegador, donde `expo-file-system` no está disponible.
 */

import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { MediaStoreError, type CleanupResult, type StoredImage } from './mediaStoreTypes';

export { MediaStoreError } from './mediaStoreTypes';
export type { CleanupResult, StoredImage } from './mediaStoreTypes';

const ROOT_DIRECTORY = 'obraorden';
const MEDIA_DIRECTORY = 'fotos';
const THUMB_DIRECTORY = 'miniaturas';
const REPORT_DIRECTORY = 'informes';

/** Margen de disco por debajo del cual se avisa en vez de fallar a medias. */
const MIN_FREE_BYTES = 60 * 1024 * 1024;

/** Ancho máximo de la miniatura que se muestra en las listas. */
const THUMBNAIL_WIDTH = 480;
/** Ancho máximo de la imagen que se incrusta en el PDF. */
const REPORT_IMAGE_WIDTH = 1400;

/** Ancho de destino para el PDF, sin ampliar nunca el original. */
function targetWidth(sourceWidth?: number | null): number {
  if (!sourceWidth || sourceWidth <= 0) return REPORT_IMAGE_WIDTH;
  return Math.min(REPORT_IMAGE_WIDTH, sourceWidth);
}

function ensureDirectory(...segments: string[]): Directory {
  const directory = new Directory(Paths.document, ROOT_DIRECTORY, ...segments);
  if (!directory.exists) {
    directory.create({ intermediates: true });
  }
  return directory;
}

function extensionOf(uri: string): string {
  const clean = uri.split('?')[0] ?? uri;
  const match = /\.([a-zA-Z0-9]{3,4})$/.exec(clean);
  const extension = match?.[1]?.toLowerCase();
  return extension && ['jpg', 'jpeg', 'png', 'heic', 'webp'].includes(extension) ? extension : 'jpg';
}

async function makeThumbnail(
  sourceUri: string,
  projectId: string,
  id: string
): Promise<string | null> {
  try {
    const context = ImageManipulator.manipulate(sourceUri);
    context.resize({ width: THUMBNAIL_WIDTH });
    const rendered = await context.renderAsync();
    const saved = await rendered.saveAsync({ compress: 0.6, format: SaveFormat.JPEG });

    const target = new File(ensureDirectory(THUMB_DIRECTORY, projectId), `${id}.jpg`);
    if (target.exists) target.delete();
    await new File(saved.uri).move(target);
    return target.uri;
  } catch {
    // La miniatura es un extra: si falla, se usa la imagen original.
    return null;
  }
}

/**
 * Copia una imagen al almacén administrado y genera su miniatura.
 * Lanza `MediaStoreError` si la copia falla, para no registrar rutas rotas.
 */
export async function storeImage(
  sourceUri: string,
  options: { projectId: string; id: string; width?: number | null; height?: number | null }
): Promise<StoredImage> {
  const { projectId, id } = options;

  const free = availableDiskSpace();
  if (free != null && free < MIN_FREE_BYTES) {
    throw new MediaStoreError(
      'Queda muy poco espacio libre en el dispositivo. Libera espacio antes de seguir añadiendo fotografías.'
    );
  }

  const target = new File(
    ensureDirectory(MEDIA_DIRECTORY, projectId),
    `${id}.${extensionOf(sourceUri)}`
  );

  try {
    const source = new File(sourceUri);
    if (!source.exists) {
      throw new MediaStoreError('El archivo de origen ya no está disponible.');
    }
    if (target.exists) target.delete();
    await source.copy(target);
  } catch (error) {
    if (error instanceof MediaStoreError) throw error;
    throw new MediaStoreError(
      'No se ha podido copiar la fotografía al almacenamiento de la app.',
      error
    );
  }

  if (!target.exists) {
    throw new MediaStoreError('La copia de la fotografía no se ha completado.');
  }

  const thumbnailUri = await makeThumbnail(target.uri, projectId, id);

  return {
    localUri: target.uri,
    thumbnailUri,
    width: options.width ?? null,
    height: options.height ?? null,
  };
}

/** Guarda una imagen creada por la propia aplicación (datos de demostración). */
export async function storeGeneratedImage(
  bytes: Uint8Array,
  options: { projectId: string; id: string }
): Promise<string> {
  try {
    const file = new File(
      ensureDirectory(MEDIA_DIRECTORY, options.projectId),
      `${options.id}.png`
    );
    if (file.exists) file.delete();
    file.create();
    file.write(bytes);
    return file.uri;
  } catch (error) {
    throw new MediaStoreError('No se ha podido guardar la imagen de ejemplo.', error);
  }
}

/** Borra el archivo administrado y su miniatura. Nunca toca la fototeca. */
export function removeStoredImage(localUri: string, thumbnailUri: string | null): void {
  for (const uri of [localUri, thumbnailUri]) {
    if (!uri) continue;
    try {
      const file = new File(uri);
      if (file.exists) file.delete();
    } catch {
      // Un archivo que ya no existe no es un error para el usuario.
    }
  }
}

/**
 * Devuelve la imagen lista para incrustar en el PDF como `data:` URI.
 * Se reduce antes para que el documento no crezca sin control.
 */
export async function imageAsDataUri(
  localUri: string,
  sourceWidth?: number | null
): Promise<string | null> {
  if (localUri.startsWith('data:')) return localUri;

  try {
    const context = ImageManipulator.manipulate(localUri);
    // Nunca se amplía una foto pequeña: solo se reduce si hace falta.
    context.resize({ width: targetWidth(sourceWidth) });
    const rendered = await context.renderAsync();
    const saved = await rendered.saveAsync({ compress: 0.7, format: SaveFormat.JPEG, base64: true });
    if (saved.base64) return `data:image/jpeg;base64,${saved.base64}`;

    const file = new File(saved.uri);
    if (!file.exists) return null;
    return `data:image/jpeg;base64,${await file.base64()}`;
  } catch {
    try {
      const file = new File(localUri);
      if (!file.exists) return null;
      return `data:image/jpeg;base64,${await file.base64()}`;
    } catch {
      return null;
    }
  }
}

/** Guarda el PDF generado dentro del directorio de informes con un nombre legible. */
export async function storeReport(temporaryUri: string, fileName: string): Promise<string> {
  const target = new File(ensureDirectory(REPORT_DIRECTORY), fileName);
  try {
    if (target.exists) target.delete();
    await new File(temporaryUri).move(target);
    return target.uri;
  } catch (error) {
    throw new MediaStoreError('No se ha podido guardar el informe en el dispositivo.', error);
  }
}

/**
 * Elimina archivos huérfanos: los que están en el almacén pero ya no aparecen
 * en la base de datos. Es una operación explícita del usuario.
 */
export function removeOrphanFiles(knownUris: string[]): CleanupResult {
  const known = new Set(knownUris);
  const result: CleanupResult = { inspected: 0, removed: 0 };

  for (const segment of [MEDIA_DIRECTORY, THUMB_DIRECTORY]) {
    const root = ensureDirectory(segment);
    for (const entry of root.list()) {
      if (!(entry instanceof Directory)) continue;
      for (const file of entry.list()) {
        if (file instanceof Directory) continue;
        result.inspected += 1;
        if (!known.has(file.uri)) {
          try {
            file.delete();
            result.removed += 1;
          } catch {
            // Se ignora: el recuento final refleja lo que sí se ha podido borrar.
          }
        }
      }
    }
  }

  return result;
}

/** Espacio libre aproximado en disco, en bytes. */
export function availableDiskSpace(): number | null {
  try {
    return Paths.availableDiskSpace;
  } catch {
    return null;
  }
}
