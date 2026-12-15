import type { SqlDatabase } from '../db/types';
import type { NewUser, User } from '../types/auth';
import { createId } from '../utils/createId';
import { DuplicateEmailError, type UserRepository } from './userRepository';

type UserRow = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  password_hash: string;
};

function rowToUser(row: UserRow): User {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    password: row.password_hash,
  };
}

export class SqliteUserRepository implements UserRepository {
  constructor(private readonly db: SqlDatabase) {}

  async findByEmail(email: string): Promise<User | null> {
    // La columna es COLLATE NOCASE, así que la comparación ignora mayúsculas.
    const row = await this.db.getFirstAsync<UserRow>('SELECT * FROM users WHERE email = ?', [
      email.trim(),
    ]);
    return row ? rowToUser(row) : null;
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.db.getFirstAsync<UserRow>('SELECT * FROM users WHERE id = ?', [id]);
    return row ? rowToUser(row) : null;
  }

  async create(data: NewUser): Promise<User> {
    const user: User = { ...data, id: createId(), email: data.email.trim().toLowerCase() };
    try {
      await this.db.runAsync(
        `INSERT INTO users (id, first_name, last_name, email, password_hash, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          user.id,
          user.firstName,
          user.lastName,
          user.email,
          user.password,
          new Date().toISOString(),
        ],
      );
    } catch (error) {
      // El índice único es la garantía real frente a registros simultáneos.
      if (error instanceof Error && /UNIQUE constraint failed/i.test(error.message)) {
        throw new DuplicateEmailError();
      }
      throw error;
    }
    return user;
  }
}
