import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { brotliDecompressSync } from 'node:zlib';
import { loadEnv } from 'vite';
import type { Keepsake, Letter, Scrapbook } from '../src/core/types.ts';

const root = resolve(import.meta.dirname, '..');
export const privateDir = resolve(root, 'private');
const scenesFile = resolve(privateDir, 'scenes.ts');
const scrapbookFile = resolve(privateDir, 'scrapbook.ts');

const IMAGE_TYPES = { jpg: 'jpeg', jpeg: 'jpeg', png: 'png', webp: 'webp' };

interface ScrapbookSource {
  title: string;
  items: (Omit<Keepsake, 'image'> & { print?: string })[];
}

const importFresh = (file: string) => import(`${pathToFileURL(file)}?v=${statSync(file).mtimeMs}`);

async function readScenes(): Promise<Letter['scenes']> {
  if (!existsSync(scenesFile)) return {};
  const { scenes }: Pick<Letter, 'scenes'> = await importFresh(scenesFile);
  return Object.fromEntries(Object.entries(scenes).map(([name, svg]) => [name, svg.replace(/\s*\n\s*/g, ' ').trim()]));
}

function readPrint(name: string) {
  for (const [extension, type] of Object.entries(IMAGE_TYPES)) {
    const file = resolve(privateDir, 'prints', `${name}.${extension}`);
    if (existsSync(file)) return `data:image/${type};base64,${readFileSync(file, 'base64')}`;
  }
}

async function readScrapbook(): Promise<Scrapbook | undefined> {
  if (!existsSync(scrapbookFile)) return;
  const { title, items }: ScrapbookSource = (await importFresh(scrapbookFile)).scrapbook;
  return {
    title,
    items: items.flatMap(({ print, ...item }) => {
      if (!print) return [item];
      const image = readPrint(print);
      return image ? [{ ...item, image }] : [];
    }),
  };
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
  const { LETTER_BUNDLE, LETTER_TEXT, LETTER_DARK_TEXT, LETTER_PASSWORD: password, LETTER_HINTS = '', LETTER_PLAYLIST: playlist = '' } = env;
  const { LETTER_NOTICE_KEY: key, LETTER_OWNER_KEY: ownerKey = '' } = env;
  const notice = key ? { key, ownerKey } : undefined;
  if (!password || !(LETTER_BUNDLE || LETTER_TEXT)) throw new Error('Missing the password or the letter. See the README.');
  const hints = LETTER_HINTS.split('|').map((hint) => hint.trim());
  if (LETTER_BUNDLE) {
    const letter: Letter = JSON.parse(brotliDecompressSync(Buffer.from(LETTER_BUNDLE, 'base64')).toString());
    return { password, hints, dark: Boolean(letter.darkText), content: JSON.stringify({ ...letter, notice }) };
  }
  const letter: Letter = {
    text: LETTER_TEXT.replace(/\r/g, '').trim(),
    darkText: LETTER_DARK_TEXT?.replace(/\r/g, '').trim() || undefined,
    photos: readPhotos(env),
    scenes: await readScenes(),
    playlist,
    scrapbook: await readScrapbook(),
    notice,
  };
  return { password, hints, dark: Boolean(letter.darkText), content: JSON.stringify(letter) };
}
