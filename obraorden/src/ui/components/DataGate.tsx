import React from 'react';

import { useDatabase } from '@/state/DatabaseProvider';

import { EmptyState } from './EmptyState';
import { LoadingState, Screen } from './Screen';

/**
 * Muestra el estado de la base de datos antes de dejar pasar a la pantalla.
 * Evita repetir el mismo `if (loading)` en cada ruta.
 */
export function DataGate({ children }: { children: React.ReactNode }) {
  const { status, error, retry } = useDatabase();

  if (status === 'loading') {
    return (
      <Screen scroll={false}>
        <LoadingState label="Abriendo los datos guardados en el dispositivo…" />
      </Screen>
    );
  }

  if (status === 'error') {
    return (
      <Screen>
        <EmptyState
          tone="error"
          title="No se ha podido abrir la base de datos"
          description={
            error?.message ??
            'Ha ocurrido un problema al leer los datos locales. Vuelve a intentarlo; si persiste, reinstala la aplicación.'
          }
          actionLabel="Reintentar"
          onAction={retry}
        />
      </Screen>
    );
  }

  return <>{children}</>;
}
