import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatDateKey, fromDateKey, monthLabel, toDateKey } from '@/domain/dates';

import { HIT_SIZE, colors, radius, spacing } from '../theme';
import { Chip } from './Chip';
import { AppText } from './Text';

export interface DateFieldProps {
  label: string;
  /** Fecha en formato `YYYY-MM-DD` o `null`. */
  value: string | null;
  onChange: (value: string | null) => void;
  hint?: string;
  optional?: boolean;
  testID?: string;
}

const WEEKDAY_INITIALS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Devuelve la rejilla del mes empezando en lunes, con huecos `null`. */
export function buildMonthGrid(month: Date): (Date | null)[] {
  const first = startOfMonth(month);
  const offset = (first.getDay() + 6) % 7; // 0 = lunes
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(month.getFullYear(), month.getMonth(), day));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/**
 * Selector de fecha propio: atajos frecuentes y un calendario mensual.
 * Evita una dependencia nativa adicional y funciona igual en iOS y en web.
 */
export function DateField({ label, value, onChange, hint, optional, testID }: DateFieldProps) {
  const today = useMemo(() => new Date(), []);
  const selected = fromDateKey(value);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => startOfMonth(selected ?? today));

  const grid = useMemo(() => buildMonthGrid(month), [month]);
  const selectedKey = value ?? '';

  const shortcuts: { label: string; days: number }[] = [
    { label: 'Hoy', days: 0 },
    { label: 'Mañana', days: 1 },
    { label: 'En 7 días', days: 7 },
    { label: 'En 15 días', days: 15 },
  ];

  return (
    <View style={styles.container} testID={testID}>
      <AppText variant="label" muted style={styles.label}>
        {label.toUpperCase()}
        {optional ? ' (OPCIONAL)' : ''}
      </AppText>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatDateKey(value) : 'sin fecha'}`}
        accessibilityHint="Abre el calendario"
        onPress={() => setOpen((current) => !current)}
        style={({ pressed }) => [styles.value, pressed && styles.pressed]}>
        <AppText color={value ? colors.text : colors.textMuted}>
          {value ? formatDateKey(value) : 'Sin fecha límite'}
        </AppText>
        <AppText variant="caption" color={colors.action}>
          {open ? 'Cerrar' : 'Elegir'}
        </AppText>
      </Pressable>

      {open ? (
        <View style={styles.panel}>
          <View style={styles.shortcuts}>
            {shortcuts.map((shortcut) => (
              <Chip
                key={shortcut.label}
                label={shortcut.label}
                onPress={() => onChange(toDateKey(addDays(today, shortcut.days)))}
              />
            ))}
            {value ? (
              <Chip
                label="Quitar"
                color={{ text: colors.danger, background: colors.dangerSoft }}
                onPress={() => onChange(null)}
              />
            ) : null}
          </View>

          <View style={styles.monthBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mes anterior"
              onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
              style={styles.monthButton}>
              <AppText variant="subheading">‹</AppText>
            </Pressable>
            <AppText variant="subheading">
              {monthLabel(month.getMonth())} {month.getFullYear()}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mes siguiente"
              onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
              style={styles.monthButton}>
              <AppText variant="subheading">›</AppText>
            </Pressable>
          </View>

          <View style={styles.weekdays}>
            {WEEKDAY_INITIALS.map((initial, index) => (
              <AppText key={`${initial}-${index}`} variant="micro" muted style={styles.weekday}>
                {initial}
              </AppText>
            ))}
          </View>

          <View style={styles.grid}>
            {grid.map((date, index) => {
              if (!date) return <View key={`empty-${index}`} style={styles.day} />;
              const key = toDateKey(date);
              const isSelected = key === selectedKey;
              const isToday = key === toDateKey(today);
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={formatDateKey(key)}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => {
                    onChange(key);
                    setOpen(false);
                  }}
                  style={({ pressed }) => [
                    styles.day,
                    isToday && styles.dayToday,
                    isSelected && styles.daySelected,
                    pressed && styles.pressed,
                  ]}>
                  <AppText color={isSelected ? colors.textInverse : colors.text}>
                    {date.getDate()}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      {hint ? (
        <AppText variant="caption" muted style={styles.hint}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.lg },
  label: { marginBottom: spacing.xs },
  value: {
    minHeight: HIT_SIZE,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pressed: { opacity: 0.75 },
  panel: {
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  shortcuts: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  monthBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  monthButton: {
    width: HIT_SIZE,
    height: HIT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
  },
  weekdays: { flexDirection: 'row', marginTop: spacing.sm },
  weekday: { flex: 1, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  day: {
    width: `${100 / 7}%`,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  dayToday: { borderWidth: 1, borderColor: colors.borderStrong },
  daySelected: { backgroundColor: colors.action },
  hint: { marginTop: spacing.xs },
});
