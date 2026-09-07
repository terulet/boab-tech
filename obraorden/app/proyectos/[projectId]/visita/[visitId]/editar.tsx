import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';

import { getVisit, updateVisit } from '@/data/repositories/visits';
import type { Visit } from '@/domain/types';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { Button } from '@/ui/components/Button';
import { DataGate } from '@/ui/components/DataGate';
import { EmptyState } from '@/ui/components/EmptyState';
import { LoadingState, Screen } from '@/ui/components/Screen';
import {
  VisitForm,
  composeVisitedAt,
  visitValuesFrom,
  type VisitFormValues,
} from '@/ui/components/VisitForm';
import { notify } from '@/ui/confirm';

function VisitEditor({ visit }: { visit: Visit }) {
  const router = useRouter();
  const { mutate } = useDatabase();
  const [values, setValues] = useState<VisitFormValues>(() => ({
    ...visitValuesFrom(visit.visitedAt),
    name: visit.name ?? '',
    attendees: visit.attendees ?? '',
    notes: visit.generalNotes ?? '',
  }));
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await mutate((driver) =>
        updateVisit(driver, visit.id, {
          name: values.name,
          visitedAt: composeVisitedAt(values, new Date(visit.visitedAt)),
          attendees: values.attendees,
          generalNotes: values.notes,
        })
      );
      router.back();
    } catch (caught) {
      notify(
        'No se han podido guardar los cambios',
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
          label="Guardar cambios"
          size="large"
          loading={saving}
          onPress={save}
          testID="guardar-visita"
        />
      }>
      <VisitForm
        values={values}
        onChange={setValues}
        namePlaceholder="Visita de obra"
        nameHint="Si lo dejas vacío aparecerá como «Visita de obra»."
      />
    </Screen>
  );
}

function EditVisitScreen({ visitId }: { visitId: string }) {
  const router = useRouter();
  const { data: visit, loading } = useQuery((driver) => getVisit(driver, visitId), [visitId]);

  if (loading && !visit) {
    return (
      <Screen scroll={false}>
        <LoadingState />
      </Screen>
    );
  }

  if (!visit) {
    return (
      <Screen>
        <EmptyState
          title="Visita no encontrada"
          description="Puede que se haya eliminado desde otra pantalla."
          actionLabel="Volver"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  return <VisitEditor key={visit.id} visit={visit} />;
}

export default function EditVisitRoute() {
  const { visitId } = useLocalSearchParams<{ visitId: string }>();

  return (
    <DataGate>
      <EditVisitScreen visitId={String(visitId)} />
    </DataGate>
  );
}
