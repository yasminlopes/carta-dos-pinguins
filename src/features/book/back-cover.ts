import { BLACK, type Mark, penguinFromBehind, scatter } from '../../shared/penguins.ts';

const MARKS: Mark[] = [
  [9, 7, 0], [47, 5, 1], [78, 9, 3], [24, 17, 4, 1], [63, 19, 2], [78, 25, 0], [7, 31, 2],
  [86, 45, 1, 1], [6, 52, 3], [89, 64, 4], [9, 72, 1], [74, 81, 0], [22, 85, 2, 1], [48, 91, 3], [87, 92, 1],
];

export function createBackCover() {
  const cover = document.createElement('div');
  cover.className = 'page back-cover';
  cover.innerHTML = `${scatter(MARKS, 'cover-doodles', '#fff')}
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
