import { nowIso } from '@/domain/dates';
import { createId } from '@/domain/ids';
import { trimToNull } from '@/domain/text';
import type { Visit, VisitStatus, VisitSummary } from '@/domain/types';

import { toVisit, type VisitRow } from '../mappers';
import type { SqlDriver } from '../sql/driver';

export interface VisitInput {
  projectId: string;
  name?: string | null;
  visitedAt?: string;
  attendees?: string | null;
  generalNotes?: string | null;
  status?: VisitStatus;
}

interface VisitSummaryRow extends VisitRow {
  photo_count: number;
  issue_count: number;
  open_issue_count: number;
  unassigned_photo_count: number;
}

const SUMMARY_SQL = `
  SELECT v.*,
    (SELECT COUNT(*) FROM photos p WHERE p.visit_id = v.id) AS photo_count,
    (SELECT COUNT(*) FROM issues i WHERE i.visit_id = v.id) AS issue_count,
    (SELECT COUNT(*) FROM issues i WHERE i.visit_id = v.id AND i.status IN ('open','in_progress')) AS open_issue_count,
    (SELECT COUNT(*) FROM photos p WHERE p.visit_id = v.id AND p.issue_id IS NULL) AS unassigned_photo_count
  FROM visits v
`;

function toSummary(row: VisitSummaryRow): VisitSummary {
  return {
    visit: toVisit(row),
    photoCount: row.photo_count,
    issueCount: row.issue_count,
    openIssueCount: row.open_issue_count,
    unassignedPhotoCount: row.unassigned_photo_count,
  };
}

export async function listVisitSummaries(
  driver: SqlDriver,
  projectId: string
): Promise<VisitSummary[]> {
  const rows = await driver.getAllAsync<VisitSummaryRow>(
    `${SUMMARY_SQL} WHERE v.project_id = ? ORDER BY v.visited_at DESC`,
    [projectId]
  );
  return rows.map(toSummary);
}

export async function getVisitSummary(driver: SqlDriver, id: string): Promise<VisitSummary | null> {
  const row = await driver.getFirstAsync<VisitSummaryRow>(`${SUMMARY_SQL} WHERE v.id = ?`, [id]);
  return row ? toSummary(row) : null;
}

export async function getVisit(driver: SqlDriver, id: string): Promise<Visit | null> {
  const row = await driver.getFirstAsync<VisitRow>('SELECT * FROM visits WHERE id = ?', [id]);
  return row ? toVisit(row) : null;
}

export async function createVisit(driver: SqlDriver, input: VisitInput): Promise<Visit> {
  const id = createId();
  const timestamp = nowIso();
  await driver.runAsync(
    `INSERT INTO visits
      (id, project_id, name, visited_at, attendees, general_notes, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.projectId,
      trimToNull(input.name),
      input.visitedAt ?? timestamp,
      trimToNull(input.attendees),
      trimToNull(input.generalNotes),
      input.status ?? 'draft',
      timestamp,
      timestamp,
    ]
  );
  const created = await getVisit(driver, id);
  if (!created) throw new Error('No se ha podido guardar la visita.');
  return created;
}

export async function updateVisit(
  driver: SqlDriver,
  id: string,
  input: Omit<VisitInput, 'projectId'>
): Promise<void> {
  const current = await getVisit(driver, id);
  if (!current) throw new Error('La visita ya no existe.');
  await driver.runAsync(
    `UPDATE visits SET name = ?, visited_at = ?, attendees = ?, general_notes = ?, status = ?, updated_at = ?
     WHERE id = ?`,
    [
      input.name !== undefined ? trimToNull(input.name) : current.name,
      input.visitedAt ?? current.visitedAt,
      input.attendees !== undefined ? trimToNull(input.attendees) : current.attendees,
      input.generalNotes !== undefined ? trimToNull(input.generalNotes) : current.generalNotes,
      input.status ?? current.status,
      nowIso(),
      id,
    ]
  );
}

export async function setVisitStatus(
  driver: SqlDriver,
  id: string,
  status: VisitStatus
): Promise<void> {
  await driver.runAsync('UPDATE visits SET status = ?, updated_at = ? WHERE id = ?', [
    status,
    nowIso(),
    id,
  ]);
}

export async function deleteVisit(driver: SqlDriver, id: string): Promise<void> {
  await driver.withTransactionAsync(async () => {
    await driver.runAsync('DELETE FROM reports WHERE visit_id = ?', [id]);
    await driver.runAsync('DELETE FROM photos WHERE visit_id = ?', [id]);
    await driver.runAsync('DELETE FROM issues WHERE visit_id = ?', [id]);
    await driver.runAsync('DELETE FROM visits WHERE id = ?', [id]);
  });
}

/** Última visita del proyecto, usada para reabrir el trabajo en curso. */
export async function getLatestVisit(driver: SqlDriver, projectId: string): Promise<Visit | null> {
  const row = await driver.getFirstAsync<VisitRow>(
    'SELECT * FROM visits WHERE project_id = ? ORDER BY visited_at DESC LIMIT 1',
    [projectId]
  );
  return row ? toVisit(row) : null;
}
