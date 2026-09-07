import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';

import { createVisit, listVisitSummaries } from '@/data/repositories/visits';
import { formatLongDate } from '@/domain/dates';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { DataGate } from '@/ui/components/DataGate';
import { Screen } from '@/ui/components/Screen';
import { AppText } from '@/ui/components/Text';
import {
  VisitForm,
  composeVisitedAt,
  visitValuesFrom,
  type VisitFormValues,
} from '@/ui/components/VisitForm';
import { notify } from '@/ui/confirm';
import { spacing } from '@/ui/theme';

function NewVisitScreen({ projectId }: { projectId: string }) {
  const router = useRouter();
  const { mutate } = useDatabase();
  const now = useMemo(() => new Date(), []);
  const { data: visits } = useQuery((driver) => listVisitSummaries(driver, projectId), [projectId]);

  const suggestedName = useMemo(() => {
    const count = (visits?.length ?? 0) + 1;
    return `Visita ${String(count).padStart(2, '0')}`;
  }, [visits]);

  const [values, setValues] = useState<VisitFormValues>(() => ({
    ...visitValuesFrom(now.toISOString()),
    name: '',
    attendees: '',
    notes: '',
  }));
  const [saving, setSaving] = useState(false);

  const create = async () => {
    setSaving(true);
    try {
      const visit = await mutate((driver) =>
        createVisit(driver, {
          projectId,
          name: values.name.trim() || suggestedName,
          visitedAt: composeVisitedAt(values, now),
          attendees: values.attendees,
          generalNotes: values.notes,
          status: 'draft',
        })
      );
      router.replace(`/proyectos/${projectId}/visita/${visit.id}`);
    } catch (caught) {
      notify(
        'No se ha podido crear la visita',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      footer={
        <Button
          label="Empezar visita"
          size="large"
          loading={saving}
          onPress={create}
          testID="empezar-visita"
        />
      }>
      <Card>
        <AppText variant="label" muted>
          FECHA PROPUESTA
        </AppText>
        <AppText variant="subheading" style={styles.today}>
          {formatLongDate(now.toISOString())}
        </AppText>
        <AppText variant="caption" muted>
          Puedes cambiarla si estás registrando una visita anterior.
        </AppText>
      </Card>

      <VisitForm
        values={values}
        onChange={setValues}
        namePlaceholder={suggestedName}
        nameHint={`Si lo dejas vacío se usará «${suggestedName}».`}
      />
    </Screen>
  );
}

export default function NewVisitRoute() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();

  return (
    <DataGate>
      <NewVisitScreen projectId={String(projectId)} />
    </DataGate>
  );
}

const styles = StyleSheet.create({
  today: { marginTop: spacing.xs, marginBottom: spacing.xs },
});
