/**
 * Migraciones del esquema local.
 *
 * Cada migración se aplica una sola vez y queda registrada en
 * `schema_migrations`. Nunca se borra la base de datos para cambiar el
 * esquema: para evolucionarlo se añade una migración nueva al final.
 */

import type { SqlDriver } from './sql/driver';

export interface Migration {
  id: number;
  name: string;
  sql: string;
}

export const MIGRATIONS: Migration[] = [
  {
    id: 1,
    name: 'esquema_inicial',
    sql: `
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        address TEXT,
        client TEXT,
        internal_code TEXT,
        studio_name TEXT,
        logo_uri TEXT,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS visits (
        id TEXT PRIMARY KEY NOT NULL,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        name TEXT,
        visited_at TEXT NOT NULL,
        attendees TEXT,
        general_notes TEXT,
        status TEXT NOT NULL DEFAULT 'draft',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_visits_project ON visits(project_id, visited_at DESC);

      CREATE TABLE IF NOT EXISTS issues (
        id TEXT PRIMARY KEY NOT NULL,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        visit_id TEXT NOT NULL REFERENCES visits(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT,
        floor TEXT,
        area TEXT,
        category TEXT NOT NULL DEFAULT 'otros',
        priority TEXT NOT NULL DEFAULT 'medium',
        assignee TEXT,
        due_date TEXT,
        status TEXT NOT NULL DEFAULT 'open',
        internal_note TEXT,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        resolved_at TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_issues_visit ON issues(visit_id, sort_order);
      CREATE INDEX IF NOT EXISTS idx_issues_project_status ON issues(project_id, status);

      CREATE TABLE IF NOT EXISTS photos (
        id TEXT PRIMARY KEY NOT NULL,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        visit_id TEXT NOT NULL REFERENCES visits(id) ON DELETE CASCADE,
        issue_id TEXT REFERENCES issues(id) ON DELETE SET NULL,
        local_uri TEXT NOT NULL,
        thumbnail_uri TEXT,
        captured_at TEXT NOT NULL,
        width INTEGER,
        height INTEGER,
        latitude REAL,
        longitude REAL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_photos_visit ON photos(visit_id, captured_at);
      CREATE INDEX IF NOT EXISTS idx_photos_issue ON photos(issue_id, sort_order);

      CREATE TABLE IF NOT EXISTS reports (
        id TEXT PRIMARY KEY NOT NULL,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        visit_id TEXT REFERENCES visits(id) ON DELETE CASCADE,
        local_uri TEXT NOT NULL,
        options TEXT NOT NULL DEFAULT '{}',
        generated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_reports_project ON reports(project_id, generated_at DESC);
    `,
  },
  {
    id: 2,
    name: 'marca_datos_demostracion',
    sql: `
      ALTER TABLE projects ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 0;
      CREATE INDEX IF NOT EXISTS idx_projects_demo ON projects(is_demo);
    `,
  },
  {
    id: 3,
    name: 'borradores_de_formulario',
    sql: `
      CREATE TABLE IF NOT EXISTS drafts (
        key TEXT PRIMARY KEY NOT NULL,
        payload TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `,
  },
  {
    id: 4,
    name: 'perfil_del_estudio',
    sql: `
      CREATE TABLE IF NOT EXISTS studio_profile (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT,
        email TEXT,
        logo_uri TEXT,
        onboarding_completed INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `,
  },
  {
    id: 5,
    name: 'croquis_acotado',
    sql: `
      ALTER TABLE photos ADD COLUMN sketch_data TEXT;
    `,
  },
];

interface MigrationRow {
  id: number;
}

/** Aplica las migraciones pendientes y devuelve los identificadores aplicados. */
export async function runMigrations(driver: SqlDriver): Promise<number[]> {
  await driver.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INTEGER PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const appliedRows = await driver.getAllAsync<MigrationRow>('SELECT id FROM schema_migrations');
  const applied = new Set(appliedRows.map((row) => row.id));
  const executed: number[] = [];

  for (const migration of MIGRATIONS) {
    if (applied.has(migration.id)) continue;
    await driver.execAsync(migration.sql);
    await driver.runAsync(
      'INSERT INTO schema_migrations (id, name, applied_at) VALUES (?, ?, ?)',
      [migration.id, migration.name, new Date().toISOString()]
    );
    executed.push(migration.id);
  }

  // Las claves foráneas se activan por conexión, no por base de datos.
  await driver.execAsync('PRAGMA foreign_keys = ON;');
  return executed;
}
