import * as SQLite from 'expo-sqlite';

import type { SqlDriver, SqlParams } from './driver';

export const DATABASE_NAME = 'obraorden.db';

/** Implementación del driver sobre `expo-sqlite` (iOS, Android y web). */
export function wrapExpoDatabase(database: SQLite.SQLiteDatabase): SqlDriver {
  return {
    async execAsync(sql) {
      await database.execAsync(sql);
    },
    async runAsync(sql, params: SqlParams = []) {
      const result = await database.runAsync(sql, [...params]);
      return { changes: result.changes };
    },
    async getAllAsync<T>(sql: string, params: SqlParams = []) {
      return database.getAllAsync<T>(sql, [...params]);
    },
    async getFirstAsync<T>(sql: string, params: SqlParams = []) {
      return database.getFirstAsync<T>(sql, [...params]);
    },
    async withTransactionAsync(task) {
      await database.withTransactionAsync(task);
    },
    async closeAsync() {
      await database.closeAsync();
    },
  };
}

export async function openExpoDriver(databaseName = DATABASE_NAME): Promise<SqlDriver> {
  const database = await SQLite.openDatabaseAsync(databaseName);
  return wrapExpoDatabase(database);
}
