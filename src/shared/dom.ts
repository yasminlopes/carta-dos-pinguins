export const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');

export function getElement<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id} in index.html`);
  return element as T;
}

export const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, REDUCED_MOTION.matches ? 0 : ms));
