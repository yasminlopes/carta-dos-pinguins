const STORAGE_KEY = 'penguin-rest';
const MINUTE = 60_000;
const DURATIONS = [1, 2, 5, 10].map((minutes) => minutes * MINUTE);

interface Rest {
  count: number;
  until: number;
}

const getDuration = (count: number) => DURATIONS[Math.min(count, DURATIONS.length) - 1] ?? 0;

let rest = load();

function load(): Rest {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (Number.isInteger(saved?.count) && Number.isFinite(saved?.until)) return saved;
  } catch {}
  return { count: 0, until: 0 };
}

function save(next: Rest) {
  rest = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rest));
  } catch {}
}

export function startRest() {
  const count = rest.count + 1;
  save({ count, until: Date.now() + getDuration(count) });
}

export const forgetRests = () => save({ count: 0, until: 0 });

export const getRestLeft = () => Math.min(rest.until - Date.now(), getDuration(rest.count));

export async function countDown(onTick: (clock: string) => void) {
  for (let left = getRestLeft(); left > 0; left = getRestLeft()) {
    const seconds = Math.ceil(left / 1000);
    onTick(`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`);
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}
