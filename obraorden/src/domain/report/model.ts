/**
 * Construye el modelo del informe a partir de los datos del proyecto.
 *
 * Se separa del HTML para poder probar la selección, el orden y los recuentos
 * sin generar ningún documento.
 */

import { isPendingStatus } from '../catalogs';
import { countIssues, groupIssues, numberIssues, sortByCapture, type IssueCounters, type IssueGroup } from '../issues';
import { sortByUserOrder } from '../photos';
import type { Issue, IssueWithPhotos, Photo, Project, Visit } from '../types';
import type { ReportOptions } from './options';

export interface ReportIssue extends IssueWithPhotos {
  /** Número estable dentro del informe. */
  number: number;
}

export interface ReportModel {
  project: Project;
  visit: Visit | null;
  options: ReportOptions;
  generatedAt: string;
  counters: IssueCounters;
  groups: IssueGroup<ReportIssue>[];
  totalPhotos: number;
}

export interface BuildReportInput {
  project: Project;
  visit: Visit | null;
  issues: Issue[];
  photos: Photo[];
  options: ReportOptions;
  generatedAt?: string;
  reference?: Date;
}

/** Aplica el ámbito elegido por el usuario sobre las incidencias. */
export function selectIssues(issues: Issue[], options: ReportOptions): Issue[] {
  return issues.filter((issue) => {
    if (issue.status === 'dismissed') return options.includeDismissed;
    if (issue.status === 'resolved') {
      return options.scope === 'all' ? true : options.includeResolved;
    }
    return options.scope === 'all' || isPendingStatus(issue.status);
  });
}

export function buildReportModel(input: BuildReportInput): ReportModel {
  const { project, visit, issues, photos, options } = input;
  const generatedAt = input.generatedAt ?? new Date().toISOString();
  const reference = input.reference ?? new Date(generatedAt);

  // La numeración se calcula sobre TODAS las incidencias de la visita para que
  // el número de una incidencia no cambie al variar los filtros del informe.
  const numbers = numberIssues(issues);
  const selected = sortByCapture(selectIssues(issues, options));

  const photosByIssue = new Map<string, Photo[]>();
  for (const photo of photos) {
    if (!photo.issueId) continue;
    const bucket = photosByIssue.get(photo.issueId);
    if (bucket) bucket.push(photo);
    else photosByIssue.set(photo.issueId, [photo]);
  }

  const reportIssues: ReportIssue[] = selected.map((issue) => ({
    ...issue,
    number: numbers.get(issue.id) ?? 0,
    photos: sortByUserOrder(photosByIssue.get(issue.id) ?? []),
  }));

  return {
    project,
    visit,
    options,
    generatedAt,
    counters: countIssues(selected, reference),
    groups: groupIssues(reportIssues, options.groupBy),
    totalPhotos: reportIssues.reduce((total, issue) => total + issue.photos.length, 0),
  };
}
