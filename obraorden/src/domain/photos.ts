/**
 * Reglas de ordenación y agrupación de fotografías.
 *
 * El contexto principal siempre es la visita: nunca se intenta ordenar toda la
 * fototeca del usuario.
 */

import type { Issue, Photo } from './types';

/** Dentro de una visita, orden cronológico por defecto. */
export function sortByCaptureTime(photos: Photo[]): Photo[] {
  return [...photos].sort((a, b) => {
    const diff = a.capturedAt.localeCompare(b.capturedAt);
    if (diff !== 0) return diff;
    return a.createdAt.localeCompare(b.createdAt);
  });
}

/** Dentro de una incidencia se respeta el orden definido por el usuario. */
export function sortByUserOrder(photos: Photo[]): Photo[] {
  return [...photos].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.capturedAt.localeCompare(b.capturedAt);
  });
}

/** Fotos de la visita que todavía no pertenecen a ninguna incidencia. */
export function unassignedPhotos(photos: Photo[]): Photo[] {
  return sortByCaptureTime(photos.filter((photo) => photo.issueId == null));
}

/** Índice `issueId -> fotos ordenadas` para pintar listados sin recorrer N veces. */
export function groupPhotosByIssue(photos: Photo[]): Map<string, Photo[]> {
  const map = new Map<string, Photo[]>();
  for (const photo of photos) {
    if (!photo.issueId) continue;
    const bucket = map.get(photo.issueId);
    if (bucket) bucket.push(photo);
    else map.set(photo.issueId, [photo]);
  }
  for (const [key, value] of map) {
    map.set(key, sortByUserOrder(value));
  }
  return map;
}

/**
 * Calcula el nuevo orden tras mover una foto dentro de una incidencia.
 * Devuelve la lista completa con `sortOrder` renumerado desde 0.
 */
export function movePhoto(photos: Photo[], photoId: string, direction: -1 | 1): Photo[] {
  const ordered = sortByUserOrder(photos);
  const index = ordered.findIndex((photo) => photo.id === photoId);
  if (index === -1) return ordered;
  const target = index + direction;
  if (target < 0 || target >= ordered.length) return ordered;

  const current = ordered[index];
  const swap = ordered[target];
  if (!current || !swap) return ordered;
  ordered[index] = swap;
  ordered[target] = current;

  return ordered.map((photo, position) => ({ ...photo, sortOrder: position }));
}

/** Pie de foto usado en el PDF: «Incidencia 3 · foto 1 de 2». */
export function photoCaption(issueNumber: number, index: number, total: number): string {
  return `Incidencia ${issueNumber} · foto ${index + 1} de ${total}`;
}

/** Relación foto/incidencia utilizada al heredar planta y zona. */
export function inheritLocation(
  photo: Photo,
  issues: Pick<Issue, 'id' | 'floor' | 'area'>[]
): { floor: string | null; area: string | null } {
  if (!photo.issueId) return { floor: null, area: null };
  const issue = issues.find((candidate) => candidate.id === photo.issueId);
  return { floor: issue?.floor ?? null, area: issue?.area ?? null };
}
