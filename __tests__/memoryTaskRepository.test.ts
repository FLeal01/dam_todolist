import { createMemoryTaskRepository } from '../src/services/memoryTaskRepository';
import { TASK_NOT_FOUND_MESSAGE } from '../src/services/taskRepository';
import { describe, expect, test } from '@jest/globals';

describe('Repositorio de tareas en memoria', () => {
  test('crea, actualiza estado/sincronización y elimina tareas correctamente', async () => {
    const repo = createMemoryTaskRepository();

    const created = await repo.create({
      userId: 'user-1',
      title: 'Estudiar React Native',
      description: 'Repasar hooks y contexto',
      completed: false,
    });

    expect(created.id).toBeDefined();
    expect(created.createdAt).toBeDefined();
    expect(created.syncedAt).toBeUndefined();

    const now = new Date().toISOString();
    const updated = await repo.update('user-1', created.id, {
      completed: true,
      syncedAt: now,
    });

    expect(updated.completed).toBe(true);
    expect(updated.syncedAt).toBe(now);

    await repo.remove('user-1', created.id);
    const all = await repo.getAll('user-1');
    expect(all).toHaveLength(0);
  });

  test('un usuario no puede ver, editar ni borrar las tareas de otro', async () => {
    const repo = createMemoryTaskRepository();
    const mine = await repo.create({ userId: 'ana', title: 'Mía', description: '', completed: false });

    expect(await repo.getAll('beto')).toHaveLength(0);
    await expect(repo.update('beto', mine.id, { title: 'Hackeada' })).rejects.toThrow(
      TASK_NOT_FOUND_MESSAGE,
    );
    await expect(repo.remove('beto', mine.id)).rejects.toThrow(TASK_NOT_FOUND_MESSAGE);
    expect((await repo.getAll('ana'))[0].title).toBe('Mía');
  });
});
