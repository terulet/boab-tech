import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';

import { getProject, updateProject } from '@/data/repositories/projects';
import type { Project } from '@/domain/types';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { Button } from '@/ui/components/Button';
import { DataGate } from '@/ui/components/DataGate';
import { EmptyState } from '@/ui/components/EmptyState';
import {
  ProjectForm,
  projectToValues,
  type ProjectFormValues,
} from '@/ui/components/ProjectForm';
import { LoadingState, Screen } from '@/ui/components/Screen';
import { notify } from '@/ui/confirm';

/**
 * Formulario ya con el proyecto cargado. Se monta con `key={project.id}` para
 * que el estado inicial se calcule una sola vez, sin efectos de sincronización.
 */
function ProjectEditor({ project }: { project: Project }) {
  const router = useRouter();
  const { mutate } = useDatabase();
  const [values, setValues] = useState<ProjectFormValues>(() => projectToValues(project));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (values.name.trim().length === 0) {
      setError('El nombre del proyecto es obligatorio.');
      return;
    }
    setSaving(true);
    try {
      await mutate((driver) =>
        updateProject(driver, project.id, {
          name: values.name,
          address: values.address,
          client: values.client,
          internalCode: values.internalCode,
          studioName: values.studioName,
          logoUri: values.logoUri,
          notes: values.notes,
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
    <Screen footer={<Button label="Guardar cambios" size="large" loading={saving} onPress={save} />}>
      <ProjectForm
        values={values}
        onChange={(next) => {
          setValues(next);
          if (error) setError(null);
        }}
        error={error}
      />
    </Screen>
  );
}

function EditProjectScreen({ projectId }: { projectId: string }) {
  const router = useRouter();
  const { data: project, loading } = useQuery(
    (driver) => getProject(driver, projectId),
    [projectId]
  );

  if (loading && !project) {
    return (
      <Screen scroll={false}>
        <LoadingState />
      </Screen>
    );
  }

  if (!project) {
    return (
      <Screen>
        <EmptyState
          title="Proyecto no encontrado"
          description="Es posible que se haya eliminado desde otra pantalla."
          actionLabel="Volver a proyectos"
          onAction={() => router.replace('/proyectos')}
        />
      </Screen>
    );
  }

  return <ProjectEditor key={project.id} project={project} />;
}

export default function EditProjectRoute() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();

  return (
    <DataGate>
      <EditProjectScreen projectId={String(projectId)} />
    </DataGate>
  );
}
