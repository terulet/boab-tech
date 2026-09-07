import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { toDateKey } from '@/domain/dates';

import { DateField, buildMonthGrid } from './DateField';

describe('rejilla del calendario', () => {
  it('empieza en lunes y rellena los huecos', () => {
    // Marzo de 2026 empieza en domingo: seis huecos antes del día 1.
    const grid = buildMonthGrid(new Date(2026, 2, 1));
    expect(grid.slice(0, 6).every((cell) => cell === null)).toBe(true);
    expect(grid[6]?.getDate()).toBe(1);
    expect(grid.length % 7).toBe(0);
  });

  it('incluye todos los días del mes', () => {
    const grid = buildMonthGrid(new Date(2026, 1, 1));
    const days = grid.filter(Boolean);
    expect(days).toHaveLength(28); // febrero de 2026
  });
});

describe('selector de fecha', () => {
  it('muestra que no hay fecha y abre el calendario al pulsar', async () => {
    await render(<DateField label="Fecha límite" value={null} onChange={jest.fn()} />);

    expect(screen.getByText('Sin fecha límite')).toBeTruthy();

    await fireEvent.press(screen.getByText('Elegir'));

    expect(screen.getByLabelText('Hoy')).toBeTruthy();
    expect(screen.getByLabelText('Mes siguiente')).toBeTruthy();
  });

  it('aplica el atajo «Hoy»', async () => {
    const onChange = jest.fn();
    await render(<DateField label="Fecha límite" value={null} onChange={onChange} />);

    await fireEvent.press(screen.getByText('Elegir'));
    await fireEvent.press(screen.getByLabelText('Hoy'));

    expect(onChange).toHaveBeenCalledWith(toDateKey(new Date()));
  });

  it('permite quitar una fecha ya elegida', async () => {
    const onChange = jest.fn();
    await render(<DateField label="Fecha límite" value="2026-03-12" onChange={onChange} />);

    expect(screen.getByText('12/03/2026')).toBeTruthy();

    await fireEvent.press(screen.getByText('Elegir'));
    await fireEvent.press(screen.getByLabelText('Quitar'));

    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('elige un día concreto del calendario', async () => {
    const onChange = jest.fn();
    await render(<DateField label="Fecha límite" value="2026-03-12" onChange={onChange} />);

    await fireEvent.press(screen.getByText('Elegir'));
    await fireEvent.press(screen.getByLabelText('20/03/2026'));

    expect(onChange).toHaveBeenCalledWith('2026-03-20');
  });
});
