import React from 'react';
import { StyleSheet, Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { colors, typography } from '../theme';

type Variant = keyof typeof typography;

export interface AppTextProps extends RNTextProps {
  variant?: Variant;
  muted?: boolean;
  color?: string;
}

/**
 * Texto de la aplicación. Respeta el tamaño de letra del sistema (no se fija
 * `allowFontScaling={false}` en ningún sitio) para mantener la accesibilidad.
 */
export function AppText({ variant = 'body', muted, color, style, ...rest }: AppTextProps) {
  return (
    <RNText
      {...rest}
      style={[
        styles.base,
        typography[variant],
        muted && styles.muted,
        color ? { color } : null,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: { color: colors.text },
  muted: { color: colors.textMuted },
});
