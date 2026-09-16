import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { createId } from '@/domain/ids';
import { storeImage } from '@/files/mediaStore';
import { pickFromLibrary } from '@/files/photoPicker';

import { confirmAction, notify } from '../confirm';
import { colors, radius, spacing } from '../theme';
import { Button } from './Button';
import { AppText } from './Text';

export interface LogoPickerProps {
  label?: string;
  logoUri: string | null;
  onChange: (logoUri: string | null) => void;
  /** Texto accesible de la imagen; identifica de quién es el logotipo. */
  accessibilityLabel?: string;
}

/**
 * Selector de logotipo compartido por el formulario de proyecto y el perfil
 * del estudio. Guarda la imagen en el almacén administrado de la aplicación,
 * igual que cualquier otra fotografía.
 */
export function LogoPicker({
  label = 'LOGOTIPO (OPCIONAL)',
  logoUri,
  onChange,
  accessibilityLabel = 'Logotipo',
}: LogoPickerProps) {
  const [loading, setLoading] = useState(false);

  const pick = async () => {
    setLoading(true);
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
      onChange(stored.localUri);
    } catch (caught) {
      notify(
        'No se ha podido añadir el logotipo',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    } finally {
      setLoading(false);
    }
  };

  const remove = async () => {
    const confirmed = await confirmAction({
      title: 'Quitar el logotipo',
      message: 'El logotipo dejará de aparecer en los informes.',
      confirmLabel: 'Quitar',
      destructive: true,
    });
    if (confirmed) onChange(null);
  };

  return (
    <View style={styles.block}>
      <AppText variant="label" muted style={styles.label}>
        {label}
      </AppText>
      <View style={styles.row}>
        {logoUri ? (
          <Image
            source={{ uri: logoUri }}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel={accessibilityLabel}
            accessibilityIgnoresInvertColors
          />
        ) : (
          <View style={[styles.logo, styles.placeholder]}>
            <AppText variant="caption" muted>
              Sin logo
            </AppText>
          </View>
        )}
        <View style={styles.actions}>
          <Button
            label={logoUri ? 'Cambiar' : 'Añadir logotipo'}
            variant="secondary"
            loading={loading}
            onPress={pick}
          />
          {logoUri ? <Button label="Quitar" variant="ghost" onPress={remove} /> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { marginBottom: spacing.lg },
  label: { marginBottom: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  logo: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  actions: { flex: 1, gap: spacing.sm },
});
