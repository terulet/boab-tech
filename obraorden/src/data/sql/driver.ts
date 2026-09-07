/**
 * Interfaz mínima de acceso a SQLite.
 *
 * La aplicación habla siempre con esta interfaz, nunca con `expo-sqlite`
 * directamente. Así el dominio y los repositorios se pueden probar en Node con
 * un motor SQL real (`sql.js`) sin necesitar un dispositivo.
 */

export type SqlValue = string | number | null;
export type SqlParams = readonly SqlValue[];

export interface SqlRunResult {
  changes: number;
}

export interface SqlDriver {
  /** Ejecuta una o varias sentencias sin parámetros. */
  execAsync(sql: string): Promise<void>;
  /** Ejecuta una sentencia de escritura con parámetros posicionales (`?`). */
  runAsync(sql: string, params?: SqlParams): Promise<SqlRunResult>;
  getAllAsync<T>(sql: string, params?: SqlParams): Promise<T[]>;
  getFirstAsync<T>(sql: string, params?: SqlParams): Promise<T | null>;
  /** Ejecuta `task` dentro de una transacción; revierte si lanza. */
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
  closeAsync(): Promise<void>;
}
