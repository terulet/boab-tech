/**
 * Proveedor de sugerencias **local**: solo reglas de texto en castellano.
 *
 * No hay ningún modelo ni servicio detrás. La interfaz debe presentarlo como
 * «sugerencia» y el usuario confirma siempre los datos.
 */

import { toDateKey } from '../dates';
import { normalizeText, truncate } from '../text';
import type { IssueCategory, IssuePriority } from '../types';
import type { IssueSuggestions, SuggestionContext, SuggestionProvider } from './types';

const CATEGORY_KEYWORDS: Record<IssueCategory, string[]> = {
  acabados: ['pintura', 'alicatado', 'solado', 'rodapie', 'yeso', 'acabado', 'enfoscado'],
  estructura: ['forjado', 'pilar', 'viga', 'grieta', 'fisura', 'muro', 'estructura', 'cimentacion'],
  instalaciones: [
    'fontaneria',
    'electricidad',
    'enchufe',
    'cuadro',
    'clima',
    'saneamiento',
    'bajante',
    'instalacion',
    'ventilacion',
  ],
  carpinteria: ['puerta', 'ventana', 'armario', 'carpinteria', 'herraje', 'marco'],
  humedad: ['humedad', 'filtracion', 'gotera', 'moho', 'condensacion'],
  seguridad: ['barandilla', 'proteccion', 'casco', 'andamio', 'seguridad', 'hueco sin proteger'],
  limpieza: ['escombro', 'limpieza', 'basura', 'residuo', 'acopio'],
  otros: [],
};

const PRIORITY_KEYWORDS: Record<IssuePriority, string[]> = {
  critical: ['urgente', 'peligro', 'riesgo', 'critico', 'critica', 'parar', 'derrumbe'],
  high: ['importante', 'prioritario', 'cuanto antes', 'grave'],
  medium: ['revisar', 'pendiente', 'comprobar'],
  low: ['menor', 'detalle', 'cuando se pueda', 'leve'],
};

const FLOOR_PATTERNS: { regex: RegExp; format: (match: RegExpMatchArray) => string }[] = [
  { regex: /planta\s+(baja)/i, format: () => 'Planta baja' },
  { regex: /planta\s+(\d{1,2})/i, format: (m) => `Planta ${m[1]}` },
  { regex: /\b(sotano|sótano)\s*(\d)?/i, format: (m) => (m[2] ? `Sótano ${m[2]}` : 'Sótano') },
  { regex: /\b(cubierta|azotea)\b/i, format: () => 'Cubierta' },
  { regex: /\b(atico|ático)\b/i, format: () => 'Ático' },
];

const AREA_KEYWORDS = [
  'cocina',
  'baño',
  'aseo',
  'salón',
  'salon',
  'dormitorio',
  'pasillo',
  'terraza',
  'garaje',
  'trastero',
  'escalera',
  'portal',
  'fachada',
  'patio',
];

function capitalize(value: string): string {
  return value.charAt(0).toLocaleUpperCase('es-ES') + value.slice(1);
}

function findKnown(candidates: string[] | undefined, haystack: string): string | undefined {
  if (!candidates) return undefined;
  return candidates.find((candidate) => {
    const normalized = normalizeText(candidate);
    return normalized.length > 2 && haystack.includes(normalized);
  });
}

function suggestDueDate(haystack: string, reference: Date): string | undefined {
  if (/\bhoy\b/.test(haystack)) return toDateKey(reference);
  if (/\bmanana\b/.test(haystack)) {
    const date = new Date(reference);
    date.setDate(date.getDate() + 1);
    return toDateKey(date);
  }
  const weekMatch = /(?:en|dentro de)\s+(\d{1,2})\s+dias?/.exec(haystack);
  if (weekMatch?.[1]) {
    const date = new Date(reference);
    date.setDate(date.getDate() + Number(weekMatch[1]));
    return toDateKey(date);
  }
  if (/(la\s+)?(proxima|que viene)\s+semana|semana que viene/.test(haystack)) {
    const date = new Date(reference);
    date.setDate(date.getDate() + 7);
    return toDateKey(date);
  }
  return undefined;
}

/**
 * Extrae sugerencias de una frase dictada o escrita.
 * Nunca rellena campos por su cuenta: devuelve propuestas con confianza.
 */
export function suggestFromText(context: SuggestionContext): IssueSuggestions {
  const { text } = context;
  const reference = context.reference ?? new Date();
  const haystack = normalizeText(text);
  const suggestions: IssueSuggestions = {};

  const firstSentence = text.split(/[.\n]/)[0]?.trim() ?? '';
  if (firstSentence.length >= 3) {
    suggestions.title = {
      value: truncate(capitalize(firstSentence), 70),
      confidence: 0.4,
      reason: 'Primera frase de la observación',
    };
  }

  for (const pattern of FLOOR_PATTERNS) {
    const match = pattern.regex.exec(text);
    if (match) {
      suggestions.floor = {
        value: pattern.format(match),
        confidence: 0.6,
        reason: `Detectado «${match[0].trim()}» en el texto`,
      };
      break;
    }
  }

  const knownFloor = findKnown(context.knownFloors, haystack);
  if (knownFloor && !suggestions.floor) {
    suggestions.floor = {
      value: knownFloor,
      confidence: 0.5,
      reason: 'Planta ya usada en este proyecto',
    };
  }

  const knownArea = findKnown(context.knownAreas, haystack);
  if (knownArea) {
    suggestions.area = { value: knownArea, confidence: 0.5, reason: 'Zona ya usada en este proyecto' };
  } else {
    const area = AREA_KEYWORDS.find((keyword) => haystack.includes(normalizeText(keyword)));
    if (area) {
      suggestions.area = {
        value: capitalize(area),
        confidence: 0.45,
        reason: `Detectado «${area}» en el texto`,
      };
    }
  }

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS) as [
    IssueCategory,
    string[],
  ][]) {
    const hit = keywords.find((keyword) => haystack.includes(keyword));
    if (hit) {
      suggestions.category = {
        value: category,
        confidence: 0.55,
        reason: `Detectado «${hit}» en el texto`,
      };
      break;
    }
  }

  for (const [priority, keywords] of Object.entries(PRIORITY_KEYWORDS) as [
    IssuePriority,
    string[],
  ][]) {
    const hit = keywords.find((keyword) => haystack.includes(keyword));
    if (hit) {
      suggestions.priority = {
        value: priority,
        confidence: 0.5,
        reason: `Detectado «${hit}» en el texto`,
      };
      break;
    }
  }

  const knownAssignee = findKnown(context.knownAssignees, haystack);
  if (knownAssignee) {
    suggestions.assignee = {
      value: knownAssignee,
      confidence: 0.5,
      reason: 'Responsable ya usado en este proyecto',
    };
  }

  const dueDate = suggestDueDate(haystack, reference);
  if (dueDate) {
    suggestions.dueDate = {
      value: dueDate,
      confidence: 0.5,
      reason: 'Expresión temporal detectada en el texto',
    };
  }

  return suggestions;
}

/** Proveedor por defecto del MVP: reglas locales, sin red y sin secretos. */
export const localSuggestionProvider: SuggestionProvider = {
  id: 'local-rules',
  label: 'Sugerencias locales (reglas de texto)',
  usesNetwork: false,
  async suggestForIssue(context) {
    return suggestFromText(context);
  },
};
