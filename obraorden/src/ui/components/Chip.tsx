import React from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '../theme';
import { AppText } from './Text';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  color?: { text: string; background: string };
  compact?: boolean;
  style?: ViewStyle;
  testID?: string;
}

/** Etiqueta compacta; si recibe `onPress` funciona como filtro seleccionable. */
export function Chip({ label, selected, onPress, color, compact, style, testID }: ChipProps) {
  const background = selected ? colors.primary : (color?.background ?? colors.surfaceMuted);
  const textColor = selected ? colors.textInverse : (color?.text ?? colors.textMuted);

  const content = (
    <AppText variant={compact ? 'micro' : 'caption'} color={textColor} style={styles.label}>
      {label}
    </AppText>
  );

  if (!onPress) {
    return (
      <View style={[styles.chip, compact && styles.compact, { backgroundColor: background }, style]}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: Boolean(selected) }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        styles.pressable,
        compact && styles.compact,
        { backgroundColor: background },
        pressed && styles.pressed,
        style,
      ]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  pressable: { minHeight: 36, justifyContent: 'center' },
  compact: { paddingVertical: 3, paddingHorizontal: spacing.sm },
  label: { fontWeight: '600' },
  pressed: { opacity: 0.7 },
});
