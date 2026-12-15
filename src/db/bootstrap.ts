import { SqliteTaskRepository } from '../services/sqliteTaskRepository';
import { SqliteUserRepository } from '../services/sqliteUserRepository';
import { seedDemoUser } from '../services/seedDemoUser';
import type { TaskRepository } from '../services/taskRepository';
import type { UserRepository } from '../services/userRepository';
import { openDatabase } from './database';

export type AppServices = {
  userRepository: UserRepository;
  taskRepository: TaskRepository;
};

/** Abre la base, aplica migraciones, siembra la cuenta demo y arma los repositorios. */
export async function createAppServices(): Promise<AppServices> {
  const db = await openDatabase();
  const userRepository = new SqliteUserRepository(db);
  const taskRepository = new SqliteTaskRepository(db);
  await seedDemoUser(userRepository);
  return { userRepository, taskRepository };
}
