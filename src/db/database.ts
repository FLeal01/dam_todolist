import * as SQLite from 'expo-sqlite';
import { migrate } from './migrations';
import type { SqlDatabase } from './types';

export const DATABASE_NAME = 'todo.db';

// Adaptador entre la API de expo-sqlite y la interfaz mínima `SqlDatabase`.
function adapt(db: SQLite.SQLiteDatabase): SqlDatabase {
  return {
    execAsync: (sql) => db.execAsync(sql),
    runAsync: async (sql, params = []) => {
      const result = await db.runAsync(sql, params);
      return { changes: result.changes };
    },
    getAllAsync: <T>(sql: string, params: Parameters<SqlDatabase['runAsync']>[1] = []) =>
      db.getAllAsync<T>(sql, params),
    getFirstAsync: <T>(sql: string, params: Parameters<SqlDatabase['runAsync']>[1] = []) =>
      db.getFirstAsync<T>(sql, params),
  };
}

/**
 * Abre la base de datos local en el dispositivo y la deja migrada.
 * Los datos persisten entre reinicios y funcionan sin conexión a internet.
 */
export async function openDatabase(): Promise<SqlDatabase> {
  const raw = await SQLite.openDatabaseAsync(DATABASE_NAME);
  // WAL mejora la concurrencia y la durabilidad; foreign_keys activa las
  // restricciones de clave foránea (en SQLite vienen desactivadas por defecto).
  await raw.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const db = adapt(raw);
  await migrate(db);
  return db;
}
