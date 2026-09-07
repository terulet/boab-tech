import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { HIT_SIZE, colors, radius, spacing } from '../theme';
import { AppText } from './Text';

export interface FieldProps extends TextInputProps {
  label: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
  containerStyle?: ViewStyle;
  /** Valores ya usados en el proyecto que se ofrecen como atajo. */
  suggestions?: string[];
  onSelectSuggestion?: (value: string) => void;
}

export function Field({
  label,
  hint,
  error,
  required,
  containerStyle,
  suggestions,
  onSelectSuggestion,
  style,
  ...rest
}: FieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      <AppText variant="label" muted style={styles.label}>
        {label}
        {required ? ' *' : ''}
      </AppText>
      <TextInput
        {...rest}
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        onFocus={(event) => {
          setFocused(true);
          rest.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          rest.onBlur?.(event);
        }}
        style={[
          styles.input,
          rest.multiline && styles.multiline,
          focused && styles.inputFocused,
          error ? styles.inputError : null,
          style,
        ]}
      />
      {suggestions && suggestions.length > 0 && onSelectSuggestion ? (
        <View style={styles.suggestions}>
          {suggestions.slice(0, 8).map((suggestion) => (
            <Pressable
              key={suggestion}
              accessibilityRole="button"
              accessibilityLabel={`Usar ${suggestion}`}
              onPress={() => onSelectSuggestion(suggestion)}
              style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}>
              <AppText variant="caption">{suggestion}</AppText>
            </Pressable>
          ))}
        </View>
      ) : null}
      {error ? (
        <AppText variant="caption" color={colors.danger} style={styles.helper}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" muted style={styles.helper}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.lg },
  label: { marginBottom: spacing.xs, textTransform: 'uppercase' },
  input: {
    minHeight: HIT_SIZE,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16,
    color: colors.text,
  },
  multiline: { minHeight: 110, textAlignVertical: 'top', paddingTop: spacing.md },
  inputFocused: { borderColor: colors.action },
  inputError: { borderColor: colors.danger },
  helper: { marginTop: spacing.xs },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    minHeight: 36,
    justifyContent: 'center',
  },
  chipPressed: { backgroundColor: colors.border },
});
