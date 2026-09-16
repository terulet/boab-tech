/**
 * Datos del estudio o arquitecto: fila única de la tabla `studio_profile`.
 *
 * Se rellenan una vez en la pantalla de bienvenida y se pueden editar luego
 * desde «Mis datos». Sirven para prellenar el nombre del estudio en los
 * proyectos nuevos y el destinatario al enviar un informe por correo.
 */

import { nowIso } from '@/domain/dates';
import { trimToNull } from '@/domain/text';
import type { StudioProfile } from '@/domain/types';

import { toStudioProfile, type StudioProfileRow } from '../mappers';
import type { SqlDriver } from '../sql/driver';

const PROFILE_ID = 'default';

export interface StudioProfileInput {
  name?: string | null;
  email?: string | null;
  logoUri?: string | null;
}

export async function getStudioProfile(driver: SqlDriver): Promise<StudioProfile | null> {
  const row = await driver.getFirstAsync<StudioProfileRow>(
    'SELECT * FROM studio_profile WHERE id = ?',
    [PROFILE_ID]
  );
  return row ? toStudioProfile(row) : null;
}

/**
 * Crea o actualiza el perfil y lo marca como completado. Se usa tanto al
 * terminar la bienvenida como al editar los datos después: en los dos casos
 * el resultado es «hay un perfil completo», así que no hace falta distinguir
 * entre alta y edición.
 */
export async function saveStudioProfile(
  driver: SqlDriver,
  input: StudioProfileInput
): Promise<StudioProfile> {
  const timestamp = nowIso();
  await driver.runAsync(
    `INSERT INTO studio_profile (id, name, email, logo_uri, onboarding_completed, created_at, updated_at)
     VALUES (?, ?, ?, ?, 1, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       email = excluded.email,
       logo_uri = excluded.logo_uri,
       onboarding_completed = 1,
       updated_at = excluded.updated_at`,
    [
      PROFILE_ID,
      trimToNull(input.name),
      trimToNull(input.email),
      trimToNull(input.logoUri),
      timestamp,
      timestamp,
    ]
  );

  const saved = await getStudioProfile(driver);
  if (!saved) throw new Error('No se ha podido guardar el perfil.');
  return saved;
}
