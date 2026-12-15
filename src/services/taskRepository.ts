import type { NewTask, Task, UpdateTask } from '../types/task';

export const TASK_NOT_FOUND_MESSAGE = 'La tarea ya no existe.';

/**
 * Contrato de persistencia de tareas.
 *
 * Todas las operaciones están acotadas a un usuario: una tarea ajena se trata
 * igual que una inexistente (mismo error), de modo que un usuario no puede
 * leer, modificar ni borrar las tareas de otro, ni siquiera saber que existen.
 */
export interface TaskRepository {
  getAll(userId: string): Promise<Task[]>;
  create(data: NewTask): Promise<Task>;
  update(userId: string, id: string, data: UpdateTask): Promise<Task>;
  remove(userId: string, id: string): Promise<void>;
}
