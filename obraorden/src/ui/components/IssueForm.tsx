import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { suggestFromText } from '@/domain/ai/localRules';
import type { IssueSuggestions } from '@/domain/ai/types';
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  categoryOptions,
  priorityOptions,
  statusOptions,
} from '@/domain/catalogs';
import { formatDateKey } from '@/domain/dates';
import type { Issue, IssueCategory, IssuePriority, IssueStatus } from '@/domain/types';

import { colors, priorityColor, spacing, statusColor } from '../theme';
import { Button } from './Button';
import { Chip } from './Chip';
import { DateField } from './DateField';
import { Field } from './Field';
import { OptionGroup } from './OptionGroup';
import { AppText } from './Text';

export interface IssueFormValues {
  title: string;
  description: string;
  floor: string;
  area: string;
  category: IssueCategory;
  priority: IssuePriority;
  assignee: string;
  dueDate: string | null;
  status: IssueStatus;
  internalNote: string;
}

export interface Vocabulary {
  floors: string[];
  areas: string[];
  assignees: string[];
}

export function emptyIssueValues(): IssueFormValues {
  return {
    title: '',
    description: '',
    floor: '',
    area: '',
    category: 'otros',
    priority: 'medium',
    assignee: '',
    dueDate: null,
    status: 'open',
    internalNote: '',
  };
}

export function issueToValues(issue: Issue): IssueFormValues {
  return {
    title: issue.title,
    description: issue.description ?? '',
    floor: issue.floor ?? '',
    area: issue.area ?? '',
    category: issue.category,
    priority: issue.priority,
    assignee: issue.assignee ?? '',
    dueDate: issue.dueDate,
    status: issue.status,
    internalNote: issue.internalNote ?? '',
  };
}

export interface IssueFormProps {
  values: IssueFormValues;
  onChange: (values: IssueFormValues) => void;
  vocabulary: Vocabulary;
  titleError?: string | null;
  /** Sección de fotografías, distinta al crear y al editar. */
  photosSection?: React.ReactNode;
}

/** Chips con las sugerencias locales que el usuario puede aceptar o ignorar. */
function SuggestionRow({
  suggestions,
  onApply,
  onDismiss,
}: {
  suggestions: IssueSuggestions;
  onApply: (key: keyof IssueSuggestions) => void;
  onDismiss: () => void;
}) {
  const entries = Object.entries(suggestions) as [
    keyof IssueSuggestions,
    { value: string; reason: string },
  ][];

  if (entries.length === 0) {
    return (
      <View style={styles.suggestionBox}>
        <AppText variant="caption" muted>
          No se ha detectado ningún dato en el texto. Rellena los campos manualmente.
        </AppText>
      </View>
    );
  }

  const labels: Record<string, string> = {
    title: 'Título',
    floor: 'Planta',
    area: 'Zona',
    category: 'Categoría',
    priority: 'Prioridad',
    assignee: 'Responsable',
    dueDate: 'Fecha límite',
  };

  /** Muestra el texto en castellano en lugar del valor interno. */
  const displayValue = (key: keyof IssueSuggestions, value: string): string => {
    if (key === 'dueDate') return formatDateKey(value);
    if (key === 'category') return CATEGORY_LABELS[value as IssueCategory] ?? value;
    if (key === 'priority') return PRIORITY_LABELS[value as IssuePriority] ?? value;
    return value;
  };

  return (
    <View style={styles.suggestionBox}>
      <AppText variant="caption" muted style={styles.suggestionIntro}>
        Sugerencias obtenidas del texto con reglas locales, sin enviar nada fuera del dispositivo.
        Confirma las que quieras aplicar.
      </AppText>
      <View style={styles.suggestionChips}>
        {entries.map(([key, suggestion]) => (
          <Chip
            key={key}
            label={`${labels[key] ?? key}: ${displayValue(key, suggestion.value)}`}
            color={{ text: colors.action, background: colors.actionSoft }}
            onPress={() => onApply(key)}
          />
        ))}
        <Chip label="Descartar" onPress={onDismiss} />
      </View>
    </View>
  );
}

export function IssueForm({
  values,
  onChange,
  vocabulary,
  titleError,
  photosSection,
}: IssueFormProps) {
  const [suggestions, setSuggestions] = useState<IssueSuggestions | null>(null);

  const set = <K extends keyof IssueFormValues>(key: K, value: IssueFormValues[K]) =>
    onChange({ ...values, [key]: value });

  const runSuggestions = () => {
    const text = [values.title, values.description].filter(Boolean).join('. ');
    setSuggestions(
      suggestFromText({
        text,
        knownFloors: vocabulary.floors,
        knownAreas: vocabulary.areas,
        knownAssignees: vocabulary.assignees,
      })
    );
  };

  const applySuggestion = (key: keyof IssueSuggestions) => {
    const suggestion = suggestions?.[key];
    if (!suggestion) return;
    const next = { ...values };
    switch (key) {
      case 'title':
        next.title = suggestion.value as string;
        break;
      case 'floor':
        next.floor = suggestion.value as string;
        break;
      case 'area':
        next.area = suggestion.value as string;
        break;
      case 'assignee':
        next.assignee = suggestion.value as string;
        break;
      case 'category':
        next.category = suggestion.value as IssueCategory;
        break;
      case 'priority':
        next.priority = suggestion.value as IssuePriority;
        break;
      case 'dueDate':
        next.dueDate = suggestion.value as string;
        break;
    }
    onChange(next);
  };

  return (
    <View>
      <Field
        label="Título"
        required
        value={values.title}
        onChangeText={(text) => set('title', text)}
        placeholder="Fisura en el forjado del salón"
        error={titleError}
        testID="campo-titulo-incidencia"
      />

      <Field
        label="Descripción"
        value={values.description}
        onChangeText={(text) => set('description', text)}
        placeholder="Describe lo observado"
        multiline
        hint="Puedes dictar el texto con el micrófono del teclado de iOS."
        testID="campo-descripcion-incidencia"
      />

      <Button
        label="Proponer datos a partir del texto"
        variant="ghost"
        onPress={runSuggestions}
        accessibilityHint="Analiza el título y la descripción con reglas locales y propone valores editables"
      />

      {suggestions ? (
        <SuggestionRow
          suggestions={suggestions}
          onApply={applySuggestion}
          onDismiss={() => setSuggestions(null)}
        />
      ) : null}

      {photosSection}

      <Field
        label="Planta"
        value={values.floor}
        onChangeText={(text) => set('floor', text)}
        placeholder="Planta baja, Planta 1, Cubierta…"
        suggestions={vocabulary.floors}
        onSelectSuggestion={(value) => set('floor', value)}
      />

      <Field
        label="Zona o estancia"
        value={values.area}
        onChangeText={(text) => set('area', text)}
        placeholder="Cocina, Salón, Escalera…"
        suggestions={vocabulary.areas}
        onSelectSuggestion={(value) => set('area', value)}
      />

      <OptionGroup
        label="Categoría"
        options={categoryOptions}
        value={values.category}
        onChange={(value) => set('category', value)}
        testID="categoria"
      />

      <OptionGroup
        label="Prioridad"
        options={priorityOptions.map((option) => ({
          ...option,
          color: priorityColor[option.value],
        }))}
        value={values.priority}
        onChange={(value) => set('priority', value)}
        testID="prioridad"
      />

      <Field
        label="Responsable"
        value={values.assignee}
        onChangeText={(text) => set('assignee', text)}
        placeholder="Constructora, electricista, cliente…"
        suggestions={vocabulary.assignees}
        onSelectSuggestion={(value) => set('assignee', value)}
      />

      <DateField
        label="Fecha límite"
        optional
        value={values.dueDate}
        onChange={(value) => set('dueDate', value)}
      />

      <OptionGroup
        label="Estado"
        options={statusOptions.map((option) => ({ ...option, color: statusColor[option.value] }))}
        value={values.status}
        onChange={(value) => set('status', value)}
        testID="estado"
      />

      <Field
        label="Nota interna"
        value={values.internalNote}
        onChangeText={(text) => set('internalNote', text)}
        placeholder="Solo para ti"
        multiline
        hint="No se incluye en el informe salvo que lo actives al generarlo."
      />
    </View>
  );
}

const styles = StyleSheet.create({
  suggestionBox: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  suggestionIntro: { marginBottom: spacing.sm },
  suggestionChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
