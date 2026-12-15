import { beforeEach, describe, expect, test } from '@jest/globals';
import type { SqlDatabase } from '../src/db/types';
import { resolvePhotoUri } from '../src/services/devicePeripherals';
import { SqliteTaskRepository } from '../src/services/sqliteTaskRepository';
import { SqliteUserRepository } from '../src/services/sqliteUserRepository';
import { TASK_NOT_FOUND_MESSAGE } from '../src/services/taskRepository';
import { createTestDatabase } from '../test-utils/sqliteTestDb';

let db: SqlDatabase;
let tasks: SqliteTaskRepository;
let ana: string;
let beto: string;

const newTask = (userId: string, title = 'Tarea') => ({
  userId,
  title,
  description: 'Descripción',
  completed: false,
});

beforeEach(async () => {
  db = await createTestDatabase();
  const users = new SqliteUserRepository(db);
  tasks = new SqliteTaskRepository(db);
  ana = (await users.create({ firstName: 'Ana', lastName: 'A', email: 'ana@a.cl', password: 'h' })).id;
  beto = (await users.create({ firstName: 'Beto', lastName: 'B', email: 'beto@b.cl', password: 'h' })).id;
});

describe('SqliteTaskRepository: CRUD', () => {
  test('crea, lista, actualiza y elimina una tarea', async () => {
    const created = await tasks.create(newTask(ana, 'Estudiar'));
    expect(created.id).toBeDefined();
    expect(created.completed).toBe(false);

    expect(await tasks.getAll(ana)).toEqual([created]);

    const updated = await tasks.update(ana, created.id, { completed: true, title: 'Estudiar más' });
    expect(updated.completed).toBe(true);
    expect(updated.title).toBe('Estudiar más');

    await tasks.remove(ana, created.id);
    expect(await tasks.getAll(ana)).toHaveLength(0);
  });

  test('guarda y recupera fecha límite, foto y ubicación', async () => {
    const created = await tasks.create({
      ...newTask(ana),
      dueAt: '2026-12-31T12:00:00.000Z',
      imageUri: 'file:///foto.jpg',
      location: { latitude: -39.64, longitude: -72.33 },
    });
    const [stored] = await tasks.getAll(ana);
    expect(stored).toEqual(created);
    expect(stored.location).toEqual({ latitude: -39.64, longitude: -72.33 });
  });

  test('lista primero las tareas más recientes', async () => {
    await tasks.create({ ...newTask(ana, 'vieja'), createdAt: '2026-01-01T00:00:00.000Z' });
    await tasks.create({ ...newTask(ana, 'nueva'), createdAt: '2026-06-01T00:00:00.000Z' });
    expect((await tasks.getAll(ana)).map((t) => t.title)).toEqual(['nueva', 'vieja']);
  });

  test('syncedAt: undefined lo deja en NULL y una clave ausente no toca el campo', async () => {
    const created = await tasks.create(newTask(ana));
    const now = new Date().toISOString();

    expect((await tasks.update(ana, created.id, { syncedAt: now })).syncedAt).toBe(now);
    // Clave ausente: se conserva.
    expect((await tasks.update(ana, created.id, { title: 'Otro' })).syncedAt).toBe(now);
    // Clave presente con undefined: se borra.
    expect((await tasks.update(ana, created.id, { syncedAt: undefined })).syncedAt).toBeUndefined();
  });

  test('los datos persisten al volver a crear el repositorio sobre la misma base', async () => {
    await tasks.create(newTask(ana, 'Persistente'));
    const reopened = new SqliteTaskRepository(db);
    expect((await reopened.getAll(ana)).map((t) => t.title)).toEqual(['Persistente']);
  });
});

describe('SqliteTaskRepository: propiedad por usuario', () => {
  test('un usuario solo ve sus propias tareas', async () => {
    await tasks.create(newTask(ana, 'de Ana'));
    await tasks.create(newTask(beto, 'de Beto'));
    expect((await tasks.getAll(ana)).map((t) => t.title)).toEqual(['de Ana']);
    expect((await tasks.getAll(beto)).map((t) => t.title)).toEqual(['de Beto']);
  });

  test('no se puede editar la tarea de otro usuario', async () => {
    const mine = await tasks.create(newTask(ana, 'Original'));
    await expect(tasks.update(beto, mine.id, { title: 'Hackeada' })).rejects.toThrow(
      TASK_NOT_FOUND_MESSAGE,
    );
    expect((await tasks.getAll(ana))[0].title).toBe('Original');
  });

  test('no se puede borrar la tarea de otro usuario', async () => {
    const mine = await tasks.create(newTask(ana));
    await expect(tasks.remove(beto, mine.id)).rejects.toThrow(TASK_NOT_FOUND_MESSAGE);
    expect(await tasks.getAll(ana)).toHaveLength(1);
  });

  test('una actualización vacía sobre una tarea ajena también falla', async () => {
    const mine = await tasks.create(newTask(ana));
    await expect(tasks.update(beto, mine.id, {})).rejects.toThrow(TASK_NOT_FOUND_MESSAGE);
  });

  test('no se puede reasignar el dueño de una tarea por update', async () => {
    const mine = await tasks.create(newTask(ana));
    const hostile = { userId: beto } as unknown as Parameters<typeof tasks.update>[2];
    await tasks.update(ana, mine.id, hostile);
    expect(await tasks.getAll(beto)).toHaveLength(0);
    expect(await tasks.getAll(ana)).toHaveLength(1);
  });

  test('eliminar un usuario elimina sus tareas (cascada)', async () => {
    await tasks.create(newTask(ana));
    await db.runAsync('DELETE FROM users WHERE id = ?', [ana]);
    expect(await tasks.getAll(ana)).toHaveLength(0);
  });

  test('no se pueden crear tareas para un usuario inexistente', async () => {
    await expect(tasks.create(newTask('fantasma'))).rejects.toThrow();
  });
});

describe('Editar una tarea y la cámara', () => {
  const ORIGINAL = 'file:///original.jpg';

  test('cancelar la cámara al editar NO cambia la foto de la tarea', async () => {
    const task = await tasks.create({ ...newTask(ana, 'Con foto'), imageUri: ORIGINAL });

    // El usuario abre la cámara y la cancela: el servicio responde ok sin uri.
    const imageUri = resolvePhotoUri(task.imageUri, { ok: true, uri: undefined });
    const saved = await tasks.update(ana, task.id, {
      title: 'Con foto (editada)',
      imageUri,
      syncedAt: undefined,
    });

    expect(saved.title).toBe('Con foto (editada)');
    expect(saved.imageUri).toBe(ORIGINAL);
    expect((await tasks.getAll(ana))[0].imageUri).toBe(ORIGINAL);
  });

  test('una captura exitosa sí reemplaza la foto', async () => {
    const task = await tasks.create({ ...newTask(ana), imageUri: ORIGINAL });
    const imageUri = resolvePhotoUri(task.imageUri, { ok: true, uri: 'file:///nueva.jpg' });
    const saved = await tasks.update(ana, task.id, { imageUri });
    expect(saved.imageUri).toBe('file:///nueva.jpg');
  });

  test('quitar la foto es una acción explícita y deja la columna en NULL', async () => {
    const task = await tasks.create({ ...newTask(ana), imageUri: ORIGINAL });
    const saved = await tasks.update(ana, task.id, { imageUri: undefined });
    expect(saved.imageUri).toBeUndefined();
    const row = await db.getFirstAsync<{ image_uri: string | null }>(
      'SELECT image_uri FROM tasks WHERE id = ?',
      [task.id],
    );
    expect(row?.image_uri).toBeNull();
  });
});
