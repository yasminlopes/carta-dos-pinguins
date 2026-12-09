import type { Letter } from '../../core/types.ts';

export interface ReceiptLine {
  mine: boolean;
  time: string;
  text: string;
}

export interface Receipt {
  when: string;
  lines: ReceiptLine[];
}

let receipts: Record<string, Receipt> = {};

export const getReceipt = (id: string): Receipt | undefined => receipts[id];

function readReceipt(block: string): [string, Receipt] {
  const [head, ...rows] = block.split('\n');
  const [id, ...when] = head.slice(2).trim().split(' ');
  const lines = rows.flatMap((row) => {
    const match = row.match(/^([+-]) (\d{1,2}:\d{2}) (.+)$/);
    return match ? [{ mine: match[1] === '+', time: match[2], text: match[3].trim() }] : [];
  });
  return [id, { when: when.join(' '), lines }];
}

const describeReceipt = ({ when, lines }: Receipt) =>
  `. Print da conversa de ${when}: ${lines.map(({ mine, text }) => `${mine ? 'eu' : 'você'}, ${text}`).join('; ')}.`;

function underline(text: string, id?: string) {
  const mark = document.createElement('u');
  mark.textContent = text;
  const receipt = id ? receipts[id] : undefined;
  if (!id || !receipt) return mark;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'receipt';
  button.dataset.receipt = id;
  const description = document.createElement('span');
  description.className = 'visually-hidden';
  description.textContent = describeReceipt(receipt);
  button.append(mark, description);
  return button;
}

export function fillText(element: HTMLElement, raw: string) {
  element.dataset.raw = raw;
  const chunks = raw.replaceAll(' :)', '\u00a0:)').split(/__(.+?)__(?:\[([\w-]+)\])?/);
  const nodes: (string | HTMLElement)[] = [];
  for (let index = 0; index < chunks.length; index += 3) {
    if (chunks[index]) nodes.push(chunks[index]);
    if (index + 1 < chunks.length) nodes.push(underline(chunks[index + 1], chunks[index + 2]));
  }
  element.replaceChildren(...nodes);
}

function renderPhotos(ids: string[], photos: Letter['photos']) {
  const images = ids.filter((id) => photos[id]).map((id) => {
    const image = new Image();
    image.alt = 'Foto guardada na carta';
    image.src = `data:image/webp;base64,${photos[id]}`;
    return image;
  });
  const wall = document.createElement('div');
  wall.className = 'photos';
  wall.append(...images);
  return wall;
}

function renderDrawing(svg = '', optional = false) {
  const drawing = document.createElement('div');
  drawing.className = optional ? 'drawing optional' : 'drawing';
  drawing.innerHTML = svg;
  return drawing;
}

function renderChapter(heading: string, scenes: Letter['scenes']) {
  const [title, cover = ''] = heading.split(' ~ ');
  const chapter = document.createElement('h3');
  chapter.innerHTML = scenes[cover.trim()] ?? '';
  chapter.classList.toggle('long-title', title.length > 6);
  const label = document.createElement('span');
  label.textContent = title;
  chapter.append(label);
  return chapter;
}

export function renderLetter({ text, photos, scenes }: Letter): HTMLElement[] {
  const blocks = text.split(/\n\s*\n/);
  const isReceipt = (block: string) => block.startsWith('@ ');
  receipts = Object.fromEntries(blocks.filter(isReceipt).map(readReceipt));
  return blocks.filter((block) => !isReceipt(block)).map((block) => {
    const marker = block.match(/^(##|~\?|[#>~|]) /)?.[1];
    if (marker === '~?') return renderDrawing(scenes[block.slice(3).trim()], true);
    if (marker === '~') {
      const [name, ...ids] = block.slice(2).trim().split(/\s+/);
      return name === 'foto' ? renderPhotos(ids, photos) : renderDrawing(scenes[name]);
    }
    if (marker === '##') return renderChapter(block.slice(3), scenes);
    const element = document.createElement(marker === '#' ? 'h2' : 'p');
    if (marker === '>') element.className = 'farewell';
    if (marker === '|') element.className = 'note';
    fillText(element, marker ? block.slice(marker.length + 1) : block);
    return element;
  });
}
