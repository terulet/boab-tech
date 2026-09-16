import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React, { useState } from 'react';

import { DictationField } from './DictationField';

const mockToggle = jest.fn();
const mockNotify = jest.fn();

interface CapturedOptions {
  onFinalResult: (text: string) => void;
  onError?: (message: string) => void;
}

let latestOptions: CapturedOptions | null = null;
let mockStatus: 'idle' | 'listening' = 'idle';
let mockInterimText = '';

jest.mock('@/state/useVoiceDictation', () => ({
  useVoiceDictation: (options: CapturedOptions) => {
    latestOptions = options;
    return { status: mockStatus, interimText: mockInterimText, toggle: mockToggle };
  },
}));

jest.mock('@/ui/confirm', () => ({
  notify: (...args: unknown[]) => mockNotify(...args),
}));

/** Envoltorio controlado, igual que cómo se usa en las pantallas reales. */
function Harness() {
  const [value, setValue] = useState('');
  return <DictationField label="Descripción" value={value} onChangeText={setValue} testID="campo" />;
}

describe('DictationField', () => {
  beforeEach(() => {
    mockToggle.mockReset();
    mockNotify.mockReset();
    mockStatus = 'idle';
    mockInterimText = '';
    latestOptions = null;
  });

  it('en reposo muestra el campo y el botón para dictar', async () => {
    await render(<Harness />);

    expect(screen.getByTestId('campo')).toBeTruthy();
    expect(screen.getByText('Dictar')).toBeTruthy();
  });

  it('pulsar el botón llama a toggle del dictado', async () => {
    await render(<Harness />);

    await fireEvent.press(screen.getByText('Dictar'));

    expect(mockToggle).toHaveBeenCalled();
  });

  it('mientras escucha, cambia a «Detener dictado» y muestra la vista previa', async () => {
    mockStatus = 'listening';
    mockInterimText = 'estoy diciendo esto';
    await render(<Harness />);

    expect(screen.getByText('Detener dictado')).toBeTruthy();
    expect(screen.getByText('«estoy diciendo esto…»')).toBeTruthy();
    expect(screen.queryByText('Dictar')).toBeNull();
  });

  it('en reposo no muestra ninguna vista previa aunque quedara texto', async () => {
    mockStatus = 'idle';
    mockInterimText = 'restos de una sesión anterior';
    await render(<Harness />);

    expect(screen.queryByText('«restos de una sesión anterior…»')).toBeNull();
  });

  it('añade lo dictado al final de lo que ya hubiera escrito', async () => {
    await render(<Harness />);

    await fireEvent.changeText(screen.getByTestId('campo'), 'Primera frase.');
    await act(async () => {
      latestOptions?.onFinalResult('segunda frase');
    });

    expect(screen.getByTestId('campo').props.value).toBe('Primera frase. segunda frase');
  });

  it('si el campo está vacío, no antepone ningún espacio', async () => {
    await render(<Harness />);

    await act(async () => {
      latestOptions?.onFinalResult('primera frase');
    });

    expect(screen.getByTestId('campo').props.value).toBe('primera frase');
  });

  it('un error de dictado se avisa con notify', async () => {
    await render(<Harness />);

    await act(async () => {
      latestOptions?.onError?.('No se ha podido dictar de verdad');
    });

    expect(mockNotify).toHaveBeenCalledWith('No se ha podido dictar', 'No se ha podido dictar de verdad');
  });

  it('conserva el hint propio del campo (p. ej. el de la nota interna)', async () => {
    await render(
      <DictationField
        label="Nota interna"
        value=""
        onChangeText={jest.fn()}
        hint="No se incluye en el informe salvo que lo actives al generarlo."
      />
    );

    expect(screen.getByText('No se incluye en el informe salvo que lo actives al generarlo.')).toBeTruthy();
  });
});
