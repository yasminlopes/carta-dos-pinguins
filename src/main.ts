import '@fontsource-variable/figtree';
import { createBook } from './features/book/book.ts';
import { getReceipt, renderLetter } from './features/book/render.ts';
import type { Letter, Shade } from './core/types.ts';
import { createBookmark } from './features/bookmark/bookmark.ts';
import { loadPosition, savePosition } from './features/bookmark/position.ts';
import { createEnvelope } from './features/envelope/envelope.ts';
import { hasDarkLetter } from './core/decrypt.ts';
import { createPasswordForm } from './features/envelope/password-form.ts';
import { sendNotice } from './features/notice/notice.ts';
import { createPlayer } from './features/player/player.ts';
import { createReceipts } from './features/receipt/receipt.ts';
import { createShadeToggle } from './features/shade/shade.ts';
import { createScrapbook } from './features/scrapbook/scrapbook.ts';
import { getElement } from './shared/dom.ts';
import { drawBackground } from './shared/penguins.ts';

const bookElement = getElement('book');
const closeButton = getElement<HTMLButtonElement>('close-letter');
let letter: Letter | undefined;
let reading = false;

const envelope = createEnvelope({ stage: getElement('stage'), reader: getElement('reader') });
const scrapbook = createScrapbook({
  section: getElement('scrapbook'),
  title: getElement('scrapbook-title'),
  table: getElement('keepsakes'),
  open: getElement<HTMLButtonElement>('open-scrapbook'),
});
const player = createPlayer({
  toggle: getElement<HTMLButtonElement>('toggle-player'),
  player: getElement('player'),
  onToggle: () => book.refresh(),
});
const book = createBook({
  book: bookElement,
  previous: getElement<HTMLButtonElement>('previous'),
  next: getElement<HTMLButtonElement>('next'),
  counter: getElement('counter'),
  onMove: (anchor) => {
    receipts.hide();
    savePosition(shadeToggle.shade, anchor);
  },
});
const bookmark = createBookmark({
  ribbon: getElement<HTMLButtonElement>('ribbon'),
  menu: getElement('chapters'),
  onPick: (block) => book.goTo(block),
});

const receipts = createReceipts(getReceipt);

function showLetter(shade: Shade) {
  if (!letter || !reading) return;
  const blocks = renderLetter({ ...letter, text: shade === 'dark' && letter.darkText ? letter.darkText : letter.text });
  receipts.hide();
  bookmark.close();
  bookmark.setChapters(blocks);
  book.open(blocks, loadPosition(shade));
}

const shadeToggle = createShadeToggle(
  {
    buttons: [...document.querySelectorAll<HTMLButtonElement>('[data-shade-toggle]')],
    status: getElement('shade-status'),
    passwordLabel: getElement('password-label'),
  },
  hasDarkLetter,
  showLetter,
);

const passwordForm = createPasswordForm(async (unlocked) => {
  letter = unlocked;
  sendNotice(unlocked.notice);
  player.setPlaylist(unlocked.playlist);
  await envelope.open();
  scrapbook.fill(unlocked);
  reading = true;
  showLetter(shadeToggle.shade);
  bookElement.focus({ preventScroll: true });
});

closeButton.addEventListener('click', async () => {
  closeButton.disabled = true;
  reading = false;
  receipts.hide();
  bookmark.close();
  player.stop();
  scrapbook.clear();
  await envelope.close(book.close);
  closeButton.disabled = false;
  passwordForm.focus();
});

drawBackground(getElement('envelope'));
