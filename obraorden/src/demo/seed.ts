/**
 * Datos de demostración.
 *
 * Se cargan solo si el usuario los pide y se pueden eliminar sin tocar los
 * proyectos reales: el proyecto de ejemplo queda marcado con `is_demo = 1`.
 */

import { createIssue } from '@/data/repositories/issues';
import { createPhoto } from '@/data/repositories/photos';
import {
  countDemoProjects,
  createProject,
  deleteProject,
  listDemoProjectIds,
} from '@/data/repositories/projects';
import { createVisit } from '@/data/repositories/visits';
import type { SqlDriver } from '@/data/sql/driver';
import { toDateKey } from '@/domain/dates';
import { createId } from '@/domain/ids';
import type { IssueCategory, IssuePriority, IssueStatus } from '@/domain/types';
import { removeStoredImage, storeGeneratedImage } from '@/files/mediaStore';

import { createDemoPhoto } from './pngFactory';

export const DEMO_PROJECT_NAME = 'Reforma Vivienda Centro';

interface DemoIssueSpec {
  title: string;
  description: string;
  floor: string;
  area: string;
  category: IssueCategory;
  priority: IssuePriority;
  status: IssueStatus;
  assignee: string | null;
  dueOffsetDays: number | null;
  photoCount: number;
  internalNote?: string;
}

const COMPLETED_VISIT_ISSUES: DemoIssueSpec[] = [
  {
    title: 'Fisura en el forjado del salón',
    description:
      'Fisura de unos 40 cm en el encuentro entre el forjado y el muro de carga. Se solicita informe del estructurista antes de continuar con el falso techo.',
    floor: 'Planta 1',
    area: 'Salón',
    category: 'estructura',
    priority: 'critical',
    status: 'open',
    assignee: 'Estructurista',
    dueOffsetDays: -3,
    photoCount: 2,
    internalNote: 'Avisar al cliente antes de la próxima certificación.',
  },
  {
    title: 'Humedad bajo la ventana de la cocina',
    description:
      'Mancha de humedad en el paramento inferior de la ventana. Revisar el sellado exterior del premarco.',
    floor: 'Planta 1',
    area: 'Cocina',
    category: 'humedad',
    priority: 'high',
    status: 'in_progress',
    assignee: 'Constructora',
    dueOffsetDays: 4,
    photoCount: 2,
  },
  {
    title: 'Falta protección en el hueco de escalera',
    description: 'El hueco de la escalera no tiene barandilla provisional. Riesgo de caída en altura.',
    floor: 'Planta baja',
    area: 'Escalera',
    category: 'seguridad',
    priority: 'critical',
    status: 'resolved',
    assignee: 'Jefe de obra',
    dueOffsetDays: -10,
    photoCount: 1,
  },
  {
    title: 'Rodapié sin colocar en el pasillo',
    description: 'Queda pendiente el rodapié del pasillo entre dormitorios.',
    floor: 'Planta 1',
    area: 'Pasillo',
    category: 'acabados',
    priority: 'low',
    status: 'open',
    assignee: 'Carpintero',
    dueOffsetDays: 12,
    photoCount: 1,
  },
];

const DRAFT_VISIT_ISSUES: DemoIssueSpec[] = [
  {
    title: 'Cuadro eléctrico sin identificar',
    description:
      'Los circuitos del cuadro no están etiquetados. Se pide esquema unifilar actualizado antes de la puesta en marcha.',
    floor: 'Planta baja',
    area: 'Entrada',
    category: 'instalaciones',
    priority: 'medium',
    status: 'open',
    assignee: 'Electricista',
    dueOffsetDays: 7,
    photoCount: 1,
  },
  {
    title: 'Escombros acumulados en la terraza',
    description: 'Retirar acopio de escombros antes de impermeabilizar.',
    floor: 'Cubierta',
    area: 'Terraza',
    category: 'limpieza',
    priority: 'medium',
    status: 'open',
    assignee: 'Constructora',
    dueOffsetDays: null,
    photoCount: 1,
  },
];

function offsetDate(base: Date, days: number, hours = 0): Date {
  const date = new Date(base);
  date.setDate(date.getDate() + days);
  date.setHours(9 + hours, 30, 0, 0);
  return date;
}

/** Escribe una imagen de muestra en el almacén administrado. */
async function writeDemoPhoto(projectId: string, seed: number): Promise<string> {
  const id = createId();
  return storeGeneratedImage(createDemoPhoto(seed), { projectId, id });
}

export async function hasDemoData(driver: SqlDriver): Promise<boolean> {
  return (await countDemoProjects(driver)) > 0;
}

export interface DemoSeedResult {
  projectId: string;
  issueCount: number;
  photoCount: number;
}

/** Crea el proyecto de ejemplo con dos visitas, incidencias y fotografías. */
export async function loadDemoData(driver: SqlDriver, today = new Date()): Promise<DemoSeedResult> {
  const project = await createProject(driver, {
    name: DEMO_PROJECT_NAME,
    address: 'Calle Mayor 42, 2.º · 28013 Madrid',
    client: 'Comunidad de propietarios Mayor 42',
    internalCode: 'RVC-2026-07',
    studioName: 'Estudio de ejemplo',
    notes:
      'Proyecto de demostración de ObraOrden. Puedes eliminarlo desde Ajustes sin afectar a tus proyectos reales.',
    isDemo: true,
  });

  try {
    return await seedProjectContent(driver, project.id, today);
  } catch (error) {
    // Si algo falla a mitad, no se deja un proyecto de ejemplo incompleto.
    await deleteProject(driver, project.id).catch(() => undefined);
    throw error;
  }
}

async function seedProjectContent(
  driver: SqlDriver,
  projectId: string,
  today: Date
): Promise<DemoSeedResult> {
  let seed = 1;
  let photoCount = 0;
  let issueCount = 0;

  const visits: { name: string; date: Date; status: 'draft' | 'completed'; issues: DemoIssueSpec[] }[] =
    [
      {
        name: 'Visita 06',
        date: offsetDate(today, -14),
        status: 'completed',
        issues: COMPLETED_VISIT_ISSUES,
      },
      { name: 'Visita 07', date: offsetDate(today, -1, 1), status: 'draft', issues: DRAFT_VISIT_ISSUES },
    ];

  for (const spec of visits) {
    const visit = await createVisit(driver, {
      projectId,
      name: spec.name,
      visitedAt: spec.date.toISOString(),
      attendees:
        spec.status === 'completed'
          ? 'Dirección facultativa, jefe de obra y encargado'
          : 'Dirección facultativa y jefe de obra',
      generalNotes:
        spec.status === 'completed'
          ? 'Tiempo seco. Se revisa el estado de la planta primera y el hueco de escalera.'
          : 'Visita en curso: repaso de instalaciones y limpieza previa a impermeabilización.',
      status: spec.status,
    });

    for (const issueSpec of spec.issues) {
      const issue = await createIssue(driver, {
        projectId,
        visitId: visit.id,
        title: issueSpec.title,
        description: issueSpec.description,
        floor: issueSpec.floor,
        area: issueSpec.area,
        category: issueSpec.category,
        priority: issueSpec.priority,
        status: issueSpec.status,
        assignee: issueSpec.assignee,
        dueDate:
          issueSpec.dueOffsetDays == null
            ? null
            : toDateKey(offsetDate(today, issueSpec.dueOffsetDays)),
        internalNote: issueSpec.internalNote ?? null,
      });
      issueCount += 1;

      for (let index = 0; index < issueSpec.photoCount; index += 1) {
        const localUri = await writeDemoPhoto(projectId, seed);
        seed += 1;
        await createPhoto(driver, {
          projectId,
          visitId: visit.id,
          issueId: issue.id,
          localUri,
          capturedAt: offsetDate(spec.date, 0, index).toISOString(),
          width: 720,
          height: 540,
        });
        photoCount += 1;
      }
    }

    // Una foto sin clasificar en la visita en curso, para mostrar la bandeja.
    if (spec.status === 'draft') {
      const localUri = await writeDemoPhoto(projectId, seed);
      seed += 1;
      await createPhoto(driver, {
        projectId,
        visitId: visit.id,
        localUri,
        capturedAt: offsetDate(spec.date, 0, 3).toISOString(),
        width: 720,
        height: 540,
      });
      photoCount += 1;
    }
  }

  return { projectId, issueCount, photoCount };
}

/** Elimina los proyectos de demostración y los archivos que habían creado. */
export async function removeDemoData(driver: SqlDriver): Promise<number> {
  const ids = await listDemoProjectIds(driver);

  for (const id of ids) {
    const rows = await driver.getAllAsync<{ local_uri: string; thumbnail_uri: string | null }>(
      'SELECT local_uri, thumbnail_uri FROM photos WHERE project_id = ?',
      [id]
    );
    for (const row of rows) {
      removeStoredImage(row.local_uri, row.thumbnail_uri);
    }
    await deleteProject(driver, id);
  }

  return ids.length;
}
