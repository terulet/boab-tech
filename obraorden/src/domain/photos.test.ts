import {
  groupPhotosByIssue,
  movePhoto,
  photoCaption,
  sortByCaptureTime,
  sortByUserOrder,
  unassignedPhotos,
} from './photos';
import { makePhoto } from './testing/factories';

describe('ordenación de fotografías', () => {
  it('ordena cronológicamente dentro de la visita', () => {
    const photos = [
      makePhoto({ localUri: 'c', capturedAt: '2026-03-12T12:00:00.000Z' }),
      makePhoto({ localUri: 'a', capturedAt: '2026-03-12T10:00:00.000Z' }),
      makePhoto({ localUri: 'b', capturedAt: '2026-03-12T11:00:00.000Z' }),
    ];
    expect(sortByCaptureTime(photos).map((photo) => photo.localUri)).toEqual(['a', 'b', 'c']);
  });

  it('respeta el orden manual dentro de una incidencia', () => {
    const photos = [
      makePhoto({ localUri: 'b', sortOrder: 1 }),
      makePhoto({ localUri: 'a', sortOrder: 0 }),
    ];
    expect(sortByUserOrder(photos).map((photo) => photo.localUri)).toEqual(['a', 'b']);
  });

  it('no modifica la lista original al ordenar', () => {
    const photos = [makePhoto({ sortOrder: 1 }), makePhoto({ sortOrder: 0 })];
    const snapshot = [...photos];
    sortByUserOrder(photos);
    expect(photos).toEqual(snapshot);
  });
});

describe('bandeja sin clasificar', () => {
  it('devuelve solo las fotos sin incidencia, en orden cronológico', () => {
    const photos = [
      makePhoto({ localUri: 'con-incidencia', issueId: 'issue-1' }),
      makePhoto({ localUri: 'tarde', capturedAt: '2026-03-12T12:00:00.000Z' }),
      makePhoto({ localUri: 'pronto', capturedAt: '2026-03-12T09:00:00.000Z' }),
    ];
    expect(unassignedPhotos(photos).map((photo) => photo.localUri)).toEqual(['pronto', 'tarde']);
  });
});

describe('agrupación por incidencia', () => {
  it('indexa las fotos por incidencia respetando el orden manual', () => {
    const photos = [
      makePhoto({ localUri: 'a2', issueId: 'i1', sortOrder: 1 }),
      makePhoto({ localUri: 'a1', issueId: 'i1', sortOrder: 0 }),
      makePhoto({ localUri: 'b1', issueId: 'i2', sortOrder: 0 }),
      makePhoto({ localUri: 'suelta' }),
    ];
    const grouped = groupPhotosByIssue(photos);
    expect(grouped.get('i1')?.map((photo) => photo.localUri)).toEqual(['a1', 'a2']);
    expect(grouped.get('i2')).toHaveLength(1);
    expect(grouped.size).toBe(2);
  });
});

describe('reordenación manual', () => {
  const photos = [
    makePhoto({ id: 'p1', sortOrder: 0 }),
    makePhoto({ id: 'p2', sortOrder: 1 }),
    makePhoto({ id: 'p3', sortOrder: 2 }),
  ];

  it('sube una foto y renumera el orden', () => {
    const result = movePhoto(photos, 'p3', -1);
    expect(result.map((photo) => photo.id)).toEqual(['p1', 'p3', 'p2']);
    expect(result.map((photo) => photo.sortOrder)).toEqual([0, 1, 2]);
  });

  it('baja una foto', () => {
    expect(movePhoto(photos, 'p1', 1).map((photo) => photo.id)).toEqual(['p2', 'p1', 'p3']);
  });

  it('no hace nada en los extremos ni con identificadores desconocidos', () => {
    expect(movePhoto(photos, 'p1', -1).map((photo) => photo.id)).toEqual(['p1', 'p2', 'p3']);
    expect(movePhoto(photos, 'p3', 1).map((photo) => photo.id)).toEqual(['p1', 'p2', 'p3']);
    expect(movePhoto(photos, 'desconocida', 1).map((photo) => photo.id)).toEqual([
      'p1',
      'p2',
      'p3',
    ]);
  });
});

describe('pie de foto', () => {
  it('identifica la incidencia y la posición', () => {
    expect(photoCaption(3, 0, 2)).toBe('Incidencia 3 · foto 1 de 2');
  });
});
