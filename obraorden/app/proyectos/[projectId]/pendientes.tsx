import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';

import { listIssuesByProject, setIssueStatus } from '@/data/repositories/issues';
import { listPhotosByProject } from '@/data/repositories/photos';
import { getProject } from '@/data/repositories/projects';
import type { Issue, Photo, Project } from '@/domain/types';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { DataGate } from '@/ui/components/DataGate';
import { PendingList } from '@/ui/components/PendingList';
import { LoadingState, Screen } from '@/ui/components/Screen';
import { notify } from '@/ui/confirm';

function ProjectPendingScreen({ projectId }: { projectId: string }) {
  const { mutate } = useDatabase();
  const { data: project } = useQuery((driver) => getProject(driver, projectId), [projectId]);
  const { data: issues, loading } = useQuery(
    (driver) => listIssuesByProject(driver, projectId),
    [projectId]
  );
  const { data: photos } = useQuery((driver) => listPhotosByProject(driver, projectId), [projectId]);

  const projects = useMemo(() => {
    const map = new Map<string, Project>();
    if (project) map.set(project.id, project);
    return map;
  }, [project]);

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
    <>
      <Stack.Screen options={{ title: project ? `Pendientes · ${project.name}` : 'Pendientes' }} />
      <Screen>
        <PendingList
          issues={issues ?? []}
          photosByIssue={photosByIssue}
          projects={projects}
          onResolve={resolve}
          emptyDescription="Este proyecto no tiene incidencias que coincidan con los filtros seleccionados."
        />
      </Screen>
    </>
  );
}

export default function ProjectPendingRoute() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();

  return (
    <DataGate>
      <ProjectPendingScreen projectId={String(projectId)} />
    </DataGate>
  );
}
