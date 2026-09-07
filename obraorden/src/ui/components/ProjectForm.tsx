import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { createId } from '@/domain/ids';
import type { Project } from '@/domain/types';
import { storeImage } from '@/files/mediaStore';
import { pickFromLibrary } from '@/files/photoPicker';

import { confirmAction, notify } from '../confirm';
import { colors, radius, spacing } from '../theme';
import { Button } from './Button';
import { Field } from './Field';
import { AppText } from './Text';

export interface ProjectFormValues {
  name: string;
  address: string;
  client: string;
  internalCode: string;
  studioName: string;
  logoUri: string | null;
  notes: string;
}

export function emptyProjectValues(): ProjectFormValues {
  return { name: '', address: '', client: '', internalCode: '', studioName: '', logoUri: null, notes: '' };
}

export function projectToValues(project: Project): ProjectFormValues {
  return {
    name: project.name,
    address: project.address ?? '',
    client: project.client ?? '',
    internalCode: project.internalCode ?? '',
    studioName: project.studioName ?? '',
    logoUri: project.logoUri,
    notes: project.notes ?? '',
  };
}

export interface ProjectFormProps {
  values: ProjectFormValues;
  onChange: (values: ProjectFormValues) => void;
  error?: string | null;
}

export function ProjectForm({ values, onChange, error }: ProjectFormProps) {
  const [loadingLogo, setLoadingLogo] = useState(false);

  const set = <K extends keyof ProjectFormValues>(key: K, value: ProjectFormValues[K]) =>
    onChange({ ...values, [key]: value });

  const pickLogo = async () => {
    setLoadingLogo(true);
    try {
      const result = await pickFromLibrary(1);
      if (result.status === 'cancelled') return;
      if (result.status !== 'ok') {
        notify('No se ha podido añadir el logotipo', result.message);
        return;
      }
      const asset = result.assets[0];
      if (!asset) return;
      const stored = await storeImage(asset.uri, { projectId: 'logotipos', id: createId() });
      set('logoUri', stored.localUri);
    } catch (caught) {
      notify(
        'No se ha podido añadir el logotipo',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    } finally {
      setLoadingLogo(false);
    }
  };

  const removeLogo = async () => {
    const confirmed = await confirmAction({
      title: 'Quitar el logotipo',
      message: 'El logotipo dejará de aparecer en los informes de este proyecto.',
      confirmLabel: 'Quitar',
      destructive: true,
    });
    if (confirmed) set('logoUri', null);
  };

  return (
    <View>
      <Field
        label="Nombre del proyecto"
        required
        value={values.name}
        onChangeText={(text) => set('name', text)}
        placeholder="Reforma Vivienda Centro"
        error={error}
        testID="campo-nombre-proyecto"
      />
      <Field
        label="Dirección"
        value={values.address}
        onChangeText={(text) => set('address', text)}
        placeholder="Calle Mayor 42, 2.º"
      />
      <Field
        label="Cliente"
        value={values.client}
        onChangeText={(text) => set('client', text)}
        placeholder="Comunidad de propietarios"
      />
      <Field
        label="Código interno"
        value={values.internalCode}
        onChangeText={(text) => set('internalCode', text)}
        placeholder="RVC-2026-07"
        autoCapitalize="characters"
      />
      <Field
        label="Arquitecto o estudio"
        value={values.studioName}
        onChangeText={(text) => set('studioName', text)}
        placeholder="Nombre que aparecerá en el informe"
      />

      <View style={styles.logoBlock}>
        <AppText variant="label" muted style={styles.logoLabel}>
          LOGOTIPO (OPCIONAL)
        </AppText>
        <View style={styles.logoRow}>
          {values.logoUri ? (
            <Image
              source={{ uri: values.logoUri }}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="Logotipo del proyecto"
              accessibilityIgnoresInvertColors
            />
          ) : (
            <View style={[styles.logo, styles.logoPlaceholder]}>
              <AppText variant="caption" muted>
                Sin logo
              </AppText>
            </View>
          )}
          <View style={styles.logoActions}>
            <Button
              label={values.logoUri ? 'Cambiar' : 'Añadir logotipo'}
              variant="secondary"
              loading={loadingLogo}
              onPress={pickLogo}
            />
            {values.logoUri ? <Button label="Quitar" variant="ghost" onPress={removeLogo} /> : null}
          </View>
        </View>
      </View>

      <Field
        label="Notas"
        value={values.notes}
        onChangeText={(text) => set('notes', text)}
        placeholder="Información útil para las visitas"
        multiline
        hint="Puedes dictar el texto con el micrófono del teclado de iOS."
      />
    </View>
  );
}

const styles = StyleSheet.create({
  logoBlock: { marginBottom: spacing.lg },
  logoLabel: { marginBottom: spacing.xs },
  logoRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  logo: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  logoPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  logoActions: { flex: 1, gap: spacing.sm },
});
