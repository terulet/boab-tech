import {
  DICTATION_LOCALE,
  abortDictation,
  describeDictationError,
  ensureDictationPermission,
  isDictationAvailable,
  startDictation,
  stopDictation,
} from './voiceDictation';

const mockStart = jest.fn();
const mockStop = jest.fn();
const mockAbort = jest.fn();
const mockRequestPermissionsAsync = jest.fn();
const mockIsRecognitionAvailable = jest.fn();

jest.mock('expo-speech-recognition', () => ({
  ExpoSpeechRecognitionModule: {
    start: (...args: unknown[]) => mockStart(...args),
    stop: (...args: unknown[]) => mockStop(...args),
    abort: (...args: unknown[]) => mockAbort(...args),
    requestPermissionsAsync: (...args: unknown[]) => mockRequestPermissionsAsync(...args),
    isRecognitionAvailable: (...args: unknown[]) => mockIsRecognitionAvailable(...args),
  },
}));

describe('describeDictationError', () => {
  beforeEach(() => {
    mockRequestPermissionsAsync.mockReset();
    mockIsRecognitionAvailable.mockReset();
    mockStart.mockReset();
    mockStop.mockReset();
    mockAbort.mockReset();
  });

  test('no avisa cuando el propio usuario para el dictado', () => {
    expect(describeDictationError('aborted')).toBeNull();
  });

  test('traduce los códigos de permiso a un aviso con «Ajustes»', () => {
    expect(describeDictationError('not-allowed')).toContain('Ajustes');
    expect(describeDictationError('service-not-allowed')).toContain('Ajustes');
  });

  test('traduce el resto de códigos conocidos a un mensaje no vacío', () => {
    const codes = [
      'no-speech',
      'speech-timeout',
      'network',
      'language-not-supported',
      'audio-capture',
      'busy',
      'client',
      'bad-grammar',
      'interrupted',
      'unknown',
    ] as const;
    for (const code of codes) {
      expect(describeDictationError(code)).toEqual(expect.any(String));
      expect(describeDictationError(code)?.length).toBeGreaterThan(0);
    }
  });
});

describe('permiso de dictado', () => {
  beforeEach(() => {
    mockRequestPermissionsAsync.mockReset();
  });

  test('concedido: devuelve granted y no incluye mensaje', async () => {
    mockRequestPermissionsAsync.mockResolvedValue({ granted: true, canAskAgain: true });
    const result = await ensureDictationPermission();
    expect(result).toEqual({ granted: true, canAskAgain: true });
  });

  test('denegado: explica dónde activarlo en Ajustes', async () => {
    mockRequestPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: false });
    const result = await ensureDictationPermission();
    expect(result.granted).toBe(false);
    expect(result.message).toContain('Ajustes');
  });

  test('si el módulo nativo falla, no se propaga el error', async () => {
    mockRequestPermissionsAsync.mockRejectedValue(new Error('sin módulo nativo'));
    const result = await ensureDictationPermission();
    expect(result.granted).toBe(false);
    expect(result.message).toBeTruthy();
  });
});

describe('disponibilidad', () => {
  beforeEach(() => {
    mockIsRecognitionAvailable.mockReset();
  });

  test('refleja lo que diga el módulo nativo', () => {
    mockIsRecognitionAvailable.mockReturnValue(true);
    expect(isDictationAvailable()).toBe(true);
    mockIsRecognitionAvailable.mockReturnValue(false);
    expect(isDictationAvailable()).toBe(false);
  });

  test('si el módulo nativo lanza, se trata como no disponible', () => {
    mockIsRecognitionAvailable.mockImplementation(() => {
      throw new Error('no soportado');
    });
    expect(isDictationAvailable()).toBe(false);
  });
});

describe('arrancar, parar y abortar', () => {
  beforeEach(() => {
    mockStart.mockReset();
    mockStop.mockReset();
    mockAbort.mockReset();
  });

  test('startDictation pide castellano, resultados parciales y modo continuo', () => {
    startDictation();
    expect(mockStart).toHaveBeenCalledWith({
      lang: DICTATION_LOCALE,
      interimResults: true,
      continuous: true,
    });
  });

  test('stopDictation y abortDictation llaman al módulo nativo', () => {
    stopDictation();
    abortDictation();
    expect(mockStop).toHaveBeenCalledTimes(1);
    expect(mockAbort).toHaveBeenCalledTimes(1);
  });
});
