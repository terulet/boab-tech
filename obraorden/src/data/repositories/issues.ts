import { nowIso } from '@/domain/dates';
import { createId } from '@/domain/ids';
import { trimToNull } from '@/domain/text';
import type { Issue, IssueCategory, IssuePriority, IssueStatus } from '@/domain/types';

import { toIssue, type IssueRow } from '../mappers';
import type { SqlDriver } from '../sql/driver';

export interface IssueInput {
  projectId: string;
  visitId: string;
  title: string;
  description?: string | null;
  floor?: string | null;
  area?: string | null;
  category?: IssueCategory;
  priority?: IssuePriority;
  assignee?: string | null;
  dueDate?: string | null;
  status?: IssueStatus;
  internalNote?: string | null;
}

export type IssuePatch = Partial<Omit<IssueInput, 'projectId' | 'visitId'>>;

export async function listIssuesByVisit(driver: SqlDriver, visitId: string): Promise<Issue[]> {
  const rows = await driver.getAllAsync<IssueRow>(
    'SELECT * FROM issues WHERE visit_id = ? ORDER BY sort_order ASC, created_at ASC',
    [visitId]
  );
  return rows.map(toIssue);
}

export async function listIssuesByProject(driver: SqlDriver, projectId: string): Promise<Issue[]> {
  const rows = await driver.getAllAsync<IssueRow>(
    'SELECT * FROM issues WHERE project_id = ? ORDER BY created_at ASC',
    [projectId]
  );
  return rows.map(toIssue);
}

export async function listAllIssues(driver: SqlDriver): Promise<Issue[]> {
  const rows = await driver.getAllAsync<IssueRow>('SELECT * FROM issues ORDER BY created_at ASC');
  return rows.map(toIssue);
}

export async function getIssue(driver: SqlDriver, id: string): Promise<Issue | null> {
  const row = await driver.getFirstAsync<IssueRow>('SELECT * FROM issues WHERE id = ?', [id]);
  return row ? toIssue(row) : null;
}

async function nextSortOrder(driver: SqlDriver, visitId: string): Promise<number> {
  const row = await driver.getFirstAsync<{ next: number | null }>(
    'SELECT MAX(sort_order) + 1 AS next FROM issues WHERE visit_id = ?',
    [visitId]
  );
  return row?.next ?? 0;
}

export async function createIssue(driver: SqlDriver, input: IssueInput): Promise<Issue> {
  const id = createId();
  const timestamp = nowIso();
  const sortOrder = await nextSortOrder(driver, input.visitId);
  const status = input.status ?? 'open';

  await driver.runAsync(
    `INSERT INTO issues
      (id, project_id, visit_id, title, description, floor, area, category, priority,
       assignee, due_date, status, internal_note, sort_order, created_at, updated_at, resolved_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.projectId,
      input.visitId,
      input.title.trim(),
      trimToNull(input.description),
      trimToNull(input.floor),
      trimToNull(input.area),
      input.category ?? 'otros',
      input.priority ?? 'medium',
      trimToNull(input.assignee),
      trimToNull(input.dueDate),
      status,
      trimToNull(input.internalNote),
      sortOrder,
      timestamp,
      timestamp,
      status === 'resolved' ? timestamp : null,
    ]
  );

  const created = await getIssue(driver, id);
  if (!created) throw new Error('No se ha podido guardar la incidencia.');
  return created;
}

export async function updateIssue(
  driver: SqlDriver,
  id: string,
  patch: IssuePatch
): Promise<Issue> {
  const current = await getIssue(driver, id);
  if (!current) throw new Error('La incidencia ya no existe.');

  const status = patch.status ?? current.status;
  const resolvedAt =
    status === 'resolved' ? (current.resolvedAt ?? nowIso()) : status === 'open' || status === 'in_progress' ? null : current.resolvedAt;

  await driver.runAsync(
    `UPDATE issues SET
      title = ?, description = ?, floor = ?, area = ?, category = ?, priority = ?,
      assignee = ?, due_date = ?, status = ?, internal_note = ?, updated_at = ?, resolved_at = ?
     WHERE id = ?`,
    [
      (patch.title ?? current.title).trim(),
      patch.description !== undefined ? trimToNull(patch.description) : current.description,
      patch.floor !== undefined ? trimToNull(patch.floor) : current.floor,
      patch.area !== undefined ? trimToNull(patch.area) : current.area,
      patch.category ?? current.category,
      patch.priority ?? current.priority,
      patch.assignee !== undefined ? trimToNull(patch.assignee) : current.assignee,
      patch.dueDate !== undefined ? trimToNull(patch.dueDate) : current.dueDate,
      status,
      patch.internalNote !== undefined ? trimToNull(patch.internalNote) : current.internalNote,
      nowIso(),
      resolvedAt,
      id,
    ]
  );

  const updated = await getIssue(driver, id);
  if (!updated) throw new Error('La incidencia ya no existe.');
  return updated;
}

export async function setIssueStatus(
  driver: SqlDriver,
  id: string,
  status: IssueStatus
): Promise<Issue> {
  return updateIssue(driver, id, { status });
}

/**
 * Elimina la incidencia. Las fotografías **no** se borran: vuelven a la
 * bandeja «Sin clasificar» de su visita para no perder trabajo.
 */
export async function deleteIssue(driver: SqlDriver, id: string): Promise<void> {
  await driver.withTransactionAsync(async () => {
    await driver.runAsync('UPDATE photos SET issue_id = NULL WHERE issue_id = ?', [id]);
    await driver.runAsync('DELETE FROM issues WHERE id = ?', [id]);
  });
}

export async function countPhotosOfIssue(driver: SqlDriver, id: string): Promise<number> {
  const row = await driver.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM photos WHERE issue_id = ?',
    [id]
  );
  return row?.total ?? 0;
}

/** Valores ya usados en el proyecto, para las sugerencias del formulario. */
export async function listProjectVocabulary(
  driver: SqlDriver,
  projectId: string
): Promise<{ floors: string[]; areas: string[]; assignees: string[] }> {
  const [floors, areas, assignees] = await Promise.all([
    driver.getAllAsync<{ value: string }>(
      "SELECT DISTINCT floor AS value FROM issues WHERE project_id = ? AND floor IS NOT NULL AND floor <> '' ORDER BY floor COLLATE NOCASE",
      [projectId]
    ),
    driver.getAllAsync<{ value: string }>(
      "SELECT DISTINCT area AS value FROM issues WHERE project_id = ? AND area IS NOT NULL AND area <> '' ORDER BY area COLLATE NOCASE",
      [projectId]
    ),
    driver.getAllAsync<{ value: string }>(
      "SELECT DISTINCT assignee AS value FROM issues WHERE project_id = ? AND assignee IS NOT NULL AND assignee <> '' ORDER BY assignee COLLATE NOCASE",
      [projectId]
    ),
  ]);

  return {
    floors: floors.map((row) => row.value),
    areas: areas.map((row) => row.value),
    assignees: assignees.map((row) => row.value),
  };
}
