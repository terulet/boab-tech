import { useRouter } from 'expo-router';
import React, { useState } from 'react';

import { createProject } from '@/data/repositories/projects';
import { getStudioProfile } from '@/data/repositories/studioProfile';
import type { StudioProfile } from '@/domain/types';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { useFormDraft } from '@/state/useFormDraft';
import { Button } from '@/ui/components/Button';
import { DataGate } from '@/ui/components/DataGate';
import { DraftBanner } from '@/ui/components/DraftBanner';
import {
  ProjectForm,
  emptyProjectValues,
  type ProjectFormValues,
} from '@/ui/components/ProjectForm';
import { LoadingState, Screen } from '@/ui/components/Screen';
import { AppText } from '@/ui/components/Text';
import { notify } from '@/ui/confirm';

/**
 * Valores iniciales del formulario: el nombre y el logotipo del perfil se
 * proponen como punto de partida, no como una atadura. Este proyecto puede
 * llevar un logo distinto (por ejemplo, el del cliente).
 */
function seedFromProfile(profile: StudioProfile | null): ProjectFormValues {
  const base = emptyProjectValues();
  if (!profile) return base;
  return { ...base, studioName: profile.name ?? '', logoUri: profile.logoUri };
}

function NewProjectForm({ profile }: { profile: StudioProfile | null }) {
  const router = useRouter();
  const { mutate } = useDatabase();
  const [values, setValues] = useState<ProjectFormValues>(() => seedFromProfile(profile));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const draft = useFormDraft<ProjectFormValues>('proyecto-nuevo', values, {
    hasContent: values.name.trim().length > 0,
  });

  const save = async () => {
    if (values.name.trim().length === 0) {
      setError('El nombre del proyecto es obligatorio.');
      return;
    }

    setSaving(true);
    try {
      const project = await mutate((driver) =>
        createProject(driver, {
          name: values.name,
          address: values.address,
          client: values.client,
          internalCode: values.internalCode,
          studioName: values.studioName,
          logoUri: values.logoUri,
          notes: values.notes,
        })
      );
      draft.clear();
      router.replace(`/proyectos/${project.id}`);
    } catch (caught) {
      notify(
        'No se ha podido crear el proyecto',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      footer={
        <Button label="Crear proyecto" size="large" loading={saving} onPress={save} testID="guardar-proyecto" />
      }>
      <AppText muted>
        Solo el nombre es obligatorio. El resto de datos aparecerán en la cabecera de los informes.
      </AppText>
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

      <ProjectForm
        values={values}
        onChange={(next) => {
          setValues(next);
          if (error) setError(null);
        }}
        error={error}
        studioNameHint={
          profile?.name && values.studioName === profile.name
            ? 'Rellenado desde «Mis datos». Puedes cambiarlo para este proyecto.'
            : undefined
        }
      />
    </Screen>
  );
}

function NewProjectScreen() {
  const { data: profile, loading } = useQuery((driver) => getStudioProfile(driver), []);

  if (loading && profile === undefined) {
    return (
      <Screen scroll={false}>
        <LoadingState />
      </Screen>
    );
  }

  return <NewProjectForm key={profile ? 'con-perfil' : 'sin-perfil'} profile={profile ?? null} />;
}

export default function NewProjectRoute() {
  return (
    <DataGate>
      <NewProjectScreen />
    </DataGate>
  );
}
