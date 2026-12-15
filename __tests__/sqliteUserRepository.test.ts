import { beforeEach, describe, expect, test } from '@jest/globals';
import type { SqlDatabase } from '../src/db/types';
import { DEMO_EMAIL, seedDemoUser } from '../src/services/seedDemoUser';
import { SqliteUserRepository } from '../src/services/sqliteUserRepository';
import { DuplicateEmailError } from '../src/services/userRepository';
import { createTestDatabase } from '../test-utils/sqliteTestDb';

let db: SqlDatabase;
let users: SqliteUserRepository;

const data = { firstName: 'Ana', lastName: 'Pérez', email: 'Ana@Correo.cl', password: 'hash' };

beforeEach(async () => {
  db = await createTestDatabase();
  users = new SqliteUserRepository(db);
});

describe('SqliteUserRepository', () => {
  test('crea un usuario y lo encuentra por correo y por id', async () => {
    const created = await users.create(data);
    expect(created.email).toBe('ana@correo.cl');

    expect(await users.findByEmail('ana@correo.cl')).toEqual(created);
    expect(await users.findById(created.id)).toEqual(created);
  });

  test('la búsqueda por correo ignora mayúsculas y espacios', async () => {
    const created = await users.create(data);
    expect((await users.findByEmail('  ANA@CORREO.CL '))?.id).toBe(created.id);
  });

  test('rechaza un correo duplicado sin distinguir mayúsculas', async () => {
    await users.create(data);
    await expect(users.create({ ...data, email: 'ana@CORREO.cl' })).rejects.toBeInstanceOf(
      DuplicateEmailError,
    );
  });

  test('devuelve null si el usuario no existe', async () => {
    expect(await users.findByEmail('nadie@correo.cl')).toBeNull();
    expect(await users.findById('no-existe')).toBeNull();
  });
});

describe('seedDemoUser', () => {
  test('crea la cuenta demo una sola vez, guardando solo el hash', async () => {
    await seedDemoUser(users);
    await seedDemoUser(users);

    const rows = await db.getAllAsync<{ password_hash: string }>(
      'SELECT password_hash FROM users WHERE email = ?',
      [DEMO_EMAIL],
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].password_hash).not.toBe('123456');
    expect(rows[0].password_hash.startsWith('$2')).toBe(true);
  });
});
