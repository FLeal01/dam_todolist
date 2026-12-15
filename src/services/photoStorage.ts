import { Directory, File, Paths } from 'expo-file-system';

/** Copia la foto desde la caché a documentos para que el sistema no la borre. */
export async function persistPhoto(uri: string): Promise<string> {
  const folder = new Directory(Paths.document, 'photos');
  folder.create({ idempotent: true, intermediates: true });
  const extension = /\.(\w+)$/.exec(uri)?.[1] ?? 'jpg';
  const target = new File(folder, `${Date.now()}.${extension}`);
  await new File(uri).copy(target);
  return target.uri;
}
