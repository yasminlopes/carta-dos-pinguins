import type { Letter } from '../../core/types.ts';

export function fillText(element: HTMLElement, raw: string) {
  element.dataset.raw = raw;
  element.replaceChildren(
    ...raw.replaceAll(' :)', '\u00a0:)').split(/__(.+?)__/).map((chunk, index) => {
      if (index % 2 === 0) return chunk;
      const underline = document.createElement('u');
      underline.textContent = chunk;
      return underline;
    }),
  );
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

function renderDrawing(svg = '') {
  const drawing = document.createElement('div');
  drawing.className = 'drawing';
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
  return text.split(/\n\s*\n/).map((block) => {
    const marker = block.match(/^(##|[#>~|]) /)?.[1];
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
