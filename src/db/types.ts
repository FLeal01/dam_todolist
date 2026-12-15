// Interfaz mínima de base de datos que usan los repositorios.
// `SQLiteDatabase` de expo-sqlite la cumple estructuralmente, y en las pruebas
// se implementa con sql.js (SQLite real compilado a WASM), sin mocks de SQL.
export type SqlParam = string | number | null;

export interface SqlDatabase {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params?: SqlParam[]): Promise<{ changes: number }>;
  getAllAsync<T>(sql: string, params?: SqlParam[]): Promise<T[]>;
  getFirstAsync<T>(sql: string, params?: SqlParam[]): Promise<T | null>;
}
