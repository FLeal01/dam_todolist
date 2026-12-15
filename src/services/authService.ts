import type { AuthUser, LoginCredentials, NewUser, User } from '../types/auth';
import { hashPassword, verifyPassword } from '../utils/passwordHash';
import type { SessionStore } from './sessionStore';
import type { UserRepository } from './userRepository';

export const INVALID_CREDENTIALS_MESSAGE = 'Correo o contraseña incorrectos.';

// Quita el hash antes de entregar el usuario a las pantallas.
export function toAuthUser(user: User): AuthUser {
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

/**
 * Valida las credenciales. Correo inexistente y contraseña errónea producen el
 * mismo mensaje, para no revelar qué correos están registrados.
 */
export async function authenticate(
  users: UserRepository,
  { email, password }: LoginCredentials,
): Promise<AuthUser> {
  const found = await users.findByEmail(email);
  if (!found) throw new Error(INVALID_CREDENTIALS_MESSAGE);

  const isValid = await verifyPassword(password, found.password);
  if (!isValid) throw new Error(INVALID_CREDENTIALS_MESSAGE);

  return toAuthUser(found);
}

/** Crea la cuenta guardando solo el hash de la contraseña. */
export async function registerUser(users: UserRepository, data: NewUser): Promise<AuthUser> {
  const hashed = await hashPassword(data.password);
  const created = await users.create({
    ...data,
    email: data.email.trim().toLowerCase(),
    password: hashed,
  });
  return toAuthUser(created);
}

/**
 * Restaura la sesión guardada al abrir la app. Si el usuario ya no existe en la
 * base (o el almacenamiento falla), limpia la sesión y devuelve null.
 */
export async function restoreSession(
  users: UserRepository,
  store: SessionStore,
): Promise<AuthUser | null> {
  const userId = await store.load();
  if (!userId) return null;

  try {
    const user = await users.findById(userId);
    if (user) return toAuthUser(user);
  } catch {
    // Si no se puede leer la base, se trata como "sin sesión".
  }
  await store.clear();
  return null;
}
