/** Tipos compartidos por las dos implementaciones del envío de correo. */

export interface SendMailOptions {
  recipients: string[];
  subject: string;
  body: string;
  /** Rutas locales (`file://`) de los archivos a adjuntar. */
  attachments?: string[];
}

export type SendMailResult =
  | { status: 'sent' | 'saved' }
  | { status: 'cancelled' }
  | { status: 'unavailable'; message: string }
  | { status: 'error'; message: string };
