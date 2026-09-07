import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { listVisitSummaries, createVisit } from '@/data/repositories/visits';
import { formatLongDate, formatTime, toDateKey, fromDateKey } from '@/domain/dates';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { DataGate } from '@/ui/components/DataGate';
import { DateField } from '@/ui/components/DateField';
import { Field } from '@/ui/components/Field';
import { Screen } from '@/ui/components/Screen';
import { AppText } from '@/ui/components/Text';
import { notify } from '@/ui/confirm';
import { spacing } from '@/ui/theme';

/** Combina la fecha elegida con la hora actual (o la introducida). */
function composeVisitedAt(dateKey: string, time: string): string {
  const base = fromDateKey(dateKey) ?? new Date();
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (match) {
    base.setHours(Number(match[1]), Number(match[2]), 0, 0);
  }
  return base.toISOString();
}

function NewVisitScreen({ projectId }: { projectId: string }) {
  const router = useRouter();
  const { mutate } = useDatabase();
  const now = useMemo(() => new Date(), []);
  const { data: visits } = useQuery((driver) => listVisitSummaries(driver, projectId), [projectId]);

  const suggestedName = useMemo(() => {
    const count = (visits?.length ?? 0) + 1;
    return `Visita ${String(count).padStart(2, '0')}`;
  }, [visits]);

  const [dateKey, setDateKey] = useState(toDateKey(now));
  const [time, setTime] = useState(formatTime(now.toISOString()));
  const [name, setName] = useState('');
  const [attendees, setAttendees] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const create = async () => {
    setSaving(true);
    try {
      const visit = await mutate((driver) =>
        createVisit(driver, {
          projectId,
          name: name.trim() || suggestedName,
          visitedAt: composeVisitedAt(dateKey, time),
          attendees,
          generalNotes: notes,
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

      <View style={styles.form}>
        <DateField label="Fecha de la visita" value={dateKey} onChange={(value) => setDateKey(value ?? toDateKey(now))} />
        <Field
          label="Hora"
          value={time}
          onChangeText={setTime}
          placeholder="09:30"
          keyboardType="numbers-and-punctuation"
          maxLength={5}
          hint="Formato 24 h."
        />
        <Field
          label="Nombre de la visita"
          value={name}
          onChangeText={setName}
          placeholder={suggestedName}
          hint={`Si lo dejas vacío se usará «${suggestedName}».`}
        />
        <Field
          label="Asistentes"
          value={attendees}
          onChangeText={setAttendees}
          placeholder="Dirección facultativa, jefe de obra…"
        />
        <Field
          label="Condiciones o notas generales"
          value={notes}
          onChangeText={setNotes}
          placeholder="Tiempo, accesos, avance de los trabajos…"
          multiline
          hint="Puedes dictar el texto con el micrófono del teclado de iOS."
        />
      </View>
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
  form: { marginTop: spacing.md },
});
