import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Platform, StyleSheet } from 'react-native';

import { MIGRATIONS } from '@/data/migrations';
import { listManagedUris } from '@/data/repositories/photos';
import { listReportUris } from '@/data/repositories/reports';
import { getStudioProfile } from '@/data/repositories/studioProfile';
import { hasDemoData, loadDemoData, removeDemoData } from '@/demo/seed';
import { localSuggestionProvider } from '@/domain/ai/localRules';
import { availableDiskSpace, removeOrphanFiles } from '@/files/mediaStore';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { DataGate } from '@/ui/components/DataGate';
import { Screen } from '@/ui/components/Screen';
import { SectionHeader } from '@/ui/components/SectionHeader';
import { AppText } from '@/ui/components/Text';
import { confirmAction, notify } from '@/ui/confirm';
import { spacing } from '@/ui/theme';

function formatBytes(bytes: number | null): string {
  if (bytes == null) return 'No disponible';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 || unit === 0 ? 0 : 1)} ${units[unit]}`;
}

function SettingsScreen() {
  const router = useRouter();
  const { mutate } = useDatabase();
  const { data: demoLoaded } = useQuery((driver) => hasDemoData(driver), []);
  const { data: profile } = useQuery((driver) => getStudioProfile(driver), []);
  const [busy, setBusy] = useState<'load' | 'remove' | 'clean' | null>(null);

  const load = async () => {
    setBusy('load');
    try {
      const result = await mutate((driver) => loadDemoData(driver));
      notify(
        'Datos de ejemplo cargados',
        `Se ha creado el proyecto de demostración con ${result.issueCount} incidencias y ${result.photoCount} fotografías generadas por la propia aplicación.`
      );
      router.replace(`/proyectos/${result.projectId}`);
    } catch (caught) {
      notify(
        'No se han podido cargar los datos de ejemplo',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    const confirmed = await confirmAction({
      title: 'Eliminar los datos de ejemplo',
      message:
        'Se eliminará únicamente el proyecto de demostración con sus visitas, incidencias y fotografías. Tus proyectos reales no se tocan.',
      confirmLabel: 'Eliminar ejemplo',
      destructive: true,
    });
    if (!confirmed) return;

    setBusy('remove');
    try {
      const removed = await mutate((driver) => removeDemoData(driver));
      notify(
        'Datos de ejemplo eliminados',
        removed > 0 ? 'El proyecto de demostración ya no está.' : 'No había datos de ejemplo.'
      );
    } catch (caught) {
      notify(
        'No se han podido eliminar los datos de ejemplo',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    } finally {
      setBusy(null);
    }
  };

  const clean = async () => {
    const confirmed = await confirmAction({
      title: 'Limpiar archivos huérfanos',
      message:
        'Se revisará el almacén de la aplicación y se borrarán solo los archivos que ya no estén asociados a ninguna fotografía. No se toca la fototeca del sistema.',
      confirmLabel: 'Limpiar',
    });
    if (!confirmed) return;

    setBusy('clean');
    try {
      const known = await mutate(async (driver) => {
        const [photos, reports] = await Promise.all([
          listManagedUris(driver),
          listReportUris(driver),
        ]);
        return [...photos, ...reports];
      });
      const result = removeOrphanFiles(known);
      notify(
        'Limpieza terminada',
        `Se han revisado ${result.inspected} archivos y se han eliminado ${result.removed}.`
      );
    } catch (caught) {
      notify(
        'No se ha podido completar la limpieza',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen>
      <SectionHeader title="Mis datos" subtitle="Cómo apareces en los proyectos y en el correo" />
      <Card>
        <AppText variant="subheading">{profile?.name || 'Sin nombre todavía'}</AppText>
        <AppText variant="caption" muted style={styles.paragraph}>
          {profile?.email || 'Sin correo todavía'}
        </AppText>
        <Button
          label="Editar mis datos"
          variant="secondary"
          onPress={() => router.push('/mis-datos')}
          style={styles.action}
          testID="editar-mis-datos"
        />
      </Card>

      <SectionHeader
        title="Datos de demostración"
        subtitle="Para probar el recorrido completo sin usar datos reales"
      />
      <Card>
        <AppText variant="subheading">Reforma Vivienda Centro</AppText>
        <AppText variant="caption" muted style={styles.paragraph}>
          Un proyecto de ejemplo con dos visitas (una finalizada y otra en curso), varias plantas y
          zonas, seis incidencias con estados y prioridades distintas y fotografías generadas por la
          propia aplicación. Se puede eliminar en cualquier momento sin afectar a tus proyectos.
        </AppText>
        <Button
          label={demoLoaded ? 'Volver a cargar el ejemplo' : 'Cargar datos de ejemplo'}
          onPress={load}
          loading={busy === 'load'}
          style={styles.action}
          testID="cargar-demo"
        />
        {demoLoaded ? (
          <Button
            label="Eliminar datos de ejemplo"
            variant="danger"
            onPress={remove}
            loading={busy === 'remove'}
            style={styles.action}
            testID="eliminar-demo"
          />
        ) : null}
      </Card>

      <SectionHeader title="Almacenamiento" subtitle="Archivos que gestiona la aplicación" />
      <Card>
        <AppText variant="caption" muted style={styles.paragraph}>
          Espacio libre en el dispositivo: {formatBytes(availableDiskSpace())}.
        </AppText>
        <AppText variant="caption" muted style={styles.paragraph}>
          ObraOrden guarda una copia propia de cada fotografía para que el informe siga funcionando
          aunque muevas o borres el original. Nunca modifica ni elimina las fotos de tu fototeca.
        </AppText>
        <Button
          label="Limpiar archivos huérfanos"
          variant="secondary"
          onPress={clean}
          loading={busy === 'clean'}
          style={styles.action}
        />
      </Card>

      <SectionHeader title="Privacidad y sugerencias" />
      <Card>
        <AppText variant="caption" muted style={styles.paragraph}>
          Todo funciona en el dispositivo: no hay cuenta, ni servidor, ni sincronización. Las
          sugerencias de campos usan «{localSuggestionProvider.label}»
          {localSuggestionProvider.usesNetwork ? '' : ' y no envían nada fuera del dispositivo'}. El
          dictado lo hace el teclado de iOS, con sus propios ajustes de privacidad.
        </AppText>
      </Card>

      <SectionHeader title="Acerca de" />
      <Card>
        <AppText variant="caption" muted>
          ObraOrden · versión 1.0.0 · plataforma {Platform.OS}
        </AppText>
        <AppText variant="caption" muted style={styles.paragraph}>
          Esquema de datos en la migración {MIGRATIONS.length} de {MIGRATIONS.length}.
        </AppText>
      </Card>
    </Screen>
  );
}

export default function SettingsRoute() {
  return (
    <DataGate>
      <SettingsScreen />
    </DataGate>
  );
}

const styles = StyleSheet.create({
  paragraph: { marginTop: spacing.sm, lineHeight: 20 },
  action: { marginTop: spacing.md },
});
