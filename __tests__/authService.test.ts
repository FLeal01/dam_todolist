import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import {
  authenticate,
  INVALID_CREDENTIALS_MESSAGE,
  registerUser,
  restoreSession,
} from '../src/services/authService';
import type { SessionStore } from '../src/services/sessionStore';
import { SqliteUserRepository } from '../src/services/sqliteUserRepository';
import { DUPLICATE_EMAIL_MESSAGE } from '../src/services/userRepository';
import { createTestDatabase } from '../test-utils/sqliteTestDb';

let users: SqliteUserRepository;

const newUser = {
  firstName: 'Ana',
  lastName: 'Pérez',
  email: 'ana@correo.cl',
  password: 'secreto123',
};

beforeEach(async () => {
  users = new SqliteUserRepository(await createTestDatabase());
});

describe('Registro e inicio de sesión', () => {
  test('registra un usuario, guarda solo el hash y no expone la contraseña', async () => {
    const authUser = await registerUser(users, newUser);

    expect(authUser).not.toHaveProperty('password');
    const stored = await users.findById(authUser.id);
    expect(stored?.password).not.toBe(newUser.password);
  });

  test('normaliza el correo al registrar', async () => {
    const authUser = await registerUser(users, { ...newUser, email: '  ANA@Correo.CL ' });
    expect(authUser.email).toBe('ana@correo.cl');
  });

  test('no permite registrar el mismo correo dos veces', async () => {
    await registerUser(users, newUser);
    await expect(registerUser(users, { ...newUser, email: 'ANA@correo.cl' })).rejects.toThrow(
      DUPLICATE_EMAIL_MESSAGE,
    );
  });

  test('inicia sesión con credenciales correctas', async () => {
    const registered = await registerUser(users, newUser);
    const logged = await authenticate(users, { email: 'ANA@correo.cl', password: 'secreto123' });
    expect(logged.id).toBe(registered.id);
    expect(logged).not.toHaveProperty('password');
  });

  test('contraseña errónea y correo inexistente dan el mismo mensaje', async () => {
    await registerUser(users, newUser);
    await expect(
      authenticate(users, { email: newUser.email, password: 'incorrecta' }),
    ).rejects.toThrow(INVALID_CREDENTIALS_MESSAGE);
    await expect(
      authenticate(users, { email: 'otro@correo.cl', password: 'secreto123' }),
    ).rejects.toThrow(INVALID_CREDENTIALS_MESSAGE);
  });

  test('varios usuarios pueden coexistir', async () => {
    const a = await registerUser(users, newUser);
    const b = await registerUser(users, { ...newUser, email: 'beto@correo.cl' });
    expect(a.id).not.toBe(b.id);
  });
});

describe('Restauración de sesión', () => {
  const makeStore = (initial: string | null): SessionStore & { clear: jest.Mock<() => Promise<void>> } => ({
    load: jest.fn(async () => initial),
    save: jest.fn(async () => undefined),
    clear: jest.fn(async () => undefined),
  });

  test('restaura al usuario guardado', async () => {
    const registered = await registerUser(users, newUser);
    const user = await restoreSession(users, makeStore(registered.id));
    expect(user?.id).toBe(registered.id);
    expect(user).not.toHaveProperty('password');
  });

  test('sin sesión guardada devuelve null', async () => {
    expect(await restoreSession(users, makeStore(null))).toBeNull();
  });

  test('si el usuario guardado ya no existe, limpia la sesión y devuelve null', async () => {
    const store = makeStore('usuario-borrado');
    expect(await restoreSession(users, store)).toBeNull();
    expect(store.clear).toHaveBeenCalledTimes(1);
  });
});
