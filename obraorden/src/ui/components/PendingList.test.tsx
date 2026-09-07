import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { makeIssue, makeProject } from '@/domain/testing/factories';
import type { Photo } from '@/domain/types';

import { PendingList } from './PendingList';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: (...args: unknown[]) => mockPush(...args) }),
}));

const project = makeProject({ id: 'p1', name: 'Reforma Vivienda Centro' });
const projects = new Map([[project.id, project]]);

const issues = [
  makeIssue({
    id: 'i1',
    projectId: 'p1',
    title: 'Fisura en el forjado',
    priority: 'critical',
    status: 'open',
    assignee: 'Estructurista',
    dueDate: '2020-01-01',
    floor: 'Planta 1',
  }),
  makeIssue({
    id: 'i2',
    projectId: 'p1',
    title: 'Rodapié sin colocar',
    priority: 'low',
    status: 'open',
    assignee: 'Carpintero',
    floor: 'Planta 2',
  }),
  makeIssue({
    id: 'i3',
    projectId: 'p1',
    title: 'Barandilla colocada',
    status: 'resolved',
    assignee: 'Carpintero',
  }),
];

async function renderList(onResolve = jest.fn()) {
  await render(
    <PendingList
      issues={issues}
      photosByIssue={new Map<string, Photo[]>()}
      projects={projects}
      allowProjectGrouping
      onResolve={onResolve}
    />
  );
  return onResolve;
}

describe('listado de pendientes', () => {
  beforeEach(() => mockPush.mockClear());

  it('muestra solo las incidencias sin resolver por defecto', async () => {
    await renderList();

    expect(screen.getByText('Fisura en el forjado')).toBeTruthy();
    expect(screen.getByText('Rodapié sin colocar')).toBeTruthy();
    expect(screen.queryByText('Barandilla colocada')).toBeNull();
  });

  it('agrupa por proyecto y permite cambiar a responsable', async () => {
    await renderList();

    expect(screen.getByText('Reforma Vivienda Centro')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Responsable'));

    expect(screen.getByText('Estructurista')).toBeTruthy();
    expect(screen.getByText('Carpintero')).toBeTruthy();
  });

  it('destaca las vencidas y permite filtrarlas', async () => {
    await renderList();

    expect(screen.getByText('Vencida')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Solo vencidas'));

    expect(screen.getByText('Fisura en el forjado')).toBeTruthy();
    expect(screen.queryByText('Rodapié sin colocar')).toBeNull();
  });

  it('deja ver también las resueltas al quitar el filtro', async () => {
    await renderList();

    await fireEvent.press(screen.getByLabelText('Solo sin resolver'));

    expect(screen.getByText('Barandilla colocada')).toBeTruthy();
  });

  it('avisa cuando ningún resultado cumple los filtros', async () => {
    await renderList();

    await fireEvent.press(screen.getByLabelText('Crítica'));
    await fireEvent.press(screen.getByLabelText('Solo vencidas'));
    await fireEvent.press(screen.getByLabelText('Baja'));
    await fireEvent.press(screen.getByLabelText('Crítica'));

    expect(screen.getByText('No hay asuntos pendientes')).toBeTruthy();
  });

  it('marca una incidencia como resuelta', async () => {
    const onResolve = await renderList();

    const buttons = screen.getAllByLabelText('Marcar como resuelta');
    await fireEvent.press(buttons[0]!);

    expect(onResolve).toHaveBeenCalledWith(expect.objectContaining({ id: 'i1' }));
  });

  it('abre la incidencia al tocar la tarjeta', async () => {
    await renderList();

    await fireEvent.press(screen.getByTestId('pendiente-i2'));

    expect(mockPush).toHaveBeenCalledWith('/incidencia/i2');
  });
});
