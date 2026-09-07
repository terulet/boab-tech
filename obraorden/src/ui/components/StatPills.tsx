import React from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../theme';
import { AppText } from './Text';

export interface Stat {
  label: string;
  value: number | string;
  tone?: 'neutral' | 'action' | 'warning' | 'danger' | 'success';
}

const TONES = {
  neutral: { background: colors.surfaceMuted, text: colors.text },
  action: { background: colors.actionSoft, text: colors.action },
  warning: { background: colors.warningSoft, text: colors.warning },
  danger: { background: colors.dangerSoft, text: colors.danger },
  success: { background: colors.successSoft, text: colors.success },
} as const;

/** Fila de contadores compactos (fotos, incidencias, pendientes…). */
export function StatPills({ stats }: { stats: Stat[] }) {
  return (
    <View style={styles.row}>
      {stats.map((stat) => {
        const tone = TONES[stat.tone ?? 'neutral'];
        return (
          <View
            key={stat.label}
            style={[styles.pill, { backgroundColor: tone.background }]}
            accessibilityLabel={`${stat.value} ${stat.label}`}>
            <AppText variant="heading" color={tone.text}>
              {stat.value}
            </AppText>
            <AppText variant="micro" color={tone.text} style={styles.label}>
              {stat.label.toUpperCase()}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: {
    flexGrow: 1,
    minWidth: 84,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  label: { marginTop: 2 },
});
