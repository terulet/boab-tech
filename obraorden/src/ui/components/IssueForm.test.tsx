import { fireEvent, render, screen } from '@testing-library/react-native';
import React, { useState } from 'react';

import { IssueForm, emptyIssueValues, type IssueFormValues } from './IssueForm';

const VOCABULARY = { floors: ['Planta 1'], areas: ['Cocina'], assignees: ['Electricista'] };

/** Envoltorio controlado, igual que el que usan las pantallas reales. */
function Harness({ onChange }: { onChange?: (values: IssueFormValues) => void }) {
  const [values, setValues] = useState<IssueFormValues>(emptyIssueValues);
  return (
    <IssueForm
      values={values}
      onChange={(next) => {
        setValues(next);
        onChange?.(next);
      }}
      vocabulary={VOCABULARY}
    />
  );
}

describe('formulario de incidencia', () => {
  it('muestra los campos obligatorios y las opciones del dominio', async () => {
    await render(<Harness />);

    expect(screen.getByTestId('campo-titulo-incidencia')).toBeTruthy();
    expect(screen.getByTestId('prioridad-critical')).toBeTruthy();
    expect(screen.getByTestId('estado-resolved')).toBeTruthy();
    expect(screen.getByTestId('categoria-humedad')).toBeTruthy();
  });

  it('propaga los cambios del título al estado del formulario', async () => {
    const onChange = jest.fn();
    await render(<Harness onChange={onChange} />);

    await fireEvent.changeText(screen.getByTestId('campo-titulo-incidencia'), 'Grieta en el pilar');

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ title: 'Grieta en el pilar' }));
  });

  it('cambia la prioridad al pulsar la opción', async () => {
    const onChange = jest.fn();
    await render(<Harness onChange={onChange} />);

    await fireEvent.press(screen.getByTestId('prioridad-critical'));

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ priority: 'critical' }));
  });

  it('propone datos a partir del texto y solo los aplica si se confirman', async () => {
    const onChange = jest.fn();
    await render(<Harness onChange={onChange} />);

    await fireEvent.changeText(
      screen.getByTestId('campo-descripcion-incidencia'),
      'Filtración urgente en la cocina de la planta 1'
    );
    await fireEvent.press(screen.getByText('Proponer datos a partir del texto'));

    // La sugerencia se muestra, pero el formulario todavía no la ha aplicado.
    expect(screen.getByText('Planta: Planta 1')).toBeTruthy();
    expect(onChange).not.toHaveBeenCalledWith(expect.objectContaining({ floor: 'Planta 1' }));

    await fireEvent.press(screen.getByText('Planta: Planta 1'));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ floor: 'Planta 1' }));
  });

  it('avisa cuando el texto no permite deducir nada', async () => {
    await render(<Harness />);

    await fireEvent.press(screen.getByText('Proponer datos a partir del texto'));

    expect(screen.getByText(/No se ha detectado ningún dato/)).toBeTruthy();
  });

  it('ofrece como atajo los valores ya usados en el proyecto', async () => {
    const onChange = jest.fn();
    await render(<Harness onChange={onChange} />);

    await fireEvent.press(screen.getByLabelText('Usar Electricista'));

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ assignee: 'Electricista' }));
  });

  it('explica que la nota interna no sale en el informe', async () => {
    await render(<Harness />);
    expect(screen.getByText(/No se incluye en el informe/)).toBeTruthy();
  });
});
