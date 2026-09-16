/**
 * Tipos del dominio de ObraOrden.
 *
 * Este módulo es puro: no importa nada de React Native ni de Expo, de modo que
 * puede ejecutarse y probarse en Node sin ningún entorno nativo.
 */

export type IsoDateTime = string;

export const ISSUE_PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;
export type IssuePriority = (typeof ISSUE_PRIORITIES)[number];

export const ISSUE_STATUSES = ['open', 'in_progress', 'resolved', 'dismissed'] as const;
export type IssueStatus = (typeof ISSUE_STATUSES)[number];

export const ISSUE_CATEGORIES = [
  'acabados',
  'estructura',
  'instalaciones',
  'carpinteria',
  'humedad',
  'seguridad',
  'limpieza',
  'otros',
] as const;
export type IssueCategory = (typeof ISSUE_CATEGORIES)[number];

export const VISIT_STATUSES = ['draft', 'completed'] as const;
export type VisitStatus = (typeof VISIT_STATUSES)[number];

export interface Project {
  id: string;
  name: string;
  address: string | null;
  client: string | null;
  internalCode: string | null;
  studioName: string | null;
  logoUri: string | null;
  notes: string | null;
  isDemo: boolean;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

export interface Visit {
  id: string;
  projectId: string;
  name: string | null;
  visitedAt: IsoDateTime;
  attendees: string | null;
  generalNotes: string | null;
  status: VisitStatus;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

export interface Issue {
  id: string;
  projectId: string;
  visitId: string;
  title: string;
  description: string | null;
  floor: string | null;
  area: string | null;
  category: IssueCategory;
  priority: IssuePriority;
  assignee: string | null;
  /** Fecha límite en formato `YYYY-MM-DD`. */
  dueDate: string | null;
  status: IssueStatus;
  internalNote: string | null;
  sortOrder: number;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
  resolvedAt: IsoDateTime | null;
}

export interface Photo {
  id: string;
  projectId: string;
  visitId: string;
  issueId: string | null;
  localUri: string;
  thumbnailUri: string | null;
  capturedAt: IsoDateTime;
  width: number | null;
  height: number | null;
  latitude: number | null;
  longitude: number | null;
  sortOrder: number;
  createdAt: IsoDateTime;
  /** Presente cuando la foto es un croquis acotado; `null` en una foto normal. */
  sketch: SketchData | null;
}

/**
 * Una medida sobre el croquis: una línea entre dos puntos con su longitud.
 *
 * Las coordenadas son fracciones de la imagen (0 a 1), no píxeles, para que
 * la medida se dibuje igual en el editor, en la miniatura y en el PDF sin
 * importar el tamaño real de la foto.
 */
export interface DimensionLine {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Longitud en metros. */
  meters: number;
  label: string | null;
}

export interface SketchData {
  lines: DimensionLine[];
}

export interface ReportRecord {
  id: string;
  projectId: string;
  visitId: string | null;
  localUri: string;
  /** Opciones serializadas en JSON con las que se generó el informe. */
  options: string;
  generatedAt: IsoDateTime;
}

/** Incidencia junto con las fotografías que tiene asociadas. */
export interface IssueWithPhotos extends Issue {
  photos: Photo[];
}

/** Resumen precalculado que muestran las tarjetas de proyecto. */
export interface ProjectSummary {
  project: Project;
  visitCount: number;
  openIssueCount: number;
  resolvedIssueCount: number;
  lastVisitAt: IsoDateTime | null;
}

/**
 * Datos del estudio o arquitecto que usa la aplicación.
 *
 * Es una fila única (id fijo `"default"`): se rellena una vez, al abrir la
 * aplicación por primera vez, y sirve para personalizar los proyectos nuevos
 * y para prellenar el envío del informe por correo.
 */
export interface StudioProfile {
  id: 'default';
  name: string | null;
  email: string | null;
  logoUri: string | null;
  onboardingCompleted: boolean;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

/** Resumen precalculado de una visita. */
export interface VisitSummary {
  visit: Visit;
  photoCount: number;
  issueCount: number;
  openIssueCount: number;
  unassignedPhotoCount: number;
}
