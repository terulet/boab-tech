import React from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../theme';
import { Button } from './Button';
import { AppText } from './Text';

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'neutral' | 'error';
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  tone = 'neutral',
}: EmptyStateProps) {
  return (
    <View style={[styles.container, tone === 'error' && styles.error]}>
      <AppText variant="subheading" style={styles.title}>
        {title}
      </AppText>
      <AppText muted style={styles.description}>
        {description}
      </AppText>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="secondary" style={styles.action} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: colors.surface,
    padding: spacing.xl,
    alignItems: 'center',
  },
  error: { borderColor: colors.danger, backgroundColor: colors.dangerSoft, borderStyle: 'solid' },
  title: { textAlign: 'center', marginBottom: spacing.sm },
  description: { textAlign: 'center', lineHeight: 22 },
  action: { marginTop: spacing.lg, alignSelf: 'stretch' },
});
