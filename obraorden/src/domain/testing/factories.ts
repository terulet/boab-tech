/** Constructores de objetos del dominio para las pruebas. */

import type { Issue, Photo, Project, Visit } from '../types';

let counter = 0;

function nextId(prefix: string): string {
  counter += 1;
  return `${prefix}-${counter}`;
}

export function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    id: nextId('project'),
    name: 'Reforma Vivienda Centro',
    address: 'Calle Mayor 42',
    client: 'Comunidad Mayor 42',
    internalCode: 'RVC-2026-07',
    studioName: 'Estudio de ejemplo',
    logoUri: null,
    notes: null,
    isDemo: false,
    createdAt: '2026-01-10T09:00:00.000Z',
    updatedAt: '2026-01-10T09:00:00.000Z',
    ...overrides,
  };
}

export function makeVisit(overrides: Partial<Visit> = {}): Visit {
  return {
    id: nextId('visit'),
    projectId: 'project-1',
    name: 'Visita 07',
    visitedAt: '2026-03-12T09:30:00.000Z',
    attendees: 'Dirección facultativa',
    generalNotes: null,
    status: 'draft',
    createdAt: '2026-03-12T09:30:00.000Z',
    updatedAt: '2026-03-12T09:30:00.000Z',
    ...overrides,
  };
}

export function makeIssue(overrides: Partial<Issue> = {}): Issue {
  return {
    id: nextId('issue'),
    projectId: 'project-1',
    visitId: 'visit-1',
    title: 'Incidencia de prueba',
    description: null,
    floor: null,
    area: null,
    category: 'otros',
    priority: 'medium',
    assignee: null,
    dueDate: null,
    status: 'open',
    internalNote: null,
    sortOrder: 0,
    createdAt: '2026-03-12T10:00:00.000Z',
    updatedAt: '2026-03-12T10:00:00.000Z',
    resolvedAt: null,
    ...overrides,
  };
}

export function makePhoto(overrides: Partial<Photo> = {}): Photo {
  return {
    id: nextId('photo'),
    projectId: 'project-1',
    visitId: 'visit-1',
    issueId: null,
    localUri: 'file:///fotos/a.jpg',
    thumbnailUri: null,
    capturedAt: '2026-03-12T10:05:00.000Z',
    width: 1200,
    height: 900,
    latitude: null,
    longitude: null,
    sortOrder: 0,
    createdAt: '2026-03-12T10:05:00.000Z',
    sketch: null,
    ...overrides,
  };
}
