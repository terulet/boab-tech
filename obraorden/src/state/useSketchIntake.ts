/**
 * Crea la fotografía que sirve de base a un croquis: una copia de una foto ya
 * existente de la incidencia, o una hoja en blanco generada por la propia
 * aplicación. En los dos casos el resultado es una `Photo` normal, con
 * `sketch: { lines: [] }`, lista para abrir en el editor.
 */

import { useCallback } from 'react';

import { createPhoto } from '@/data/repositories/photos';
import { createId } from '@/domain/ids';
import { EMPTY_SKETCH } from '@/domain/sketch';
import type { Photo } from '@/domain/types';
import { storeGeneratedImage, storeImage } from '@/files/mediaStore';
import { BLANK_SKETCH_HEIGHT, BLANK_SKETCH_WIDTH, createBlankSketchBackground } from '@/files/sketchBackground';

import { useDatabase } from './DatabaseProvider';

export interface UseSketchIntakeOptions {
  projectId: string;
  visitId: string;
  issueId: string;
}

export function useSketchIntake({ projectId, visitId, issueId }: UseSketchIntakeOptions) {
  const { mutate } = useDatabase();

  /** Duplica una foto existente para usarla como base del croquis; la original no se toca. */
  const createFromPhoto = useCallback(
    async (sourcePhoto: Photo): Promise<Photo> => {
      const stored = await storeImage(sourcePhoto.localUri, {
        projectId,
        id: createId(),
        width: sourcePhoto.width,
        height: sourcePhoto.height,
      });
      return mutate((driver) =>
        createPhoto(driver, {
          projectId,
          visitId,
          issueId,
          localUri: stored.localUri,
          thumbnailUri: stored.thumbnailUri,
          width: stored.width,
          height: stored.height,
          sketch: EMPTY_SKETCH,
        })
      );
    },
    [mutate, projectId, visitId, issueId]
  );

  /** Genera una hoja en blanco con cuadrícula como base del croquis. */
  const createBlank = useCallback(async (): Promise<Photo> => {
    const bytes = createBlankSketchBackground();
    const localUri = await storeGeneratedImage(bytes, { projectId, id: createId() });
    return mutate((driver) =>
      createPhoto(driver, {
        projectId,
        visitId,
        issueId,
        localUri,
        width: BLANK_SKETCH_WIDTH,
        height: BLANK_SKETCH_HEIGHT,
        sketch: EMPTY_SKETCH,
      })
    );
  }, [mutate, projectId, visitId, issueId]);

  return { createFromPhoto, createBlank };
}
