import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { createIssue, listProjectVocabulary } from '@/data/repositories/issues';
import { assignPhotosToIssue, listPhotosByVisit } from '@/data/repositories/photos';
import { formatTime } from '@/domain/dates';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { useFormDraft } from '@/state/useFormDraft';
import { Button } from '@/ui/components/Button';
import { DataGate } from '@/ui/components/DataGate';
import { DraftBanner } from '@/ui/components/DraftBanner';
import {
  IssueForm,
  emptyIssueValues,
  type IssueFormValues,
} from '@/ui/components/IssueForm';
import { PhotoThumb } from '@/ui/components/PhotoThumb';
import { Screen } from '@/ui/components/Screen';
import { AppText } from '@/ui/components/Text';
import { notify } from '@/ui/confirm';
import { spacing } from '@/ui/theme';

interface Props {
  projectId: string;
  visitId: string;
  photoIds: string[];
}

function NewIssueScreen({ projectId, visitId, photoIds }: Props) {
  const router = useRouter();
  const { mutate } = useDatabase();
  const [values, setValues] = useState<IssueFormValues>(emptyIssueValues);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Si la aplicación se cierra mientras se escribe, el texto no se pierde.
  const draft = useFormDraft<IssueFormValues>(`incidencia-nueva:${visitId}`, values, {
    hasContent: values.title.trim().length > 0 || values.description.trim().length > 0,
  });

  const { data: vocabulary } = useQuery(
    (driver) => listProjectVocabulary(driver, projectId),
    [projectId]
  );
  const { data: visitPhotos } = useQuery((driver) => listPhotosByVisit(driver, visitId), [visitId]);

  const attached = useMemo(
    () => (visitPhotos ?? []).filter((photo) => photoIds.includes(photo.id)),
    [visitPhotos, photoIds]
  );

  const save = async () => {
    if (values.title.trim().length === 0) {
      setTitleError('El título es obligatorio. Puedes describir la incidencia en una frase corta.');
      return;
    }

    setSaving(true);
    try {
      await mutate(async (driver) => {
        const issue = await createIssue(driver, {
          projectId,
          visitId,
          title: values.title,
          description: values.description,
          floor: values.floor,
          area: values.area,
          category: values.category,
          priority: values.priority,
          assignee: values.assignee,
          dueDate: values.dueDate,
          status: values.status,
          internalNote: values.internalNote,
        });
        if (photoIds.length > 0) {
          await assignPhotosToIssue(driver, photoIds, issue.id);
        }
      });
      draft.clear();
      router.back();
    } catch (caught) {
      notify(
        'No se ha podido crear la incidencia',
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
          label="Guardar incidencia"
          size="large"
          loading={saving}
          onPress={save}
          testID="guardar-incidencia"
        />
      }>
      {draft.pending ? (
        <DraftBanner
          updatedAt={draft.pending.updatedAt}
          onRestore={() => {
            setValues(draft.pending!.values);
            draft.discard();
          }}
          onDiscard={draft.discard}
        />
      ) : null}

      <IssueForm
        values={values}
        onChange={(next) => {
          setValues(next);
          if (titleError) setTitleError(null);
        }}
        vocabulary={vocabulary ?? { floors: [], areas: [], assignees: [] }}
        titleError={titleError}
        photosSection={
          attached.length > 0 ? (
            <View style={styles.photos}>
              <AppText variant="label" muted style={styles.photosLabel}>
                {attached.length === 1
                  ? '1 FOTOGRAFÍA SE ASOCIARÁ AL GUARDAR'
                  : `${attached.length} FOTOGRAFÍAS SE ASOCIARÁN AL GUARDAR`}
              </AppText>
              <View style={styles.photoRow}>
                {attached.map((photo) => (
                  <PhotoThumb
                    key={photo.id}
                    photo={photo}
                    size={72}
                    caption={formatTime(photo.capturedAt)}
                  />
                ))}
              </View>
            </View>
          ) : null
        }
      />
    </Screen>
  );
}

export default function NewIssueRoute() {
  const params = useLocalSearchParams<{ projectId: string; visitId: string; photoIds?: string }>();
  const photoIds = (params.photoIds ?? '').split(',').filter(Boolean);

  return (
    <DataGate>
      <NewIssueScreen
        projectId={String(params.projectId)}
        visitId={String(params.visitId)}
        photoIds={photoIds}
      />
    </DataGate>
  );
}

const styles = StyleSheet.create({
  photos: { marginBottom: spacing.lg },
  photosLabel: { marginBottom: spacing.sm },
  photoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
