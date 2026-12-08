const SHEETS = [
  { reach: 0.14, y: -0.5, angle: 0.06 },
  { reach: 0.3, y: 1.4, angle: -0.16 },
  { reach: 0.38, y: -2, angle: 0.2 },
  { reach: 0.58, y: 0.8, angle: -0.08 },
  { reach: 0.7, y: -1.2, angle: 0.24 },
  { reach: 0.84, y: 2.4, angle: -0.2 },
  { reach: 1, y: -0.6, angle: 0.1 },
];

const createElement = (className: string) => {
  const element = document.createElement('div');
  element.className = className;
  return element;
};

function createStack(side: 'left' | 'right', share: number) {
  const direction = side === 'right' ? 1 : -1;
  return SHEETS.slice(0, Math.ceil(share * SHEETS.length))
    .reverse()
    .map(({ reach, y, angle }) => {
      const sheet = createElement(`stacked stacked-${side}`);
      sheet.style.transform = `translate(calc(var(--fan) * ${reach * direction}), ${y}px) rotate(${angle * direction}deg)`;
      return sheet;
    });
}

export function createPageBlock(read: number, spread: boolean) {
  const block = createElement('page-block');
  block.append(createElement('board board-right'), ...createStack('right', 1 - read));
  if (spread) block.append(createElement('board board-left'), ...createStack('left', read));
  return block;
}
