import { useRouter } from 'expo-router';
import React, { useState } from 'react';

import { getStudioProfile, saveStudioProfile } from '@/data/repositories/studioProfile';
import type { StudioProfile } from '@/domain/types';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { Button } from '@/ui/components/Button';
import { DataGate } from '@/ui/components/DataGate';
import { LoadingState, Screen } from '@/ui/components/Screen';
import {
  StudioProfileForm,
  emptyStudioProfileValues,
  validateStudioProfile,
  type StudioProfileFormValues,
} from '@/ui/components/StudioProfileForm';
import { notify } from '@/ui/confirm';

function valuesFromProfile(profile: StudioProfile | null): StudioProfileFormValues {
  if (!profile) return emptyStudioProfileValues();
  return { name: profile.name ?? '', email: profile.email ?? '', logoUri: profile.logoUri };
}

/**
 * Editor con el perfil ya cargado. Se monta con `key` cuando llega el perfil
 * para que el estado inicial del formulario se calcule una sola vez.
 */
function ProfileEditor({ profile }: { profile: StudioProfile | null }) {
  const router = useRouter();
  const { mutate } = useDatabase();
  const [values, setValues] = useState<StudioProfileFormValues>(() => valuesFromProfile(profile));
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const validation = validateStudioProfile(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setSaving(true);
    try {
      await mutate((driver) =>
        saveStudioProfile(driver, {
          name: values.name,
          email: values.email,
          logoUri: values.logoUri,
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
    <Screen
      footer={<Button label="Guardar cambios" size="large" loading={saving} onPress={save} />}>
      <StudioProfileForm
        values={values}
        onChange={(next) => {
          setValues(next);
          if (Object.keys(errors).length > 0) setErrors({});
        }}
        errors={errors}
      />
    </Screen>
  );
}

function MyDataScreen() {
  const { data: profile, loading } = useQuery((driver) => getStudioProfile(driver), []);

  if (loading && profile === undefined) {
    return (
      <Screen scroll={false}>
        <LoadingState />
      </Screen>
    );
  }

  return <ProfileEditor key={profile?.updatedAt ?? 'nuevo'} profile={profile ?? null} />;
}

export default function MyDataRoute() {
  return (
    <DataGate>
      <MyDataScreen />
    </DataGate>
  );
}
