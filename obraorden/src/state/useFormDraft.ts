/**
 * Guarda de forma continua el contenido de un formulario y permite recuperarlo
 * si la aplicación se cerró de forma inesperada.
 *
 * No sobrescribe nada por su cuenta: al abrir la pantalla se avisa de que hay
 * un borrador y el usuario decide si lo recupera o lo descarta.
 */

import { useCallback, useEffect, useState } from 'react';

import { deleteDraft, loadDraft, saveDraft, type Draft } from '@/data/repositories/drafts';

import { useDatabase } from './DatabaseProvider';

/** Retardo antes de escribir en la base de datos, para no hacerlo en cada tecla. */
const SAVE_DELAY_MS = 700;

export interface FormDraft<T> {
  /** Borrador encontrado al abrir la pantalla, si lo había. */
  pending: Draft<T> | null;
  /** Descarta el aviso y borra el borrador guardado. */
  discard: () => void;
  /** Marca el formulario como guardado: el borrador deja de ser necesario. */
  clear: () => void;
}

export function useFormDraft<T>(
  key: string,
  values: T,
  options: {
    /** `false` mientras el formulario esté vacío: no se guarda nada. */
    hasContent: boolean;
    enabled?: boolean;
  }
): FormDraft<T> {
  const { driver, status } = useDatabase();
  const [pending, setPending] = useState<Draft<T> | null>(null);
  const enabled = options.enabled ?? true;
  const { hasContent } = options;

  // Se lee una sola vez al abrir la pantalla.
  useEffect(() => {
    if (!enabled || status !== 'ready' || !driver) return;
    let cancelled = false;
    loadDraft<T>(driver, key)
      .then((draft) => {
        if (!cancelled && draft) setPending(draft);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [driver, status, key, enabled]);

  // Y se escribe con retardo mientras el usuario teclea.
  useEffect(() => {
    if (!enabled || !hasContent || status !== 'ready' || !driver) return;

    const timer = setTimeout(() => {
      void saveDraft(driver, key, values).catch(() => undefined);
    }, SAVE_DELAY_MS);

    return () => clearTimeout(timer);
  }, [driver, status, key, values, enabled, hasContent]);

  const clear = useCallback(() => {
    setPending(null);
    if (driver) void deleteDraft(driver, key).catch(() => undefined);
  }, [driver, key]);

  return { pending, discard: clear, clear };
}
