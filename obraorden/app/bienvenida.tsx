import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';

import { saveStudioProfile } from '@/data/repositories/studioProfile';
import { useDatabase } from '@/state/DatabaseProvider';
import { Button } from '@/ui/components/Button';
import { Screen } from '@/ui/components/Screen';
import {
  StudioProfileForm,
  emptyStudioProfileValues,
  validateStudioProfile,
  type StudioProfileFormValues,
} from '@/ui/components/StudioProfileForm';
import { AppText } from '@/ui/components/Text';
import { notify } from '@/ui/confirm';
import { spacing } from '@/ui/theme';

/**
 * Primera pantalla que ve el usuario. Se rellena una sola vez: el nombre y el
 * logotipo se usan luego en cada proyecto nuevo, y el correo es a donde se
 * enviarán los informes.
 */
export default function WelcomeScreen() {
  const router = useRouter();
  const { mutate } = useDatabase();
  const [values, setValues] = useState<StudioProfileFormValues>(emptyStudioProfileValues);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [saving, setSaving] = useState(false);

  const start = async () => {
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
      router.replace('/proyectos');
    } catch (caught) {
      notify(
        'No se han podido guardar tus datos',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      footer={
        <Button
          label="Empezar"
          size="large"
          loading={saving}
          onPress={start}
          testID="empezar-bienvenida"
        />
      }>
      <AppText variant="title" style={styles.title}>
        Bienvenido a ObraOrden
      </AppText>
      <AppText muted style={styles.intro}>
        Antes de la primera visita, cuéntanos quién eres. Lo usaremos para rellenar tus
        proyectos y para enviarte los informes por correo. Solo hace falta una vez, y todo se
        queda en este dispositivo.
      </AppText>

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

const styles = StyleSheet.create({
  title: { marginBottom: spacing.sm },
  intro: { marginBottom: spacing.xl, lineHeight: 22 },
});
