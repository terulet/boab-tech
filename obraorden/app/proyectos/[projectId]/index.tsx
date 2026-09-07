import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { getProjectSummary, deleteProject } from '@/data/repositories/projects';
import { listVisitSummaries } from '@/data/repositories/visits';
import { VISIT_STATUS_LABELS } from '@/domain/catalogs';
import { formatLongDate, formatTime, relativeDay } from '@/domain/dates';
import type { VisitSummary } from '@/domain/types';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Chip } from '@/ui/components/Chip';
import { DataGate } from '@/ui/components/DataGate';
import { EmptyState } from '@/ui/components/EmptyState';
import { LoadingState, Screen } from '@/ui/components/Screen';
import { SectionHeader } from '@/ui/components/SectionHeader';
import { StatPills } from '@/ui/components/StatPills';
import { AppText } from '@/ui/components/Text';
import { confirmAction, notify } from '@/ui/confirm';
import { colors, spacing } from '@/ui/theme';

function VisitRow({ summary, onPress }: { summary: VisitSummary; onPress: () => void }) {
  const { visit } = summary;

  return (
    <Card
      onPress={onPress}
      testID={`visita-${visit.id}`}
      accessibilityLabel={`Visita del ${formatLongDate(visit.visitedAt)}`}
      accessibilityHint="Abre la visita">
      <View style={styles.visitHeader}>
        <View style={styles.visitTitle}>
          <AppText variant="subheading">{visit.name?.trim() || 'Visita de obra'}</AppText>
          <AppText variant="caption" muted style={styles.visitDate}>
            {formatLongDate(visit.visitedAt)} · {formatTime(visit.visitedAt)}
          </AppText>
        </View>
        <Chip
          label={VISIT_STATUS_LABELS[visit.status]}
          compact
          color={
            visit.status === 'completed'
              ? { text: colors.success, background: colors.successSoft }
              : { text: colors.action, background: colors.actionSoft }
          }
        />
      </View>

      <AppText variant="caption" muted style={styles.visitMeta}>
        {summary.photoCount} {summary.photoCount === 1 ? 'foto' : 'fotos'} ·{' '}
        {summary.issueCount} {summary.issueCount === 1 ? 'incidencia' : 'incidencias'}
        {summary.unassignedPhotoCount > 0
          ? ` · ${summary.unassignedPhotoCount} sin clasificar`
          : ''}
      </AppText>
    </Card>
  );
}

function ProjectDetailScreen({ projectId }: { projectId: string }) {
  const router = useRouter();
  const { mutate } = useDatabase();
  const { data: summary, loading } = useQuery(
    (driver) => getProjectSummary(driver, projectId),
    [projectId]
  );
  const { data: visits } = useQuery((driver) => listVisitSummaries(driver, projectId), [projectId]);

  if (loading && !summary) {
    return (
      <Screen scroll={false}>
        <LoadingState />
      </Screen>
    );
  }

  if (!summary) {
    return (
      <Screen>
        <EmptyState
          title="Proyecto no encontrado"
          description="Puede que se haya eliminado. Vuelve al listado para continuar."
          actionLabel="Volver a proyectos"
          onAction={() => router.replace('/proyectos')}
        />
      </Screen>
    );
  }

  const { project } = summary;

  const remove = async () => {
    const confirmed = await confirmAction({
      title: `Eliminar «${project.name}»`,
      message: `Se eliminarán ${summary.visitCount} visitas, todas sus incidencias y las fotografías guardadas por la aplicación. Las fotos originales de tu fototeca no se tocan. Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar proyecto',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await mutate((driver) => deleteProject(driver, project.id));
      router.replace('/proyectos');
    } catch (caught) {
      notify(
        'No se ha podido eliminar el proyecto',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: project.name,
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Editar proyecto"
              onPress={() => router.push(`/proyectos/${project.id}/editar`)}
              style={styles.headerButton}>
              <AppText color={colors.action}>Editar</AppText>
            </Pressable>
          ),
        }}
      />

      <Screen
        footer={
          <>
            <Button
              label="Nueva visita"
              size="large"
              onPress={() => router.push(`/proyectos/${project.id}/visita-nueva`)}
              testID="nueva-visita"
            />
            <Button
              label="Todos los pendientes del proyecto"
              variant="secondary"
              onPress={() => router.push(`/proyectos/${project.id}/pendientes`)}
            />
          </>
        }>
        <Card>
          <AppText variant="heading">{project.name}</AppText>
          {project.address ? (
            <AppText variant="caption" muted style={styles.detailLine}>
              {project.address}
            </AppText>
          ) : null}
          {project.client ? (
            <AppText variant="caption" muted style={styles.detailLine}>
              Cliente: {project.client}
            </AppText>
          ) : null}
          {project.internalCode ? (
            <AppText variant="caption" muted style={styles.detailLine}>
              Código: {project.internalCode}
            </AppText>
          ) : null}
          {project.notes ? (
            <AppText variant="caption" style={styles.notes}>
              {project.notes}
            </AppText>
          ) : null}
        </Card>

        <StatPills
          stats={[
            { label: 'Visitas', value: summary.visitCount },
            { label: 'Abiertas', value: summary.openIssueCount, tone: 'warning' },
            { label: 'Resueltas', value: summary.resolvedIssueCount, tone: 'success' },
          ]}
        />

        <SectionHeader
          title="Visitas"
          subtitle={
            summary.lastVisitAt ? `Última visita ${relativeDay(summary.lastVisitAt)}` : undefined
          }
        />

        {(visits ?? []).length === 0 ? (
          <EmptyState
            title="Sin visitas todavía"
            description="Crea la primera visita para empezar a hacer fotos y registrar incidencias."
            actionLabel="Nueva visita"
            onAction={() => router.push(`/proyectos/${project.id}/visita-nueva`)}
          />
        ) : (
          <View style={styles.list}>
            {(visits ?? []).map((visitSummary) => (
              <VisitRow
                key={visitSummary.visit.id}
                summary={visitSummary}
                onPress={() =>
                  router.push(`/proyectos/${project.id}/visita/${visitSummary.visit.id}`)
                }
              />
            ))}
          </View>
        )}

        <Button label="Eliminar proyecto" variant="danger" onPress={remove} style={styles.danger} />
      </Screen>
    </>
  );
}

export default function ProjectDetailRoute() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();

  return (
    <DataGate>
      <ProjectDetailScreen projectId={String(projectId)} />
    </DataGate>
  );
}

const styles = StyleSheet.create({
  detailLine: { marginTop: spacing.xs },
  notes: { marginTop: spacing.md },
  list: { gap: spacing.md },
  visitHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  visitTitle: { flex: 1 },
  visitDate: { marginTop: 2 },
  visitMeta: { marginTop: spacing.md },
  headerButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  danger: { marginTop: spacing.xl },
});
