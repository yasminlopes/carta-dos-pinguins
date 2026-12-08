import type { Notice } from '../../core/types.ts';

const STORAGE_KEY = 'letter-owner';

function isOwner(ownerKey: string) {
  try {
    if (ownerKey && location.hash === `#${ownerKey}`) {
      localStorage.setItem(STORAGE_KEY, ownerKey);
      history.replaceState(null, '', location.pathname);
    }
    return Boolean(ownerKey) && localStorage.getItem(STORAGE_KEY) === ownerKey;
  } catch {
    return false;
  }
}

export function sendNotice(notice?: Notice) {
  if (!notice || isOwner(notice.ownerKey)) return;
  fetch('/api/opened', { method: 'POST', body: notice.key, keepalive: true }).catch(() => {});
}
