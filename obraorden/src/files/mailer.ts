/**
 * Envío del informe por correo, usando el cliente de correo del sistema
 * (iOS y Android).
 *
 * Abre el editor nativo con los campos ya rellenados; el envío en sí lo
 * decide el usuario ahí, no aquí. Si el dispositivo no tiene ninguna cuenta
 * de correo configurada, no hay nada que abrir.
 */

import * as MailComposer from 'expo-mail-composer';

import type { SendMailOptions, SendMailResult } from './mailerTypes';

export type { SendMailOptions, SendMailResult } from './mailerTypes';

export async function isMailAvailable(): Promise<boolean> {
  try {
    return await MailComposer.isAvailableAsync();
  } catch {
    return false;
  }
}

export async function sendReportEmail(options: SendMailOptions): Promise<SendMailResult> {
  try {
    if (!(await MailComposer.isAvailableAsync())) {
      return {
        status: 'unavailable',
        message: 'Este dispositivo no tiene ninguna cuenta de correo configurada.',
      };
    }

    const result = await MailComposer.composeAsync({
      recipients: options.recipients,
      subject: options.subject,
      body: options.body,
      attachments: options.attachments,
    });

    if (result.status === MailComposer.MailComposerStatus.SENT) return { status: 'sent' };
    if (result.status === MailComposer.MailComposerStatus.SAVED) return { status: 'saved' };
    return { status: 'cancelled' };
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'No se ha podido abrir el correo.',
    };
  }
}
