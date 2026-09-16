/**
 * Generación del HTML que `expo-print` convierte en PDF.
 *
 * Es una función pura: recibe el modelo y las imágenes ya resueltas (como
 * `data:` URI o URL) y devuelve una cadena. Todo el texto del usuario se
 * escapa antes de insertarse.
 */

import { CATEGORY_LABELS, PRIORITY_LABELS, STATUS_LABELS } from '../catalogs';
import { formatDateKey, formatLongDate, formatDateTime, isOverdue } from '../dates';
import { locationLabel } from '../issues';
import { photoCaption } from '../photos';
import { formatMeters } from '../sketch';
import { escapeHtml, escapeHtmlMultiline } from '../text';
import type { DimensionLine, Photo } from '../types';
import type { ReportIssue, ReportModel } from './model';

/** Imagen resuelta lista para insertar en el documento. */
export interface ReportImage {
  /** `data:image/jpeg;base64,...` o cualquier URI que el motor pueda cargar. */
  src: string;
  width: number | null;
  height: number | null;
}

export type ReportImageResolver = (photoId: string) => ReportImage | undefined;

const PRIORITY_COLORS: Record<string, string> = {
  critical: '#B3261E',
  high: '#B25E00',
  medium: '#1F5FA9',
  low: '#4A5568',
};

function styles(photosPerRow: 1 | 2): string {
  const photoWidth = photosPerRow === 1 ? '100%' : 'calc(50% - 6px)';
  return `
    @page { margin: 16mm 14mm 18mm 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif;
      font-size: 10.5pt;
      line-height: 1.45;
      color: #1D2430;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    h1, h2, h3 { margin: 0; font-weight: 600; }
    .cover { border-bottom: 2px solid #1D2430; padding-bottom: 14px; margin-bottom: 18px; display: flex; gap: 16px; align-items: flex-start; }
    .cover-logo { width: 92px; max-height: 92px; object-fit: contain; }
    .cover-main { flex: 1; }
    .eyebrow { font-size: 8.5pt; letter-spacing: .14em; text-transform: uppercase; color: #6B7280; margin-bottom: 4px; }
    .cover h1 { font-size: 19pt; letter-spacing: -0.01em; }
    .cover .subtitle { color: #4A5568; margin-top: 3px; font-size: 10.5pt; }
    .meta-grid { display: flex; flex-wrap: wrap; gap: 6px 26px; margin-top: 10px; }
    .meta-item { min-width: 150px; }
    .meta-label { font-size: 8pt; text-transform: uppercase; letter-spacing: .08em; color: #6B7280; }
    .meta-value { font-size: 10pt; }
    section { margin-bottom: 18px; }
    .section-title { font-size: 8.5pt; letter-spacing: .14em; text-transform: uppercase; color: #6B7280; border-bottom: 1px solid #D9DEE7; padding-bottom: 4px; margin-bottom: 10px; }
    .summary { display: flex; flex-wrap: wrap; gap: 8px; }
    .summary-card { border: 1px solid #D9DEE7; border-radius: 6px; padding: 8px 12px; min-width: 92px; }
    .summary-value { font-size: 16pt; font-weight: 600; line-height: 1.1; }
    .summary-label { font-size: 8pt; text-transform: uppercase; letter-spacing: .07em; color: #6B7280; }
    .group { margin-bottom: 14px; }
    .group-title { font-size: 12pt; font-weight: 600; background: #F1F4F8; border-left: 3px solid #1D2430; padding: 6px 10px; margin-bottom: 10px; }
    .issue { border: 1px solid #D9DEE7; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px; page-break-inside: avoid; break-inside: avoid; }
    .issue-head { display: flex; gap: 10px; align-items: baseline; }
    .issue-number { font-size: 10pt; font-weight: 700; color: #6B7280; min-width: 26px; }
    .issue-title { font-size: 12pt; font-weight: 600; flex: 1; }
    .badges { margin: 8px 0 0; display: flex; flex-wrap: wrap; gap: 6px; }
    .badge { font-size: 8pt; border-radius: 999px; padding: 2px 8px; border: 1px solid currentColor; }
    .badge-neutral { color: #4A5568; }
    .badge-overdue { color: #B3261E; font-weight: 600; }
    .issue-body { margin-top: 8px; white-space: normal; overflow-wrap: anywhere; }
    .issue-fields { margin-top: 8px; display: flex; flex-wrap: wrap; gap: 4px 22px; font-size: 9.5pt; color: #4A5568; }
    .internal-note { margin-top: 8px; padding: 7px 9px; border-left: 3px solid #B25E00; background: #FDF6EC; font-size: 9.5pt; }
    .photos { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    .photo { width: ${photoWidth}; page-break-inside: avoid; break-inside: avoid; }
    .photo-frame { position: relative; }
    .photo-frame img { width: 100%; height: auto; display: block; border-radius: 4px; border: 1px solid #D9DEE7; }
    .photo-frame svg.cotas { position: absolute; inset: 0; width: 100%; height: 100%; }
    .photo figcaption { font-size: 8pt; color: #6B7280; margin-top: 3px; }
    figure { margin: 0; }
    .empty { color: #6B7280; font-style: italic; }
    .closing { border: 1px solid #D9DEE7; border-radius: 8px; padding: 12px 14px; background: #FAFBFC; }
    .footer { margin-top: 22px; border-top: 1px solid #D9DEE7; padding-top: 8px; font-size: 8.5pt; color: #6B7280; display: flex; justify-content: space-between; gap: 12px; }
  `;
}

function metaItem(label: string, value: string | null | undefined): string {
  if (!value || value.trim().length === 0) return '';
  return `<div class="meta-item"><div class="meta-label">${escapeHtml(label)}</div><div class="meta-value">${escapeHtml(value)}</div></div>`;
}

function summaryCard(value: number, label: string): string {
  return `<div class="summary-card"><div class="summary-value">${value}</div><div class="summary-label">${escapeHtml(label)}</div></div>`;
}

const DIMENSION_COLOR = '#1D2430';

/** Una cota dibujada en vectorial: línea, extremos y su etiqueta con fondo blanco. */
function renderDimensionLine(line: DimensionLine, width: number, height: number): string {
  const x1 = line.x1 * width;
  const y1 = line.y1 * height;
  const x2 = line.x2 * width;
  const y2 = line.y2 * height;
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;

  const strokeWidth = Math.max(1, width * 0.0035);
  const fontSize = Math.max(10, width * 0.024);
  const label = escapeHtml(formatMeters(line.meters));
  // Ancho aproximado de la etiqueta, solo para dimensionar el fondo blanco.
  const labelWidth = formatMeters(line.meters).length * fontSize * 0.56 + fontSize * 0.6;
  const labelHeight = fontSize * 1.5;

  return `
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${DIMENSION_COLOR}" stroke-width="${strokeWidth}" stroke-linecap="round" />
    <circle cx="${x1}" cy="${y1}" r="${strokeWidth * 1.6}" fill="${DIMENSION_COLOR}" />
    <circle cx="${x2}" cy="${y2}" r="${strokeWidth * 1.6}" fill="${DIMENSION_COLOR}" />
    <rect x="${midX - labelWidth / 2}" y="${midY - labelHeight / 2}" width="${labelWidth}" height="${labelHeight}" rx="${labelHeight * 0.2}" fill="#FFFFFF" stroke="${DIMENSION_COLOR}" stroke-width="${strokeWidth * 0.5}" />
    <text x="${midX}" y="${midY}" font-size="${fontSize}" fill="${DIMENSION_COLOR}" text-anchor="middle" dominant-baseline="central" font-family="-apple-system, Helvetica, Arial, sans-serif" font-weight="600">${label}</text>
  `;
}

/**
 * Las medidas del croquis se dibujan como SVG vectorial sobre la imagen, no
 * como una imagen aparte: en el PDF salen nítidas a cualquier zoom, igual que
 * el resto del documento. Se necesitan las dimensiones originales de la foto
 * para que el `viewBox` no deforme las líneas ni el texto.
 */
function renderDimensionOverlay(photo: Photo): string {
  if (!photo.sketch || photo.sketch.lines.length === 0) return '';
  if (!photo.width || !photo.height) return '';

  const lines = photo.sketch.lines
    .map((line) => renderDimensionLine(line, photo.width as number, photo.height as number))
    .join('');
  return `<svg class="cotas" viewBox="0 0 ${photo.width} ${photo.height}" preserveAspectRatio="xMidYMid meet">${lines}</svg>`;
}

function renderPhotos(issue: ReportIssue, resolveImage: ReportImageResolver): string {
  if (issue.photos.length === 0) return '';
  const items = issue.photos
    .map((photo, index) => {
      const image = resolveImage(photo.id);
      if (!image) return '';
      const hasDimensions = Boolean(photo.sketch && photo.sketch.lines.length > 0);
      const caption =
        photoCaption(issue.number, index, issue.photos.length) +
        (hasDimensions ? ' · con medidas' : '');
      return `<figure class="photo"><div class="photo-frame"><img src="${escapeHtml(image.src)}" alt="${escapeHtml(caption)}" />${renderDimensionOverlay(photo)}</div><figcaption>${escapeHtml(caption)}</figcaption></figure>`;
    })
    .filter(Boolean)
    .join('');
  if (items.length === 0) return '';
  return `<div class="photos">${items}</div>`;
}

function renderIssue(
  issue: ReportIssue,
  model: ReportModel,
  resolveImage: ReportImageResolver
): string {
  const overdue =
    model.options.includeDueDate &&
    (issue.status === 'open' || issue.status === 'in_progress') &&
    isOverdue(issue.dueDate, new Date(model.generatedAt));

  const badges = [
    `<span class="badge" style="color:${PRIORITY_COLORS[issue.priority] ?? '#4A5568'}">Prioridad ${escapeHtml(PRIORITY_LABELS[issue.priority])}</span>`,
    `<span class="badge badge-neutral">${escapeHtml(STATUS_LABELS[issue.status])}</span>`,
    `<span class="badge badge-neutral">${escapeHtml(CATEGORY_LABELS[issue.category])}</span>`,
    overdue ? '<span class="badge badge-overdue">Vencida</span>' : '',
  ]
    .filter(Boolean)
    .join('');

  const fields = [
    `<span><strong>Ubicación:</strong> ${escapeHtml(locationLabel(issue))}</span>`,
    issue.assignee ? `<span><strong>Responsable:</strong> ${escapeHtml(issue.assignee)}</span>` : '',
    model.options.includeDueDate && issue.dueDate
      ? `<span><strong>Fecha límite:</strong> ${escapeHtml(formatDateKey(issue.dueDate))}</span>`
      : '',
    issue.photos.length > 0
      ? `<span><strong>Fotografías:</strong> ${issue.photos.length}</span>`
      : '',
  ]
    .filter(Boolean)
    .join('');

  const description = issue.description?.trim()
    ? `<div class="issue-body">${escapeHtmlMultiline(issue.description)}</div>`
    : '<div class="issue-body empty">Sin descripción.</div>';

  const internal =
    model.options.includeInternalNotes && issue.internalNote?.trim()
      ? `<div class="internal-note"><strong>Nota interna:</strong> ${escapeHtmlMultiline(issue.internalNote)}</div>`
      : '';

  return `
    <article class="issue">
      <div class="issue-head">
        <div class="issue-number">${issue.number}</div>
        <h3 class="issue-title">${escapeHtml(issue.title)}</h3>
      </div>
      <div class="badges">${badges}</div>
      ${description}
      <div class="issue-fields">${fields}</div>
      ${internal}
      ${renderPhotos(issue, resolveImage)}
    </article>
  `;
}

/** Devuelve el documento HTML completo del informe. */
export function renderReportHtml(model: ReportModel, resolveImage: ReportImageResolver): string {
  const { project, visit, counters, options } = model;

  const logo = project.logoUri
    ? `<img class="cover-logo" src="${escapeHtml(project.logoUri)}" alt="Logotipo" />`
    : '';

  const visitTitle = visit
    ? `${visit.name?.trim() || 'Visita de obra'} · ${formatLongDate(visit.visitedAt)}`
    : 'Resumen de incidencias del proyecto';

  const meta = [
    metaItem('Proyecto', project.name),
    metaItem('Dirección', project.address),
    metaItem('Cliente', project.client),
    metaItem('Código interno', project.internalCode),
    metaItem('Estudio', project.studioName),
    visit ? metaItem('Asistentes', visit.attendees) : '',
  ]
    .filter(Boolean)
    .join('');

  const visitNotes = visit?.generalNotes?.trim()
    ? `<section><div class="section-title">Condiciones y notas de la visita</div><div>${escapeHtmlMultiline(visit.generalNotes)}</div></section>`
    : '';

  const summary = `
    <section>
      <div class="section-title">Resumen</div>
      <div class="summary">
        ${summaryCard(counters.total, 'Incidencias')}
        ${summaryCard(counters.pending, 'Pendientes')}
        ${summaryCard(counters.critical, 'Críticas')}
        ${summaryCard(counters.overdue, 'Vencidas')}
        ${summaryCard(counters.resolved, 'Resueltas')}
        ${summaryCard(model.totalPhotos, 'Fotografías')}
      </div>
    </section>
  `;

  const groups =
    model.groups.length === 0
      ? '<p class="empty">No hay incidencias que cumplan los criterios seleccionados para este informe.</p>'
      : model.groups
          .map(
            (group) => `
              <div class="group">
                <h2 class="group-title">${escapeHtml(group.label)}</h2>
                ${group.items.map((issue) => renderIssue(issue, model, resolveImage)).join('')}
              </div>
            `
          )
          .join('');

  const closing = options.closingNotes.trim()
    ? `<section><div class="section-title">Observaciones finales</div><div class="closing">${escapeHtmlMultiline(options.closingNotes)}</div></section>`
    : '';

  const groupingLabel = options.groupBy === 'assignee' ? 'responsable' : 'planta y zona';

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(`Informe de visita · ${project.name}`)}</title>
<style>${styles(options.photosPerRow)}</style>
</head>
<body>
  <header class="cover">
    ${logo}
    <div class="cover-main">
      <div class="eyebrow">Informe de visita de obra</div>
      <h1>${escapeHtml(project.name)}</h1>
      <div class="subtitle">${escapeHtml(visitTitle)}</div>
      <div class="meta-grid">${meta}</div>
    </div>
  </header>
  ${visitNotes}
  ${summary}
  <section>
    <div class="section-title">Incidencias agrupadas por ${escapeHtml(groupingLabel)}</div>
    ${groups}
  </section>
  ${closing}
  <footer class="footer">
    <span>${escapeHtml(project.studioName || project.name)}</span>
    <span>Generado el ${escapeHtml(formatDateTime(model.generatedAt))} con ObraOrden</span>
  </footer>
</body>
</html>`;
}
