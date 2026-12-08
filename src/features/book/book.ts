import { REDUCED_MOTION } from '../../shared/dom.ts';
import { type Cover, createCover } from './covers.ts';
import { createPageBlock } from './page-block.ts';
import { type Anchor, createPage, getAnchor, paginate } from './paginate.ts';
import { createSoftLeaf } from './soft-leaf.ts';

const TWO_PAGES = matchMedia('(min-width: 820px)');
const SWIPE_DISTANCE = 45;
const RESIZE_TOLERANCE = 120;
const TURN_DURATION = 1100;
const DRAG_START = 8;
const FLICK_SPEED = 0.35;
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
  let closed: Cover | null = null;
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

  const createBlock = () => createPageBlock(current / Math.max(pages.length - step(), 1), step() === 2);

  function findPage({ block, word }: Anchor) {
    const index = pages.findLastIndex((page) => {
      const start = getAnchor(page);
      return start.block < block || (start.block === block && start.word <= word);
    });
    return Math.max(index - (index % step()), 0);
  }

  function markCover(cover: Cover | null) {
    book.classList.toggle('closed', closed !== null);
    book.classList.toggle('cover-front', cover === 'front');
    book.classList.toggle('cover-back', cover === 'back');
  }

  function show() {
    markCover(closed);
    previous.disabled = closed === 'front';
    next.disabled = closed === 'back';
    if (closed) {
      book.replaceChildren(createCover(closed));
      counter.textContent = closed === 'front' ? 'Capa' : 'Fim';
      return;
    }
    book.replaceChildren(createBlock(), ...openFaces(current));
    const last = Math.min(current + step(), pages.length);
    counter.textContent = `${last > current + 1 ? `${current + 1} e ${last}` : last} de ${pages.length}`;
  }

  function layout() {
    viewport = [innerWidth, innerHeight];
    book.classList.toggle('spread', step() === 2);
    book.replaceChildren();
    pages = paginate(blocks, book);
    if (closed === 'back') anchor = getAnchor(pages[pages.length - 1]);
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

  function setClosed(value: Cover | null) {
    const cover = value ?? closed;
    if (turning || !cover) return;
    closed = value;
    if (closed === 'back') onMove(null);
    if (REDUCED_MOTION.matches) return show();

    const spread = step() === 2;
    const front = cover === 'front';
    const faces = openFaces(current);
    const inside = front ? (spread ? faces.shift()! : createFace(createPage(), 'page-back')) : faces.pop()!;
    inside.classList.add('on-board');
    const leaf = front ? createLeaf(createCover(cover), inside) : createLeaf(inside, createCover(cover));
    book.replaceChildren(createBlock(), ...faces);
    markCover(cover);
    if (spread) {
      const shift = [{ translate: '0' }, { translate: front ? '-25%' : '25%' }];
      book.animate(closed ? shift : shift.reverse(), TURN);
    } else if (!front) {
      leaf.classList.add('flip');
    }
    animateLeaf(leaf, front ? !closed : Boolean(closed));
  }

  function stageTurn(target: number) {
    const spread = step() === 2;
    const forward = target > current;
    const [before, after] = forward ? [current, target] : [target, current];
    const width = book.clientWidth / step();
    const leaf = createSoftLeaf({
      front: createFace(pageAt(spread ? before + 1 : before), spread ? 'page-right' : 'page-single'),
      back: spread ? createFace(pageAt(after), 'page-left') : createFace(createPage(), 'page-back'),
      width,
      height: book.clientHeight,
      spine: spread ? width : 0,
      light: spread ? -0.45 : 0.3,
    });
    const scene = document.createElement('div');
    scene.className = 'turn';
    scene.append(
      ...(spread
        ? [createFace(pageAt(before), 'page-left'), createFace(pageAt(after + 1), 'page-right')]
        : [createFace(pageAt(after), 'page-single')]),
      ...leaf.elements,
    );
    leaf.setProgress(forward ? 0 : 1);
    book.append(scene);
    turning = true;
    return { ...leaf, forward };
  }

  function moveTo(target: number, destination: Anchor) {
    current = target;
    anchor = destination;
    onMove(target + step() >= pages.length ? null : anchor);
  }

  function finishTurn() {
    turning = false;
    if (blocks.length) show();
  }

  async function turnTo(target: number, destination = pages[target] && getAnchor(pages[target])) {
    if (turning || target === current || !pages[target]) return;
    if (REDUCED_MOTION.matches) {
      moveTo(target, destination);
      return show();
    }
    const leaf = stageTurn(target);
    moveTo(target, destination);
    await leaf.play(leaf.forward ? 1 : 0, TURN_DURATION);
    finishTurn();
  }

  function turn(direction: 1 | -1) {
    if (closed) return (closed === 'front') === direction > 0 && setClosed(null);
    const target = current + direction * step();
    if (target < 0) return setClosed('front');
    if (target >= pages.length) return setClosed('back');
    turnTo(target);
  }

  book.addEventListener('click', () => closed === 'front' && turn(1));
  previous.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  addEventListener('keydown', ({ key }) => {
    if (!blocks.length) return;
    if (key === 'ArrowRight') turn(1);
    if (key === 'ArrowLeft') turn(-1);
  });

  interface Drag {
    id: number;
    x: number;
    y: number;
    lastX: number;
    lastTime: number;
    speed: number;
    target: number;
    leaf: ReturnType<typeof stageTurn> | null;
  }
  let drag: Drag | null = null;

  const dragProgress = ({ x, leaf }: Drag, clientX: number) => {
    const travel = (book.clientWidth / step()) * (step() === 2 ? 1.7 : 1.05);
    const progress = (leaf!.forward ? x - clientX : travel - (clientX - x)) / travel;
    return Math.min(Math.max(progress, 0), 1);
  };

  book.addEventListener('pointerdown', ({ pointerId, isPrimary, button, clientX, clientY, timeStamp }) => {
    if (turning || drag || !isPrimary || button || !blocks.length) return;
    drag = { id: pointerId, x: clientX, y: clientY, lastX: clientX, lastTime: timeStamp, speed: 0, target: 0, leaf: null };
  });

  addEventListener('pointermove', ({ pointerId, clientX, clientY, timeStamp }) => {
    if (drag?.id !== pointerId) return;
    const [x, y] = [clientX - drag.x, clientY - drag.y];
    if (!drag.leaf) {
      if (turning || closed || REDUCED_MOTION.matches) return;
      if (Math.abs(x) < DRAG_START || Math.abs(x) < Math.abs(y) * 1.2) return;
      const target = current + (x < 0 ? step() : -step());
      if (!pages[target]) return;
      drag.target = target;
      drag.x = clientX;
      drag.leaf = stageTurn(target);
    }
    const elapsed = timeStamp - drag.lastTime;
    if (elapsed > 0) drag.speed = (clientX - drag.lastX) / elapsed;
    drag.lastX = clientX;
    drag.lastTime = timeStamp;
    drag.leaf.setProgress(dragProgress(drag, clientX));
  });

  async function release({ pointerId, clientX, clientY, type }: PointerEvent) {
    if (drag?.id !== pointerId) return;
    const released = drag;
    drag = null;
    const { leaf, target, speed } = released;
    if (!leaf) {
      const [x, y] = [clientX - released.x, clientY - released.y];
      const swiped = type === 'pointerup' && Math.abs(x) > SWIPE_DISTANCE && Math.abs(x) > Math.abs(y) * 1.5;
      if (swiped) turn(x < 0 ? 1 : -1);
      return;
    }
    const progress = dragProgress(released, type === 'pointerup' ? clientX : released.lastX);
    const turned = leaf.forward ? progress : 1 - progress;
    const flick = leaf.forward ? -speed : speed;
    const completes = type === 'pointerup' && flick > -FLICK_SPEED && (flick > FLICK_SPEED || turned > 0.4);
    if (completes) moveTo(target, getAnchor(pages[target]));
    const remaining = completes ? 1 - turned : turned;
    await leaf.play(leaf.forward === completes ? 1 : 0, 250 + 650 * remaining, true);
    finishTurn();
  }
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);

  addEventListener('resize', () => {
    if (!blocks.length || turning) return;
    if (innerWidth !== viewport[0] || Math.abs(innerHeight - viewport[1]) > RESIZE_TOLERANCE) layout();
  });

  return {
    open(newBlocks: HTMLElement[], startAt: Anchor) {
      blocks = newBlocks;
      anchor = startAt;
      closed = 'front';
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
