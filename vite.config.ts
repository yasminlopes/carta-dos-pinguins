import { defineConfig } from 'vite';
import { encryptedLetter } from './build/encrypted-letter.ts';
import { headers } from './vercel.json';

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [encryptedLetter()],
  server: { fs: { deny: ['**/private/**', '.env', '.env.*'] } },
  preview: { headers: Object.fromEntries(headers[0].headers.map(({ key, value }) => [key, value])) },
});
