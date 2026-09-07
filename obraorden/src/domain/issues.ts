/**
 * Reglas de ordenación, filtrado y agrupación de incidencias.
 *
 * Módulo puro: es la parte del dominio con más lógica y está cubierta por
 * pruebas unitarias.
 */

import { PRIORITY_WEIGHT, STATUS_WEIGHT, isPendingStatus } from './catalogs';
import { fromDateKey, isOverdue } from './dates';
import { normalizeText as normalize } from './text';
import type { Issue, IssueCategory, IssuePriority, IssueStatus } from './types';

export interface IssueFilter {
  status?: IssueStatus[];
  priority?: IssuePriority[];
  category?: IssueCategory[];
  floor?: string[];
  area?: string[];
  assignee?: string[];
  /** Solo incidencias sin resolver (`open` o `in_progress`). */
  onlyPending?: boolean;
  /** Solo incidencias con fecha límite vencida. */
  onlyOverdue?: boolean;
  /** Búsqueda por texto sobre título, descripción, planta, zona y responsable. */
  search?: string;
}

export interface IssueCounters {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  dismissed: number;
  pending: number;
  overdue: number;
  critical: number;
}

export interface IssueGroup<T> {
  key: string;
  label: string;
  items: T[];
}

export type IssueGroupBy = 'location' | 'assignee';

const UNASSIGNED_LABEL = 'Sin responsable';
const UNLOCATED_LABEL = 'Sin ubicación';

function matchesList<T extends string>(list: T[] | undefined, value: T): boolean {
  if (!list || list.length === 0) return true;
  return list.includes(value);
}

function matchesTextList(list: string[] | undefined, value: string | null): boolean {
  if (!list || list.length === 0) return true;
  return list.some((entry) => normalize(entry) === normalize(value ?? ''));
}

export function matchesFilter(issue: Issue, filter: IssueFilter, reference?: Date): boolean {
  if (!matchesList(filter.status, issue.status)) return false;
  if (!matchesList(filter.priority, issue.priority)) return false;
  if (!matchesList(filter.category, issue.category)) return false;
  if (!matchesTextList(filter.floor, issue.floor)) return false;
  if (!matchesTextList(filter.area, issue.area)) return false;
  if (!matchesTextList(filter.assignee, issue.assignee)) return false;
  if (filter.onlyPending && !isPendingStatus(issue.status)) return false;
  if (filter.onlyOverdue && !(isPendingStatus(issue.status) && isOverdue(issue.dueDate, reference))) {
    return false;
  }
  if (filter.search && filter.search.trim().length > 0) {
    const needle = normalize(filter.search);
    const haystack = normalize(
      [issue.title, issue.description, issue.floor, issue.area, issue.assignee]
        .filter(Boolean)
        .join(' ')
    );
    if (!haystack.includes(needle)) return false;
  }
  return true;
}

export function filterIssues(issues: Issue[], filter: IssueFilter, reference?: Date): Issue[] {
  return issues.filter((issue) => matchesFilter(issue, filter, reference));
}

/** Orden cronológico de creación: el que se usa dentro de una visita. */
export function sortByCapture<T extends Issue>(issues: T[]): T[] {
  return [...issues].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.createdAt.localeCompare(b.createdAt);
  });
}

/**
 * Orden del listado de pendientes: primero lo vencido, luego por prioridad,
 * después por fecha límite más próxima y por último por antigüedad.
 */
export function sortByUrgency<T extends Issue>(issues: T[], reference: Date = new Date()): T[] {
  return [...issues].sort((a, b) => {
    const aOverdue = isPendingStatus(a.status) && isOverdue(a.dueDate, reference);
    const bOverdue = isPendingStatus(b.status) && isOverdue(b.dueDate, reference);
    if (aOverdue !== bOverdue) return aOverdue ? -1 : 1;

    const statusDiff = STATUS_WEIGHT[a.status] - STATUS_WEIGHT[b.status];
    if (statusDiff !== 0) return statusDiff;

    const priorityDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
    if (priorityDiff !== 0) return priorityDiff;

    const aDue = fromDateKey(a.dueDate)?.getTime();
    const bDue = fromDateKey(b.dueDate)?.getTime();
    if (aDue != null && bDue != null && aDue !== bDue) return aDue - bDue;
    if (aDue != null && bDue == null) return -1;
    if (aDue == null && bDue != null) return 1;

    return a.createdAt.localeCompare(b.createdAt);
  });
}

export function countIssues(issues: Issue[], reference: Date = new Date()): IssueCounters {
  const counters: IssueCounters = {
    total: issues.length,
    open: 0,
    inProgress: 0,
    resolved: 0,
    dismissed: 0,
    pending: 0,
    overdue: 0,
    critical: 0,
  };

  for (const issue of issues) {
    if (issue.status === 'open') counters.open += 1;
    if (issue.status === 'in_progress') counters.inProgress += 1;
    if (issue.status === 'resolved') counters.resolved += 1;
    if (issue.status === 'dismissed') counters.dismissed += 1;
    if (isPendingStatus(issue.status)) {
      counters.pending += 1;
      if (isOverdue(issue.dueDate, reference)) counters.overdue += 1;
      if (issue.priority === 'critical') counters.critical += 1;
    }
  }

  return counters;
}

export function locationLabel(issue: Pick<Issue, 'floor' | 'area'>): string {
  const parts = [issue.floor, issue.area].map((part) => part?.trim()).filter(Boolean) as string[];
  return parts.length > 0 ? parts.join(' · ') : UNLOCATED_LABEL;
}

/**
 * Agrupa incidencias por ubicación (planta/zona) o por responsable.
 * Los grupos vacíos («Sin ubicación», «Sin responsable») se colocan al final.
 */
export function groupIssues<T extends Issue>(issues: T[], groupBy: IssueGroupBy): IssueGroup<T>[] {
  const groups = new Map<string, IssueGroup<T>>();

  for (const issue of issues) {
    const label =
      groupBy === 'assignee' ? issue.assignee?.trim() || UNASSIGNED_LABEL : locationLabel(issue);
    const key = normalize(label);
    const existing = groups.get(key);
    if (existing) {
      existing.items.push(issue);
    } else {
      groups.set(key, { key, label, items: [issue] });
    }
  }

  const fallback = groupBy === 'assignee' ? normalize(UNASSIGNED_LABEL) : normalize(UNLOCATED_LABEL);

  return [...groups.values()].sort((a, b) => {
    if (a.key === fallback) return 1;
    if (b.key === fallback) return -1;
    return a.label.localeCompare(b.label, 'es-ES');
  });
}

/** Valores distintos de un campo de texto, para poblar los filtros rápidos. */
export function distinctValues(issues: Issue[], field: 'floor' | 'area' | 'assignee'): string[] {
  const seen = new Map<string, string>();
  for (const issue of issues) {
    const raw = issue[field]?.trim();
    if (!raw) continue;
    const key = normalize(raw);
    if (!seen.has(key)) seen.set(key, raw);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, 'es-ES'));
}

/** Numeración estable de las incidencias dentro de un informe (`1`, `2`, `3`…). */
export function numberIssues<T extends Issue>(issues: T[]): Map<string, number> {
  const ordered = sortByCapture(issues);
  const numbers = new Map<string, number>();
  ordered.forEach((issue, index) => numbers.set(issue.id, index + 1));
  return numbers;
}
