import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { listIssuesByVisit } from '@/data/repositories/issues';
import {
  assignPhotosToIssue,
  deletePhoto,
  listPhotosByVisit,
} from '@/data/repositories/photos';
import { getProject } from '@/data/repositories/projects';
import { deleteVisit, getVisit, setVisitStatus } from '@/data/repositories/visits';
import { STATUS_LABELS, isPendingStatus } from '@/domain/catalogs';
import { formatLongDate, formatTime } from '@/domain/dates';
import { distinctValues, filterIssues, sortByCapture, type IssueFilter } from '@/domain/issues';
import { groupPhotosByIssue, unassignedPhotos } from '@/domain/photos';
import { ISSUE_STATUSES, type IssueStatus } from '@/domain/types';
import { removeStoredImage } from '@/files/mediaStore';
import { openSystemSettings } from '@/files/photoPicker';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { usePhotoIntake, type IntakeOutcome } from '@/state/usePhotoIntake';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Chip } from '@/ui/components/Chip';
import { DataGate } from '@/ui/components/DataGate';
import { EmptyState } from '@/ui/components/EmptyState';
import { IssueCard } from '@/ui/components/IssueCard';
import { PhotoThumb } from '@/ui/components/PhotoThumb';
import { LoadingState, Screen } from '@/ui/components/Screen';
import { SectionHeader } from '@/ui/components/SectionHeader';
import { Sheet } from '@/ui/components/Sheet';
import { StatPills } from '@/ui/components/StatPills';
import { AppText } from '@/ui/components/Text';
import { confirmAction, notify } from '@/ui/confirm';
import { colors, spacing } from '@/ui/theme';

interface Props {
  projectId: string;
  visitId: string;
}

function ActiveVisitScreen({ projectId, visitId }: Props) {
  const router = useRouter();
  const { mutate } = useDatabase();

  const { data: project } = useQuery((driver) => getProject(driver, projectId), [projectId]);
  const { data: visit, loading } = useQuery((driver) => getVisit(driver, visitId), [visitId]);
  const { data: issues } = useQuery((driver) => listIssuesByVisit(driver, visitId), [visitId]);
  const { data: photos } = useQuery((driver) => listPhotosByVisit(driver, visitId), [visitId]);

  const { takePhoto, importPhotos, progress } = usePhotoIntake({ projectId, visitId });

  const [selection, setSelection] = useState<string[]>([]);
  const [assignSheetOpen, setAssignSheetOpen] = useState(false);
  const [filter, setFilter] = useState<IssueFilter>({});
  const [busy, setBusy] = useState(false);

  const allIssues = useMemo(() => sortByCapture(issues ?? []), [issues]);
  const allPhotos = useMemo(() => photos ?? [], [photos]);
  const tray = useMemo(() => unassignedPhotos(allPhotos), [allPhotos]);
  const photosByIssue = useMemo(() => groupPhotosByIssue(allPhotos), [allPhotos]);

  const floors = useMemo(() => distinctValues(allIssues, 'floor'), [allIssues]);
  const areas = useMemo(() => distinctValues(allIssues, 'area'), [allIssues]);
  const visibleIssues = useMemo(() => filterIssues(allIssues, filter), [allIssues, filter]);

  const openCount = allIssues.filter((issue) => isPendingStatus(issue.status)).length;

  if (loading && !visit) {
    return (
      <Screen scroll={false}>
        <LoadingState />
      </Screen>
    );
  }

  if (!visit || !project) {
    return (
      <Screen>
        <EmptyState
          title="Visita no encontrada"
          description="Puede que se haya eliminado desde otra pantalla."
          actionLabel="Volver al proyecto"
          onAction={() => router.replace(`/proyectos/${projectId}`)}
        />
      </Screen>
    );
  }

  const handleOutcome = (outcome: IntakeOutcome) => {
    if (outcome.status === 'cancelled') return;

    if (outcome.status === 'denied') {
      notify('Permiso necesario', outcome.message ?? 'Revisa los permisos en los Ajustes del sistema.');
      if (!outcome.canAskAgain) void openSystemSettings();
      return;
    }

    if (outcome.status === 'error') {
      notify('No se ha podido guardar la fotografía', outcome.message ?? 'Inténtalo de nuevo.');
      return;
    }

    if (outcome.status === 'partial') {
      notify('Algunas fotos no se han guardado', outcome.message ?? '');
    }

    if (outcome.photos.length > 0) {
      setSelection(outcome.photos.map((photo) => photo.id));
    }
  };

  const toggleSelection = (photoId: string) => {
    setSelection((current) =>
      current.includes(photoId)
        ? current.filter((id) => id !== photoId)
        : [...current, photoId]
    );
  };

  const assignSelectionTo = async (issueId: string) => {
    setBusy(true);
    try {
      await mutate((driver) => assignPhotosToIssue(driver, selection, issueId));
      setSelection([]);
      setAssignSheetOpen(false);
    } catch (caught) {
      notify(
        'No se han podido asignar las fotos',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    } finally {
      setBusy(false);
    }
  };

  const createIssueWithSelection = () => {
    // Se construye a mano en vez de con `URLSearchParams`, cuyo soporte en
    // React Native depende de un polyfill.
    const params = [`projectId=${encodeURIComponent(projectId)}`, `visitId=${encodeURIComponent(visitId)}`];
    if (selection.length > 0) {
      params.push(`photoIds=${encodeURIComponent(selection.join(','))}`);
    }
    setSelection([]);
    router.push(`/incidencia/nueva?${params.join('&')}`);
  };

  const removePhoto = async (photoId: string) => {
    const photo = allPhotos.find((candidate) => candidate.id === photoId);
    if (!photo) return;

    const confirmed = await confirmAction({
      title: 'Eliminar fotografía',
      message:
        'Se eliminará la copia que guarda ObraOrden. La foto original de tu fototeca no se modifica.',
      confirmLabel: 'Eliminar',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await mutate(async (driver) => {
        const removed = await deletePhoto(driver, photoId);
        if (removed) removeStoredImage(removed.localUri, removed.thumbnailUri);
      });
      setSelection((current) => current.filter((id) => id !== photoId));
    } catch (caught) {
      notify(
        'No se ha podido eliminar la fotografía',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    }
  };

  const removeVisit = async () => {
    const confirmed = await confirmAction({
      title: 'Eliminar la visita',
      message: `Se eliminarán ${allIssues.length} ${allIssues.length === 1 ? 'incidencia' : 'incidencias'} y ${allPhotos.length} ${allPhotos.length === 1 ? 'fotografía' : 'fotografías'} de esta visita, además de los informes generados a partir de ella. Tu fototeca no se modifica. Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar visita',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await mutate(async (driver) => {
        for (const photo of allPhotos) {
          removeStoredImage(photo.localUri, photo.thumbnailUri);
        }
        await deleteVisit(driver, visit.id);
      });
      router.replace(`/proyectos/${projectId}`);
    } catch (caught) {
      notify(
        'No se ha podido eliminar la visita',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    }
  };

  const finishVisit = async () => {
    if (visit.status === 'draft') {
      const confirmed = await confirmAction({
        title: 'Finalizar la visita',
        message:
          'La visita quedará marcada como finalizada. Podrás seguir editando las incidencias y volver a generar el informe cuando quieras.',
        confirmLabel: 'Finalizar',
      });
      if (!confirmed) return;
      await mutate((driver) => setVisitStatus(driver, visit.id, 'completed'));
    }
    router.push(`/proyectos/${projectId}/visita/${visit.id}/informe`);
  };

  const toggleStatusFilter = (status: IssueStatus) => {
    setFilter((current) => {
      const active = current.status ?? [];
      const next = active.includes(status)
        ? active.filter((value) => value !== status)
        : [...active, status];
      return { ...current, status: next.length > 0 ? next : undefined };
    });
  };

  const toggleTextFilter = (key: 'floor' | 'area', value: string) => {
    setFilter((current) => {
      const active = current[key] ?? [];
      const next = active.includes(value)
        ? active.filter((entry) => entry !== value)
        : [...active, value];
      return { ...current, [key]: next.length > 0 ? next : undefined };
    });
  };

  const filtersActive = Boolean(filter.status || filter.floor || filter.area);

  return (
    <>
      <Stack.Screen
        options={{
          title: visit.name?.trim() || 'Visita',
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Editar datos de la visita"
              onPress={() => router.push(`/proyectos/${projectId}/visita/${visit.id}/editar`)}
              style={styles.headerButton}>
              <AppText color={colors.action}>Editar</AppText>
            </Pressable>
          ),
        }}
      />

      <Screen
        footer={
          selection.length > 0 ? (
            <>
              <AppText variant="caption" muted>
                {selection.length} {selection.length === 1 ? 'foto seleccionada' : 'fotos seleccionadas'}
              </AppText>
              <Button
                label="Nueva incidencia con estas fotos"
                size="large"
                onPress={createIssueWithSelection}
                testID="crear-incidencia-con-fotos"
              />
              <View style={styles.footerRow}>
                <Button
                  label="Añadir a incidencia"
                  variant="secondary"
                  style={styles.footerButton}
                  disabled={allIssues.length === 0 || busy}
                  onPress={() => setAssignSheetOpen(true)}
                />
                <Button
                  label="Cancelar"
                  variant="ghost"
                  style={styles.footerButton}
                  onPress={() => setSelection([])}
                />
              </View>
            </>
          ) : (
            <>
              <Button
                label="Hacer foto"
                size="large"
                loading={Boolean(progress)}
                onPress={async () => handleOutcome(await takePhoto())}
                testID="hacer-foto"
              />
              <View style={styles.footerRow}>
                <Button
                  label="Importar fotos"
                  variant="secondary"
                  style={styles.footerButton}
                  loading={Boolean(progress)}
                  onPress={async () => handleOutcome(await importPhotos())}
                  testID="importar-fotos"
                />
                <Button
                  label="Incidencia sin foto"
                  variant="secondary"
                  style={styles.footerButton}
                  onPress={createIssueWithSelection}
                  testID="incidencia-sin-foto"
                />
              </View>
              <Button
                label={visit.status === 'draft' ? 'Finalizar y generar informe' : 'Generar informe'}
                variant="ghost"
                onPress={finishVisit}
                testID="finalizar-visita"
              />
            </>
          )
        }>
        <Card>
          <AppText variant="label" muted>
            {project.name.toUpperCase()}
          </AppText>
          <AppText variant="heading" style={styles.visitTitle}>
            {visit.name?.trim() || 'Visita de obra'}
          </AppText>
          <AppText variant="caption" muted>
            {formatLongDate(visit.visitedAt)} · {formatTime(visit.visitedAt)} ·{' '}
            {visit.status === 'draft' ? 'En curso' : 'Finalizada'}
          </AppText>
        </Card>

        <StatPills
          stats={[
            { label: 'Fotos', value: allPhotos.length },
            { label: 'Incidencias', value: allIssues.length },
            { label: 'Pendientes', value: openCount, tone: openCount > 0 ? 'warning' : 'success' },
            {
              label: 'Sin clasificar',
              value: tray.length,
              tone: tray.length > 0 ? 'action' : 'neutral',
            },
          ]}
        />

        {progress ? (
          <AppText variant="caption" muted>
            Guardando fotografías… {progress.done} de {progress.total}
          </AppText>
        ) : null}

        {tray.length > 0 ? (
          <View>
            <SectionHeader
              title="Sin clasificar"
              subtitle="Toca para seleccionar y asignarlas a una incidencia. Mantén pulsado para eliminar."
            />
            <View style={styles.tray}>
              {tray.map((photo) => (
                <PhotoThumb
                  key={photo.id}
                  photo={photo}
                  size={84}
                  selected={selection.includes(photo.id)}
                  onPress={() => toggleSelection(photo.id)}
                  onLongPress={() => removePhoto(photo.id)}
                  caption={formatTime(photo.capturedAt)}
                  testID={`foto-${photo.id}`}
                />
              ))}
            </View>
          </View>
        ) : null}

        <SectionHeader
          title="Incidencias"
          subtitle={
            allIssues.length === 0
              ? undefined
              : `${visibleIssues.length} de ${allIssues.length} visibles`
          }
        />

        {allIssues.length > 0 ? (
          <View style={styles.filters}>
            {ISSUE_STATUSES.map((status) => (
              <Chip
                key={status}
                label={STATUS_LABELS[status]}
                compact
                selected={(filter.status ?? []).includes(status)}
                onPress={() => toggleStatusFilter(status)}
              />
            ))}
            {floors.map((floor) => (
              <Chip
                key={`floor-${floor}`}
                label={floor}
                compact
                selected={(filter.floor ?? []).includes(floor)}
                onPress={() => toggleTextFilter('floor', floor)}
              />
            ))}
            {areas.map((area) => (
              <Chip
                key={`area-${area}`}
                label={area}
                compact
                selected={(filter.area ?? []).includes(area)}
                onPress={() => toggleTextFilter('area', area)}
              />
            ))}
            {filtersActive ? (
              <Chip
                label="Quitar filtros"
                compact
                color={{ text: colors.action, background: colors.actionSoft }}
                onPress={() => setFilter({})}
              />
            ) : null}
          </View>
        ) : null}

        {allIssues.length === 0 ? (
          <EmptyState
            title="Todavía no hay incidencias"
            description="Haz una foto o crea una incidencia sin foto. Podrás completar los datos más tarde, sin salir de la visita."
          />
        ) : visibleIssues.length === 0 ? (
          <EmptyState
            title="Ninguna incidencia con estos filtros"
            description="Prueba a quitar algún filtro para ver el resto de incidencias de la visita."
            actionLabel="Quitar filtros"
            onAction={() => setFilter({})}
          />
        ) : (
          <View style={styles.list}>
            {visibleIssues.map((issue, index) => (
              <IssueCard
                key={issue.id}
                issue={issue}
                number={index + 1}
                photos={photosByIssue.get(issue.id) ?? []}
                onPress={() => router.push(`/incidencia/${issue.id}`)}
                testID={`incidencia-${issue.id}`}
              />
            ))}
          </View>
        )}

        <Button
          label="Eliminar visita"
          variant="danger"
          onPress={removeVisit}
          style={styles.danger}
        />
      </Screen>

      <Sheet
        visible={assignSheetOpen}
        title="Añadir a una incidencia"
        subtitle={`${selection.length} ${selection.length === 1 ? 'fotografía' : 'fotografías'}`}
        onClose={() => setAssignSheetOpen(false)}>
        {allIssues.map((issue) => (
          <Pressable
            key={issue.id}
            accessibilityRole="button"
            accessibilityLabel={`Añadir a ${issue.title}`}
            onPress={() => assignSelectionTo(issue.id)}
            disabled={busy}
            style={({ pressed }) => [styles.sheetRow, pressed && styles.sheetRowPressed]}>
            <AppText variant="subheading" numberOfLines={1}>
              {issue.title}
            </AppText>
            <AppText variant="caption" muted>
              {(photosByIssue.get(issue.id) ?? []).length} fotos · {STATUS_LABELS[issue.status]}
            </AppText>
          </Pressable>
        ))}
      </Sheet>
    </>
  );
}

export default function ActiveVisitRoute() {
  const { projectId, visitId } = useLocalSearchParams<{ projectId: string; visitId: string }>();

  return (
    <DataGate>
      <ActiveVisitScreen projectId={String(projectId)} visitId={String(visitId)} />
    </DataGate>
  );
}

const styles = StyleSheet.create({
  visitTitle: { marginTop: spacing.xs, marginBottom: spacing.xs },
  tray: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  list: { gap: spacing.md },
  footerRow: { flexDirection: 'row', gap: spacing.sm },
  footerButton: { flex: 1 },
  sheetRow: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 2,
  },
  sheetRowPressed: { opacity: 0.8 },
  headerButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  danger: { marginTop: spacing.xl },
});
