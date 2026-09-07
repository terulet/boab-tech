/**
 * Interfaz desacoplada para futuras funciones asistidas.
 *
 * El MVP funciona con una implementación **local y basada en reglas**: no hay
 * ninguna llamada a un servicio externo, ni secretos, ni envío de datos del
 * proyecto o fotografías fuera del dispositivo.
 *
 * Cualquier proveedor futuro (transcripción, extracción de entidades, resumen
 * de visita, clasificación visual) debe implementar `SuggestionProvider` y
 * pedir consentimiento explícito antes de enviar nada a la red.
 */

import type { IssueCategory, IssuePriority } from '../types';

export interface SuggestionContext {
  /** Texto dictado o escrito por el usuario. */
  text: string;
  /** Plantas ya usadas en el proyecto, para reutilizar nomenclatura. */
  knownFloors?: string[];
  /** Zonas ya usadas en el proyecto. */
  knownAreas?: string[];
  /** Responsables ya usados en el proyecto. */
  knownAssignees?: string[];
  /** Fecha de referencia para resolver expresiones como «la semana que viene». */
  reference?: Date;
}

/** Una sugerencia siempre es editable y viaja con su nivel de confianza (0-1). */
export interface Suggestion<T> {
  value: T;
  confidence: number;
  /** Explicación corta y honesta del motivo (se muestra en la interfaz). */
  reason: string;
}

export interface IssueSuggestions {
  title?: Suggestion<string>;
  floor?: Suggestion<string>;
  area?: Suggestion<string>;
  category?: Suggestion<IssueCategory>;
  priority?: Suggestion<IssuePriority>;
  assignee?: Suggestion<string>;
  /** Fecha límite en formato `YYYY-MM-DD`. */
  dueDate?: Suggestion<string>;
}

export interface SuggestionProvider {
  /** Identificador legible del proveedor, mostrado en la interfaz. */
  readonly id: string;
  readonly label: string;
  /** `true` cuando el proveedor envía datos fuera del dispositivo. */
  readonly usesNetwork: boolean;
  suggestForIssue(context: SuggestionContext): Promise<IssueSuggestions>;
}
