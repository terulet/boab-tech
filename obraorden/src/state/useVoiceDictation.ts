/**
 * Sesión de dictado por voz para un campo de texto: gestiona permisos,
 * arranque y parada, y entrega cada fragmento reconocido como definitivo a
 * quien use el hook. No decide dónde ni cómo se muestra el texto ni el
 * error: eso es cosa de quien lo llama, igual que `usePhotoIntake` no decide
 * cómo se avisa de un permiso denegado.
 */

import { useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  abortDictation,
  describeDictationError,
  ensureDictationPermission,
  isDictationAvailable,
  startDictation,
  stopDictation,
} from '@/files/voiceDictation';

export type DictationStatus = 'idle' | 'listening';

export interface UseVoiceDictationOptions {
  /** Se llama con cada fragmento ya reconocido como definitivo. */
  onFinalResult: (text: string) => void;
  /** Se llama con un mensaje en castellano cuando el dictado no puede continuar. */
  onError?: (message: string) => void;
}

export function useVoiceDictation({ onFinalResult, onError }: UseVoiceDictationOptions) {
  const [status, setStatus] = useState<DictationStatus>('idle');
  const [interimText, setInterimText] = useState('');

  // Referencias para que los listeners siempre llamen a la versión más
  // reciente sin tener que darlas de alta y de baja en cada render.
  const onFinalResultRef = useRef(onFinalResult);
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onFinalResultRef.current = onFinalResult;
    onErrorRef.current = onError;
  });

  useSpeechRecognitionEvent('start', () => {
    setStatus('listening');
    setInterimText('');
  });

  useSpeechRecognitionEvent('end', () => {
    setStatus('idle');
    setInterimText('');
  });

  useSpeechRecognitionEvent('result', (event) => {
    const transcript = event.results[0]?.transcript?.trim();
    if (!transcript) return;
    if (event.isFinal) {
      setInterimText('');
      onFinalResultRef.current(transcript);
    } else {
      setInterimText(transcript);
    }
  });

  useSpeechRecognitionEvent('error', (event) => {
    setStatus('idle');
    setInterimText('');
    const message = describeDictationError(event.error);
    if (message) onErrorRef.current?.(message);
  });

  // Si la pantalla se cierra con el dictado en marcha, se corta al salir.
  useEffect(() => {
    return () => abortDictation();
  }, []);

  const start = useCallback(async () => {
    if (!isDictationAvailable()) {
      onErrorRef.current?.('El reconocimiento de voz no está disponible en este dispositivo.');
      return;
    }
    const permission = await ensureDictationPermission();
    if (!permission.granted) {
      onErrorRef.current?.(permission.message ?? 'Permiso denegado.');
      return;
    }
    startDictation();
  }, []);

  const toggle = useCallback(() => {
    if (status === 'listening') {
      stopDictation();
    } else {
      void start();
    }
  }, [status, start]);

  return { status, interimText, toggle };
}
