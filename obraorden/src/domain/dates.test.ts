import {
  formatDate,
  formatDateKey,
  formatDateTime,
  formatLongDate,
  formatTime,
  fromDateKey,
  isOverdue,
  relativeDay,
  toDateKey,
} from './dates';

describe('formatos de fecha en castellano', () => {
  const iso = new Date(2026, 2, 12, 9, 30).toISOString();

  it('formatea fecha, hora y fecha larga', () => {
    expect(formatDate(iso)).toBe('12/03/2026');
    expect(formatTime(iso)).toBe('09:30');
    expect(formatDateTime(iso)).toBe('12/03/2026 · 09:30');
    expect(formatLongDate(iso)).toBe('jueves, 12 de marzo de 2026');
  });

  it('devuelve un guion cuando el valor falta o no es válido', () => {
    expect(formatDate(null)).toBe('—');
    expect(formatDateTime(undefined)).toBe('—');
    expect(formatLongDate('no es una fecha')).toBe('—');
  });
});

describe('claves de fecha YYYY-MM-DD', () => {
  it('convierte en ambos sentidos usando la zona horaria local', () => {
    const date = new Date(2026, 8, 5);
    expect(toDateKey(date)).toBe('2026-09-05');
    expect(fromDateKey('2026-09-05')?.getDate()).toBe(5);
    expect(fromDateKey('2026-09-05')?.getMonth()).toBe(8);
  });

  it('rechaza claves mal formadas', () => {
    expect(fromDateKey('05/09/2026')).toBeNull();
    expect(fromDateKey(null)).toBeNull();
    expect(formatDateKey('sin formato')).toBe('—');
  });

  it('formatea la clave para mostrarla', () => {
    expect(formatDateKey('2026-09-05')).toBe('05/09/2026');
  });
});

describe('vencimientos', () => {
  const reference = new Date(2026, 2, 20);

  it('marca vencida una fecha anterior a hoy', () => {
    expect(isOverdue('2026-03-19', reference)).toBe(true);
  });

  it('no marca vencida la fecha de hoy ni una futura', () => {
    expect(isOverdue('2026-03-20', reference)).toBe(false);
    expect(isOverdue('2026-03-21', reference)).toBe(false);
  });

  it('sin fecha límite nunca vence', () => {
    expect(isOverdue(null, reference)).toBe(false);
  });
});

describe('texto relativo', () => {
  const reference = new Date(2026, 2, 20, 12, 0);

  it('describe hoy, ayer y los días recientes', () => {
    expect(relativeDay(new Date(2026, 2, 20, 8, 0).toISOString(), reference)).toBe('hoy');
    expect(relativeDay(new Date(2026, 2, 19, 8, 0).toISOString(), reference)).toBe('ayer');
    expect(relativeDay(new Date(2026, 2, 17, 8, 0).toISOString(), reference)).toBe('hace 3 días');
  });

  it('cae a la fecha completa cuando hace más de un mes', () => {
    expect(relativeDay(new Date(2026, 0, 5, 8, 0).toISOString(), reference)).toBe('05/01/2026');
  });
});
