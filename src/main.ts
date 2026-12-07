import '@fontsource-variable/figtree';
import { createBook } from './features/book/book.ts';
import { renderLetter } from './features/book/render.ts';
import { createEnvelope } from './features/envelope/envelope.ts';
import { createPasswordForm } from './features/envelope/password-form.ts';
import { createPlayer } from './features/player/player.ts';
import { getElement } from './shared/dom.ts';
import { drawBackground } from './shared/penguins.ts';

const bookElement = getElement('book');
const closeButton = getElement<HTMLButtonElement>('close-letter');

const envelope = createEnvelope({ stage: getElement('stage'), reader: getElement('reader') });
const player = createPlayer({
  toggle: getElement<HTMLButtonElement>('toggle-player'),
  player: getElement('player'),
});
const book = createBook({
  book: bookElement,
  previous: getElement<HTMLButtonElement>('previous'),
  next: getElement<HTMLButtonElement>('next'),
  counter: getElement('counter'),
});

const passwordForm = createPasswordForm(async (letter) => {
  player.setPlaylist(letter.playlist);
  await envelope.open();
  book.open(renderLetter(letter));
  bookElement.focus({ preventScroll: true });
});

closeButton.addEventListener('click', async () => {
  closeButton.disabled = true;
  player.stop();
  await envelope.close(book.close);
  closeButton.disabled = false;
  passwordForm.focus();
});

drawBackground(getElement('envelope'));
