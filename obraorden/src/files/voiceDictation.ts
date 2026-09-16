/**
 * Dictado por voz para las notas: pide permiso, arranca y para el
 * reconocimiento de voz del sistema, y traduce sus códigos de error a
 * mensajes entendibles. Es una capa fina sobre `expo-speech-recognition`,
 * con el mismo estilo que `photoPicker.ts` (resultado explícito, nunca falla
 * en silencio).
 *
 * El reconocimiento no es exclusivamente local: por defecto puede usar el
 * servicio de voz del sistema (Siri en iOS, Google en Android), igual que el
 * dictado del propio teclado. No es una regresión de privacidad respecto a
 * lo que ya hacía el teclado del sistema; solo se le da un botón propio.
 */

import { ExpoSpeechRecognitionModule, type ExpoSpeechRecognitionErrorCode } from 'expo-speech-recognition';

/** Español de España: es el único idioma en el que está escrita la aplicación. */
export const DICTATION_LOCALE = 'es-ES';

export interface DictationPermissionResult {
  granted: boolean;
  canAskAgain: boolean;
  message?: string;
}

const PERMISSION_DENIED_MESSAGE =
  'ObraOrden no tiene permiso para usar el micrófono o el reconocimiento de voz. Actívalo en Ajustes › ObraOrden.';

/** Pide permiso de micrófono y de reconocimiento de voz a la vez. */
export async function ensureDictationPermission(): Promise<DictationPermissionResult> {
  try {
    const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (result.granted) return { granted: true, canAskAgain: result.canAskAgain };
    return { granted: false, canAskAgain: result.canAskAgain, message: PERMISSION_DENIED_MESSAGE };
  } catch {
    return { granted: false, canAskAgain: false, message: PERMISSION_DENIED_MESSAGE };
  }
}

/** Si el dispositivo (o el navegador, en web) tiene algún reconocedor de voz disponible. */
export function isDictationAvailable(): boolean {
  try {
    return ExpoSpeechRecognitionModule.isRecognitionAvailable();
  } catch {
    return false;
  }
}

export function startDictation(): void {
  ExpoSpeechRecognitionModule.start({
    lang: DICTATION_LOCALE,
    interimResults: true,
    continuous: true,
  });
}

export function stopDictation(): void {
  ExpoSpeechRecognitionModule.stop();
}

export function abortDictation(): void {
  ExpoSpeechRecognitionModule.abort();
}

/** Mensaje en castellano para cada código de error, o `null` si no hace falta avisar. */
export function describeDictationError(code: ExpoSpeechRecognitionErrorCode): string | null {
  switch (code) {
    case 'aborted':
      // El usuario lo ha parado a propósito: no es un error que avisar.
      return null;
    case 'not-allowed':
    case 'service-not-allowed':
      return PERMISSION_DENIED_MESSAGE;
    case 'no-speech':
    case 'speech-timeout':
      return 'No se ha detectado ninguna voz. Inténtalo de nuevo.';
    case 'network':
      return 'El reconocimiento de voz necesita conexión y no se ha podido contactar con el servicio.';
    case 'language-not-supported':
      return 'El reconocimiento de voz en castellano no está disponible en este dispositivo.';
    case 'audio-capture':
      return 'No se ha podido usar el micrófono. Comprueba que ninguna otra aplicación lo esté usando.';
    case 'busy':
      return 'El reconocimiento de voz está ocupado. Inténtalo de nuevo en un momento.';
    default:
      return 'No se ha podido completar el dictado. Inténtalo de nuevo.';
  }
}
