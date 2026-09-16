import React from 'react';
import { View } from 'react-native';

import type { Project } from '@/domain/types';

import { Field } from './Field';
import { LogoPicker } from './LogoPicker';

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
  /** Aviso bajo «Arquitecto o estudio» cuando hay un valor por defecto. */
  studioNameHint?: string;
}

export function ProjectForm({ values, onChange, error, studioNameHint }: ProjectFormProps) {
  const set = <K extends keyof ProjectFormValues>(key: K, value: ProjectFormValues[K]) =>
    onChange({ ...values, [key]: value });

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
        hint={studioNameHint}
      />

      <LogoPicker
        logoUri={values.logoUri}
        onChange={(logoUri) => set('logoUri', logoUri)}
        accessibilityLabel="Logotipo del proyecto"
      />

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
