import { nowIso } from '@/domain/dates';
import { createId } from '@/domain/ids';
import { serializeSketch } from '@/domain/sketch';
import type { Photo, SketchData } from '@/domain/types';

import { toPhoto, type PhotoRow } from '../mappers';
import type { SqlDriver } from '../sql/driver';

export interface PhotoInput {
  projectId: string;
  visitId: string;
  issueId?: string | null;
  localUri: string;
  thumbnailUri?: string | null;
  capturedAt?: string;
  width?: number | null;
  height?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  /** Presente cuando la foto es un croquis: se crea con sus medidas iniciales (normalmente ninguna). */
  sketch?: SketchData | null;
}

export async function listPhotosByVisit(driver: SqlDriver, visitId: string): Promise<Photo[]> {
  const rows = await driver.getAllAsync<PhotoRow>(
    'SELECT * FROM photos WHERE visit_id = ? ORDER BY captured_at ASC, created_at ASC',
    [visitId]
  );
  return rows.map(toPhoto);
}

export async function listPhotosByIssue(driver: SqlDriver, issueId: string): Promise<Photo[]> {
  const rows = await driver.getAllAsync<PhotoRow>(
    'SELECT * FROM photos WHERE issue_id = ? ORDER BY sort_order ASC, captured_at ASC',
    [issueId]
  );
  return rows.map(toPhoto);
}

export async function listPhotosByProject(driver: SqlDriver, projectId: string): Promise<Photo[]> {
  const rows = await driver.getAllAsync<PhotoRow>(
    'SELECT * FROM photos WHERE project_id = ? ORDER BY captured_at ASC',
    [projectId]
  );
  return rows.map(toPhoto);
}

export async function getPhoto(driver: SqlDriver, id: string): Promise<Photo | null> {
  const row = await driver.getFirstAsync<PhotoRow>('SELECT * FROM photos WHERE id = ?', [id]);
  return row ? toPhoto(row) : null;
}

async function nextSortOrder(driver: SqlDriver, issueId: string | null): Promise<number> {
  if (!issueId) return 0;
  const row = await driver.getFirstAsync<{ next: number | null }>(
    'SELECT MAX(sort_order) + 1 AS next FROM photos WHERE issue_id = ?',
    [issueId]
  );
  return row?.next ?? 0;
}

export async function createPhoto(driver: SqlDriver, input: PhotoInput): Promise<Photo> {
  const id = createId();
  const timestamp = nowIso();
  const issueId = input.issueId ?? null;
  const sortOrder = await nextSortOrder(driver, issueId);

  await driver.runAsync(
    `INSERT INTO photos
      (id, project_id, visit_id, issue_id, local_uri, thumbnail_uri, captured_at,
       width, height, latitude, longitude, sort_order, created_at, sketch_data)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.projectId,
      input.visitId,
      issueId,
      input.localUri,
      input.thumbnailUri ?? null,
      input.capturedAt ?? timestamp,
      input.width ?? null,
      input.height ?? null,
      input.latitude ?? null,
      input.longitude ?? null,
      sortOrder,
      timestamp,
      input.sketch ? serializeSketch(input.sketch) : null,
    ]
  );

  const created = await getPhoto(driver, id);
  if (!created) throw new Error('No se ha podido guardar la fotografía.');
  return created;
}

/** Asigna varias fotos a una incidencia respetando el orden en el que llegan. */
export async function assignPhotosToIssue(
  driver: SqlDriver,
  photoIds: string[],
  issueId: string | null
): Promise<void> {
  if (photoIds.length === 0) return;
  const startOrder = await nextSortOrder(driver, issueId);
  await driver.withTransactionAsync(async () => {
    for (const [index, photoId] of photoIds.entries()) {
      await driver.runAsync('UPDATE photos SET issue_id = ?, sort_order = ? WHERE id = ?', [
        issueId,
        issueId ? startOrder + index : 0,
        photoId,
      ]);
    }
  });
}

/**
 * Guarda las medidas del croquis. Se llama cada vez que se añade, edita o
 * borra una cota, así que nunca se pierde trabajo aunque se salga del editor
 * sin avisar.
 */
export async function updatePhotoSketch(
  driver: SqlDriver,
  photoId: string,
  sketch: SketchData
): Promise<Photo> {
  await driver.runAsync('UPDATE photos SET sketch_data = ? WHERE id = ?', [
    serializeSketch(sketch),
    photoId,
  ]);
  const updated = await getPhoto(driver, photoId);
  if (!updated) throw new Error('La fotografía ya no existe.');
  return updated;
}

/** Guarda el orden manual de las fotos de una incidencia. */
export async function savePhotoOrder(driver: SqlDriver, orderedIds: string[]): Promise<void> {
  await driver.withTransactionAsync(async () => {
    for (const [index, photoId] of orderedIds.entries()) {
      await driver.runAsync('UPDATE photos SET sort_order = ? WHERE id = ?', [index, photoId]);
    }
  });
}

export async function deletePhoto(driver: SqlDriver, id: string): Promise<Photo | null> {
  const photo = await getPhoto(driver, id);
  if (!photo) return null;
  await driver.runAsync('DELETE FROM photos WHERE id = ?', [id]);
  return photo;
}

/** Todas las rutas gestionadas por la aplicación, para la limpieza de huérfanos. */
export async function listManagedUris(driver: SqlDriver): Promise<string[]> {
  const rows = await driver.getAllAsync<{ local_uri: string; thumbnail_uri: string | null }>(
    'SELECT local_uri, thumbnail_uri FROM photos'
  );
  const uris: string[] = [];
  for (const row of rows) {
    uris.push(row.local_uri);
    if (row.thumbnail_uri) uris.push(row.thumbnail_uri);
  }
  return uris;
}
