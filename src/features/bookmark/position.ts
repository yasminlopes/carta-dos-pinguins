import type { Shade } from '../../core/types.ts';
import type { Anchor } from '../book/paginate.ts';

const START: Anchor = { block: 0, word: 0 };

const getStorageKey = (shade: Shade) => (shade === 'dark' ? 'letter-position-dark' : 'letter-position');

export function loadPosition(shade: Shade): Anchor {
  try {
    const saved = JSON.parse(localStorage.getItem(getStorageKey(shade)) ?? 'null');
    return Number.isInteger(saved?.block) && Number.isInteger(saved?.word) ? saved : START;
  } catch {
    return START;
  }
}

export function savePosition(shade: Shade, anchor: Anchor | null) {
  try {
    if (anchor) localStorage.setItem(getStorageKey(shade), JSON.stringify(anchor));
    else localStorage.removeItem(getStorageKey(shade));
  } catch {
    return;
  }
}
