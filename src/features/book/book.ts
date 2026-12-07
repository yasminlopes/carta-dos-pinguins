import { REDUCED_MOTION } from '../../shared/dom.ts';
import { createPage, paginate } from './paginate.ts';

const TWO_PAGES = matchMedia('(min-width: 820px)');
const SWIPE_DISTANCE = 45;
const RESIZE_TOLERANCE = 120;

interface BookElements {
  book: HTMLElement;
  previous: HTMLButtonElement;
  next: HTMLButtonElement;
  counter: HTMLElement;
}

export function createBook({ book, previous, next, counter }: BookElements) {
  let blocks: HTMLElement[] = [];
  let pages: HTMLElement[] = [];
  let current = 0;
  let turning = false;
  let viewport = [0, 0];

  const step = () => (TWO_PAGES.matches ? 2 : 1);
  const pageAt = (index: number) => pages[index] ?? createPage();
  const createFace = (page: HTMLElement, className: string) => {
    const face = page.cloneNode(true) as HTMLElement;
    face.classList.add(className);
    return face;
  };
  const openFaces = (index: number) =>
    step() === 2
      ? [createFace(pageAt(index), 'page-left'), createFace(pageAt(index + 1), 'page-right')]
      : [createFace(pageAt(index), 'page-single')];

  function show() {
    book.replaceChildren(...openFaces(current));
    const last = Math.min(current + step(), pages.length);
    counter.textContent = `${last > current + 1 ? `${current + 1} e ${last}` : last} de ${pages.length}`;
    previous.disabled = current === 0;
    next.disabled = last >= pages.length;
  }

  function layout() {
    const progress = pages.length ? current / pages.length : 0;
    viewport = [innerWidth, innerHeight];
    book.classList.toggle('spread', step() === 2);
    book.replaceChildren();
    pages = paginate(blocks, book);
    current = Math.round(progress * pages.length);
    current -= current % step();
    show();
  }

  async function turn(direction: 1 | -1) {
    const target = current + direction * step();
    if (turning || target < 0 || target >= pages.length) return;
    const origin = current;
    current = target;
    if (REDUCED_MOTION.matches) return show();

    turning = true;
    const [before, after] = direction > 0 ? [origin, target] : [target, origin];
    const leaf = document.createElement('div');
    leaf.className = 'leaf';
    if (step() === 2) {
      book.replaceChildren(createFace(pageAt(before), 'page-left'), createFace(pageAt(after + 1), 'page-right'));
      leaf.append(createFace(pageAt(before + 1), 'page-right'), createFace(pageAt(after), 'page-left'));
    } else {
      book.replaceChildren(createFace(pageAt(after), 'page-single'));
      leaf.append(createFace(pageAt(before), 'page-single'), createFace(createPage(), 'page-back'));
    }
    book.append(leaf);
    const frames = [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }];
    await leaf
      .animate(direction > 0 ? frames : frames.reverse(), {
        duration: 850,
        easing: 'cubic-bezier(0.45, 0.05, 0.25, 1)',
        fill: 'both',
      })
      .finished.catch(() => {});
    turning = false;
    if (blocks.length) show();
  }

  previous.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  addEventListener('keydown', ({ key }) => {
    if (!blocks.length) return;
    if (key === 'ArrowRight') turn(1);
    if (key === 'ArrowLeft') turn(-1);
  });

  let touchStart: [x: number, y: number] | null = null;
  book.addEventListener('touchstart', ({ touches: [touch] }) => (touchStart = [touch.clientX, touch.clientY]), {
    passive: true,
  });
  book.addEventListener('touchend', ({ changedTouches: [touch] }) => {
    if (!touchStart) return;
    const [x, y] = [touch.clientX - touchStart[0], touch.clientY - touchStart[1]];
    touchStart = null;
    if (Math.abs(x) > SWIPE_DISTANCE && Math.abs(x) > Math.abs(y) * 1.5) turn(x < 0 ? 1 : -1);
  });

  addEventListener('resize', () => {
    if (!blocks.length || turning) return;
    if (innerWidth !== viewport[0] || Math.abs(innerHeight - viewport[1]) > RESIZE_TOLERANCE) layout();
  });

  return {
    open(newBlocks: HTMLElement[]) {
      blocks = newBlocks;
      pages = [];
      current = 0;
      layout();
    },
    close() {
      blocks = [];
      pages = [];
      book.replaceChildren();
    },
  };
}
