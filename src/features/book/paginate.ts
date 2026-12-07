import { fillText } from './render.ts';

const MIN_WORDS_BEFORE_BREAK = 12;
const MIN_WORDS_AFTER_BREAK = 6;

export const createPage = () => {
  const page = document.createElement('div');
  page.className = 'page';
  return page;
};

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
  const sentenceEnd = words.slice(0, fitting).findLastIndex((word) => /[.?!]$/.test(word)) + 1;
  if (sentenceEnd >= MIN_WORDS_BEFORE_BREAK) fitting = sentenceEnd;
  if (fitting < MIN_WORDS_BEFORE_BREAK || words.length - fitting < MIN_WORDS_AFTER_BREAK) {
    fillText(block, words.join(' '));
    return null;
  }
  fillText(block, words.slice(0, fitting).join(' '));
  const rest = document.createElement('p');
  fillText(rest, words.slice(fitting).join(' '));
  return rest;
}

export function paginate(blocks: HTMLElement[], container: HTMLElement): HTMLElement[] {
  const pages: HTMLElement[] = [];
  const queue = blocks.map((block) => block.cloneNode(true) as HTMLElement);
  const startPage = () => {
    pages.at(-1)?.remove();
    const page = createPage();
    pages.push(page);
    container.append(page);
    return page;
  };
  let page = startPage();
  for (let block = queue.shift(); block; block = queue.shift()) {
    page.append(block);
    if (!overflows(page)) continue;
    const isAlone = page.children.length === 1;
    const rest = splitParagraph(page, block);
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
