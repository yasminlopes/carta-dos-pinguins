import type { Keepsake, Letter } from '../../core/types.ts';
import { REDUCED_MOTION } from '../../shared/dom.ts';

interface ScrapbookElements {
  section: HTMLElement;
  title: HTMLElement;
  table: HTMLElement;
  open: HTMLButtonElement;
}

function createKeepsake({ note, drawing, image, alt = '', cover }: Keepsake, scenes: Letter['scenes']) {
  const keepsake = document.createElement('figure');
  const caption = document.createElement('figcaption');
  caption.textContent = note;
  if (image) {
    const print = new Image();
    print.src = image;
    print.alt = alt;
    keepsake.className = cover ? 'album' : 'print';
    keepsake.append(print);
  } else if (drawing && scenes[drawing]) {
    const picture = document.createElement('div');
    picture.className = 'picture';
    picture.innerHTML = scenes[drawing];
    keepsake.append(picture);
  } else {
    keepsake.className = note.length > 4 ? 'scrap' : 'scrap big';
  }
  keepsake.append(caption);
  return keepsake;
}

export function createScrapbook({ section, title, table, open }: ScrapbookElements) {
  function setVisible(visible: boolean) {
    section.hidden = !visible;
    open.hidden = !visible;
  }

  open.addEventListener('click', () => {
    section.scrollIntoView({ behavior: REDUCED_MOTION.matches ? 'auto' : 'smooth' });
    title.focus({ preventScroll: true });
  });

  return {
    fill({ scrapbook, scenes }: Letter) {
      if (!scrapbook?.items.length) return;
      title.textContent = scrapbook.title;
      open.textContent = scrapbook.title;
      table.replaceChildren(...scrapbook.items.map((item) => createKeepsake(item, scenes)));
      setVisible(true);
    },
    clear() {
      setVisible(false);
      table.replaceChildren();
    },
  };
}
