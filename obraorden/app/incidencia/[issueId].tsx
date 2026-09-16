import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  deleteIssue,
  getIssue,
  listProjectVocabulary,
  updateIssue,
} from '@/data/repositories/issues';
import {
  assignPhotosToIssue,
  deletePhoto,
  listPhotosByIssue,
  savePhotoOrder,
} from '@/data/repositories/photos';
import { formatDateTime, formatTime } from '@/domain/dates';
import { movePhoto, sortByUserOrder } from '@/domain/photos';
import type { Issue, Photo } from '@/domain/types';
import { removeStoredImage } from '@/files/mediaStore';
import { openSystemSettings } from '@/files/photoPicker';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { usePhotoIntake, type IntakeOutcome } from '@/state/usePhotoIntake';
import { useSketchIntake } from '@/state/useSketchIntake';
import { Button } from '@/ui/components/Button';
import { DataGate } from '@/ui/components/DataGate';
import { EmptyState } from '@/ui/components/EmptyState';
import {
  IssueForm,
  issueToValues,
  type IssueFormValues,
} from '@/ui/components/IssueForm';
import { PhotoThumb } from '@/ui/components/PhotoThumb';
import { LoadingState, Screen } from '@/ui/components/Screen';
import { Sheet } from '@/ui/components/Sheet';
import { AppText } from '@/ui/components/Text';
import { confirmAction, notify } from '@/ui/confirm';
import { colors, spacing } from '@/ui/theme';

/**
 * Editor con la incidencia ya cargada. Se monta con `key={issue.id}` para que
 * el estado inicial del formulario se calcule una sola vez.
 */
function IssueEditor({ issue }: { issue: Issue }) {
  const router = useRouter();
  const { mutate } = useDatabase();

  const { data: photos } = useQuery((driver) => listPhotosByIssue(driver, issue.id), [issue.id]);
  const { data: vocabulary } = useQuery(
    (driver) => listProjectVocabulary(driver, issue.projectId),
    [issue.projectId]
  );

  const [values, setValues] = useState<IssueFormValues>(() => issueToValues(issue));
  const [titleError, setTitleError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const intake = usePhotoIntake({
    projectId: issue.projectId,
    visitId: issue.visitId,
    issueId: issue.id,
  });
  const sketchIntake = useSketchIntake({
    projectId: issue.projectId,
    visitId: issue.visitId,
    issueId: issue.id,
  });

  const [sketchSheetOpen, setSketchSheetOpen] = useState(false);
  const [creatingSketch, setCreatingSketch] = useState(false);

  const ordered = useMemo(() => sortByUserOrder(photos ?? []), [photos]);

  const handleOutcome = (outcome: IntakeOutcome) => {
    if (outcome.status === 'cancelled' || outcome.status === 'ok') return;
    if (outcome.status === 'denied') {
      notify('Permiso necesario', outcome.message ?? 'Revisa los permisos en Ajustes.');
      if (!outcome.canAskAgain) void openSystemSettings();
      return;
    }
    notify('No se ha podido guardar la fotografía', outcome.message ?? 'Inténtalo de nuevo.');
  };

  const save = async () => {
    if (values.title.trim().length === 0) {
      setTitleError('El título es obligatorio.');
      return;
    }
    setSaving(true);
    try {
      await mutate((driver) =>
        updateIssue(driver, issue.id, {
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

  const remove = async () => {
    const confirmed = await confirmAction({
      title: 'Eliminar la incidencia',
      message:
        ordered.length > 0
          ? `Se eliminará la incidencia. Sus ${ordered.length} ${ordered.length === 1 ? 'fotografía volverá' : 'fotografías volverán'} a la bandeja «Sin clasificar» de la visita, no se borran.`
          : 'Se eliminará la incidencia. Esta acción no se puede deshacer.',
      confirmLabel: 'Eliminar',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await mutate((driver) => deleteIssue(driver, issue.id));
      router.back();
    } catch (caught) {
      notify(
        'No se ha podido eliminar la incidencia',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    }
  };

  const reorder = async (photoId: string, direction: -1 | 1) => {
    const next = movePhoto(ordered, photoId, direction);
    await mutate((driver) => savePhotoOrder(driver, next.map((photo) => photo.id)));
  };

  const detachPhoto = async (photoId: string) => {
    await mutate((driver) => assignPhotosToIssue(driver, [photoId], null));
  };

  const startSketchFromPhoto = async (sourcePhoto: Photo) => {
    setCreatingSketch(true);
    try {
      const created = await sketchIntake.createFromPhoto(sourcePhoto);
      setSketchSheetOpen(false);
      router.push(`/croquis/${created.id}`);
    } catch (caught) {
      notify(
        'No se ha podido crear el croquis',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    } finally {
      setCreatingSketch(false);
    }
  };

  const startBlankSketch = async () => {
    setCreatingSketch(true);
    try {
      const created = await sketchIntake.createBlank();
      setSketchSheetOpen(false);
      router.push(`/croquis/${created.id}`);
    } catch (caught) {
      notify(
        'No se ha podido crear el croquis',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    } finally {
      setCreatingSketch(false);
    }
  };

  const erasePhoto = async (photoId: string) => {
    const confirmed = await confirmAction({
      title: 'Eliminar fotografía',
      message: 'Se eliminará la copia guardada por ObraOrden. Tu fototeca no se modifica.',
      confirmLabel: 'Eliminar',
      destructive: true,
    });
    if (!confirmed) return;

    await mutate(async (driver) => {
      const removed = await deletePhoto(driver, photoId);
      if (removed) removeStoredImage(removed.localUri, removed.thumbnailUri);
    });
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Editar incidencia',
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Eliminar incidencia"
              onPress={remove}
              style={styles.headerButton}>
              <AppText color={colors.danger}>Eliminar</AppText>
            </Pressable>
          ),
        }}
      />

      <Screen
        footer={
          <Button
            label="Guardar cambios"
            size="large"
            loading={saving}
            onPress={save}
            testID="guardar-incidencia"
          />
        }>
        <AppText variant="caption" muted>
          Creada el {formatDateTime(issue.createdAt)}
          {issue.resolvedAt ? ` · Resuelta el ${formatDateTime(issue.resolvedAt)}` : ''}
        </AppText>

        <IssueForm
          values={values}
          onChange={(next) => {
            setValues(next);
            if (titleError) setTitleError(null);
          }}
          vocabulary={vocabulary ?? { floors: [], areas: [], assignees: [] }}
          titleError={titleError}
          photosSection={
            <View style={styles.photos}>
              <AppText variant="label" muted style={styles.photosLabel}>
                FOTOGRAFÍAS ({ordered.length})
              </AppText>

              {ordered.length === 0 ? (
                <AppText variant="caption" muted style={styles.photosEmpty}>
                  Esta incidencia no tiene fotografías. Puedes añadirlas ahora o asignarlas desde la
                  bandeja «Sin clasificar» de la visita.
                </AppText>
              ) : (
                <View style={styles.photoList}>
                  {ordered.map((photo, index) => (
                    <View key={photo.id} style={styles.photoRow}>
                      <PhotoThumb photo={photo} size={72} caption={formatTime(photo.capturedAt)} />
                      <View style={styles.photoActions}>
                        <AppText variant="caption" muted>
                          Foto {index + 1} de {ordered.length}
                        </AppText>
                        <View style={styles.photoButtons}>
                          <Button
                            label="↑"
                            variant="secondary"
                            style={styles.iconButton}
                            disabled={index === 0}
                            accessibilityHint="Mover la foto una posición antes"
                            onPress={() => reorder(photo.id, -1)}
                          />
                          <Button
                            label="↓"
                            variant="secondary"
                            style={styles.iconButton}
                            disabled={index === ordered.length - 1}
                            accessibilityHint="Mover la foto una posición después"
                            onPress={() => reorder(photo.id, 1)}
                          />
                          <Button
                            label="Quitar"
                            variant="ghost"
                            accessibilityHint="Devuelve la foto a la bandeja sin clasificar"
                            onPress={() => detachPhoto(photo.id)}
                          />
                          <Button
                            label="Eliminar"
                            variant="ghost"
                            onPress={() => erasePhoto(photo.id)}
                          />
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.addPhotos}>
                <Button
                  label="Hacer foto"
                  variant="secondary"
                  style={styles.addButton}
                  loading={Boolean(intake.progress)}
                  onPress={async () => handleOutcome(await intake.takePhoto())}
                />
                <Button
                  label="Importar fotos"
                  variant="secondary"
                  style={styles.addButton}
                  loading={Boolean(intake.progress)}
                  onPress={async () => handleOutcome(await intake.importPhotos())}
                />
                <Button
                  label="Croquis"
                  variant="secondary"
                  style={styles.addButton}
                  onPress={() => setSketchSheetOpen(true)}
                  testID="anadir-croquis"
                />
              </View>
            </View>
          }
        />
      </Screen>

      <Sheet
        visible={sketchSheetOpen}
        title="Nuevo croquis"
        subtitle="Añade medidas sobre una foto o sobre una hoja en blanco"
        onClose={() => setSketchSheetOpen(false)}>
        {ordered.length > 0 ? (
          <View>
            <AppText variant="label" muted style={styles.sketchSectionLabel}>
              DESDE UNA FOTO DE ESTA INCIDENCIA
            </AppText>
            <View style={styles.sketchPhotoGrid}>
              {ordered.map((photo) => (
                <PhotoThumb
                  key={photo.id}
                  photo={photo}
                  size={72}
                  onPress={() => startSketchFromPhoto(photo)}
                  testID={`base-croquis-${photo.id}`}
                />
              ))}
            </View>
          </View>
        ) : null}
        <Button
          label="Hoja en blanco"
          size="large"
          variant={ordered.length > 0 ? 'secondary' : 'primary'}
          loading={creatingSketch}
          onPress={startBlankSketch}
          style={ordered.length > 0 ? styles.sketchBlankButton : undefined}
          testID="croquis-hoja-blanca"
        />
      </Sheet>
    </>
  );
}

function EditIssueScreen({ issueId }: { issueId: string }) {
  const router = useRouter();
  const { data: issue, loading } = useQuery((driver) => getIssue(driver, issueId), [issueId]);

  if (loading && !issue) {
    return (
      <Screen scroll={false}>
        <LoadingState />
      </Screen>
    );
  }

  if (!issue) {
    return (
      <Screen>
        <EmptyState
          title="Incidencia no encontrada"
          description="Puede que se haya eliminado desde otra pantalla."
          actionLabel="Volver"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  return <IssueEditor key={issue.id} issue={issue} />;
}

export default function EditIssueRoute() {
  const { issueId } = useLocalSearchParams<{ issueId: string }>();

  return (
    <DataGate>
      <EditIssueScreen issueId={String(issueId)} />
    </DataGate>
  );
}

const styles = StyleSheet.create({
  headerButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  photos: { marginBottom: spacing.lg },
  photosLabel: { marginBottom: spacing.sm },
  photosEmpty: { marginBottom: spacing.md },
  photoList: { gap: spacing.md },
  photoRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  photoActions: { flex: 1, gap: spacing.sm },
  photoButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, alignItems: 'center' },
  iconButton: { minWidth: 52 },
  addPhotos: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  addButton: { flex: 1 },
  sketchSectionLabel: { marginBottom: spacing.sm },
  sketchPhotoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  sketchBlankButton: { marginTop: spacing.lg },
});
