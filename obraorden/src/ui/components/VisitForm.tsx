import React from 'react';
import { StyleSheet, View } from 'react-native';

import { formatTime, fromDateKey, toDateKey } from '@/domain/dates';

import { spacing } from '../theme';
import { DateField } from './DateField';
import { DictationField } from './DictationField';
import { Field } from './Field';

export interface VisitFormValues {
  /** Fecha en formato `YYYY-MM-DD`. */
  dateKey: string;
  /** Hora en formato `HH:MM`. */
  time: string;
  name: string;
  attendees: string;
  notes: string;
}

export function visitValuesFrom(visitedAt: string): Pick<VisitFormValues, 'dateKey' | 'time'> {
  const date = new Date(visitedAt);
  const safe = Number.isNaN(date.getTime()) ? new Date() : date;
  return { dateKey: toDateKey(safe), time: formatTime(safe.toISOString()) };
}

/** Combina la fecha elegida con la hora escrita. Si la hora no es válida, la mantiene. */
export function composeVisitedAt(values: VisitFormValues, fallback = new Date()): string {
  const base = fromDateKey(values.dateKey) ?? fallback;
  const match = /^(\d{1,2}):(\d{2})$/.exec(values.time.trim());
  if (match) {
    const hours = Math.min(23, Number(match[1]));
    const minutes = Math.min(59, Number(match[2]));
    base.setHours(hours, minutes, 0, 0);
  } else {
    base.setHours(fallback.getHours(), fallback.getMinutes(), 0, 0);
  }
  return base.toISOString();
}

export interface VisitFormProps {
  values: VisitFormValues;
  onChange: (values: VisitFormValues) => void;
  namePlaceholder: string;
  nameHint?: string;
}

export function VisitForm({ values, onChange, namePlaceholder, nameHint }: VisitFormProps) {
  const set = <K extends keyof VisitFormValues>(key: K, value: VisitFormValues[K]) =>
    onChange({ ...values, [key]: value });

  return (
    <View style={styles.form}>
      <DateField
        label="Fecha de la visita"
        value={values.dateKey}
        onChange={(value) => set('dateKey', value ?? values.dateKey)}
      />
      <Field
        label="Hora"
        value={values.time}
        onChangeText={(text) => set('time', text)}
        placeholder="09:30"
        keyboardType="numbers-and-punctuation"
        maxLength={5}
        hint="Formato 24 h."
      />
      <Field
        label="Nombre de la visita"
        value={values.name}
        onChangeText={(text) => set('name', text)}
        placeholder={namePlaceholder}
        hint={nameHint}
      />
      <Field
        label="Asistentes"
        value={values.attendees}
        onChangeText={(text) => set('attendees', text)}
        placeholder="Dirección facultativa, jefe de obra…"
      />
      <DictationField
        label="Condiciones o notas generales"
        value={values.notes}
        onChangeText={(text) => set('notes', text)}
        placeholder="Tiempo, accesos, avance de los trabajos…"
        testID="campo-notas-visita"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { marginTop: spacing.md },
});
