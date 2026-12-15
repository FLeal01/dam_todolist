import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export const SESSION_KEY = 'session.userId';

/**
 * Guarda únicamente el id del usuario con sesión iniciada (nunca contraseñas
 * ni hashes). Todas las operaciones son "mejor esfuerzo": si el almacenamiento
 * seguro falla, la app sigue funcionando y simplemente pide iniciar sesión.
 */
export interface SessionStore {
  load(): Promise<string | null>;
  save(userId: string): Promise<void>;
  clear(): Promise<void>;
}

// SecureStore no existe en web; ahí se usa localStorage como alternativa
// (menos seguro, pero la versión web es solo para desarrollo).
const isWeb = Platform.OS === 'web';

export const secureSessionStore: SessionStore = {
  async load() {
    try {
      if (isWeb) return globalThis.localStorage?.getItem(SESSION_KEY) ?? null;
      return await SecureStore.getItemAsync(SESSION_KEY);
    } catch {
      return null;
    }
  },
  async save(userId) {
    try {
      if (isWeb) globalThis.localStorage?.setItem(SESSION_KEY, userId);
      else await SecureStore.setItemAsync(SESSION_KEY, userId);
    } catch {
      // Sin sesión persistente: el usuario deberá iniciar sesión de nuevo.
    }
  },
  async clear() {
    try {
      if (isWeb) globalThis.localStorage?.removeItem(SESSION_KEY);
      else await SecureStore.deleteItemAsync(SESSION_KEY);
    } catch {
      // Nada más que hacer.
    }
  },
};
