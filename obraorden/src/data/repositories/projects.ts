import { nowIso } from '@/domain/dates';
import { createId } from '@/domain/ids';
import { trimToNull } from '@/domain/text';
import type { Project, ProjectSummary } from '@/domain/types';

import { toProject, type ProjectRow } from '../mappers';
import type { SqlDriver } from '../sql/driver';

export interface ProjectInput {
  name: string;
  address?: string | null;
  client?: string | null;
  internalCode?: string | null;
  studioName?: string | null;
  logoUri?: string | null;
  notes?: string | null;
  isDemo?: boolean;
}

interface SummaryRow extends ProjectRow {
  visit_count: number;
  open_issue_count: number;
  resolved_issue_count: number;
  last_visit_at: string | null;
}

const SUMMARY_SQL = `
  SELECT p.*,
    (SELECT COUNT(*) FROM visits v WHERE v.project_id = p.id) AS visit_count,
    (SELECT COUNT(*) FROM issues i WHERE i.project_id = p.id AND i.status IN ('open','in_progress')) AS open_issue_count,
    (SELECT COUNT(*) FROM issues i WHERE i.project_id = p.id AND i.status = 'resolved') AS resolved_issue_count,
    (SELECT MAX(v.visited_at) FROM visits v WHERE v.project_id = p.id) AS last_visit_at
  FROM projects p
`;

function toSummary(row: SummaryRow): ProjectSummary {
  return {
    project: toProject(row),
    visitCount: row.visit_count,
    openIssueCount: row.open_issue_count,
    resolvedIssueCount: row.resolved_issue_count,
    lastVisitAt: row.last_visit_at,
  };
}

export async function listProjectSummaries(driver: SqlDriver): Promise<ProjectSummary[]> {
  const rows = await driver.getAllAsync<SummaryRow>(
    `${SUMMARY_SQL} ORDER BY COALESCE(last_visit_at, p.created_at) DESC, p.name COLLATE NOCASE ASC`
  );
  return rows.map(toSummary);
}

export async function getProjectSummary(
  driver: SqlDriver,
  id: string
): Promise<ProjectSummary | null> {
  const row = await driver.getFirstAsync<SummaryRow>(`${SUMMARY_SQL} WHERE p.id = ?`, [id]);
  return row ? toSummary(row) : null;
}

export async function getProject(driver: SqlDriver, id: string): Promise<Project | null> {
  const row = await driver.getFirstAsync<ProjectRow>('SELECT * FROM projects WHERE id = ?', [id]);
  return row ? toProject(row) : null;
}

export async function createProject(driver: SqlDriver, input: ProjectInput): Promise<Project> {
  const id = createId();
  const timestamp = nowIso();
  await driver.runAsync(
    `INSERT INTO projects
      (id, name, address, client, internal_code, studio_name, logo_uri, notes, is_demo, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.name.trim(),
      trimToNull(input.address),
      trimToNull(input.client),
      trimToNull(input.internalCode),
      trimToNull(input.studioName),
      trimToNull(input.logoUri),
      trimToNull(input.notes),
      input.isDemo ? 1 : 0,
      timestamp,
      timestamp,
    ]
  );
  const created = await getProject(driver, id);
  if (!created) throw new Error('No se ha podido guardar el proyecto.');
  return created;
}

export async function updateProject(
  driver: SqlDriver,
  id: string,
  input: ProjectInput
): Promise<void> {
  await driver.runAsync(
    `UPDATE projects SET
      name = ?, address = ?, client = ?, internal_code = ?, studio_name = ?,
      logo_uri = ?, notes = ?, updated_at = ?
     WHERE id = ?`,
    [
      input.name.trim(),
      trimToNull(input.address),
      trimToNull(input.client),
      trimToNull(input.internalCode),
      trimToNull(input.studioName),
      trimToNull(input.logoUri),
      trimToNull(input.notes),
      nowIso(),
      id,
    ]
  );
}

export async function deleteProject(driver: SqlDriver, id: string): Promise<void> {
  await driver.withTransactionAsync(async () => {
    await driver.runAsync('DELETE FROM reports WHERE project_id = ?', [id]);
    await driver.runAsync('DELETE FROM photos WHERE project_id = ?', [id]);
    await driver.runAsync('DELETE FROM issues WHERE project_id = ?', [id]);
    await driver.runAsync('DELETE FROM visits WHERE project_id = ?', [id]);
    await driver.runAsync('DELETE FROM projects WHERE id = ?', [id]);
  });
}

export async function countDemoProjects(driver: SqlDriver): Promise<number> {
  const row = await driver.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM projects WHERE is_demo = 1'
  );
  return row?.total ?? 0;
}

export async function listDemoProjectIds(driver: SqlDriver): Promise<string[]> {
  const rows = await driver.getAllAsync<{ id: string }>(
    'SELECT id FROM projects WHERE is_demo = 1'
  );
  return rows.map((row) => row.id);
}
