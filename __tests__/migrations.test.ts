import { describe, expect, test } from '@jest/globals';
import { migrate, SCHEMA_VERSION } from '../src/db/migrations';
import { createTestDatabase } from '../test-utils/sqliteTestDb';

describe('Migraciones de la base de datos', () => {
  test('una base vacía queda en la versión más reciente con sus tablas', async () => {
    const db = await createTestDatabase({ migrate: false });
    await migrate(db);

    const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    expect(version?.user_version).toBe(SCHEMA_VERSION);

    const tables = await db.getAllAsync<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    );
    expect(tables.map((t) => t.name)).toEqual(['tasks', 'users']);
  });

  test('es idempotente: ejecutarla dos veces conserva los datos', async () => {
    const db = await createTestDatabase();
    await db.runAsync(
      "INSERT INTO users (id, first_name, last_name, email, password_hash, created_at) VALUES ('u1','A','B','a@b.cl','h','2026-01-01')",
    );

    await migrate(db);

    const users = await db.getAllAsync('SELECT * FROM users');
    expect(users).toHaveLength(1);
  });
});
