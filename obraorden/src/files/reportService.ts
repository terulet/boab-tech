/**
 * Generación, guardado y compartición del informe.
 *
 * El HTML lo produce el dominio (`renderReportHtml`); aquí solo se resuelven
 * las imágenes, se convierte a PDF y se guarda el archivo resultante.
 */

import { renderReportHtml, type ReportImage } from '@/domain/report/html';
import type { ReportModel } from '@/domain/report/model';
import { normalizeText } from '@/domain/text';

import { imageAsDataUri, storeReport } from './mediaStore';
import { htmlToPdf, shareDocument } from './printer';

export interface GeneratedReport {
  uri: string;
  html: string;
  fileName: string;
}

/** Nombre de archivo legible y seguro para el sistema de archivos. */
export function reportFileName(projectName: string, generatedAt: string): string {
  const slug =
    normalizeText(projectName)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'obra';
  const stamp = generatedAt.slice(0, 16).replace(/[:T]/g, '-');
  return `informe-${slug}-${stamp}.pdf`;
}

/** Convierte las fotografías del informe en `data:` URI listos para el PDF. */
export async function resolveReportImages(model: ReportModel): Promise<Map<string, ReportImage>> {
  const images = new Map<string, ReportImage>();
  const photos = model.groups.flatMap((group) => group.items.flatMap((issue) => issue.photos));

  for (const photo of photos) {
    const src = await imageAsDataUri(photo.localUri, photo.width);
    if (src) {
      images.set(photo.id, { src, width: photo.width, height: photo.height });
    }
  }

  return images;
}

/** Devuelve el HTML del informe con las imágenes ya incrustadas. */
export async function buildReportHtml(model: ReportModel): Promise<string> {
  const images = await resolveReportImages(model);
  return renderReportHtml(model, (photoId) => images.get(photoId));
}

export async function generateReportPdf(model: ReportModel): Promise<GeneratedReport> {
  const html = await buildReportHtml(model);
  const fileName = reportFileName(model.project.name, model.generatedAt);
  const document = await htmlToPdf(html);

  if (!document.storable) {
    return { uri: document.uri, html, fileName };
  }

  return { uri: await storeReport(document.uri, fileName), html, fileName };
}

export async function shareReport(uri: string): Promise<{ shared: boolean; message?: string }> {
  return shareDocument(uri);
}
