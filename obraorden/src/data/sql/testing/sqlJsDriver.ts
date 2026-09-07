/**
 * Driver de SQLite en memoria basado en `sql.js` (SQLite compilado a WebAssembly).
 *
 * Se usa **solo en las pruebas**: permite ejecutar las migraciones y el SQL real
 * de los repositorios en Node, sin dispositivo ni simulador. La aplicación usa
 * siempre `expo-sqlite`.
 */

import initSqlJs, { type Database } from 'sql.js';

import type { SqlDriver, SqlParams } from '../driver';

function toBindParams(params: SqlParams): (string | number | null)[] {
  return params.map((value) => (value === undefined ? null : value));
}

export async function createSqlJsDriver(): Promise<SqlDriver & { raw: Database }> {
  const SQL = await initSqlJs();
  const database = new SQL.Database();
  let transactionDepth = 0;

  const driver: SqlDriver & { raw: Database } = {
    raw: database,
    async execAsync(sql) {
      database.exec(sql);
    },
    async runAsync(sql, params: SqlParams = []) {
      const statement = database.prepare(sql);
      try {
        statement.bind(toBindParams(params));
        statement.step();
      } finally {
        statement.free();
      }
      return { changes: database.getRowsModified() };
    },
    async getAllAsync<T>(sql: string, params: SqlParams = []) {
      const statement = database.prepare(sql);
      const rows: T[] = [];
      try {
        statement.bind(toBindParams(params));
        while (statement.step()) {
          rows.push(statement.getAsObject() as T);
        }
      } finally {
        statement.free();
      }
      return rows;
    },
    async getFirstAsync<T>(sql: string, params: SqlParams = []) {
      const rows = await driver.getAllAsync<T>(sql, params);
      return rows[0] ?? null;
    },
    async withTransactionAsync(task) {
      // SQLite no anida transacciones: solo la más externa abre una real.
      if (transactionDepth > 0) {
        transactionDepth += 1;
        try {
          await task();
        } finally {
          transactionDepth -= 1;
        }
        return;
      }

      transactionDepth = 1;
      database.exec('BEGIN');
      try {
        await task();
        database.exec('COMMIT');
      } catch (error) {
        database.exec('ROLLBACK');
        throw error;
      } finally {
        transactionDepth = 0;
      }
    },
    async closeAsync() {
      database.close();
    },
  };

  return driver;
}
