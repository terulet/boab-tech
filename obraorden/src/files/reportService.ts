/**
 * Generación, guardado y compartición del informe PDF.
 *
 * El HTML lo produce el dominio (`renderReportHtml`); aquí solo se resuelven
 * las imágenes, se llama a `expo-print` y se guarda el archivo resultante.
 */

import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { renderReportHtml, type ReportImage } from '@/domain/report/html';
import type { ReportModel } from '@/domain/report/model';
import { normalizeText } from '@/domain/text';

import { imageAsDataUri, storeReport } from './mediaStore';

export interface GeneratedReport {
  uri: string;
  html: string;
  fileName: string;
}

/** Nombre de archivo legible y seguro para el sistema de archivos. */
export function reportFileName(projectName: string, generatedAt: string): string {
  const slug = normalizeText(projectName).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'obra';
  const stamp = generatedAt.slice(0, 16).replace(/[:T]/g, '-');
  return `informe-${slug}-${stamp}.pdf`;
}

/** Convierte las fotografías del informe en `data:` URI listos para el PDF. */
export async function resolveReportImages(model: ReportModel): Promise<Map<string, ReportImage>> {
  const images = new Map<string, ReportImage>();
  const photos = model.groups.flatMap((group) => group.items.flatMap((issue) => issue.photos));

  for (const photo of photos) {
    const src = await imageAsDataUri(photo.localUri);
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
  const { uri } = await Print.printToFileAsync({ html, base64: false });
  const fileName = reportFileName(model.project.name, model.generatedAt);

  // En web `printToFileAsync` no devuelve un archivo local que podamos mover.
  if (Platform.OS === 'web') {
    return { uri, html, fileName };
  }

  const storedUri = await storeReport(uri, fileName);
  return { uri: storedUri, html, fileName };
}

export async function shareReport(uri: string): Promise<{ shared: boolean; message?: string }> {
  if (!(await Sharing.isAvailableAsync())) {
    return {
      shared: false,
      message: 'Este dispositivo no permite compartir archivos desde la aplicación.',
    };
  }

  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: 'Compartir informe de visita',
    UTI: 'com.adobe.pdf',
  });
  return { shared: true };
}
