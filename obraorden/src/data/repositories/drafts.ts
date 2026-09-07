/**
 * Borradores de formulario.
 *
 * Si la aplicación se cierra de forma inesperada mientras se está escribiendo
 * una incidencia o un proyecto, el contenido no se pierde: se guarda de forma
 * continua en esta tabla y la pantalla ofrece recuperarlo al volver.
 */

import { nowIso } from '@/domain/dates';

import type { SqlDriver } from '../sql/driver';

export interface Draft<T> {
  key: string;
  values: T;
  updatedAt: string;
}

export async function saveDraft<T>(driver: SqlDriver, key: string, values: T): Promise<void> {
  await driver.runAsync(
    `INSERT INTO drafts (key, payload, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at`,
    [key, JSON.stringify(values), nowIso()]
  );
}

export async function deleteDraft(driver: SqlDriver, key: string): Promise<void> {
  await driver.runAsync('DELETE FROM drafts WHERE key = ?', [key]);
}

export async function loadDraft<T>(driver: SqlDriver, key: string): Promise<Draft<T> | null> {
  const row = await driver.getFirstAsync<{ payload: string; updated_at: string }>(
    'SELECT payload, updated_at FROM drafts WHERE key = ?',
    [key]
  );
  if (!row) return null;

  try {
    return { key, values: JSON.parse(row.payload) as T, updatedAt: row.updated_at };
  } catch {
    // Un borrador corrupto se descarta en silencio: no debe bloquear la pantalla.
    await deleteDraft(driver, key);
    return null;
  }
}
