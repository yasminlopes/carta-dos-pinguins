import '@fontsource-variable/figtree';
import { createBook } from './features/book/book.ts';
import { renderLetter } from './features/book/render.ts';
import { createBookmark } from './features/bookmark/bookmark.ts';
import { loadPosition, savePosition } from './features/bookmark/position.ts';
import { createEnvelope } from './features/envelope/envelope.ts';
import { createPasswordForm } from './features/envelope/password-form.ts';
import { sendNotice } from './features/notice/notice.ts';
import { createPlayer } from './features/player/player.ts';
import { getElement } from './shared/dom.ts';
import { drawBackground } from './shared/penguins.ts';

const bookElement = getElement('book');
const closeButton = getElement<HTMLButtonElement>('close-letter');

const envelope = createEnvelope({ stage: getElement('stage'), reader: getElement('reader') });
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
  onMove: savePosition,
});
const bookmark = createBookmark({
  ribbon: getElement<HTMLButtonElement>('ribbon'),
  menu: getElement('chapters'),
  onPick: (block) => book.goTo(block),
});

const passwordForm = createPasswordForm(async (letter) => {
  sendNotice(letter.notice);
  player.setPlaylist(letter.playlist);
  await envelope.open();
  const blocks = renderLetter(letter);
  bookmark.setChapters(blocks);
  book.open(blocks, loadPosition());
  bookElement.focus({ preventScroll: true });
});

closeButton.addEventListener('click', async () => {
  closeButton.disabled = true;
  bookmark.close();
  player.stop();
  await envelope.close(book.close);
  closeButton.disabled = false;
  passwordForm.focus();
});

drawBackground(getElement('envelope'));
