/**
 * Contenido del correo con el que se envía el informe.
 *
 * Es una función pura: construye el asunto y el cuerpo a partir del modelo
 * del informe, sin tocar nada de red ni de UI. El envío real vive en
 * `src/files/mailer.ts`.
 */

import { formatDateTime } from './dates';
import type { ReportModel } from './report/model';

export interface ReportEmailContent {
  subject: string;
  body: string;
}

/** Comprobación permisiva: basta para detectar una dirección mal escrita. */
export function isLikelyEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function buildReportEmail(
  model: ReportModel,
  studioName?: string | null
): ReportEmailContent {
  const { project, visit, counters } = model;
  const visitLabel = visit ? visit.name?.trim() || 'Visita de obra' : 'Resumen del proyecto';

  const subject = `Informe de visita · ${project.name} · ${visitLabel}`;

  const lines = [
    `Adjunto el informe de la visita a «${project.name}».`,
    '',
    visit ? `${visitLabel} — ${formatDateTime(visit.visitedAt)}` : visitLabel,
    `Incidencias: ${counters.total} · Pendientes: ${counters.pending} · Críticas: ${counters.critical}`,
    '',
    'El informe adjunto incluye las fotografías y las observaciones de la visita.',
  ];

  const signature = studioName?.trim();
  if (signature) {
    lines.push('', signature);
  }

  return { subject, body: lines.join('\n') };
}
