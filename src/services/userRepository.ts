import type { NewUser, User } from '../types/auth';

export const DUPLICATE_EMAIL_MESSAGE = 'Ya existe una cuenta registrada con ese correo.';

export class DuplicateEmailError extends Error {
  constructor() {
    super(DUPLICATE_EMAIL_MESSAGE);
    this.name = 'DuplicateEmailError';
  }
}

/**
 * Persistencia de usuarios. En `User.password` se guarda SIEMPRE el hash bcrypt,
 * nunca la contraseña en texto plano.
 */
export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  /** Lanza `DuplicateEmailError` si el correo ya existe (sin distinguir mayúsculas). */
  create(data: NewUser): Promise<User>;
}
