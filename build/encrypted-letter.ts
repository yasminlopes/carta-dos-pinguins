import type { Plugin } from 'vite';
import { deriveKey } from '../src/core/key.ts';
import type { EncryptedLetter } from '../src/core/types.ts';
import { readContent, scenesFile } from './content.ts';

const MODULE_ID = 'virtual:letter';
const RESOLVED_ID = `\0${MODULE_ID}`;

const toBase64 = (bytes: ArrayBuffer | Uint8Array) => Buffer.from(bytes as Uint8Array).toString('base64');

export function encryptedLetter(): Plugin {
  let mode = '';
  return {
    name: 'encrypted-letter',
    configResolved: (config) => void (mode = config.mode),
    resolveId: (id) => (id === MODULE_ID ? RESOLVED_ID : undefined),
    async load(id) {
      if (id !== RESOLVED_ID) return;
      this.addWatchFile(scenesFile);
      const { content, password, hints } = await readContent(mode);
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveKey(password, salt, 'encrypt');
      const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(content));
      const encrypted: EncryptedLetter = { salt: toBase64(salt), iv: toBase64(iv), data: toBase64(data), hints };
      return `export default ${JSON.stringify(encrypted)}`;
    },
  };
}
