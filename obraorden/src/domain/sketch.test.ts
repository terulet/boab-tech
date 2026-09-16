import {
  addLine,
  distanceToSegment,
  findLineNearPoint,
  formatMeters,
  parseMetersInput,
  parseSketch,
  removeLine,
  serializeSketch,
  snapEndpoint,
  updateLine,
} from './sketch';
import type { DimensionLine } from './types';

function makeLine(overrides: Partial<DimensionLine> = {}): DimensionLine {
  return {
    id: 'linea-1',
    x1: 0.1,
    y1: 0.2,
    x2: 0.5,
    y2: 0.2,
    meters: 3.2,
    label: null,
    ...overrides,
  };
}

describe('enderezar una línea (snapEndpoint)', () => {
  it('endereza a horizontal una línea casi horizontal', () => {
    const result = snapEndpoint({ x: 0.1, y: 0.3 }, { x: 0.6, y: 0.32 }, 1);
    expect(result).toEqual({ x: 0.6, y: 0.3 });
  });

  it('endereza a vertical una línea casi vertical', () => {
    const result = snapEndpoint({ x: 0.3, y: 0.1 }, { x: 0.32, y: 0.7 }, 1);
    expect(result).toEqual({ x: 0.3, y: 0.7 });
  });

  it('no toca una diagonal clara, fuera de tolerancia', () => {
    const end = { x: 0.6, y: 0.6 };
    expect(snapEndpoint({ x: 0.1, y: 0.1 }, end, 1)).toEqual(end);
  });

  it('corrige por la relación de aspecto de la imagen', () => {
    // En una foto apaisada (2:1), un pequeño desplazamiento horizontal en
    // fracción de imagen representa el doble de distancia real que el mismo
    // desplazamiento vertical: el ángulo se calcula sobre distancia real.
    const start = { x: 0.1, y: 0.3 };
    const end = { x: 0.14, y: 0.32 }; // desplazamiento real: dx=0.08, dy=0.02 -> ~14°, no endereza
    expect(snapEndpoint(start, end, 2)).toEqual(end);

    const nearlyVertical = { x: 0.102, y: 0.7 }; // dx real ~0.004, dy=0.4 -> vertical
    expect(snapEndpoint(start, nearlyVertical, 2)).toEqual({ x: start.x, y: nearlyVertical.y });
  });

  it('no hace nada con dos puntos idénticos', () => {
    const point = { x: 0.4, y: 0.4 };
    expect(snapEndpoint(point, point, 1)).toEqual(point);
  });
});

describe('distancia de un punto a un segmento', () => {
  it('es cero sobre la propia línea', () => {
    expect(distanceToSegment({ x: 0.3, y: 0.2 }, { x: 0.1, y: 0.2 }, { x: 0.5, y: 0.2 })).toBeCloseTo(0);
  });

  it('mide perpendicularmente a un segmento horizontal', () => {
    expect(distanceToSegment({ x: 0.3, y: 0.25 }, { x: 0.1, y: 0.2 }, { x: 0.5, y: 0.2 })).toBeCloseTo(0.05);
  });

  it('usa la distancia al extremo más cercano fuera del segmento', () => {
    const distance = distanceToSegment({ x: 0.7, y: 0.2 }, { x: 0.1, y: 0.2 }, { x: 0.5, y: 0.2 });
    expect(distance).toBeCloseTo(0.2);
  });

  it('no falla con un segmento degenerado (un solo punto)', () => {
    expect(distanceToSegment({ x: 0.3, y: 0.4 }, { x: 0.1, y: 0.2 }, { x: 0.1, y: 0.2 })).toBeCloseTo(
      Math.hypot(0.2, 0.2)
    );
  });
});

describe('buscar la línea más cercana a un toque', () => {
  const lines = [makeLine({ id: 'a', x1: 0.1, y1: 0.2, x2: 0.5, y2: 0.2 }), makeLine({ id: 'b', x1: 0.1, y1: 0.6, x2: 0.5, y2: 0.6 })];

  it('encuentra la línea dentro del umbral', () => {
    expect(findLineNearPoint(lines, { x: 0.3, y: 0.205 })?.id).toBe('a');
    expect(findLineNearPoint(lines, { x: 0.3, y: 0.605 })?.id).toBe('b');
  });

  it('devuelve null si no hay ninguna línea cerca', () => {
    expect(findLineNearPoint(lines, { x: 0.3, y: 0.4 })).toBeNull();
  });

  it('devuelve la más cercana cuando hay varias candidatas', () => {
    const closeLines = [
      makeLine({ id: 'lejos', x1: 0.1, y1: 0.2, x2: 0.5, y2: 0.2 }),
      makeLine({ id: 'cerca', x1: 0.1, y1: 0.21, x2: 0.5, y2: 0.21 }),
    ];
    expect(findLineNearPoint(closeLines, { x: 0.3, y: 0.208 }, 0.05)?.id).toBe('cerca');
  });
});

describe('edición inmutable del croquis', () => {
  it('añade una línea sin mutar el original', () => {
    const original = { lines: [] };
    const line = makeLine();
    const next = addLine(original, line);

    expect(original.lines).toHaveLength(0);
    expect(next.lines).toEqual([line]);
  });

  it('actualiza solo la línea indicada', () => {
    const sketch = { lines: [makeLine({ id: 'a', meters: 1 }), makeLine({ id: 'b', meters: 2 })] };
    const next = updateLine(sketch, 'a', { meters: 9.9 });

    expect(next.lines.find((l) => l.id === 'a')?.meters).toBe(9.9);
    expect(next.lines.find((l) => l.id === 'b')?.meters).toBe(2);
  });

  it('actualiza la etiqueta sin tocar la medida', () => {
    const sketch = { lines: [makeLine({ meters: 4.5, label: null })] };
    const next = updateLine(sketch, 'linea-1', { label: 'hueco ventana' });
    expect(next.lines[0]).toMatchObject({ meters: 4.5, label: 'hueco ventana' });
  });

  it('elimina una línea por id', () => {
    const sketch = { lines: [makeLine({ id: 'a' }), makeLine({ id: 'b' })] };
    expect(removeLine(sketch, 'a').lines.map((l) => l.id)).toEqual(['b']);
  });
});

describe('formato y lectura de metros', () => {
  it('formatea con coma decimal y la unidad', () => {
    expect(formatMeters(3.2)).toBe('3,20 m');
    expect(formatMeters(0.5)).toBe('0,50 m');
    expect(formatMeters(12)).toBe('12,00 m');
  });

  it('acepta coma o punto al escribir', () => {
    expect(parseMetersInput('3,45')).toBe(3.45);
    expect(parseMetersInput('3.45')).toBe(3.45);
  });

  it('redondea a dos decimales', () => {
    expect(parseMetersInput('3,456')).toBe(3.46);
  });

  it('rechaza valores no numéricos, negativos o cero', () => {
    expect(parseMetersInput('')).toBeNull();
    expect(parseMetersInput('abc')).toBeNull();
    expect(parseMetersInput('-2')).toBeNull();
    expect(parseMetersInput('0')).toBeNull();
  });

  it('ignora los espacios sobrantes', () => {
    expect(parseMetersInput('  2,5  ')).toBe(2.5);
  });
});

describe('serialización del croquis', () => {
  it('guarda y recupera las mismas líneas', () => {
    const sketch = { lines: [makeLine({ id: 'a' }), makeLine({ id: 'b', meters: 1.1 })] };
    expect(parseSketch(serializeSketch(sketch))).toEqual(sketch);
  });

  it('no hay croquis cuando el valor es nulo o vacío', () => {
    expect(parseSketch(null)).toBeNull();
    expect(parseSketch(undefined)).toBeNull();
    expect(parseSketch('')).toBeNull();
  });

  it('un JSON corrupto se trata como un croquis vacío, no como un error', () => {
    expect(parseSketch('{esto no es json')).toEqual({ lines: [] });
  });

  it('un JSON sin el campo lines también se trata como vacío', () => {
    expect(parseSketch('{}')).toEqual({ lines: [] });
  });
});
