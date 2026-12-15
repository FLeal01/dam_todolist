import { hashPassword } from '../utils/passwordHash';
import { DuplicateEmailError, type UserRepository } from './userRepository';

export const DEMO_EMAIL = 'demo@correo.cl';
const DEMO_PASSWORD = '123456';

/**
 * Crea la cuenta de demostración la primera vez que se abre la base.
 * Es idempotente: si ya existe, no hace nada.
 */
export async function seedDemoUser(users: UserRepository): Promise<void> {
  if (await users.findByEmail(DEMO_EMAIL)) return;
  try {
    await users.create({
      firstName: 'Usuario',
      lastName: 'Demo',
      email: DEMO_EMAIL,
      password: await hashPassword(DEMO_PASSWORD),
    });
  } catch (error) {
    if (!(error instanceof DuplicateEmailError)) throw error;
  }
}
