import { Redirect } from 'expo-router';
import React from 'react';

import { getStudioProfile } from '@/data/repositories/studioProfile';
import { useQuery } from '@/state/DatabaseProvider';
import { DataGate } from '@/ui/components/DataGate';
import { LoadingState, Screen } from '@/ui/components/Screen';

/**
 * La primera vez, sin perfil guardado, se pasa por la bienvenida antes que
 * por cualquier otra pantalla.
 */
function IndexRedirect() {
  const { data: profile, loading } = useQuery((driver) => getStudioProfile(driver), []);

  if (loading && profile === undefined) {
    return (
      <Screen scroll={false}>
        <LoadingState label="Abriendo ObraOrden…" />
      </Screen>
    );
  }

  if (!profile?.onboardingCompleted) {
    return <Redirect href="/bienvenida" />;
  }

  return <Redirect href="/proyectos" />;
}

export default function Index() {
  return (
    <DataGate>
      <IndexRedirect />
    </DataGate>
  );
}
