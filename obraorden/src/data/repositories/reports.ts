import { nowIso } from '@/domain/dates';
import { createId } from '@/domain/ids';
import type { ReportRecord } from '@/domain/types';

import { toReport, type ReportRow } from '../mappers';
import type { SqlDriver } from '../sql/driver';

export interface ReportInput {
  projectId: string;
  visitId: string | null;
  localUri: string;
  options: string;
}

export async function createReport(driver: SqlDriver, input: ReportInput): Promise<ReportRecord> {
  const id = createId();
  const generatedAt = nowIso();
  await driver.runAsync(
    `INSERT INTO reports (id, project_id, visit_id, local_uri, options, generated_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, input.projectId, input.visitId, input.localUri, input.options, generatedAt]
  );
  return {
    id,
    projectId: input.projectId,
    visitId: input.visitId,
    localUri: input.localUri,
    options: input.options,
    generatedAt,
  };
}

export async function listReportsByProject(
  driver: SqlDriver,
  projectId: string
): Promise<ReportRecord[]> {
  const rows = await driver.getAllAsync<ReportRow>(
    'SELECT * FROM reports WHERE project_id = ? ORDER BY generated_at DESC',
    [projectId]
  );
  return rows.map(toReport);
}

export async function getLastReportForVisit(
  driver: SqlDriver,
  visitId: string
): Promise<ReportRecord | null> {
  const row = await driver.getFirstAsync<ReportRow>(
    'SELECT * FROM reports WHERE visit_id = ? ORDER BY generated_at DESC LIMIT 1',
    [visitId]
  );
  return row ? toReport(row) : null;
}

export async function listReportUris(driver: SqlDriver): Promise<string[]> {
  const rows = await driver.getAllAsync<{ local_uri: string }>('SELECT local_uri FROM reports');
  return rows.map((row) => row.local_uri);
}
