import { Stack, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { listProjectSummaries } from '@/data/repositories/projects';
import { relativeDay } from '@/domain/dates';
import { normalizeText } from '@/domain/text';
import type { ProjectSummary } from '@/domain/types';
import { useQuery } from '@/state/DatabaseProvider';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Chip } from '@/ui/components/Chip';
import { DataGate } from '@/ui/components/DataGate';
import { EmptyState } from '@/ui/components/EmptyState';
import { Field } from '@/ui/components/Field';
import { LoadingState, Screen } from '@/ui/components/Screen';
import { AppText } from '@/ui/components/Text';
import { colors, spacing } from '@/ui/theme';

function ProjectRow({ summary, onPress }: { summary: ProjectSummary; onPress: () => void }) {
  const { project, visitCount, openIssueCount, lastVisitAt } = summary;

  return (
    <Card
      onPress={onPress}
      testID={`proyecto-${project.id}`}
      accessibilityLabel={`Proyecto ${project.name}`}
      accessibilityHint="Abre el detalle del proyecto">
      <View style={styles.cardHeader}>
        <AppText variant="subheading" style={styles.cardTitle} numberOfLines={2}>
          {project.name}
        </AppText>
        {project.isDemo ? <Chip label="Demo" compact /> : null}
      </View>

      {project.address ? (
        <AppText variant="caption" muted numberOfLines={1} style={styles.address}>
          {project.address}
        </AppText>
      ) : null}

      <View style={styles.metrics}>
        <AppText variant="caption" muted>
          {visitCount === 0
            ? 'Sin visitas'
            : `${visitCount} ${visitCount === 1 ? 'visita' : 'visitas'} · última ${relativeDay(lastVisitAt)}`}
        </AppText>
        <Chip
          label={
            openIssueCount === 0
              ? 'Sin pendientes'
              : `${openIssueCount} ${openIssueCount === 1 ? 'pendiente' : 'pendientes'}`
          }
          compact
          color={
            openIssueCount === 0
              ? { text: colors.success, background: colors.successSoft }
              : { text: colors.warning, background: colors.warningSoft }
          }
        />
      </View>
    </Card>
  );
}

function ProjectsScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const { data, loading } = useQuery((driver) => listProjectSummaries(driver), []);

  const filtered = useMemo(() => {
    const needle = normalizeText(search);
    if (!needle) return data ?? [];
    return (data ?? []).filter((summary) =>
      normalizeText(
        [summary.project.name, summary.project.address, summary.project.client, summary.project.internalCode]
          .filter(Boolean)
          .join(' ')
      ).includes(needle)
    );
  }, [data, search]);

  if (loading && !data) {
    return (
      <Screen scroll={false}>
        <LoadingState label="Cargando proyectos…" />
      </Screen>
    );
  }

  const hasProjects = (data ?? []).length > 0;

  return (
    <Screen
      footer={
        <Button
          label="Nuevo proyecto"
          size="large"
          onPress={() => router.push('/proyectos/nuevo')}
          accessibilityHint="Abre el formulario para crear un proyecto"
          testID="crear-proyecto"
        />
      }>
      {hasProjects ? (
        <Field
          label="Buscar"
          placeholder="Nombre, dirección, cliente o código"
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
          returnKeyType="search"
          containerStyle={styles.search}
        />
      ) : null}

      {!hasProjects ? (
        <EmptyState
          title="Todavía no hay proyectos"
          description="Crea tu primer proyecto para empezar a documentar visitas de obra. Todo se guarda en el dispositivo, sin cuenta ni conexión."
          actionLabel="Cargar datos de ejemplo"
          onAction={() => router.push('/ajustes')}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Sin resultados"
          description={`Ningún proyecto coincide con «${search}».`}
          actionLabel="Limpiar búsqueda"
          onAction={() => setSearch('')}
        />
      ) : (
        <View style={styles.list}>
          {filtered.map((summary) => (
            <ProjectRow
              key={summary.project.id}
              summary={summary}
              onPress={() => router.push(`/proyectos/${summary.project.id}`)}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

export default function ProjectsRoute() {
  const router = useRouter();

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Proyectos',
          headerRight: () => (
            <View style={styles.headerActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Todos los pendientes"
                onPress={() => router.push('/pendientes')}
                style={styles.headerButton}>
                <AppText color={colors.action}>Pendientes</AppText>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ajustes"
                onPress={() => router.push('/ajustes')}
                style={styles.headerButton}>
                <AppText color={colors.action}>Ajustes</AppText>
              </Pressable>
            </View>
          ),
        }}
      />
      <DataGate>
        <ProjectsScreen />
      </DataGate>
    </>
  );
}

const styles = StyleSheet.create({
  search: { marginBottom: spacing.sm },
  list: { gap: spacing.md },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  cardTitle: { flex: 1 },
  address: { marginTop: spacing.xs },
  metrics: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerActions: { flexDirection: 'row', gap: spacing.md },
  headerButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
});
