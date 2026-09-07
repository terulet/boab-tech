import { fireEvent, render, screen } from '@testing-library/react-native';
import React, { useState } from 'react';

import { formatTime } from '@/domain/dates';

import {
  VisitForm,
  composeVisitedAt,
  visitValuesFrom,
  type VisitFormValues,
} from './VisitForm';

describe('conversión de fecha y hora de la visita', () => {
  it('descompone una marca de tiempo en fecha y hora locales', () => {
    const iso = new Date(2026, 2, 12, 9, 30).toISOString();
    expect(visitValuesFrom(iso)).toEqual({ dateKey: '2026-03-12', time: '09:30' });
  });

  it('recompone la marca de tiempo a partir del formulario', () => {
    const iso = composeVisitedAt({
      dateKey: '2026-03-12',
      time: '17:45',
      name: '',
      attendees: '',
      notes: '',
    });
    const date = new Date(iso);
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(2);
    expect(date.getDate()).toBe(12);
    expect(date.getHours()).toBe(17);
    expect(date.getMinutes()).toBe(45);
  });

  it('usa la hora de referencia cuando el texto no es una hora válida', () => {
    const fallback = new Date(2026, 0, 1, 8, 15);
    const iso = composeVisitedAt(
      { dateKey: '2026-03-12', time: 'no es una hora', name: '', attendees: '', notes: '' },
      fallback
    );
    expect(formatTime(iso)).toBe('08:15');
  });

  it('recorta horas y minutos fuera de rango en lugar de desbordar el día', () => {
    const iso = composeVisitedAt({
      dateKey: '2026-03-12',
      time: '99:99',
      name: '',
      attendees: '',
      notes: '',
    });
    const date = new Date(iso);
    expect(date.getDate()).toBe(12);
    expect(date.getHours()).toBe(23);
    expect(date.getMinutes()).toBe(59);
  });

  it('tolera una marca de tiempo inválida sin romperse', () => {
    const values = visitValuesFrom('esto no es una fecha');
    expect(values.dateKey).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

function Harness({ onChange }: { onChange: (values: VisitFormValues) => void }) {
  const [values, setValues] = useState<VisitFormValues>({
    dateKey: '2026-03-12',
    time: '09:30',
    name: '',
    attendees: '',
    notes: '',
  });
  return (
    <VisitForm
      values={values}
      onChange={(next) => {
        setValues(next);
        onChange(next);
      }}
      namePlaceholder="Visita 07"
    />
  );
}

describe('formulario de visita', () => {
  it('muestra los campos de la visita y propaga los cambios', async () => {
    const onChange = jest.fn();
    await render(<Harness onChange={onChange} />);

    expect(screen.getByText('12/03/2026')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Asistentes'), 'Jefe de obra');
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ attendees: 'Jefe de obra' })
    );

    await fireEvent.changeText(screen.getByLabelText('Hora'), '17:00');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ time: '17:00' }));
  });
});
