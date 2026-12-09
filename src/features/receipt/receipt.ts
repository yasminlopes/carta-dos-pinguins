import type { Receipt } from '../book/render.ts';

const GAP = 10;
const MARGIN = 8;

const findReceipt = (target: EventTarget | null) =>
  target instanceof Element ? target.closest<HTMLButtonElement>('button.receipt') : null;

function fillBubbles(pop: HTMLElement, { when, lines }: Receipt) {
  const date = document.createElement('p');
  date.className = 'receipt-date';
  date.textContent = when;
  const bubbles = lines.map(({ mine, time, text }) => {
    const bubble = document.createElement('p');
    bubble.className = mine ? 'bubble mine' : 'bubble theirs';
    const clock = document.createElement('span');
    clock.textContent = time;
    bubble.append(text, clock);
    return bubble;
  });
  pop.replaceChildren(date, ...bubbles);
}

export function createReceipts(getReceipt: (id: string) => Receipt | undefined) {
  const pop = document.createElement('div');
  pop.className = 'receipt-pop';
  pop.setAttribute('aria-hidden', 'true');
  pop.hidden = true;
  document.body.append(pop);
  let current: HTMLButtonElement | null = null;
  let pinned = false;

  function place(button: HTMLButtonElement) {
    const target = button.getBoundingClientRect();
    const { width, height } = pop.getBoundingClientRect();
    const left = Math.min(Math.max(target.left + target.width / 2 - width / 2, MARGIN), innerWidth - width - MARGIN);
    const above = target.top - height - GAP;
    pop.style.left = `${left}px`;
    pop.style.top = `${above >= MARGIN ? above : target.bottom + GAP}px`;
  }

  function show(button: HTMLButtonElement, pin: boolean) {
    const receipt = getReceipt(button.dataset.receipt ?? '');
    if (!receipt) return;
    current?.setAttribute('aria-expanded', 'false');
    current = button;
    pinned = pin;
    button.setAttribute('aria-expanded', 'true');
    fillBubbles(pop, receipt);
    pop.hidden = false;
    place(button);
  }

  function hide() {
    current?.setAttribute('aria-expanded', 'false');
    current = null;
    pinned = false;
    pop.hidden = true;
  }

  addEventListener('pointerover', (event) => {
    const button = findReceipt(event.target);
    if (button && event.pointerType === 'mouse' && !pinned) show(button, false);
  });
  addEventListener('pointerout', (event) => {
    if (event.pointerType !== 'mouse' || pinned || !current) return;
    if (!current.contains(event.relatedTarget as Node | null)) hide();
  });
  addEventListener('pointerdown', (event) => {
    if (current && !findReceipt(event.target)) hide();
  });
  addEventListener('click', (event) => {
    const button = findReceipt(event.target);
    if (!button) return;
    if (current === button && pinned) hide();
    else show(button, true);
  });
  addEventListener('focusin', (event) => {
    const button = findReceipt(event.target);
    if (button && current !== button) show(button, false);
  });
  addEventListener('focusout', (event) => {
    if (!pinned && findReceipt(event.target) === current) hide();
  });
  addEventListener('keydown', (event) => event.key === 'Escape' && hide());
  addEventListener('resize', hide);

  return { hide };
}
