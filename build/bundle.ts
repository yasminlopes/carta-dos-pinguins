import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { brotliCompressSync } from 'node:zlib';
import { privateDir, readContent } from './content.ts';

const MAX_BYTES = 64_000;

const { content } = await readContent('production');
const bundle = brotliCompressSync(content).toString('base64');
if (bundle.length > MAX_BYTES) throw new Error(`The bundle has ${bundle.length} bytes and the limit is ${MAX_BYTES}.`);
mkdirSync(privateDir, { recursive: true });
writeFileSync(resolve(privateDir, 'bundle.txt'), bundle);
console.log(`private/bundle.txt: ${bundle.length} of ${MAX_BYTES} bytes`);
