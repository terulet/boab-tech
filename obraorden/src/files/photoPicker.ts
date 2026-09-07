/**
 * Acceso a la cámara del sistema y a la fototeca.
 *
 * Devuelve siempre un resultado explícito para que la interfaz pueda explicar
 * qué ha pasado (permiso denegado, importación cancelada, error) en vez de
 * fallar en silencio.
 */

import * as ImagePicker from 'expo-image-picker';
import { Linking, Platform } from 'react-native';

export interface PickedAsset {
  uri: string;
  width: number | null;
  height: number | null;
  capturedAt: string;
  latitude: number | null;
  longitude: number | null;
}

export type PickResult =
  | { status: 'ok'; assets: PickedAsset[] }
  | { status: 'cancelled' }
  | { status: 'denied'; canAskAgain: boolean; message: string }
  | { status: 'error'; message: string };

function exifNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** Fecha de captura declarada por el EXIF; si no la hay, el momento de importar. */
function capturedAtFrom(exif: Record<string, unknown> | null | undefined): string {
  const raw = exif?.DateTimeOriginal ?? exif?.DateTimeDigitized ?? exif?.DateTime;
  if (typeof raw === 'string') {
    // El EXIF usa `YYYY:MM:DD HH:MM:SS`.
    const normalized = raw.replace(/^(\d{4}):(\d{2}):(\d{2})/, '$1-$2-$3').replace(' ', 'T');
    const parsed = new Date(normalized);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return new Date().toISOString();
}

function toPickedAssets(assets: ImagePicker.ImagePickerAsset[]): PickedAsset[] {
  return assets
    .filter((asset) => asset.type == null || asset.type === 'image')
    .map((asset) => {
      const exif = (asset.exif ?? null) as Record<string, unknown> | null;
      return {
        uri: asset.uri,
        width: asset.width ?? null,
        height: asset.height ?? null,
        capturedAt: capturedAtFrom(exif),
        latitude: exifNumber(exif?.GPSLatitude),
        longitude: exifNumber(exif?.GPSLongitude),
      };
    });
}

/** Abre los ajustes del sistema para revisar los permisos denegados. */
export async function openSystemSettings(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Linking.openSettings();
}

export async function captureWithCamera(): Promise<PickResult> {
  try {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      return {
        status: 'denied',
        canAskAgain: permission.canAskAgain,
        message:
          'ObraOrden no tiene permiso para usar la cámara. Actívalo en Ajustes › ObraOrden › Cámara.',
      };
    }

    const result = await ImagePicker.launchCameraAsync({ quality: 0.85, exif: true });
    if (result.canceled) return { status: 'cancelled' };
    return { status: 'ok', assets: toPickedAssets(result.assets) };
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'No se ha podido abrir la cámara.',
    };
  }
}

export async function pickFromLibrary(selectionLimit = 20): Promise<PickResult> {
  try {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return {
        status: 'denied',
        canAskAgain: permission.canAskAgain,
        message:
          'ObraOrden no tiene acceso a la fototeca. Actívalo en Ajustes › ObraOrden › Fotos. Con «acceso limitado» solo verás las fotos que hayas seleccionado.',
      };
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit,
      quality: 0.9,
      exif: true,
    });

    if (result.canceled) return { status: 'cancelled' };
    const assets = toPickedAssets(result.assets);
    if (assets.length === 0) {
      return { status: 'error', message: 'La selección no contenía ninguna fotografía válida.' };
    }
    return { status: 'ok', assets };
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'No se ha podido abrir la fototeca.',
    };
  }
}
