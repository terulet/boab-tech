/** Conversión de HTML a PDF en iOS y Android mediante `expo-print`. */

import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export interface PrintedDocument {
  /** URI temporal del PDF recién generado. */
  uri: string;
  /** `true` cuando el archivo debe moverse al almacén de informes. */
  storable: boolean;
}

export async function htmlToPdf(html: string): Promise<PrintedDocument> {
  const { uri } = await Print.printToFileAsync({ html, base64: false });
  return { uri, storable: true };
}

export async function shareDocument(uri: string): Promise<{ shared: boolean; message?: string }> {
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
