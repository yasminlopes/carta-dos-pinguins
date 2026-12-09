const chalk = `
<svg class="visually-hidden" aria-hidden="true">
  <filter id="chalk" x="-15%" y="-10%" width="130%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" result="wave" />
    <feDisplacementMap in="SourceGraphic" in2="wave" scale="5" xChannelSelector="R" yChannelSelector="G" result="warped" />
    <feTurbulence type="fractalNoise" baseFrequency="0.5 0.16" numOctaves="2" seed="9" result="grain" />
    <feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -7 0 0 0 5" result="gaps" />
    <feComposite in="warped" in2="gaps" operator="in" />
  </filter>
</svg>`;

export const BLACK = '#231f20';
export const YELLOW = '#f5b21a';

export type PenguinKind = 'tall' | 'short';

export interface PenguinDetails {
  wing?: string;
  extra?: string;
}

export const eye = (x: number, y: number, r = 7) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${YELLOW}" /><circle cx="${x + 2}" cy="${y}" r="${r * 0.42}" fill="${BLACK}" />`;

const bodies = {
  tall: {
    back: 'M60 14C40 12 38 38 41 60C28 84 26 138 38 166C48 178 68 178 72 166C64 140 66 104 76 76C84 58 84 18 60 14Z',
    belly: 'M74 76C98 92 104 146 84 170L62 172C60 140 64 104 74 76Z',
    chest: 'M74 76C86 84 92 96 94 108C86 110 76 108 68 104C70 92 72 84 74 76Z',
    face: `${eye(58, 40)}${eye(74, 42)}`,
    sad: 'M49 32L62 28M70 30L83 35',
    tear: [77, 52],
    beak: [84, 50],
  },
  short: {
    back: 'M58 56C34 54 30 78 36 96C24 112 24 146 36 168C48 178 70 178 74 168C66 148 68 126 78 108C88 92 86 58 58 56Z',
    belly: 'M77 108C100 118 106 152 86 170L62 172C62 148 66 126 77 108Z',
    chest: 'M77 108C88 113 94 122 96 131C86 133 76 131 69 128C71 120 74 113 77 108Z',
    face: `${eye(56, 80, 8)}${eye(75, 82, 8)}`,
    sad: 'M46 71L60 67M70 69L85 74',
    tear: [79, 94],
    beak: [86, 91],
  },
};

export function penguinBody(kind: PenguinKind, { wing = 'M92 128C100 134 106 142 111 150', extra = '' }: PenguinDetails = {}) {
  const { back, belly, chest, face, sad, tear: [tx, ty], beak: [x, y] } = bodies[kind];
  return `
  <path d="${belly}" fill="#fff" />
  <g filter="url(#chalk)">
    <path d="M52 170V184M76 170V184" stroke="${BLACK}" stroke-width="3" />
    <path d="M50 187H66M74 187H90" stroke="${YELLOW}" stroke-width="6" />
    <path d="${chest}" fill="${YELLOW}" />
    <path d="${belly}" stroke="${BLACK}" stroke-width="3" />
    <path d="${back}" fill="${BLACK}" />
    <path d="M36 122C26 132 20 142 16 152" stroke="${BLACK}" stroke-width="9" />
    <path class="wing" d="${wing}" stroke="${BLACK}" stroke-width="9" />
    <path d="M${x} ${y}L${x + 19} ${y - 5}" stroke="${YELLOW}" stroke-width="5" />
    <path d="M${x} ${y + 6}L${x + 16} ${y + 5}" stroke="${BLACK}" stroke-width="4" />
    ${extra}
  </g>
  <g class="eyes">${face}</g>
  <g class="sad">
    <path d="${sad}" stroke="#fff" stroke-width="3" />
    <path class="tear" d="M${tx} ${ty}C${tx - 3.500} ${ty + 6} ${tx - 3.500} ${ty + 10} ${tx} ${ty + 10}C${tx + 3.500} ${ty + 10} ${tx + 3.500} ${ty + 6} ${tx} ${ty}Z" fill="#8ec5f0" />
  </g>`;
}

export const penguin = (kind: PenguinKind, { mirrored = false, ...details }: PenguinDetails & { mirrored?: boolean } = {}) => `
<svg class="penguin" viewBox="0 0 130 196" fill="none" stroke-linecap="round" aria-hidden="true"${mirrored ? ' style="transform:scaleX(-1)"' : ''}>${penguinBody(kind, details)}</svg>`;

export function penguinFromBehind(kind: PenguinKind, feet: string) {
  const top = kind === 'tall' ? 14 : 56;
  return `
  <path d="M-16 186H-5M5 186H16" stroke="${feet}" stroke-width="6" />
  <path d="M0 ${top}C-20 ${top} -22 ${top + 24} -20 ${top + 40}C-34 ${top + 64} -34 150 -24 172C-14 184 14 184 24 172C34 150 34 ${top + 64} 20 ${top + 40}C22 ${top + 24} 20 ${top} 0 ${top}Z" fill="${BLACK}" />
  <path d="M-24 ${top + 58}C-36 ${top + 72} -40 ${top + 86} -41 ${top + 98}M24 ${top + 58}C36 ${top + 72} 40 ${top + 86} 41 ${top + 98}" stroke="${BLACK}" stroke-width="9" />
  <path d="M-7 178L0 187L7 178Z" fill="${BLACK}" />`;
}

const lookout = (side: 'left' | 'right', kind: PenguinKind) => `
<div class="lookout ${side}">
  <div class="front">${penguin(kind, { mirrored: side === 'right' })}</div>
  <svg class="turned" viewBox="-65 0 130 196" fill="none" stroke-linecap="round"><g filter="url(#chalk)">${penguinFromBehind(kind, YELLOW)}</g></svg>
</div>`;

const shapes = ['M0 12L14 0L24 14L38 4', 'M0 16L14 0', 'M0 0L24 8', 'M0 8L26 0L50 10', 'M0 0L4 20'];
export type Mark = [x: number, y: number, shape: number, dark?: 1];
const marks: Mark[] = [
  [6, 7, 0], [46, 11, 1], [44, 4, 2], [60, 6, 4], [84, 6, 3], [92, 19, 1, 1],
  [4, 27, 2, 1], [94, 38, 0], [5, 50, 4], [90, 57, 2], [7, 70, 3], [92, 76, 1],
  [14, 86, 1, 1], [32, 93, 0], [56, 95, 2], [74, 89, 4, 1], [88, 92, 3],
];
export const scatter = (marks: Mark[], className: string, color: string) => `<svg class="${className}" aria-hidden="true">${marks
  .map(([x, y, shape, dark]) => `<svg x="${x}%" y="${y}%" overflow="visible"><path d="${shapes[shape]}" stroke="${dark ? BLACK : color}" /></svg>`)
  .join('')}</svg>`;

export function drawBackground(envelope: Element) {
  document.body.insertAdjacentHTML('afterbegin', chalk + scatter(marks, 'doodles', YELLOW));
  envelope.insertAdjacentHTML('beforeend', lookout('left', 'tall') + lookout('right', 'short'));
}
