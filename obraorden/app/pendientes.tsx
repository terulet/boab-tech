import React, { useMemo } from 'react';

import { toPhoto, type PhotoRow } from '@/data/mappers';
import { listAllIssues, setIssueStatus } from '@/data/repositories/issues';
import { listProjectSummaries } from '@/data/repositories/projects';
import type { SqlDriver } from '@/data/sql/driver';
import type { Issue, Photo, Project } from '@/domain/types';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { DataGate } from '@/ui/components/DataGate';
import { PendingList } from '@/ui/components/PendingList';
import { LoadingState, Screen } from '@/ui/components/Screen';
import { notify } from '@/ui/confirm';

async function listAllPhotos(driver: SqlDriver): Promise<Photo[]> {
  const rows = await driver.getAllAsync<PhotoRow>(
    'SELECT * FROM photos WHERE issue_id IS NOT NULL ORDER BY sort_order ASC'
  );
  return rows.map(toPhoto);
}

function AllPendingScreen() {
  const { mutate } = useDatabase();
  const { data: issues, loading } = useQuery((driver) => listAllIssues(driver), []);
  const { data: summaries } = useQuery((driver) => listProjectSummaries(driver), []);
  const { data: photos } = useQuery((driver) => listAllPhotos(driver), []);

  const projects = useMemo(() => {
    const map = new Map<string, Project>();
    for (const summary of summaries ?? []) map.set(summary.project.id, summary.project);
    return map;
  }, [summaries]);

  const photosByIssue = useMemo(() => {
    const map = new Map<string, Photo[]>();
    for (const photo of photos ?? []) {
      if (!photo.issueId) continue;
      const bucket = map.get(photo.issueId);
      if (bucket) bucket.push(photo);
      else map.set(photo.issueId, [photo]);
    }
    return map;
  }, [photos]);

  const resolve = async (issue: Issue) => {
    try {
      await mutate((driver) => setIssueStatus(driver, issue.id, 'resolved'));
    } catch (caught) {
      notify(
        'No se ha podido actualizar la incidencia',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    }
  };

  if (loading && !issues) {
    return (
      <Screen scroll={false}>
        <LoadingState label="Cargando pendientes…" />
      </Screen>
    );
  }

  return (
    <Screen>
      <PendingList
        issues={issues ?? []}
        photosByIssue={photosByIssue}
        projects={projects}
        allowProjectGrouping
        onResolve={resolve}
        emptyDescription="Cuando registres incidencias sin resolver en cualquier proyecto aparecerán aquí, con las críticas y vencidas primero."
      />
    </Screen>
  );
}

export default function AllPendingRoute() {
  return (
    <DataGate>
      <AllPendingScreen />
    </DataGate>
  );
}
