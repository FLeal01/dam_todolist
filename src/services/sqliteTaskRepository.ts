import type { SqlDatabase, SqlParam } from '../db/types';
import type { NewTask, Task, UpdateTask } from '../types/task';
import { createId } from '../utils/createId';
import { TASK_NOT_FOUND_MESSAGE, type TaskRepository } from './taskRepository';

type TaskRow = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  completed: number;
  created_at: string;
  due_at: string | null;
  synced_at: string | null;
  image_uri: string | null;
  latitude: number | null;
  longitude: number | null;
};

function rowToTask(row: TaskRow): Task {
  const task: Task = {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    completed: row.completed === 1,
    createdAt: row.created_at,
  };
  if (row.due_at !== null) task.dueAt = row.due_at;
  if (row.synced_at !== null) task.syncedAt = row.synced_at;
  if (row.image_uri !== null) task.imageUri = row.image_uri;
  if (row.latitude !== null && row.longitude !== null) {
    task.location = { latitude: row.latitude, longitude: row.longitude };
  }
  return task;
}

const has = (data: object, key: string) => Object.prototype.hasOwnProperty.call(data, key);

/**
 * Repositorio de tareas sobre SQLite (expo-sqlite). Persiste en el dispositivo
 * y no necesita conexión a internet.
 */
export class SqliteTaskRepository implements TaskRepository {
  constructor(private readonly db: SqlDatabase) {}

  async getAll(userId: string): Promise<Task[]> {
    const rows = await this.db.getAllAsync<TaskRow>(
      'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC, rowid DESC',
      [userId],
    );
    return rows.map(rowToTask);
  }

  async create(data: NewTask): Promise<Task> {
    const task: Task = {
      ...data,
      id: createId(),
      completed: data.completed ?? false,
      createdAt: data.createdAt ?? new Date().toISOString(),
    };

    await this.db.runAsync(
      `INSERT INTO tasks
        (id, user_id, title, description, completed, created_at,
         due_at, synced_at, image_uri, latitude, longitude)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        task.id,
        task.userId,
        task.title,
        task.description,
        task.completed ? 1 : 0,
        task.createdAt,
        task.dueAt ?? null,
        task.syncedAt ?? null,
        task.imageUri ?? null,
        task.location?.latitude ?? null,
        task.location?.longitude ?? null,
      ],
    );
    return task;
  }

  /**
   * Solo modifica los campos presentes en `data`. Una clave presente con valor
   * `undefined` significa "borrar este dato" (NULL); una clave ausente significa
   * "no tocar". Es la misma semántica que tenía el repositorio en memoria.
   * Nunca se puede cambiar el dueño (`userId`) ni el `id` de una tarea.
   */
  async update(userId: string, id: string, data: UpdateTask): Promise<Task> {
    const sets: string[] = [];
    const params: SqlParam[] = [];
    const setColumn = (column: string, value: SqlParam) => {
      sets.push(`${column} = ?`);
      params.push(value);
    };

    if (has(data, 'title')) setColumn('title', data.title ?? '');
    if (has(data, 'description')) setColumn('description', data.description ?? '');
    if (has(data, 'completed')) setColumn('completed', data.completed ? 1 : 0);
    if (has(data, 'createdAt') && data.createdAt) setColumn('created_at', data.createdAt);
    if (has(data, 'dueAt')) setColumn('due_at', data.dueAt ?? null);
    if (has(data, 'syncedAt')) setColumn('synced_at', data.syncedAt ?? null);
    if (has(data, 'imageUri')) setColumn('image_uri', data.imageUri ?? null);
    if (has(data, 'location')) {
      setColumn('latitude', data.location?.latitude ?? null);
      setColumn('longitude', data.location?.longitude ?? null);
    }

    if (sets.length > 0) {
      const result = await this.db.runAsync(
        `UPDATE tasks SET ${sets.join(', ')} WHERE id = ? AND user_id = ?`,
        [...params, id, userId],
      );
      if (result.changes === 0) throw new Error(TASK_NOT_FOUND_MESSAGE);
    }

    const row = await this.db.getFirstAsync<TaskRow>(
      'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
      [id, userId],
    );
    if (!row) throw new Error(TASK_NOT_FOUND_MESSAGE);
    return rowToTask(row);
  }

  async remove(userId: string, id: string): Promise<void> {
    const result = await this.db.runAsync('DELETE FROM tasks WHERE id = ? AND user_id = ?', [
      id,
      userId,
    ]);
    if (result.changes === 0) throw new Error(TASK_NOT_FOUND_MESSAGE);
  }
}
