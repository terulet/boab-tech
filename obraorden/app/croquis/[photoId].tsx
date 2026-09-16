import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { getPhoto, updatePhotoSketch } from '@/data/repositories/photos';
import { createId } from '@/domain/ids';
import {
  EMPTY_SKETCH,
  addLine,
  findLineNearPoint,
  formatMeters,
  parseMetersInput,
  removeLine,
  snapEndpoint,
  updateLine,
  type Point,
} from '@/domain/sketch';
import type { DimensionLine, Photo, SketchData } from '@/domain/types';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { Button } from '@/ui/components/Button';
import { DataGate } from '@/ui/components/DataGate';
import { DimensionCanvas } from '@/ui/components/DimensionCanvas';
import { EmptyState } from '@/ui/components/EmptyState';
import { Field } from '@/ui/components/Field';
import { LoadingState, Screen } from '@/ui/components/Screen';
import { Sheet } from '@/ui/components/Sheet';
import { AppText } from '@/ui/components/Text';
import { colors, spacing } from '@/ui/theme';

/** Tipo de acción en curso: una línea recién trazada o una ya existente. */
type Pending = { kind: 'new'; endpoints: Omit<DimensionLine, 'id' | 'meters' | 'label'> } | { kind: 'edit'; line: DimensionLine };

function SketchEditor({ photo }: { photo: Photo }) {
  const router = useRouter();
  const { mutate } = useDatabase();
  const [sketch, setSketch] = useState<SketchData>(() => photo.sketch ?? EMPTY_SKETCH);
  const [pendingPoint, setPendingPoint] = useState<Point | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [valueText, setValueText] = useState('');
  const [valueError, setValueError] = useState<string | null>(null);

  const aspectRatio = photo.width && photo.height ? photo.width / photo.height : 4 / 3;

  const persist = async (next: SketchData) => {
    setSketch(next);
    await mutate((driver) => updatePhotoSketch(driver, photo.id, next));
  };

  const closeSheet = () => {
    setPending(null);
    setPendingPoint(null);
    setValueText('');
    setValueError(null);
  };

  const handleTap = (point: Point) => {
    const hit = findLineNearPoint(sketch.lines, point);
    if (hit) {
      setPending({ kind: 'edit', line: hit });
      setValueText(String(hit.meters).replace('.', ','));
      setValueError(null);
      return;
    }

    if (!pendingPoint) {
      setPendingPoint(point);
      return;
    }

    const snapped = snapEndpoint(pendingPoint, point, aspectRatio);
    setPending({
      kind: 'new',
      endpoints: { x1: pendingPoint.x, y1: pendingPoint.y, x2: snapped.x, y2: snapped.y },
    });
    setPendingPoint(null);
    setValueText('');
    setValueError(null);
  };

  const confirmValue = async () => {
    const meters = parseMetersInput(valueText);
    if (meters == null) {
      setValueError('Escribe una medida en metros, por ejemplo 3,45.');
      return;
    }

    if (pending?.kind === 'new') {
      const line: DimensionLine = { id: createId(), ...pending.endpoints, meters, label: null };
      await persist(addLine(sketch, line));
    } else if (pending?.kind === 'edit') {
      await persist(updateLine(sketch, pending.line.id, { meters }));
    }
    closeSheet();
  };

  const deleteLine = async () => {
    if (pending?.kind !== 'edit') return;
    await persist(removeLine(sketch, pending.line.id));
    closeSheet();
  };

  const editExistingLine = (line: DimensionLine) => {
    setPending({ kind: 'edit', line });
    setValueText(String(line.meters).replace('.', ','));
    setValueError(null);
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Croquis' }} />
      <Screen footer={<Button label="Listo" size="large" onPress={() => router.back()} testID="croquis-listo" />}>
        <DimensionCanvas
          imageUri={photo.localUri}
          aspectRatio={aspectRatio}
          lines={sketch.lines}
          pendingPoint={pendingPoint}
          onTap={handleTap}
          testID="lienzo-croquis"
        />

        {pendingPoint ? (
          <View style={styles.banner}>
            <AppText variant="caption" color={colors.action} style={styles.bannerText}>
              Toca el otro extremo de la medida
            </AppText>
            <Button label="Cancelar" variant="ghost" onPress={() => setPendingPoint(null)} />
          </View>
        ) : (
          <AppText variant="caption" muted style={styles.hint}>
            {sketch.lines.length === 0
              ? 'Toca dos puntos de la imagen para añadir tu primera medida. Las líneas casi horizontales o verticales se enderezan solas.'
              : 'Toca dos puntos para añadir otra medida, o toca una medida ya puesta para editarla.'}
          </AppText>
        )}

        {sketch.lines.length > 0 ? (
          <View style={styles.list}>
            <AppText variant="label" muted style={styles.listLabel}>
              MEDIDAS AÑADIDAS
            </AppText>
            {sketch.lines.map((line) => (
              <View key={line.id} style={styles.listRow}>
                <AppText variant="subheading">{formatMeters(line.meters)}</AppText>
                <Button
                  label="Editar"
                  variant="secondary"
                  onPress={() => editExistingLine(line)}
                  testID={`editar-cota-${line.id}`}
                />
              </View>
            ))}
          </View>
        ) : null}
      </Screen>

      <Sheet
        visible={pending != null}
        title={pending?.kind === 'edit' ? 'Editar medida' : 'Nueva medida'}
        onClose={closeSheet}>
        <Field
          label="Medida (metros)"
          value={valueText}
          onChangeText={(text) => {
            setValueText(text);
            if (valueError) setValueError(null);
          }}
          placeholder="3,45"
          keyboardType="decimal-pad"
          error={valueError}
          autoFocus
          testID="campo-medida"
        />
        <Button label="Guardar" size="large" onPress={confirmValue} testID="guardar-medida" />
        {pending?.kind === 'edit' ? (
          <Button label="Eliminar esta medida" variant="danger" onPress={deleteLine} />
        ) : null}
      </Sheet>
    </>
  );
}

function SketchEditorScreen({ photoId }: { photoId: string }) {
  const router = useRouter();
  const { data: photo, loading } = useQuery((driver) => getPhoto(driver, photoId), [photoId]);

  if (loading && photo === undefined) {
    return (
      <Screen scroll={false}>
        <LoadingState />
      </Screen>
    );
  }

  if (!photo) {
    return (
      <Screen>
        <EmptyState
          title="Croquis no encontrado"
          description="Puede que se haya eliminado desde otra pantalla."
          actionLabel="Volver"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  return <SketchEditor key={photo.id} photo={photo} />;
}

export default function SketchEditorRoute() {
  const { photoId } = useLocalSearchParams<{ photoId: string }>();

  return (
    <DataGate>
      <SketchEditorScreen photoId={String(photoId)} />
    </DataGate>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  bannerText: { flex: 1 },
  hint: { marginTop: spacing.md },
  list: { marginTop: spacing.xl },
  listLabel: { marginBottom: spacing.sm },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
});
