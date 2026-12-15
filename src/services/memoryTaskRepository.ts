import type { NewTask, Task, TaskUpdate } from '../types/task';
import { TASK_NOT_FOUND_MESSAGE, type TaskRepository } from './taskRepository';
import { createId } from '../utils/createId';

/**
 * Implementación en memoria del contrato `TaskRepository`. La app usa SQLite;
 * esta versión sirve para pruebas rápidas y como referencia del comportamiento.
 */
export function createMemoryTaskRepository(initial: Task[] = []): TaskRepository {
  let items: Task[] = [...initial];

  const findOwned = (userId: string, id: string) =>
    items.find((t) => t.id === id && t.userId === userId);

  return {
    async getAll(userId: string) {
      return items.filter((t) => t.userId === userId);
    },
    async create(data: NewTask) {
      const task: Task = {
        ...data,
        id: createId(),
        completed: data.completed ?? false,
        createdAt: data.createdAt ?? new Date().toISOString(),
      };
      items = [task, ...items];
      return task;
    },
    async update(userId: string, id: string, data: TaskUpdate) {
      const current = findOwned(userId, id);
      if (!current) throw new Error(TASK_NOT_FOUND_MESSAGE);
      // Nunca se permite reasignar el dueño ni el id.
      const { id: _id, userId: _userId, ...safe } = data as TaskUpdate & {
        id?: string;
        userId?: string;
      };
      const updated: Task = { ...current, ...safe };
      items = items.map((t) => (t.id === id ? updated : t));
      return updated;
    },
    async remove(userId: string, id: string) {
      if (!findOwned(userId, id)) throw new Error(TASK_NOT_FOUND_MESSAGE);
      items = items.filter((t) => t.id !== id);
    },
  };
}
