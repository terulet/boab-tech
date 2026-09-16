/**
 * Equivalente en navegador.
 *
 * `expo-mail-composer` en web solo puede abrir un enlace `mailto:`, que no
 * admite adjuntos. Como todo este flujo depende de adjuntar el PDF, aquí se
 * informa de la limitación en vez de abrir un correo sin el informe.
 */

import type { SendMailOptions, SendMailResult } from './mailerTypes';

export type { SendMailOptions, SendMailResult } from './mailerTypes';

export async function isMailAvailable(): Promise<boolean> {
  return false;
}

export async function sendReportEmail(_options: SendMailOptions): Promise<SendMailResult> {
  return {
    status: 'unavailable',
    message:
      'El navegador no permite adjuntar archivos al correo. Usa «Compartir» para guardar o enviar el informe, o pruébalo en el iPhone.',
  };
}
