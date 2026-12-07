import { REDUCED_MOTION } from '../../shared/dom.ts';
import { createBackCover } from './back-cover.ts';
import { type Anchor, createPage, getAnchor, paginate } from './paginate.ts';

const TWO_PAGES = matchMedia('(min-width: 820px)');
const SWIPE_DISTANCE = 45;
const RESIZE_TOLERANCE = 120;
const TURN = { duration: 850, easing: 'cubic-bezier(0.45, 0.05, 0.25, 1)' };

interface BookOptions {
  book: HTMLElement;
  previous: HTMLButtonElement;
  next: HTMLButtonElement;
  counter: HTMLElement;
  onMove: (anchor: Anchor | null) => void;
}

export function createBook({ book, previous, next, counter, onMove }: BookOptions) {
  let blocks: HTMLElement[] = [];
  let pages: HTMLElement[] = [];
  let current = 0;
  let anchor: Anchor = { block: 0, word: 0 };
  let turning = false;
  let closed = false;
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

  function findPage({ block, word }: Anchor) {
    const index = pages.findLastIndex((page) => {
      const start = getAnchor(page);
      return start.block < block || (start.block === block && start.word <= word);
    });
    return Math.max(index - (index % step()), 0);
  }

  function show() {
    book.classList.toggle('closed', closed);
    if (closed) {
      book.replaceChildren(createBackCover());
      counter.textContent = 'Fim';
      previous.disabled = false;
      next.disabled = true;
      return;
    }
    book.replaceChildren(...openFaces(current));
    const last = Math.min(current + step(), pages.length);
    counter.textContent = `${last > current + 1 ? `${current + 1} e ${last}` : last} de ${pages.length}`;
    previous.disabled = current === 0;
    next.disabled = false;
  }

  function layout() {
    viewport = [innerWidth, innerHeight];
    book.classList.toggle('spread', step() === 2);
    book.replaceChildren();
    pages = paginate(blocks, book);
    if (closed) anchor = getAnchor(pages[pages.length - 1]);
    current = findPage(anchor);
    show();
  }

  async function animateLeaf(leaf: HTMLElement, forward: boolean) {
    const frames = [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }];
    turning = true;
    book.append(leaf);
    await leaf.animate(forward ? frames : frames.reverse(), { ...TURN, fill: 'both' }).finished.catch(() => {});
    turning = false;
    if (blocks.length) show();
  }

  function createLeaf(...faces: HTMLElement[]) {
    const leaf = document.createElement('div');
    leaf.className = 'leaf';
    leaf.append(...faces);
    return leaf;
  }

  function setClosed(value: boolean) {
    if (turning) return;
    closed = value;
    if (closed) onMove(null);
    if (REDUCED_MOTION.matches) return show();

    const faces = openFaces(current);
    const leaf = createLeaf(faces.pop()!, createBackCover());
    book.replaceChildren(...faces);
    book.classList.toggle('closed', closed);
    if (step() === 2) {
      const shift = [{ translate: '0' }, { translate: '25%' }];
      book.animate(closed ? shift : shift.reverse(), TURN);
    } else {
      leaf.classList.add('flip');
    }
    animateLeaf(leaf, closed);
  }

  function turnTo(target: number, destination = pages[target] && getAnchor(pages[target])) {
    if (turning || target === current || !pages[target]) return;
    const origin = current;
    const forward = target > origin;
    current = target;
    anchor = destination;
    onMove(target + step() >= pages.length ? null : anchor);
    if (REDUCED_MOTION.matches) return show();

    const [before, after] = forward ? [origin, target] : [target, origin];
    if (step() === 2) {
      book.replaceChildren(createFace(pageAt(before), 'page-left'), createFace(pageAt(after + 1), 'page-right'));
      animateLeaf(createLeaf(createFace(pageAt(before + 1), 'page-right'), createFace(pageAt(after), 'page-left')), forward);
    } else {
      book.replaceChildren(createFace(pageAt(after), 'page-single'));
      animateLeaf(createLeaf(createFace(pageAt(before), 'page-single'), createFace(createPage(), 'page-back')), forward);
    }
  }

  function turn(direction: 1 | -1) {
    if (closed) return direction < 0 && setClosed(false);
    const target = current + direction * step();
    if (target >= pages.length) return setClosed(true);
    turnTo(target);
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
    open(newBlocks: HTMLElement[], startAt: Anchor) {
      blocks = newBlocks;
      anchor = startAt;
      closed = false;
      layout();
    },
    goTo(block: number) {
      const destination = { block, word: 0 };
      turnTo(findPage(destination), destination);
    },
    refresh() {
      if (blocks.length && !turning) layout();
    },
    close() {
      blocks = [];
      pages = [];
      book.replaceChildren();
    },
  };
}
