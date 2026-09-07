import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { colors, radius } from '../theme';
import { AppText } from './Text';

export interface HtmlPreviewProps {
  html: string;
  height?: number;
}

/**
 * Vista previa del informe con el mismo HTML que se convierte en PDF.
 *
 * En web `react-native-webview` no está disponible, así que se muestra un
 * aviso en lugar de romper la pantalla.
 */
export function HtmlPreview({ html, height = 420 }: HtmlPreviewProps) {
  if (Platform.OS === 'web') {
    return (
      <View style={[styles.frame, styles.fallback, { height }]}>
        <AppText variant="caption" muted style={styles.fallbackText}>
          La vista previa incrustada solo está disponible en el móvil. Genera el informe para abrirlo
          en el visor de PDF del navegador.
        </AppText>
      </View>
    );
  }

  return (
    <View style={[styles.frame, { height }]}>
      <WebView
        originWhitelist={['*']}
        source={{ html }}
        style={styles.webview}
        scalesPageToFit
        accessibilityLabel="Vista previa del informe"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  webview: { flex: 1, backgroundColor: colors.surface },
  fallback: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  fallbackText: { textAlign: 'center' },
});
