 
// Silencia avisos ruidosos que no aportan información en las pruebas.
jest.mock('expo-crypto', () => ({
  randomUUID: () => {
    const hex = (n: number) =>
      Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    return `${hex(8)}-${hex(4)}-4${hex(3)}-a${hex(3)}-${hex(12)}`;
  },
}));

// `expo-speech-recognition` es un módulo nativo de verdad: bajo Jest no hay
// ningún dispositivo detrás, así que sin este mock cualquier pantalla que
// use `DictationField` fallaría al cargar con «Cannot find native module».
// Por defecto se comporta como si el reconocimiento no estuviera disponible
// (inofensivo para las pruebas que no dictan nada); los archivos que sí
// prueban el dictado sustituyen este mock por uno propio con `jest.fn()`.
jest.mock('expo-speech-recognition', () => ({
  ExpoSpeechRecognitionModule: {
    start: jest.fn(),
    stop: jest.fn(),
    abort: jest.fn(),
    requestPermissionsAsync: jest.fn(async () => ({ granted: false, canAskAgain: false })),
    isRecognitionAvailable: jest.fn(() => false),
  },
  useSpeechRecognitionEvent: () => {},
}));
