import initSqlJs from 'sql.js';
import { migrate } from '../src/db/migrations';
import type { SqlDatabase, SqlParam } from '../src/db/types';

/**
 * Crea una base SQLite real en memoria (sql.js) con la misma configuración
 * que la app: claves foráneas activas y migraciones aplicadas.
 * Así las pruebas ejecutan el SQL de verdad en vez de simularlo.
 */
export async function createTestDatabase(options: { migrate?: boolean } = {}): Promise<SqlDatabase> {
  const SQL = await initSqlJs();
  const raw = new SQL.Database();
  raw.exec('PRAGMA foreign_keys = ON;');

  const db: SqlDatabase = {
    async execAsync(sql) {
      raw.exec(sql);
    },
    async runAsync(sql, params: SqlParam[] = []) {
      raw.run(sql, params);
      return { changes: raw.getRowsModified() };
    },
    async getAllAsync<T>(sql: string, params: SqlParam[] = []) {
      const stmt = raw.prepare(sql);
      try {
        if (params.length > 0) stmt.bind(params);
        const rows: T[] = [];
        while (stmt.step()) rows.push(stmt.getAsObject() as T);
        return rows;
      } finally {
        stmt.free();
      }
    },
    async getFirstAsync<T>(sql: string, params: SqlParam[] = []) {
      const rows = await db.getAllAsync<T>(sql, params);
      return rows[0] ?? null;
    },
  };

  if (options.migrate !== false) await migrate(db);
  return db;
}
