import type { IssueGroupBy } from '../issues';

export interface ReportOptions {
  /** `pending`: solo incidencias sin resolver. `all`: todas. */
  scope: 'pending' | 'all';
  /** Incluir además las incidencias resueltas cuando el ámbito es `pending`. */
  includeResolved: boolean;
  /** Incluir las incidencias descartadas. */
  includeDismissed: boolean;
  includeDueDate: boolean;
  includeInternalNotes: boolean;
  groupBy: IssueGroupBy;
  /** Fotografías por fila en el PDF. */
  photosPerRow: 1 | 2;
  closingNotes: string;
}

export const DEFAULT_REPORT_OPTIONS: ReportOptions = {
  scope: 'all',
  includeResolved: true,
  includeDismissed: false,
  includeDueDate: true,
  includeInternalNotes: false,
  groupBy: 'location',
  photosPerRow: 2,
  closingNotes: '',
};

export function parseReportOptions(raw: string | null | undefined): ReportOptions {
  if (!raw) return { ...DEFAULT_REPORT_OPTIONS };
  try {
    const parsed = JSON.parse(raw) as Partial<ReportOptions>;
    return { ...DEFAULT_REPORT_OPTIONS, ...parsed };
  } catch {
    return { ...DEFAULT_REPORT_OPTIONS };
  }
}

export function serializeReportOptions(options: ReportOptions): string {
  return JSON.stringify(options);
}
