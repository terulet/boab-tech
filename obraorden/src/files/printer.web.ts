/**
 * Equivalente en navegador: `expo-print` solo abre el diálogo de impresión, así
 * que aquí se prepara el documento HTML y se deja que el navegador lo imprima o
 * lo guarde como PDF.
 */

export interface PrintedDocument {
  uri: string;
  storable: boolean;
}

export async function htmlToPdf(html: string): Promise<PrintedDocument> {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  return { uri: URL.createObjectURL(blob), storable: false };
}

export async function shareDocument(uri: string): Promise<{ shared: boolean; message?: string }> {
  const opened = typeof window !== 'undefined' ? window.open(uri, '_blank') : null;
  if (!opened) {
    return {
      shared: false,
      message:
        'El navegador ha bloqueado la ventana emergente. Permite las ventanas emergentes para abrir el informe.',
    };
  }
  return {
    shared: false,
    message:
      'En el navegador el informe se abre en una pestaña nueva: usa «Imprimir → Guardar como PDF». El menú nativo para compartir está disponible en el móvil.',
  };
}
