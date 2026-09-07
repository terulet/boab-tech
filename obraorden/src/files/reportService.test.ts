import { reportFileName } from './reportService';

describe('nombre del archivo del informe', () => {
  it('convierte el nombre del proyecto en un identificador seguro', () => {
    expect(reportFileName('Reforma Vivienda Centro', '2026-03-12T09:30:00.000Z')).toBe(
      'informe-reforma-vivienda-centro-2026-03-12-09-30.pdf'
    );
  });

  it('elimina acentos, signos y espacios sobrantes', () => {
    expect(reportFileName('  Rehabilitación C/ Olmo, 8 ', '2026-01-02T00:00:00.000Z')).toBe(
      'informe-rehabilitacion-c-olmo-8-2026-01-02-00-00.pdf'
    );
  });

  it('usa un nombre de reserva cuando el proyecto no aporta letras', () => {
    expect(reportFileName('***', '2026-01-02T00:00:00.000Z')).toBe(
      'informe-obra-2026-01-02-00-00.pdf'
    );
  });
});
