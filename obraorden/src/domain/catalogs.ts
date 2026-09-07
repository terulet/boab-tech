/**
 * Etiquetas y catálogos de valores del dominio.
 *
 * Se mantienen aquí para que la interfaz, el informe y las pruebas usen
 * exactamente los mismos textos en castellano.
 */

import {
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  type IssueCategory,
  type IssuePriority,
  type IssueStatus,
  type VisitStatus,
} from './types';

export const PRIORITY_LABELS: Record<IssuePriority, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  critical: 'Crítica',
};

export const STATUS_LABELS: Record<IssueStatus, string> = {
  open: 'Pendiente',
  in_progress: 'En curso',
  resolved: 'Resuelta',
  dismissed: 'Descartada',
};

export const CATEGORY_LABELS: Record<IssueCategory, string> = {
  acabados: 'Acabados',
  estructura: 'Estructura',
  instalaciones: 'Instalaciones',
  carpinteria: 'Carpintería',
  humedad: 'Humedad',
  seguridad: 'Seguridad',
  limpieza: 'Limpieza',
  otros: 'Otros',
};

export const VISIT_STATUS_LABELS: Record<VisitStatus, string> = {
  draft: 'En curso',
  completed: 'Finalizada',
};

/** Orden de mayor a menor urgencia, tal y como se muestra en los listados. */
export const PRIORITY_WEIGHT: Record<IssuePriority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

/** Orden por el que se agrupan los estados en los listados de pendientes. */
export const STATUS_WEIGHT: Record<IssueStatus, number> = {
  open: 0,
  in_progress: 1,
  resolved: 2,
  dismissed: 3,
};

/** Estados que cuentan como «pendiente de resolver». */
export const PENDING_STATUSES: readonly IssueStatus[] = ['open', 'in_progress'];

export const priorityOptions = ISSUE_PRIORITIES.map((value) => ({
  value,
  label: PRIORITY_LABELS[value],
}));

export const statusOptions = ISSUE_STATUSES.map((value) => ({
  value,
  label: STATUS_LABELS[value],
}));

export const categoryOptions = ISSUE_CATEGORIES.map((value) => ({
  value,
  label: CATEGORY_LABELS[value],
}));

export function isPendingStatus(status: IssueStatus): boolean {
  return PENDING_STATUSES.includes(status);
}
