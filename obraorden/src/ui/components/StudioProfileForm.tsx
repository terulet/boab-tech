import React from 'react';

import { isLikelyEmail } from '@/domain/email';

import { Field } from './Field';
import { LogoPicker } from './LogoPicker';

export interface StudioProfileFormValues {
  name: string;
  email: string;
  logoUri: string | null;
}

export function emptyStudioProfileValues(): StudioProfileFormValues {
  return { name: '', email: '', logoUri: null };
}

export function validateStudioProfile(values: StudioProfileFormValues): {
  name?: string;
  email?: string;
} {
  const errors: { name?: string; email?: string } = {};
  if (values.name.trim().length === 0) {
    errors.name = 'Escribe tu nombre o el del estudio.';
  }
  if (values.email.trim().length === 0) {
    errors.email = 'El correo es necesario para enviar los informes.';
  } else if (!isLikelyEmail(values.email)) {
    errors.email = 'Revisa el correo: no parece completo.';
  }
  return errors;
}

export interface StudioProfileFormProps {
  values: StudioProfileFormValues;
  onChange: (values: StudioProfileFormValues) => void;
  errors?: { name?: string; email?: string };
}

/** Datos del arquitecto o estudio: se usan en la bienvenida y en «Mis datos». */
export function StudioProfileForm({ values, onChange, errors }: StudioProfileFormProps) {
  const set = <K extends keyof StudioProfileFormValues>(
    key: K,
    value: StudioProfileFormValues[K]
  ) => onChange({ ...values, [key]: value });

  return (
    <>
      <Field
        label="Nombre o estudio"
        required
        value={values.name}
        onChangeText={(text) => set('name', text)}
        placeholder="Estudio de Arquitectura García"
        error={errors?.name}
        testID="campo-nombre-perfil"
      />
      <Field
        label="Correo electrónico"
        required
        value={values.email}
        onChangeText={(text) => set('email', text)}
        placeholder="tu@estudio.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        error={errors?.email}
        hint="Aquí llegarán los informes que envíes desde la aplicación."
        testID="campo-email-perfil"
      />
      <LogoPicker
        label="LOGOTIPO DEL ESTUDIO (OPCIONAL)"
        logoUri={values.logoUri}
        onChange={(logoUri) => set('logoUri', logoUri)}
        accessibilityLabel="Logotipo del estudio"
      />
    </>
  );
}
