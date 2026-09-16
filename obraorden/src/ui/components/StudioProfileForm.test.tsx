import { fireEvent, render, screen } from '@testing-library/react-native';
import React, { useState } from 'react';

import {
  StudioProfileForm,
  emptyStudioProfileValues,
  validateStudioProfile,
  type StudioProfileFormValues,
} from './StudioProfileForm';

describe('validación del perfil del estudio', () => {
  it('exige nombre y correo', () => {
    const errors = validateStudioProfile(emptyStudioProfileValues());
    expect(errors.name).toBeTruthy();
    expect(errors.email).toBeTruthy();
  });

  it('avisa de un correo con formato incompleto', () => {
    const errors = validateStudioProfile({ name: 'Estudio', email: 'sin-arroba', logoUri: null });
    expect(errors.name).toBeUndefined();
    expect(errors.email).toBeTruthy();
  });

  it('no da errores con datos válidos', () => {
    const errors = validateStudioProfile({
      name: 'Estudio de ejemplo',
      email: 'estudio@ejemplo.com',
      logoUri: null,
    });
    expect(errors).toEqual({});
  });
});

function Harness({ onChange }: { onChange: (values: StudioProfileFormValues) => void }) {
  const [values, setValues] = useState<StudioProfileFormValues>(emptyStudioProfileValues());
  return (
    <StudioProfileForm
      values={values}
      onChange={(next) => {
        setValues(next);
        onChange(next);
      }}
    />
  );
}

describe('formulario del perfil del estudio', () => {
  it('propaga los cambios de nombre y correo', async () => {
    const onChange = jest.fn();
    await render(<Harness onChange={onChange} />);

    await fireEvent.changeText(screen.getByTestId('campo-nombre-perfil'), 'Estudio García');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ name: 'Estudio García' }));

    await fireEvent.changeText(screen.getByTestId('campo-email-perfil'), 'ana@estudio.com');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ email: 'ana@estudio.com' }));
  });

  it('muestra los errores que se le pasen', async () => {
    await render(
      <StudioProfileForm
        values={emptyStudioProfileValues()}
        onChange={jest.fn()}
        errors={{ name: 'Escribe tu nombre.', email: 'Correo obligatorio.' }}
      />
    );

    expect(screen.getByText('Escribe tu nombre.')).toBeTruthy();
    expect(screen.getByText('Correo obligatorio.')).toBeTruthy();
  });

  it('explica para qué sirve el correo', async () => {
    await render(<Harness onChange={jest.fn()} />);
    expect(screen.getByText(/Aquí llegarán los informes/)).toBeTruthy();
  });
});
