import { act, renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';

import { runMigrations } from '@/data/migrations';
import { createIssue } from '@/data/repositories/issues';
import { listPhotosByVisit } from '@/data/repositories/photos';
import { createProject } from '@/data/repositories/projects';
import { createVisit } from '@/data/repositories/visits';
import type { SqlDriver } from '@/data/sql/driver';
import { createSqlJsDriver } from '@/data/sql/testing/sqlJsDriver';
import { MediaStoreError } from '@/files/mediaStoreTypes';

import { usePhotoIntake } from './usePhotoIntake';

const mockPickFromLibrary = jest.fn();
const mockStoreImage = jest.fn();
let mockDriver: SqlDriver | null = null;

jest.mock('@/files/photoPicker', () => ({
  captureWithCamera: () => mockPickFromLibrary(),
  pickFromLibrary: () => mockPickFromLibrary(),
}));

jest.mock('@/files/mediaStore', () => ({
  storeImage: (...args: unknown[]) => mockStoreImage(...args),
}));

jest.mock('./DatabaseProvider', () => ({
  useDatabase: () => ({
    driver: mockDriver,
    status: 'ready',
    mutate: (task: (driver: SqlDriver) => Promise<unknown>) => task(mockDriver!),
  }),
}));

const asset = (uri: string) => ({
  uri,
  width: 1200,
  height: 900,
  capturedAt: '2026-03-12T10:00:00.000Z',
  latitude: null,
  longitude: null,
});

function wrapper({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

describe('entrada de fotografías', () => {
  let projectId: string;
  let visitId: string;

  beforeEach(async () => {
    const driver = await createSqlJsDriver();
    await runMigrations(driver);
    mockDriver = driver;

    const project = await createProject(driver, { name: 'Obra' });
    const visit = await createVisit(driver, { projectId: project.id });
    projectId = project.id;
    visitId = visit.id;

    mockPickFromLibrary.mockReset();
    mockStoreImage.mockReset();
    mockStoreImage.mockImplementation(async (uri: string) => ({
      localUri: `file:///gestionado/${uri}`,
      thumbnailUri: `file:///miniatura/${uri}`,
      width: 1200,
      height: 900,
    }));
  });

  afterEach(async () => {
    await mockDriver?.closeAsync();
    mockDriver = null;
  });

  it('guarda varias fotos y las deja sin clasificar en la visita', async () => {
    mockPickFromLibrary.mockResolvedValue({
      status: 'ok',
      assets: [asset('a.jpg'), asset('b.jpg'), asset('c.jpg')],
    });

    const { result } = await renderHook(() => usePhotoIntake({ projectId, visitId }), { wrapper });

    let outcome;
    await act(async () => {
      outcome = await result.current.importPhotos();
    });

    expect(outcome).toMatchObject({ status: 'ok' });
    expect(outcome!.photos).toHaveLength(3);

    const stored = await listPhotosByVisit(mockDriver!, visitId);
    expect(stored).toHaveLength(3);
    expect(stored.every((photo) => photo.issueId === null)).toBe(true);
    expect(stored[0]?.localUri).toBe('file:///gestionado/a.jpg');
    expect(stored[0]?.thumbnailUri).toBe('file:///miniatura/a.jpg');
  });

  it('conserva la fecha de captura declarada por la fotografía', async () => {
    mockPickFromLibrary.mockResolvedValue({ status: 'ok', assets: [asset('a.jpg')] });

    const { result } = await renderHook(() => usePhotoIntake({ projectId, visitId }), { wrapper });
    await act(async () => {
      await result.current.importPhotos();
    });

    const stored = await listPhotosByVisit(mockDriver!, visitId);
    expect(stored[0]?.capturedAt).toBe('2026-03-12T10:00:00.000Z');
  });

  it('devuelve «cancelled» sin escribir nada cuando el usuario cancela', async () => {
    mockPickFromLibrary.mockResolvedValue({ status: 'cancelled' });

    const { result } = await renderHook(() => usePhotoIntake({ projectId, visitId }), { wrapper });
    let outcome;
    await act(async () => {
      outcome = await result.current.importPhotos();
    });

    expect(outcome).toEqual({ status: 'cancelled', photos: [] });
    expect(await listPhotosByVisit(mockDriver!, visitId)).toHaveLength(0);
  });

  it('propaga el permiso denegado con su mensaje', async () => {
    mockPickFromLibrary.mockResolvedValue({
      status: 'denied',
      canAskAgain: false,
      message: 'Sin acceso a la fototeca.',
    });

    const { result } = await renderHook(() => usePhotoIntake({ projectId, visitId }), { wrapper });
    let outcome;
    await act(async () => {
      outcome = await result.current.takePhoto();
    });

    expect(outcome).toMatchObject({
      status: 'denied',
      message: 'Sin acceso a la fototeca.',
      canAskAgain: false,
    });
  });

  it('no crea referencias rotas: si la copia falla, la foto no se registra', async () => {
    mockPickFromLibrary.mockResolvedValue({ status: 'ok', assets: [asset('rota.jpg')] });
    mockStoreImage.mockRejectedValue(new MediaStoreError('El archivo de origen ya no existe.'));

    const { result } = await renderHook(() => usePhotoIntake({ projectId, visitId }), { wrapper });
    let outcome;
    await act(async () => {
      outcome = await result.current.importPhotos();
    });

    expect(outcome).toMatchObject({ status: 'error' });
    expect(outcome!.message).toContain('El archivo de origen ya no existe.');
    expect(await listPhotosByVisit(mockDriver!, visitId)).toHaveLength(0);
  });

  it('informa de un resultado parcial cuando solo falla alguna foto', async () => {
    mockPickFromLibrary.mockResolvedValue({
      status: 'ok',
      assets: [asset('buena.jpg'), asset('rota.jpg')],
    });
    mockStoreImage.mockImplementation(async (uri: string) => {
      if (uri === 'rota.jpg') throw new MediaStoreError('Queda muy poco espacio libre.');
      return {
        localUri: `file:///gestionado/${uri}`,
        thumbnailUri: null,
        width: 1200,
        height: 900,
      };
    });

    const { result } = await renderHook(() => usePhotoIntake({ projectId, visitId }), { wrapper });
    let outcome;
    await act(async () => {
      outcome = await result.current.importPhotos();
    });

    expect(outcome).toMatchObject({ status: 'partial' });
    expect(outcome!.message).toContain('1 de 2');
    expect(await listPhotosByVisit(mockDriver!, visitId)).toHaveLength(1);
  });

  it('asocia la foto directamente a la incidencia cuando se indica', async () => {
    mockPickFromLibrary.mockResolvedValue({ status: 'ok', assets: [asset('a.jpg')] });
    const issue = await createIssue(mockDriver!, {
      projectId,
      visitId,
      title: 'Ventana sin sellar',
    });

    const { result } = await renderHook(
      () => usePhotoIntake({ projectId, visitId, issueId: issue.id }),
      { wrapper }
    );
    await act(async () => {
      await result.current.importPhotos();
    });

    const stored = await listPhotosByVisit(mockDriver!, visitId);
    expect(stored[0]?.issueId).toBe(issue.id);
  });

  it('deja de mostrar progreso al terminar', async () => {
    mockPickFromLibrary.mockResolvedValue({ status: 'ok', assets: [asset('a.jpg')] });

    const { result } = await renderHook(() => usePhotoIntake({ projectId, visitId }), { wrapper });
    await act(async () => {
      await result.current.importPhotos();
    });

    await waitFor(() => expect(result.current.progress).toBeNull());
  });
});
