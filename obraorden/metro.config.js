// Configuración de Metro: https://docs.expo.dev/guides/customizing-metro/
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// `expo-sqlite` usa wa-sqlite en web y necesita que el `.wasm` se trate como
// asset. Sin esto el bundle de web no resuelve el módulo.
if (!config.resolver.assetExts.includes('wasm')) {
  config.resolver.assetExts.push('wasm');
}

// Cabeceras necesarias para que el worker de wa-sqlite pueda usar
// SharedArrayBuffer durante el desarrollo en el navegador.
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => (req, res, next) => {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    return middleware(req, res, next);
  },
};

module.exports = config;
