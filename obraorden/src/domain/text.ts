/** Utilidades de texto compartidas por el dominio. */

/** Minúsculas sin acentos ni espacios sobrantes, para comparar y buscar. */
export function normalizeText(value: string | null | undefined): string {
  return (value ?? '')
    .toLocaleLowerCase('es-ES')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/** Escapa texto del usuario antes de insertarlo en el HTML del informe. */
export function escapeHtml(value: string | null | undefined): string {
  return (value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Escapa y convierte los saltos de línea en `<br />`. */
export function escapeHtmlMultiline(value: string | null | undefined): string {
  return escapeHtml(value).replace(/\r?\n/g, '<br />');
}

/** Recorta un texto añadiendo puntos suspensivos. */
export function truncate(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

/** Devuelve `null` cuando la cadena está vacía tras recortar espacios. */
export function trimToNull(value: string | null | undefined): string | null {
  const trimmed = (value ?? '').trim();
  return trimmed.length > 0 ? trimmed : null;
}
