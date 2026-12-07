import type { Anchor } from '../book/paginate.ts';

const STORAGE_KEY = 'letter-position';
const START: Anchor = { block: 0, word: 0 };

export function loadPosition(): Anchor {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return Number.isInteger(saved?.block) && Number.isInteger(saved?.word) ? saved : START;
  } catch {
    return START;
  }
}

export function savePosition(anchor: Anchor | null) {
  try {
    if (anchor) localStorage.setItem(STORAGE_KEY, JSON.stringify(anchor));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
}
