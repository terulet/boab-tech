/**
 * Orquesta la entrada de fotografías: permisos, copia al almacén administrado
 * y alta en la base de datos. Mantiene un estado de progreso para que la
 * interfaz siga siendo utilizable mientras se copian varias imágenes.
 */

import { useCallback, useState } from 'react';

import { createPhoto } from '@/data/repositories/photos';
import { createId } from '@/domain/ids';
import type { Photo } from '@/domain/types';
import { storeImage } from '@/files/mediaStore';
import { MediaStoreError } from '@/files/mediaStoreTypes';
import { captureWithCamera, pickFromLibrary, type PickResult } from '@/files/photoPicker';

import { useDatabase } from './DatabaseProvider';

export interface IntakeProgress {
  total: number;
  done: number;
}

export interface IntakeOutcome {
  status: 'ok' | 'cancelled' | 'denied' | 'error' | 'partial';
  photos: Photo[];
  message?: string;
  canAskAgain?: boolean;
}

export interface UsePhotoIntakeOptions {
  projectId: string;
  visitId: string;
  issueId?: string | null;
}

export function usePhotoIntake({ projectId, visitId, issueId = null }: UsePhotoIntakeOptions) {
  const { mutate } = useDatabase();
  const [progress, setProgress] = useState<IntakeProgress | null>(null);

  const persist = useCallback(
    async (result: PickResult): Promise<IntakeOutcome> => {
      if (result.status === 'cancelled') return { status: 'cancelled', photos: [] };
      if (result.status === 'denied') {
        return {
          status: 'denied',
          photos: [],
          message: result.message,
          canAskAgain: result.canAskAgain,
        };
      }
      if (result.status === 'error') {
        return { status: 'error', photos: [], message: result.message };
      }

      const saved: Photo[] = [];
      const failures: string[] = [];
      setProgress({ total: result.assets.length, done: 0 });

      try {
        for (const [index, asset] of result.assets.entries()) {
          try {
            const id = createId();
            const stored = await storeImage(asset.uri, {
              projectId,
              id,
              width: asset.width,
              height: asset.height,
            });

            const photo = await mutate((driver) =>
              createPhoto(driver, {
                projectId,
                visitId,
                issueId,
                localUri: stored.localUri,
                thumbnailUri: stored.thumbnailUri,
                capturedAt: asset.capturedAt,
                width: stored.width,
                height: stored.height,
                latitude: asset.latitude,
                longitude: asset.longitude,
              })
            );
            saved.push(photo);
          } catch (error) {
            failures.push(
              error instanceof MediaStoreError
                ? error.message
                : 'Una fotografía no se ha podido guardar.'
            );
          } finally {
            setProgress({ total: result.assets.length, done: index + 1 });
          }
        }
      } finally {
        setProgress(null);
      }

      if (failures.length > 0) {
        return {
          status: saved.length > 0 ? 'partial' : 'error',
          photos: saved,
          message:
            saved.length > 0
              ? `Se han guardado ${saved.length} de ${result.assets.length} fotografías. ${failures[0]}`
              : (failures[0] ?? 'No se ha podido guardar ninguna fotografía.'),
        };
      }

      return { status: 'ok', photos: saved };
    },
    [issueId, mutate, projectId, visitId]
  );

  const takePhoto = useCallback(async (): Promise<IntakeOutcome> => {
    return persist(await captureWithCamera());
  }, [persist]);

  const importPhotos = useCallback(async (): Promise<IntakeOutcome> => {
    return persist(await pickFromLibrary());
  }, [persist]);

  return { takePhoto, importPhotos, progress };
}
