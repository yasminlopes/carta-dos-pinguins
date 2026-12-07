import type { Letter } from '../../core/types.ts';

export function fillText(element: HTMLElement, raw: string) {
  element.dataset.raw = raw;
  element.replaceChildren(
    ...raw.split(/__(.+?)__/).map((chunk, index) => {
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

export function renderLetter({ text, photos, scenes }: Letter): HTMLElement[] {
  return text.split(/\n\s*\n/).map((block) => {
    const marker = block.match(/^(##|[#>~|]) /)?.[1];
    if (marker === '~') {
      const [name, ...ids] = block.slice(2).trim().split(/\s+/);
      return name === 'foto' ? renderPhotos(ids, photos) : renderDrawing(scenes[name]);
    }
    const element = document.createElement(marker === '#' ? 'h2' : marker === '##' ? 'h3' : 'p');
    if (marker === '>') element.className = 'farewell';
    if (marker === '|') element.className = 'note';
    fillText(element, marker ? block.slice(marker.length + 1) : block);
    return element;
  });
}
