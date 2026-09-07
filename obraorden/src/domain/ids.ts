import * as Crypto from 'expo-crypto';

/**
 * Identificador único para las entidades del dominio.
 *
 * Se usa `expo-crypto` porque `crypto.randomUUID` no está disponible en todas
 * las versiones del runtime de React Native.
 */
export function createId(): string {
  return Crypto.randomUUID();
}
