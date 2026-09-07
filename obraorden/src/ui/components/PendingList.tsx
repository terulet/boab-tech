import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PRIORITY_LABELS, STATUS_LABELS } from '@/domain/catalogs';
import {
  distinctValues,
  filterIssues,
  groupIssues,
  sortByUrgency,
  type IssueFilter,
  type IssueGroupBy,
} from '@/domain/issues';
import { ISSUE_PRIORITIES, ISSUE_STATUSES, type Issue, type IssuePriority, type IssueStatus, type Photo, type Project } from '@/domain/types';

import { spacing } from '../theme';
import { Button } from './Button';
import { Chip } from './Chip';
import { EmptyState } from './EmptyState';
import { IssueCard } from './IssueCard';
import { SectionHeader } from './SectionHeader';
import { AppText } from './Text';

export interface PendingListProps {
  issues: Issue[];
  photosByIssue: Map<string, Photo[]>;
  projects: Map<string, Project>;
  /** Muestra el selector «agrupar por proyecto» solo en la vista global. */
  allowProjectGrouping?: boolean;
  onResolve: (issue: Issue) => void;
  emptyTitle?: string;
  emptyDescription?: string;
}

type GroupMode = IssueGroupBy | 'project';

export function PendingList({
  issues,
  photosByIssue,
  projects,
  allowProjectGrouping,
  onResolve,
  emptyTitle = 'No hay asuntos pendientes',
  emptyDescription = 'Cuando registres incidencias sin resolver aparecerán aquí, ordenadas por urgencia.',
}: PendingListProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<IssueFilter>({ onlyPending: true });
  const [groupMode, setGroupMode] = useState<GroupMode>(allowProjectGrouping ? 'project' : 'assignee');

  const floors = useMemo(() => distinctValues(issues, 'floor'), [issues]);
  const filtered = useMemo(() => sortByUrgency(filterIssues(issues, filter)), [issues, filter]);

  const groups = useMemo(() => {
    if (groupMode === 'project') {
      const map = new Map<string, Issue[]>();
      for (const issue of filtered) {
        const bucket = map.get(issue.projectId);
        if (bucket) bucket.push(issue);
        else map.set(issue.projectId, [issue]);
      }
      return [...map.entries()]
        .map(([projectId, items]) => ({
          key: projectId,
          label: projects.get(projectId)?.name ?? 'Proyecto',
          items,
        }))
        .sort((a, b) => a.label.localeCompare(b.label, 'es-ES'));
    }
    return groupIssues(filtered, groupMode);
  }, [filtered, groupMode, projects]);

  const toggle = <T extends string>(key: 'status' | 'priority', value: T) => {
    setFilter((current) => {
      const active = (current[key] ?? []) as string[];
      const next = active.includes(value)
        ? active.filter((entry) => entry !== value)
        : [...active, value];
      return { ...current, [key]: next.length > 0 ? next : undefined };
    });
  };

  const toggleFloor = (value: string) => {
    setFilter((current) => {
      const active = current.floor ?? [];
      const next = active.includes(value)
        ? active.filter((entry) => entry !== value)
        : [...active, value];
      return { ...current, floor: next.length > 0 ? next : undefined };
    });
  };

  const groupOptions: { value: GroupMode; label: string }[] = [
    ...(allowProjectGrouping ? [{ value: 'project' as GroupMode, label: 'Proyecto' }] : []),
    { value: 'assignee', label: 'Responsable' },
    { value: 'location', label: 'Planta y zona' },
  ];

  return (
    <View style={styles.container}>
      <View>
        <AppText variant="label" muted style={styles.groupLabel}>
          AGRUPAR POR
        </AppText>
        <View style={styles.chips}>
          {groupOptions.map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              selected={groupMode === option.value}
              onPress={() => setGroupMode(option.value)}
            />
          ))}
        </View>
      </View>

      <View>
        <AppText variant="label" muted style={styles.groupLabel}>
          FILTROS
        </AppText>
        <View style={styles.chips}>
          <Chip
            label="Solo sin resolver"
            compact
            selected={Boolean(filter.onlyPending)}
            onPress={() =>
              setFilter((current) => ({ ...current, onlyPending: !current.onlyPending }))
            }
          />
          <Chip
            label="Solo vencidas"
            compact
            selected={Boolean(filter.onlyOverdue)}
            onPress={() =>
              setFilter((current) => ({ ...current, onlyOverdue: !current.onlyOverdue }))
            }
          />
          {ISSUE_PRIORITIES.map((priority: IssuePriority) => (
            <Chip
              key={priority}
              label={PRIORITY_LABELS[priority]}
              compact
              selected={(filter.priority ?? []).includes(priority)}
              onPress={() => toggle('priority', priority)}
            />
          ))}
          {ISSUE_STATUSES.map((status: IssueStatus) => (
            <Chip
              key={status}
              label={STATUS_LABELS[status]}
              compact
              selected={(filter.status ?? []).includes(status)}
              onPress={() => toggle('status', status)}
            />
          ))}
          {floors.map((floor) => (
            <Chip
              key={floor}
              label={floor}
              compact
              selected={(filter.floor ?? []).includes(floor)}
              onPress={() => toggleFloor(floor)}
            />
          ))}
        </View>
      </View>

      {filtered.length === 0 ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          actionLabel="Quitar filtros"
          onAction={() => setFilter({})}
        />
      ) : (
        groups.map((group) => (
          <View key={group.key} style={styles.group}>
            <SectionHeader title={group.label} subtitle={`${group.items.length} ${group.items.length === 1 ? 'incidencia' : 'incidencias'}`} />
            <View style={styles.list}>
              {group.items.map((issue) => (
                <IssueCard
                  key={issue.id}
                  issue={issue}
                  photos={photosByIssue.get(issue.id) ?? []}
                  onPress={() => router.push(`/incidencia/${issue.id}`)}
                  testID={`pendiente-${issue.id}`}
                  footer={
                    issue.status === 'resolved' ? null : (
                      <Button
                        label="Marcar como resuelta"
                        variant="secondary"
                        onPress={() => onResolve(issue)}
                      />
                    )
                  }
                />
              ))}
            </View>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.lg },
  groupLabel: { marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  group: { gap: spacing.md },
  list: { gap: spacing.md },
});
