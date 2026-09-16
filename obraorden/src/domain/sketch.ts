/**
 * Croquis acotado: líneas de medida sobre una fotografía o una hoja en
 * blanco.
 *
 * Todo aquí es geometría pura sobre coordenadas relativas (0 a 1, fracción de
 * la imagen), sin nada de React ni de Expo. El editor, la miniatura y el PDF
 * usan las mismas funciones para no tener tres implementaciones que puedan
 * desincronizarse.
 */

import type { DimensionLine, SketchData } from './types';

export const EMPTY_SKETCH: SketchData = { lines: [] };

/** Grados de tolerancia para enderezar una línea a horizontal o vertical. */
export const SNAP_TOLERANCE_DEGREES = 7;

/** Umbral, en fracción de imagen, para considerar que se ha tocado una línea. */
export const HIT_TEST_TOLERANCE = 0.025;

export interface Point {
  x: number;
  y: number;
}

/**
 * Ajusta el segundo punto de una línea a horizontal o vertical si el ángulo
 * ya está cerca de uno de los dos ejes. Fuera de esa tolerancia, se respeta
 * el punto tal cual se ha tocado.
 *
 * Trabaja en fracciones de imagen, pero el ángulo se calcula corrigiendo la
 * relación de aspecto (`aspectRatio = ancho / alto`) para que una diagonal en
 * una foto apaisada no se perciba como «casi vertical» solo por cómo se
 * comprimen las coordenadas.
 */
export function snapEndpoint(
  start: Point,
  end: Point,
  aspectRatio: number,
  toleranceDegrees: number = SNAP_TOLERANCE_DEGREES
): Point {
  const dx = (end.x - start.x) * aspectRatio;
  const dy = end.y - start.y;
  if (dx === 0 && dy === 0) return end;

  const angleFromHorizontal = (Math.atan2(Math.abs(dy), Math.abs(dx)) * 180) / Math.PI;

  if (angleFromHorizontal <= toleranceDegrees) {
    return { x: end.x, y: start.y };
  }
  if (angleFromHorizontal >= 90 - toleranceDegrees) {
    return { x: start.x, y: end.y };
  }
  return end;
}

/** Distancia de un punto a un segmento, en el mismo espacio de coordenadas. */
export function distanceToSegment(point: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared === 0) {
    return Math.hypot(point.x - a.x, point.y - a.y);
  }

  const t = Math.max(
    0,
    Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared)
  );
  const projection = { x: a.x + t * dx, y: a.y + t * dy };
  return Math.hypot(point.x - projection.x, point.y - projection.y);
}

/** La línea más cercana a un punto, si está dentro del umbral de toque. */
export function findLineNearPoint(
  lines: DimensionLine[],
  point: Point,
  tolerance: number = HIT_TEST_TOLERANCE
): DimensionLine | null {
  let closest: DimensionLine | null = null;
  let closestDistance = tolerance;

  for (const line of lines) {
    const distance = distanceToSegment(point, { x: line.x1, y: line.y1 }, { x: line.x2, y: line.y2 });
    if (distance <= closestDistance) {
      closest = line;
      closestDistance = distance;
    }
  }

  return closest;
}

export function addLine(sketch: SketchData, line: DimensionLine): SketchData {
  return { lines: [...sketch.lines, line] };
}

export function updateLine(
  sketch: SketchData,
  lineId: string,
  patch: Partial<Pick<DimensionLine, 'meters' | 'label'>>
): SketchData {
  return {
    lines: sketch.lines.map((line) => (line.id === lineId ? { ...line, ...patch } : line)),
  };
}

export function removeLine(sketch: SketchData, lineId: string): SketchData {
  return { lines: sketch.lines.filter((line) => line.id !== lineId) };
}

/** `3,45 m`: coma decimal, como se escribe en castellano. */
export function formatMeters(value: number): string {
  return `${value.toFixed(2).replace('.', ',')} m`;
}

/**
 * Interpreta lo que escribe el usuario en el teclado numérico: acepta coma o
 * punto como separador decimal. Devuelve `null` si no es un número positivo.
 */
export function parseMetersInput(text: string): number | null {
  const normalized = text.trim().replace(',', '.');
  if (normalized.length === 0) return null;
  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * 100) / 100;
}

export function serializeSketch(sketch: SketchData): string {
  return JSON.stringify(sketch);
}

/** Ante un JSON corrupto o ausente, se trata como un croquis sin medidas. */
export function parseSketch(raw: string | null | undefined): SketchData | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SketchData>;
    if (!Array.isArray(parsed.lines)) return EMPTY_SKETCH;
    return { lines: parsed.lines };
  } catch {
    return EMPTY_SKETCH;
  }
}
