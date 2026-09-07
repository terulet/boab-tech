import { Alert, Platform } from 'react-native';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

/**
 * Confirmación antes de una acción destructiva.
 *
 * En web `Alert.alert` no muestra botones, así que se recurre a `confirm`.
 */
export function confirmAction(options: ConfirmOptions): Promise<boolean> {
  const { title, message, confirmLabel = 'Eliminar', cancelLabel = 'Cancelar', destructive } = options;

  if (Platform.OS === 'web') {
    const accepted = typeof window !== 'undefined' ? window.confirm(`${title}\n\n${message}`) : false;
    return Promise.resolve(accepted);
  }

  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: cancelLabel, style: 'cancel', onPress: () => resolve(false) },
      {
        text: confirmLabel,
        style: destructive ? 'destructive' : 'default',
        onPress: () => resolve(true),
      },
    ]);
  });
}

/** Aviso simple e informativo. */
export function notify(title: string, message: string): void {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}
