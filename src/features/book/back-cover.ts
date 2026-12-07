import { BLACK, type Mark, scatter } from '../../shared/penguins.ts';

const MARKS: Mark[] = [
  [9, 7, 0], [47, 5, 1], [78, 9, 3], [24, 17, 4, 1], [63, 19, 2], [78, 25, 0], [7, 31, 2],
  [86, 45, 1, 1], [6, 52, 3], [89, 64, 4], [9, 72, 1], [74, 81, 0], [22, 85, 2, 1], [48, 91, 3], [87, 92, 1],
];

const fromBehind = (top: number) => `
<path d="M-16 186H-5M5 186H16" stroke="#fff" stroke-width="6" />
<path d="M0 ${top}C-20 ${top} -22 ${top + 24} -20 ${top + 40}C-34 ${top + 64} -34 150 -24 172C-14 184 14 184 24 172C34 150 34 ${top + 64} 20 ${top + 40}C22 ${top + 24} 20 ${top} 0 ${top}Z" fill="${BLACK}" />
<path d="M-24 ${top + 58}C-36 ${top + 72} -40 ${top + 86} -41 ${top + 98}M24 ${top + 58}C36 ${top + 72} 40 ${top + 86} 41 ${top + 98}" stroke="${BLACK}" stroke-width="9" />
<path d="M-7 178L0 187L7 178Z" fill="${BLACK}" />`;

export function createBackCover() {
  const cover = document.createElement('div');
  cover.className = 'page back-cover';
  cover.innerHTML = `${scatter(MARKS, 'cover-doodles', '#fff')}
<svg class="couple" viewBox="0 0 200 200" fill="none" stroke-linecap="round" role="img" aria-label="Os dois pinguins de costas, lado a lado">
  <g filter="url(#chalk)">
    <path d="M14 191H186" stroke="${BLACK}" stroke-width="4" />
    <g transform="translate(58)">${fromBehind(14)}</g>
    <g transform="translate(143)">${fromBehind(56)}</g>
  </g>
</svg>
<p>carta dos pinguins</p>`;
  return cover;
}
