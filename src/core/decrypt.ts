import encrypted from 'virtual:letter';
import { deriveKey } from './key.ts';
import type { Letter } from './types.ts';

export const { hints, dark: hasDarkLetter } = encrypted;

const toBytes = (base64: string) => Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));

export async function decryptLetter(password: string): Promise<Letter> {
  const key = await deriveKey(password, toBytes(encrypted.salt), 'decrypt');
  const content = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: toBytes(encrypted.iv) },
    key,
    toBytes(encrypted.data),
  );
  return JSON.parse(new TextDecoder().decode(content));
}
