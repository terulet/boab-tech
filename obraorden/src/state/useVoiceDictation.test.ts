import { act, renderHook } from '@testing-library/react-native';

import { useVoiceDictation } from './useVoiceDictation';

const mockIsDictationAvailable = jest.fn();
const mockEnsureDictationPermission = jest.fn();
const mockStartDictation = jest.fn();
const mockStopDictation = jest.fn();
const mockAbortDictation = jest.fn();

jest.mock('@/files/voiceDictation', () => {
  const actual = jest.requireActual('@/files/voiceDictation');
  return {
    describeDictationError: actual.describeDictationError,
    isDictationAvailable: (...args: unknown[]) => mockIsDictationAvailable(...args),
    ensureDictationPermission: (...args: unknown[]) => mockEnsureDictationPermission(...args),
    startDictation: (...args: unknown[]) => mockStartDictation(...args),
    stopDictation: (...args: unknown[]) => mockStopDictation(...args),
    abortDictation: (...args: unknown[]) => mockAbortDictation(...args),
  };
});

type NativeEventHandler = (event?: unknown) => void;
// Nombre con el prefijo `mock` a propósito: Jest exige que cualquier
// variable externa usada dentro de una factoría de `jest.mock()` se llame
// así, o directamente la rechaza al compilar la prueba.
const mockHandlers: Record<string, NativeEventHandler> = {};

function emit(name: string, event?: unknown) {
  mockHandlers[name]?.(event);
}

// Registro directo, sin pasar por un efecto: así el mock no depende de
// cuándo React decide vaciar la cola de efectos pasivos, y cada render dejará
// enganchada la versión más reciente del manejador antes de que la prueba
// pueda disparar un evento con `emit`.
jest.mock('expo-speech-recognition', () => ({
  useSpeechRecognitionEvent: (name: string, handler: NativeEventHandler) => {
    mockHandlers[name] = handler;
  },
}));

describe('useVoiceDictation', () => {
  beforeEach(() => {
    mockIsDictationAvailable.mockReset().mockReturnValue(true);
    mockEnsureDictationPermission.mockReset().mockResolvedValue({ granted: true, canAskAgain: true });
    mockStartDictation.mockReset();
    mockStopDictation.mockReset();
    mockAbortDictation.mockReset();
    for (const key of Object.keys(mockHandlers)) delete mockHandlers[key];
  });

  test('empieza en reposo, sin vista previa', async () => {
    const { result } = await renderHook(() => useVoiceDictation({ onFinalResult: jest.fn() }));
    expect(result.current.status).toBe('idle');
    expect(result.current.interimText).toBe('');
  });

  test('toggle comprueba disponibilidad, pide permiso y arranca', async () => {
    const { result } = await renderHook(() => useVoiceDictation({ onFinalResult: jest.fn() }));

    await act(async () => {
      result.current.toggle();
    });

    expect(mockIsDictationAvailable).toHaveBeenCalled();
    expect(mockEnsureDictationPermission).toHaveBeenCalled();
    expect(mockStartDictation).toHaveBeenCalled();
  });

  test('el resultado parcial se ve en interimText y el final se entrega y limpia la vista previa', async () => {
    const onFinalResult = jest.fn();
    const { result } = await renderHook(() => useVoiceDictation({ onFinalResult }));

    await act(async () => {
      result.current.toggle();
    });
    await act(async () => {
      emit('start');
    });
    expect(result.current.status).toBe('listening');

    await act(async () => {
      emit('result', { isFinal: false, results: [{ transcript: 'hola' }] });
    });
    expect(result.current.interimText).toBe('hola');
    expect(onFinalResult).not.toHaveBeenCalled();

    await act(async () => {
      emit('result', { isFinal: true, results: [{ transcript: 'hola mundo' }] });
    });
    expect(onFinalResult).toHaveBeenCalledWith('hola mundo');
    expect(result.current.interimText).toBe('');

    await act(async () => {
      emit('end');
    });
    expect(result.current.status).toBe('idle');
  });

  test('un resultado sin transcripción no se entrega ni deja vista previa vacía', async () => {
    const onFinalResult = jest.fn();
    const { result } = await renderHook(() => useVoiceDictation({ onFinalResult }));
    await act(async () => {
      result.current.toggle();
    });
    await act(async () => {
      emit('start');
    });

    await act(async () => {
      emit('result', { isFinal: true, results: [{ transcript: '   ' }] });
    });
    expect(onFinalResult).not.toHaveBeenCalled();
    expect(result.current.interimText).toBe('');
  });

  test('toggle detiene el dictado si ya estaba escuchando', async () => {
    const { result } = await renderHook(() => useVoiceDictation({ onFinalResult: jest.fn() }));
    await act(async () => {
      result.current.toggle();
    });
    await act(async () => {
      emit('start');
    });

    await act(async () => {
      result.current.toggle();
    });
    expect(mockStopDictation).toHaveBeenCalled();
  });

  test('si el reconocimiento no está disponible, avisa y no llega a pedir permiso', async () => {
    mockIsDictationAvailable.mockReturnValue(false);
    const onError = jest.fn();
    const { result } = await renderHook(() => useVoiceDictation({ onFinalResult: jest.fn(), onError }));

    await act(async () => {
      result.current.toggle();
    });

    expect(mockEnsureDictationPermission).not.toHaveBeenCalled();
    expect(mockStartDictation).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(expect.stringContaining('no está disponible'));
  });

  test('si se deniega el permiso, avisa con el motivo y no arranca', async () => {
    mockEnsureDictationPermission.mockResolvedValue({
      granted: false,
      canAskAgain: false,
      message: 'Permiso denegado de verdad',
    });
    const onError = jest.fn();
    const { result } = await renderHook(() => useVoiceDictation({ onFinalResult: jest.fn(), onError }));

    await act(async () => {
      result.current.toggle();
    });

    expect(mockStartDictation).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith('Permiso denegado de verdad');
  });

  test('un error de "sin voz" pasa a reposo y avisa con un mensaje entendible', async () => {
    const onError = jest.fn();
    const { result } = await renderHook(() => useVoiceDictation({ onFinalResult: jest.fn(), onError }));
    await act(async () => {
      result.current.toggle();
    });
    await act(async () => {
      emit('start');
    });

    await act(async () => {
      emit('error', { error: 'no-speech', message: 'no speech detected' });
    });

    expect(result.current.status).toBe('idle');
    expect(onError).toHaveBeenCalledWith(expect.stringContaining('voz'));
  });

  test('si el usuario para el dictado (aborted) no se avisa de ningún error', async () => {
    const onError = jest.fn();
    const { result } = await renderHook(() => useVoiceDictation({ onFinalResult: jest.fn(), onError }));
    await act(async () => {
      result.current.toggle();
    });
    await act(async () => {
      emit('start');
    });

    await act(async () => {
      emit('error', { error: 'aborted', message: 'aborted by user' });
    });

    expect(result.current.status).toBe('idle');
    expect(onError).not.toHaveBeenCalled();
  });

  test('al desmontar con el dictado en marcha, se corta la sesión', async () => {
    const { result, unmount } = await renderHook(() => useVoiceDictation({ onFinalResult: jest.fn() }));
    await act(async () => {
      result.current.toggle();
    });
    await act(async () => {
      emit('start');
    });

    await unmount();

    expect(mockAbortDictation).toHaveBeenCalled();
  });
});
