import type { SqlDatabase } from './types';

// Cada elemento es una migración. La posición + 1 es la versión del esquema,
// que se guarda en `PRAGMA user_version`. Para cambiar el esquema en el futuro
// se AGREGA una migración al final; nunca se edita una ya publicada.
const MIGRATIONS: string[] = [
  // v1: usuarios y tareas
  `
  CREATE TABLE users (
    id            TEXT PRIMARY KEY NOT NULL,
    first_name    TEXT NOT NULL,
    last_name     TEXT NOT NULL,
    email         TEXT COLLATE NOCASE NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL
  );

  CREATE TABLE tasks (
    id          TEXT PRIMARY KEY NOT NULL,
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    completed   INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL,
    due_at      TEXT,
    synced_at   TEXT,
    image_uri   TEXT,
    latitude    REAL,
    longitude   REAL
  );

  CREATE INDEX idx_tasks_user_id ON tasks(user_id);
  `,
];

export const SCHEMA_VERSION = MIGRATIONS.length;

/**
 * Lleva la base al esquema más reciente. Es idempotente: si ya está al día,
 * no hace nada. Cada migración corre en su propia transacción, de modo que un
 * fallo a la mitad no deja el esquema a medias.
 */
export async function migrate(db: SqlDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;

  for (let version = current; version < MIGRATIONS.length; version++) {
    try {
      await db.execAsync(
        `BEGIN;\n${MIGRATIONS[version]}\nPRAGMA user_version = ${version + 1};\nCOMMIT;`,
      );
    } catch (error) {
      try {
        await db.execAsync('ROLLBACK;');
      } catch {
        // Si no había transacción abierta, no hay nada que revertir.
      }
      throw error;
    }
  }
}
