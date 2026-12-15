import { expect, it, jest } from '@jest/globals';
import { persistPhoto } from '../src/services/photoStorage';

const mockCopy = jest.fn();

jest.mock('expo-file-system', () => ({
  Paths: { document: 'file:///docs' },
  Directory: jest.fn(() => ({ create: jest.fn() })),
  File: jest.fn((base: unknown, name?: string) => ({
    uri: name ? `file:///docs/photos/${name}` : base,
    copy: mockCopy,
  })),
}));

it('copia la foto a documentos y conserva la extensión', async () => {
  const uri = await persistPhoto('file:///cache/foto.png');
  expect(mockCopy).toHaveBeenCalled();
  expect(uri).toMatch(/^file:\/\/\/docs\/photos\/\d+\.png$/);
});
