import { BLACK, type Mark, penguinBody, penguinFromBehind, scatter } from '../../shared/penguins.ts';

const BACK_MARKS: Mark[] = [
  [9, 7, 0], [47, 5, 1], [78, 9, 3], [24, 17, 4, 1], [63, 19, 2], [78, 25, 0], [7, 31, 2],
  [86, 45, 1, 1], [6, 52, 3], [89, 64, 4], [9, 72, 1], [74, 81, 0], [22, 85, 2, 1], [48, 91, 3], [87, 92, 1],
];

const FRONT_MARKS: Mark[] = [
  [16, 7, 3], [48, 5, 0], [81, 8, 1], [13, 17, 1, 1], [88, 24, 2], [12, 80, 0], [86, 79, 4, 1], [30, 90, 2],
  [57, 88, 3], [80, 91, 1], [15, 93, 4],
];

export type Cover = 'front' | 'back';

export const createCover = (cover: Cover) => (cover === 'front' ? createFrontCover() : createBackCover());

function createFrontCover() {
  const cover = document.createElement('div');
  cover.className = 'page book-cover front-cover';
  cover.innerHTML = `${scatter(FRONT_MARKS, 'cover-doodles', '#fff')}
<div class="title-label">
  <svg class="couple" viewBox="0 0 240 196" fill="none" stroke-linecap="round" aria-hidden="true">
    <g>${penguinBody('tall')}</g>
    <g transform="translate(240) scale(-1 1)">${penguinBody('short')}</g>
  </svg>
  <p class="book-title">Carta dos Pinguins</p>
  <p class="book-subtitle">baseado em uma história real</p>
</div>`;
  return cover;
}

function createBackCover() {
  const cover = document.createElement('div');
  cover.className = 'page book-cover back-cover';
  cover.innerHTML = `${scatter(BACK_MARKS, 'cover-doodles', '#fff')}
<svg class="couple" viewBox="0 0 200 200" fill="none" stroke-linecap="round" role="img" aria-label="Os dois pinguins de costas, lado a lado">
  <g filter="url(#chalk)">
    <path d="M14 191H186" stroke="${BLACK}" stroke-width="4" />
    <g transform="translate(58)">${penguinFromBehind('tall', '#fff')}</g>
    <g transform="translate(143)">${penguinFromBehind('short', '#fff')}</g>
  </g>
</svg>
<p>carta dos pinguins</p>`;
  return cover;
}
