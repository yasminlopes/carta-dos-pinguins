import { fillText } from './render.ts';

const MIN_WORDS_BEFORE_BREAK = 10;
const MIN_WORDS_BEFORE_LOOSE_BREAK = 24;
const MIN_WORDS_AFTER_BREAK = 14;

export interface Anchor {
  block: number;
  word: number;
}

export const createPage = () => {
  const page = document.createElement('div');
  page.className = 'page';
  return page;
};

function setAnchor(element: HTMLElement, block: number, word: number) {
  element.dataset.block = String(block);
  element.dataset.word = String(word);
}

export function getAnchor(page: HTMLElement): Anchor {
  const { block = 0, word = 0 } = (page.firstElementChild as HTMLElement | null)?.dataset ?? {};
  return { block: Number(block), word: Number(word) };
}

const overflows = (page: HTMLElement) => page.scrollHeight > page.clientHeight + 1;

const staysWithNext = (previous: Element, block: Element) =>
  previous.matches('h2, h3') || (previous.matches('.drawing') && block.matches('.farewell'));

function splitParagraph(page: HTMLElement, block: HTMLElement): HTMLElement | null {
  if (!block.matches('p:not(.farewell, .note)')) return null;
  const words = (block.dataset.raw ?? '').split(' ');
  let fitting = 0;
  let limit = words.length;
  while (limit - fitting > 1) {
    const middle = (fitting + limit) >> 1;
    fillText(block, words.slice(0, middle).join(' '));
    if (overflows(page)) limit = middle;
    else fitting = middle;
  }
  fitting = Math.min(fitting, words.length - MIN_WORDS_AFTER_BREAK);
  const sentenceEnd = words.slice(0, Math.max(fitting, 0)).findLastIndex((word) => /[.?!]$/.test(word)) + 1;
  if (sentenceEnd >= MIN_WORDS_BEFORE_BREAK) fitting = sentenceEnd;
  else if (fitting < MIN_WORDS_BEFORE_LOOSE_BREAK) {
    fillText(block, words.join(' '));
    return null;
  }
  fillText(block, words.slice(0, fitting).join(' '));
  const rest = document.createElement('p');
  fillText(rest, words.slice(fitting).join(' '));
  setAnchor(rest, Number(block.dataset.block), Number(block.dataset.word) + fitting);
  return rest;
}

const MIN_DRAWING_HEIGHT = 110;

function fitDrawing(page: HTMLElement, drawing: HTMLElement) {
  const svg = drawing.firstElementChild as SVGElement | null;
  if (!svg) return false;
  let fitting = 0;
  let limit = Math.floor(svg.getBoundingClientRect().height);
  while (limit - fitting > 1) {
    const middle = (fitting + limit) >> 1;
    svg.style.height = `${middle}px`;
    if (overflows(page)) limit = middle;
    else fitting = middle;
  }
  svg.style.height = `${fitting}px`;
  return fitting >= MIN_DRAWING_HEIGHT && !overflows(page);
}

export function paginate(blocks: HTMLElement[], container: HTMLElement): HTMLElement[] {
  const pages: HTMLElement[] = [];
  const queue = blocks.map((block, index) => {
    const copy = block.cloneNode(true) as HTMLElement;
    setAnchor(copy, index, 0);
    return copy;
  });
  const startPage = () => {
    pages.at(-1)?.remove();
    const page = createPage();
    pages.push(page);
    container.append(page);
    return page;
  };
  let page = startPage();
  for (let block = queue.shift(); block; block = queue.shift()) {
    if (block.matches('h3') && page.children.length) page = startPage();
    if (block.matches('.optional')) {
      if (!page.children.length) continue;
      page.append(block);
      if (overflows(page) && !fitDrawing(page, block)) block.remove();
      continue;
    }
    page.append(block);
    if (!overflows(page)) continue;
    const isAlone = page.children.length === 1;
    const endsChapter = !queue.length || queue[0].matches('h3');
    const rest = isAlone || !endsChapter ? splitParagraph(page, block) : null;
    if (rest) queue.unshift(rest);
    else if (!isAlone) {
      block.remove();
      queue.unshift(block);
      const previous = page.lastElementChild;
      if (previous && page.children.length > 1 && staysWithNext(previous, block)) {
        previous.remove();
        queue.unshift(previous as HTMLElement);
      }
    }
    if (queue.length) page = startPage();
  }
  page.remove();
  return pages;
}
