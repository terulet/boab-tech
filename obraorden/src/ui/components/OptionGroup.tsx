import React from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '../theme';
import { Chip } from './Chip';
import { AppText } from './Text';

export interface Option<T extends string> {
  value: T;
  label: string;
  color?: { text: string; background: string };
}

export interface OptionGroupProps<T extends string> {
  label?: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  testID?: string;
}

/** Selector de una sola opción con botones táctiles grandes. */
export function OptionGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  testID,
}: OptionGroupProps<T>) {
  return (
    <View style={styles.container} testID={testID}>
      {label ? (
        <AppText variant="label" muted style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <View style={styles.options}>
        {options.map((option) => (
          <Chip
            key={option.value}
            testID={`${testID ?? 'option'}-${option.value}`}
            label={option.label}
            color={option.color}
            selected={option.value === value}
            onPress={() => onChange(option.value)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.lg },
  label: { marginBottom: spacing.sm, textTransform: 'uppercase' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
