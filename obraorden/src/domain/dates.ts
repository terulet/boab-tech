/**
 * Utilidades de fecha sin dependencias externas.
 *
 * Todo se guarda en ISO 8601 (`toISOString`) y se muestra en formato español.
 */

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'] as const;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function parseIso(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** `12/03/2026` */
export function formatDate(value: string | null | undefined): string {
  const date = parseIso(value);
  if (!date) return '—';
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

/** `12/03/2026 · 09:30` */
export function formatDateTime(value: string | null | undefined): string {
  const date = parseIso(value);
  if (!date) return '—';
  return `${formatDate(value)} · ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** `jueves, 12 de marzo de 2026` */
export function formatLongDate(value: string | null | undefined): string {
  const date = parseIso(value);
  if (!date) return '—';
  const weekday = WEEKDAYS[date.getDay()] ?? '';
  const month = MONTHS[date.getMonth()] ?? '';
  return `${weekday}, ${date.getDate()} de ${month} de ${date.getFullYear()}`;
}

/** `09:30` */
export function formatTime(value: string | null | undefined): string {
  const date = parseIso(value);
  if (!date) return '—';
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Convierte una fecha a la clave local `YYYY-MM-DD` usada en `dueDate`. */
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Interpreta una clave `YYYY-MM-DD` como fecha local (sin desplazamiento UTC). */
export function fromDateKey(key: string | null | undefined): Date | null {
  if (!key) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return null;
  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** `12/03/2026` a partir de una clave `YYYY-MM-DD`. */
export function formatDateKey(key: string | null | undefined): string {
  const date = fromDateKey(key);
  if (!date) return '—';
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

/** Indica si una fecha límite ya ha vencido respecto a `reference`. */
export function isOverdue(dueDate: string | null | undefined, reference: Date = new Date()): boolean {
  const due = fromDateKey(dueDate);
  if (!due) return false;
  const today = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate());
  return due.getTime() < today.getTime();
}

/** Texto relativo corto: «hoy», «ayer», «hace 3 días»… */
export function relativeDay(value: string | null | undefined, reference: Date = new Date()): string {
  const date = parseIso(value);
  if (!date) return '—';
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const today = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate()).getTime();
  const days = Math.round((today - start) / 86_400_000);
  if (days === 0) return 'hoy';
  if (days === 1) return 'ayer';
  if (days > 1 && days < 30) return `hace ${days} días`;
  return formatDate(value);
}

export function monthLabel(monthIndex: number): string {
  return MONTHS[monthIndex] ?? '';
}
