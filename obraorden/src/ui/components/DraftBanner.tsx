import React from 'react';
import { StyleSheet, View } from 'react-native';

import { formatDateTime } from '@/domain/dates';

import { colors, radius, spacing } from '../theme';
import { Button } from './Button';
import { AppText } from './Text';

export interface DraftBannerProps {
  updatedAt: string;
  onRestore: () => void;
  onDiscard: () => void;
}

/** Aviso de que quedó un borrador sin guardar de una sesión anterior. */
export function DraftBanner({ updatedAt, onRestore, onDiscard }: DraftBannerProps) {
  return (
    <View style={styles.container} accessibilityRole="alert">
      <AppText variant="subheading">Hay un borrador sin guardar</AppText>
      <AppText variant="caption" muted style={styles.detail}>
        Se guardó automáticamente el {formatDateTime(updatedAt)}, probablemente porque la
        aplicación se cerró antes de tiempo.
      </AppText>
      <View style={styles.actions}>
        <Button label="Recuperar" style={styles.action} onPress={onRestore} />
        <Button label="Descartar" variant="secondary" style={styles.action} onPress={onDiscard} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.warning,
    backgroundColor: colors.warningSoft,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  detail: { marginTop: spacing.xs },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  action: { flex: 1 },
});
