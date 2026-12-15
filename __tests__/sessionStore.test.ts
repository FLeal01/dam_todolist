import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import * as SecureStore from 'expo-secure-store';
import { SESSION_KEY, secureSessionStore } from '../src/services/sessionStore';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const mocked = SecureStore as unknown as {
  getItemAsync: jest.Mock<(k: string) => Promise<string | null>>;
  setItemAsync: jest.Mock<(k: string, v: string) => Promise<void>>;
  deleteItemAsync: jest.Mock<(k: string) => Promise<void>>;
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Almacén de sesión (expo-secure-store)', () => {
  test('guarda solo el id de usuario bajo la clave de sesión', async () => {
    await secureSessionStore.save('user-1');
    expect(mocked.setItemAsync).toHaveBeenCalledWith(SESSION_KEY, 'user-1');
  });

  test('carga el id guardado', async () => {
    mocked.getItemAsync.mockResolvedValueOnce('user-1');
    expect(await secureSessionStore.load()).toBe('user-1');
  });

  test('clear elimina la clave (logout)', async () => {
    await secureSessionStore.clear();
    expect(mocked.deleteItemAsync).toHaveBeenCalledWith(SESSION_KEY);
  });

  test('si SecureStore falla, no rompe la app: load devuelve null y save/clear no lanzan', async () => {
    mocked.getItemAsync.mockRejectedValueOnce(new Error('keystore'));
    mocked.setItemAsync.mockRejectedValueOnce(new Error('keystore'));
    mocked.deleteItemAsync.mockRejectedValueOnce(new Error('keystore'));

    expect(await secureSessionStore.load()).toBeNull();
    await expect(secureSessionStore.save('u')).resolves.toBeUndefined();
    await expect(secureSessionStore.clear()).resolves.toBeUndefined();
  });
});
