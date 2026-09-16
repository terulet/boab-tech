/** Conversión entre filas de SQLite (snake_case) y entidades del dominio. */

import { parseSketch } from '@/domain/sketch';
import {
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  VISIT_STATUSES,
  type Issue,
  type IssueCategory,
  type IssuePriority,
  type IssueStatus,
  type Photo,
  type Project,
  type ReportRecord,
  type StudioProfile,
  type Visit,
  type VisitStatus,
} from '@/domain/types';

export interface ProjectRow {
  id: string;
  name: string;
  address: string | null;
  client: string | null;
  internal_code: string | null;
  studio_name: string | null;
  logo_uri: string | null;
  notes: string | null;
  is_demo: number | null;
  created_at: string;
  updated_at: string;
}

export interface VisitRow {
  id: string;
  project_id: string;
  name: string | null;
  visited_at: string;
  attendees: string | null;
  general_notes: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface IssueRow {
  id: string;
  project_id: string;
  visit_id: string;
  title: string;
  description: string | null;
  floor: string | null;
  area: string | null;
  category: string;
  priority: string;
  assignee: string | null;
  due_date: string | null;
  status: string;
  internal_note: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
}

export interface PhotoRow {
  id: string;
  project_id: string;
  visit_id: string;
  issue_id: string | null;
  local_uri: string;
  thumbnail_uri: string | null;
  captured_at: string;
  width: number | null;
  height: number | null;
  latitude: number | null;
  longitude: number | null;
  sort_order: number;
  created_at: string;
  sketch_data: string | null;
}

export interface StudioProfileRow {
  id: string;
  name: string | null;
  email: string | null;
  logo_uri: string | null;
  onboarding_completed: number;
  created_at: string;
  updated_at: string;
}

export interface ReportRow {
  id: string;
  project_id: string;
  visit_id: string | null;
  local_uri: string;
  options: string;
  generated_at: string;
}

function oneOf<T extends string>(values: readonly T[], value: string, fallback: T): T {
  return (values as readonly string[]).includes(value) ? (value as T) : fallback;
}

export function toProject(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    client: row.client,
    internalCode: row.internal_code,
    studioName: row.studio_name,
    logoUri: row.logo_uri,
    notes: row.notes,
    isDemo: Boolean(row.is_demo),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toVisit(row: VisitRow): Visit {
  return {
    id: row.id,
    projectId: row.project_id,
    name: row.name,
    visitedAt: row.visited_at,
    attendees: row.attendees,
    generalNotes: row.general_notes,
    status: oneOf<VisitStatus>(VISIT_STATUSES, row.status, 'draft'),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toIssue(row: IssueRow): Issue {
  return {
    id: row.id,
    projectId: row.project_id,
    visitId: row.visit_id,
    title: row.title,
    description: row.description,
    floor: row.floor,
    area: row.area,
    category: oneOf<IssueCategory>(ISSUE_CATEGORIES, row.category, 'otros'),
    priority: oneOf<IssuePriority>(ISSUE_PRIORITIES, row.priority, 'medium'),
    assignee: row.assignee,
    dueDate: row.due_date,
    status: oneOf<IssueStatus>(ISSUE_STATUSES, row.status, 'open'),
    internalNote: row.internal_note,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    resolvedAt: row.resolved_at,
  };
}

export function toPhoto(row: PhotoRow): Photo {
  return {
    id: row.id,
    projectId: row.project_id,
    visitId: row.visit_id,
    issueId: row.issue_id,
    localUri: row.local_uri,
    thumbnailUri: row.thumbnail_uri,
    capturedAt: row.captured_at,
    width: row.width,
    height: row.height,
    latitude: row.latitude,
    longitude: row.longitude,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    sketch: parseSketch(row.sketch_data),
  };
}

export function toStudioProfile(row: StudioProfileRow): StudioProfile {
  return {
    id: 'default',
    name: row.name,
    email: row.email,
    logoUri: row.logo_uri,
    onboardingCompleted: Boolean(row.onboarding_completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toReport(row: ReportRow): ReportRecord {
  return {
    id: row.id,
    projectId: row.project_id,
    visitId: row.visit_id,
    localUri: row.local_uri,
    options: row.options,
    generatedAt: row.generated_at,
  };
}
