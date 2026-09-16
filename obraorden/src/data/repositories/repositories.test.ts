import { runMigrations } from '../migrations';
import { deleteDraft, loadDraft, saveDraft } from './drafts';
import {
  createIssue,
  deleteIssue,
  getIssue,
  listIssuesByVisit,
  listProjectVocabulary,
  setIssueStatus,
  updateIssue,
} from './issues';
import {
  assignPhotosToIssue,
  createPhoto,
  deletePhoto,
  listPhotosByIssue,
  listPhotosByVisit,
  savePhotoOrder,
  updatePhotoSketch,
} from './photos';
import {
  createProject,
  deleteProject,
  getProjectSummary,
  listProjectSummaries,
  updateProject,
} from './projects';
import { createReport, getLastReportForVisit } from './reports';
import { getStudioProfile, saveStudioProfile } from './studioProfile';
import { createVisit, deleteVisit, listVisitSummaries, setVisitStatus } from './visits';
import type { SqlDriver } from '../sql/driver';
import { createSqlJsDriver } from '../sql/testing/sqlJsDriver';

async function freshDriver(): Promise<SqlDriver> {
  const driver = await createSqlJsDriver();
  await runMigrations(driver);
  return driver;
}

describe('repositorios sobre SQLite', () => {
  let driver: SqlDriver;

  beforeEach(async () => {
    driver = await freshDriver();
  });

  afterEach(async () => {
    await driver.closeAsync();
  });

  it('aplica las migraciones y crea todas las tablas', async () => {
    const tables = await driver.getAllAsync<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name"
    );
    const names = tables.map((row) => row.name);
    expect(names).toEqual(
      expect.arrayContaining(['projects', 'visits', 'issues', 'photos', 'reports', 'schema_migrations'])
    );
  });

  it('no vuelve a aplicar migraciones ya ejecutadas', async () => {
    const executed = await runMigrations(driver);
    expect(executed).toEqual([]);
  });

  it('crea, actualiza y resume un proyecto', async () => {
    const project = await createProject(driver, {
      name: '  Reforma Vivienda Centro  ',
      address: 'Calle Mayor 12',
      client: null,
      notes: '   ',
    });

    expect(project.name).toBe('Reforma Vivienda Centro');
    expect(project.client).toBeNull();
    expect(project.notes).toBeNull();
    expect(project.isDemo).toBe(false);

    await updateProject(driver, project.id, { name: 'Reforma Centro', client: 'Comunidad' });
    const summary = await getProjectSummary(driver, project.id);
    expect(summary?.project.name).toBe('Reforma Centro');
    expect(summary?.project.client).toBe('Comunidad');
    expect(summary?.visitCount).toBe(0);
    expect(summary?.openIssueCount).toBe(0);
    expect(summary?.lastVisitAt).toBeNull();
  });

  it('cuenta visitas, incidencias abiertas y resueltas en el resumen', async () => {
    const project = await createProject(driver, { name: 'Obra' });
    const visit = await createVisit(driver, { projectId: project.id, name: 'Visita 01' });

    await createIssue(driver, {
      projectId: project.id,
      visitId: visit.id,
      title: 'Grieta en pilar',
      priority: 'critical',
    });
    const second = await createIssue(driver, {
      projectId: project.id,
      visitId: visit.id,
      title: 'Rodapié suelto',
    });
    await setIssueStatus(driver, second.id, 'resolved');

    const summary = await getProjectSummary(driver, project.id);
    expect(summary?.visitCount).toBe(1);
    expect(summary?.openIssueCount).toBe(1);
    expect(summary?.resolvedIssueCount).toBe(1);
    expect(summary?.lastVisitAt).toBe(visit.visitedAt);

    const summaries = await listProjectSummaries(driver);
    expect(summaries).toHaveLength(1);
  });

  it('marca resolvedAt al resolver y lo limpia al reabrir', async () => {
    const project = await createProject(driver, { name: 'Obra' });
    const visit = await createVisit(driver, { projectId: project.id });
    const issue = await createIssue(driver, {
      projectId: project.id,
      visitId: visit.id,
      title: 'Humedad en techo',
    });

    expect(issue.resolvedAt).toBeNull();

    const resolved = await setIssueStatus(driver, issue.id, 'resolved');
    expect(resolved.status).toBe('resolved');
    expect(resolved.resolvedAt).not.toBeNull();

    const reopened = await setIssueStatus(driver, issue.id, 'open');
    expect(reopened.resolvedAt).toBeNull();
  });

  it('asigna un orden incremental a las incidencias de la visita', async () => {
    const project = await createProject(driver, { name: 'Obra' });
    const visit = await createVisit(driver, { projectId: project.id });

    const first = await createIssue(driver, { projectId: project.id, visitId: visit.id, title: 'A' });
    const second = await createIssue(driver, { projectId: project.id, visitId: visit.id, title: 'B' });
    const third = await createIssue(driver, { projectId: project.id, visitId: visit.id, title: 'C' });

    expect([first.sortOrder, second.sortOrder, third.sortOrder]).toEqual([0, 1, 2]);

    const issues = await listIssuesByVisit(driver, visit.id);
    expect(issues.map((issue) => issue.title)).toEqual(['A', 'B', 'C']);
  });

  it('conserva las fotos al borrar una incidencia y las devuelve a «sin clasificar»', async () => {
    const project = await createProject(driver, { name: 'Obra' });
    const visit = await createVisit(driver, { projectId: project.id });
    const issue = await createIssue(driver, {
      projectId: project.id,
      visitId: visit.id,
      title: 'Ventana sin sellar',
    });
    const photo = await createPhoto(driver, {
      projectId: project.id,
      visitId: visit.id,
      issueId: issue.id,
      localUri: 'file:///fotos/a.jpg',
    });

    expect(await listPhotosByIssue(driver, issue.id)).toHaveLength(1);

    await deleteIssue(driver, issue.id);

    expect(await getIssue(driver, issue.id)).toBeNull();
    const remaining = await listPhotosByVisit(driver, visit.id);
    expect(remaining).toHaveLength(1);
    expect(remaining[0]?.id).toBe(photo.id);
    expect(remaining[0]?.issueId).toBeNull();
  });

  it('asigna varias fotos a una incidencia y respeta el orden manual', async () => {
    const project = await createProject(driver, { name: 'Obra' });
    const visit = await createVisit(driver, { projectId: project.id });
    const issue = await createIssue(driver, { projectId: project.id, visitId: visit.id, title: 'X' });

    const photos = [];
    for (const name of ['a', 'b', 'c']) {
      photos.push(
        await createPhoto(driver, {
          projectId: project.id,
          visitId: visit.id,
          localUri: `file:///fotos/${name}.jpg`,
          capturedAt: `2026-03-1${photos.length}T10:00:00.000Z`,
        })
      );
    }

    await assignPhotosToIssue(
      driver,
      photos.map((photo) => photo.id),
      issue.id
    );

    let assigned = await listPhotosByIssue(driver, issue.id);
    expect(assigned.map((photo) => photo.localUri)).toEqual([
      'file:///fotos/a.jpg',
      'file:///fotos/b.jpg',
      'file:///fotos/c.jpg',
    ]);

    await savePhotoOrder(driver, [photos[2]!.id, photos[0]!.id, photos[1]!.id]);
    assigned = await listPhotosByIssue(driver, issue.id);
    expect(assigned.map((photo) => photo.localUri)).toEqual([
      'file:///fotos/c.jpg',
      'file:///fotos/a.jpg',
      'file:///fotos/b.jpg',
    ]);

    const removed = await deletePhoto(driver, photos[0]!.id);
    expect(removed?.localUri).toBe('file:///fotos/a.jpg');
    expect(await listPhotosByIssue(driver, issue.id)).toHaveLength(2);
  });

  it('una foto normal no lleva croquis', async () => {
    const project = await createProject(driver, { name: 'Obra' });
    const visit = await createVisit(driver, { projectId: project.id });
    const photo = await createPhoto(driver, {
      projectId: project.id,
      visitId: visit.id,
      localUri: 'file:///fotos/a.jpg',
    });
    expect(photo.sketch).toBeNull();
  });

  it('crea una foto ya marcada como croquis', async () => {
    const project = await createProject(driver, { name: 'Obra' });
    const visit = await createVisit(driver, { projectId: project.id });
    const photo = await createPhoto(driver, {
      projectId: project.id,
      visitId: visit.id,
      localUri: 'file:///croquis/a.png',
      sketch: { lines: [] },
    });
    expect(photo.sketch).toEqual({ lines: [] });
  });

  it('guarda las medidas del croquis y las recupera igual', async () => {
    const project = await createProject(driver, { name: 'Obra' });
    const visit = await createVisit(driver, { projectId: project.id });
    const photo = await createPhoto(driver, {
      projectId: project.id,
      visitId: visit.id,
      localUri: 'file:///croquis/fachada.png',
      sketch: { lines: [] },
    });

    const line = { id: 'c1', x1: 0.1, y1: 0.2, x2: 0.6, y2: 0.2, meters: 3.2, label: null };
    const updated = await updatePhotoSketch(driver, photo.id, { lines: [line] });
    expect(updated.sketch).toEqual({ lines: [line] });

    const reloaded = await listPhotosByVisit(driver, visit.id);
    expect(reloaded[0]?.sketch).toEqual({ lines: [line] });
  });

  it('recopila el vocabulario del proyecto para las sugerencias', async () => {
    const project = await createProject(driver, { name: 'Obra' });
    const visit = await createVisit(driver, { projectId: project.id });
    await createIssue(driver, {
      projectId: project.id,
      visitId: visit.id,
      title: 'A',
      floor: 'Planta 1',
      area: 'Cocina',
      assignee: 'Instalador',
    });
    await createIssue(driver, {
      projectId: project.id,
      visitId: visit.id,
      title: 'B',
      floor: 'Planta 1',
      area: 'Baño',
      assignee: 'Pintor',
    });

    const vocabulary = await listProjectVocabulary(driver, project.id);
    expect(vocabulary.floors).toEqual(['Planta 1']);
    expect(vocabulary.areas).toEqual(['Baño', 'Cocina']);
    expect(vocabulary.assignees).toEqual(['Instalador', 'Pintor']);
  });

  it('borra en cascada visitas, incidencias y fotos al eliminar el proyecto', async () => {
    const project = await createProject(driver, { name: 'Obra' });
    const visit = await createVisit(driver, { projectId: project.id });
    const issue = await createIssue(driver, { projectId: project.id, visitId: visit.id, title: 'A' });
    await createPhoto(driver, {
      projectId: project.id,
      visitId: visit.id,
      issueId: issue.id,
      localUri: 'file:///fotos/a.jpg',
    });
    await createReport(driver, {
      projectId: project.id,
      visitId: visit.id,
      localUri: 'file:///informes/a.pdf',
      options: '{}',
    });

    await deleteProject(driver, project.id);

    for (const table of ['projects', 'visits', 'issues', 'photos', 'reports']) {
      const row = await driver.getFirstAsync<{ total: number }>(
        `SELECT COUNT(*) AS total FROM ${table}`
      );
      expect(row?.total).toBe(0);
    }
  });

  it('elimina una visita con su contenido sin tocar el resto del proyecto', async () => {
    const project = await createProject(driver, { name: 'Obra' });
    const keep = await createVisit(driver, { projectId: project.id, name: 'Visita 01' });
    const remove = await createVisit(driver, { projectId: project.id, name: 'Visita 02' });
    await createIssue(driver, { projectId: project.id, visitId: keep.id, title: 'Se queda' });
    await createIssue(driver, { projectId: project.id, visitId: remove.id, title: 'Se borra' });

    await deleteVisit(driver, remove.id);

    const visits = await listVisitSummaries(driver, project.id);
    expect(visits).toHaveLength(1);
    expect(visits[0]?.visit.id).toBe(keep.id);
    expect(visits[0]?.issueCount).toBe(1);
  });

  it('guarda el informe generado y recupera el último de la visita', async () => {
    const project = await createProject(driver, { name: 'Obra' });
    const visit = await createVisit(driver, { projectId: project.id });
    await createReport(driver, {
      projectId: project.id,
      visitId: visit.id,
      localUri: 'file:///informes/1.pdf',
      options: '{"scope":"all"}',
    });

    const last = await getLastReportForVisit(driver, visit.id);
    expect(last?.localUri).toBe('file:///informes/1.pdf');
    expect(last?.options).toBe('{"scope":"all"}');
  });

  it('guarda, recupera y borra un borrador de formulario', async () => {
    await saveDraft(driver, 'incidencia-nueva:v1', { title: 'A medias', priority: 'high' });

    const draft = await loadDraft<{ title: string; priority: string }>(
      driver,
      'incidencia-nueva:v1'
    );
    expect(draft?.values.title).toBe('A medias');
    expect(draft?.values.priority).toBe('high');
    expect(draft?.updatedAt).toBeTruthy();

    await saveDraft(driver, 'incidencia-nueva:v1', { title: 'Actualizado', priority: 'low' });
    const updated = await loadDraft<{ title: string }>(driver, 'incidencia-nueva:v1');
    expect(updated?.values.title).toBe('Actualizado');

    await deleteDraft(driver, 'incidencia-nueva:v1');
    expect(await loadDraft(driver, 'incidencia-nueva:v1')).toBeNull();
  });

  it('descarta un borrador corrupto en lugar de propagar el error', async () => {
    await driver.runAsync('INSERT INTO drafts (key, payload, updated_at) VALUES (?, ?, ?)', [
      'roto',
      '{no es json',
      new Date().toISOString(),
    ]);

    expect(await loadDraft(driver, 'roto')).toBeNull();
    const row = await driver.getFirstAsync('SELECT key FROM drafts WHERE key = ?', ['roto']);
    expect(row).toBeNull();
  });

  it('el perfil del estudio no existe hasta que se guarda', async () => {
    expect(await getStudioProfile(driver)).toBeNull();
  });

  it('crea el perfil del estudio y lo marca como completado', async () => {
    const profile = await saveStudioProfile(driver, {
      name: '  Estudio de ejemplo  ',
      email: 'estudio@ejemplo.com',
      logoUri: null,
    });

    expect(profile.name).toBe('Estudio de ejemplo');
    expect(profile.email).toBe('estudio@ejemplo.com');
    expect(profile.onboardingCompleted).toBe(true);

    const reloaded = await getStudioProfile(driver);
    expect(reloaded).toEqual(profile);
  });

  it('sobrescribe el perfil del estudio al guardar de nuevo, sin duplicar la fila', async () => {
    await saveStudioProfile(driver, { name: 'Nombre inicial', email: 'a@ejemplo.com' });
    const updated = await saveStudioProfile(driver, { name: 'Nombre nuevo', email: 'b@ejemplo.com' });

    expect(updated.name).toBe('Nombre nuevo');
    expect(updated.email).toBe('b@ejemplo.com');

    const rows = await driver.getAllAsync<{ total: number }>(
      'SELECT COUNT(*) AS total FROM studio_profile'
    );
    expect(rows[0]?.total).toBe(1);
  });

  it('finaliza una visita y lo refleja en el resumen', async () => {
    const project = await createProject(driver, { name: 'Obra' });
    const visit = await createVisit(driver, { projectId: project.id });
    await setVisitStatus(driver, visit.id, 'completed');

    const summaries = await listVisitSummaries(driver, project.id);
    expect(summaries[0]?.visit.status).toBe('completed');
  });

  it('actualiza campos concretos sin borrar los demás', async () => {
    const project = await createProject(driver, { name: 'Obra' });
    const visit = await createVisit(driver, { projectId: project.id });
    const issue = await createIssue(driver, {
      projectId: project.id,
      visitId: visit.id,
      title: 'Falta rodapié',
      description: 'En todo el pasillo',
      floor: 'Planta 2',
      assignee: 'Carpintero',
    });

    const updated = await updateIssue(driver, issue.id, { priority: 'high' });
    expect(updated.priority).toBe('high');
    expect(updated.description).toBe('En todo el pasillo');
    expect(updated.floor).toBe('Planta 2');
    expect(updated.assignee).toBe('Carpintero');
  });
});
