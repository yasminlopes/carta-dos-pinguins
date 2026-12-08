import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { brotliDecompressSync } from 'node:zlib';
import { loadEnv } from 'vite';
import type { Letter } from '../src/core/types.ts';

const root = resolve(import.meta.dirname, '..');
export const privateDir = resolve(root, 'private');
export const scenesFile = resolve(privateDir, 'scenes.ts');

async function readScenes(): Promise<Letter['scenes']> {
  if (!existsSync(scenesFile)) return {};
  const { scenes }: Pick<Letter, 'scenes'> = await import(
    `${pathToFileURL(scenesFile)}?v=${statSync(scenesFile).mtimeMs}`
  );
  return Object.fromEntries(Object.entries(scenes).map(([name, svg]) => [name, svg.replace(/\s*\n\s*/g, ' ').trim()]));
}

function readPhotos(env: Record<string, string>): Letter['photos'] {
  return Object.fromEntries(
    Object.entries(env).flatMap(([name, value]) => {
      const id = name.match(/^LETTER_PHOTO_(\d+)$/)?.[1];
      return id ? [[id, value]] : [];
    }),
  );
}

export async function readContent(mode: string) {
  const env = loadEnv(mode, root, 'LETTER_');
  const { LETTER_BUNDLE, LETTER_TEXT, LETTER_PASSWORD: password, LETTER_HINTS = '', LETTER_PLAYLIST: playlist = '' } = env;
  const { LETTER_NOTICE_KEY: key, LETTER_OWNER_KEY: ownerKey = '' } = env;
  const notice = key ? { key, ownerKey } : undefined;
  if (!password || !(LETTER_BUNDLE || LETTER_TEXT)) throw new Error('Missing the password or the letter. See the README.');
  const hints = LETTER_HINTS.split('|').map((hint) => hint.trim());
  if (LETTER_BUNDLE) {
    const letter: Letter = JSON.parse(brotliDecompressSync(Buffer.from(LETTER_BUNDLE, 'base64')).toString());
    return { password, hints, content: JSON.stringify({ ...letter, notice }) };
  }
  const letter: Letter = {
    text: LETTER_TEXT.replace(/\r/g, '').trim(),
    photos: readPhotos(env),
    scenes: await readScenes(),
    playlist,
    notice,
  };
  return { password, hints, content: JSON.stringify(letter) };
}
