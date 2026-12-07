const ITERATIONS = 3_000_000;

const normalize = (password: string) =>
  password
    .normalize('NFD')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .toLowerCase();

export async function deriveKey(password: string, salt: BufferSource, usage: 'encrypt' | 'decrypt') {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(normalize(password)),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    [usage],
  );
}
