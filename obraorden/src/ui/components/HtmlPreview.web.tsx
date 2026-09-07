import React from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius } from '../theme';

export interface HtmlPreviewProps {
  html: string;
  height?: number;
}

/**
 * Vista previa en navegador: se usa un `iframe` porque `react-native-webview`
 * no está disponible en web. El HTML es el mismo que se convierte en PDF.
 */
export function HtmlPreview({ html, height = 420 }: HtmlPreviewProps) {
  return (
    <View style={[styles.frame, { height }]}>
      {React.createElement('iframe', {
        srcDoc: html,
        title: 'Vista previa del informe',
        style: { width: '100%', height: '100%', border: 'none', background: colors.surface },
      })}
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
});
