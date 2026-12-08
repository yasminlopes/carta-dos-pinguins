const STRIPS = 14;
const SLANT = 0.2;
const CURL = 88;
const OVERLAP = 0.7;
const RISE = 0.1;
const FRONT_SHADE = 0.42;
const BACK_SHADE = 0.2;

type Point = [x: number, y: number];

interface Line {
  middle: number;
  slant: number;
}

interface SoftLeafOptions {
  front: HTMLElement;
  back: HTMLElement;
  width: number;
  height: number;
  spine: number;
  light: number;
}

const createElement = (className: string, ...children: HTMLElement[]) => {
  const element = document.createElement('div');
  element.className = className;
  element.append(...children);
  return element;
};

const toPolygon = (points: Point[]) =>
  `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;

const easeInOut = (time: number) => (time < 0.5 ? 2 * time * time : 1 - (2 - 2 * time) ** 2 / 2);
const easeOut = (time: number) => 1 - (1 - time) ** 3;

export function createSoftLeaf({ front, back, width, height, spine, light }: SoftLeafOptions) {
  const lines: Line[] = Array.from({ length: STRIPS }, (_, index) => {
    const ratio = index / STRIPS;
    return { middle: width * ratio, slant: width * SLANT * ratio ** 1.6 };
  });
  const top = ({ middle, slant }: Line) => middle + slant;
  const bottom = ({ middle, slant }: Line) => middle - slant;

  const leaf = createElement('soft-leaf');
  leaf.style.width = `${width}px`;
  leaf.style.left = `${spine}px`;

  function createFace(page: HTMLElement, points: Point[], mirrored: boolean) {
    const xs = points.map(([x]) => x);
    const start = Math.max(Math.min(...xs), 0);
    const size = Math.min(Math.max(...xs), width) - start;
    const content = page.cloneNode(true) as HTMLElement;
    const shade = createElement('shade');
    const face = createElement(mirrored ? 'face face-back' : 'face', content, shade);
    content.style.width = `${width}px`;
    content.style.left = `${mirrored ? start + size - width : -start}px`;
    face.style.left = `${start}px`;
    face.style.width = `${size}px`;
    face.style.clipPath = toPolygon(points.map(([x, y]) => [mirrored ? start + size - x : x - start, y]));
    return { shade, face, center: start + size / 2, size };
  }

  let parent = leaf;
  const strips = lines.map((line, index) => {
    const next = lines[index + 1];
    const points: Point[] = [
      [top(line), 0],
      [next ? top(next) + OVERLAP : width * 2, 0],
      [next ? bottom(next) + OVERLAP : width * 2, height],
      [bottom(line), height],
    ];
    const frontFace = createFace(front, points, false);
    const backFace = createFace(back, points, true);
    const layer = createElement('strip', frontFace.face, backFace.face);
    layer.style.transformOrigin = `${line.middle}px 50%`;
    parent.append(layer);
    parent = layer;
    const tilt = Math.atan2(2 * line.slant, height);
    const reach = (frontFace.size * Math.cos(tilt) + height * Math.sin(tilt)) / 2;
    const stopAt = (x: number) => `${(reach + (x - frontFace.center) * Math.cos(tilt)).toFixed(1)}px`;
    return {
      layer,
      frontShade: frontFace.shade,
      backShade: backFace.shade,
      tilt: (tilt * 180) / Math.PI,
      near: stopAt(line.middle),
      far: stopAt(next?.middle ?? width),
    };
  });

  const shadow = createElement('shadow');
  const ambient = createElement('ambient');
  const cast = createElement('cast', ambient, createElement('blur', shadow));
  ambient.style.left = `${spine}px`;

  function castShadow(matrices: DOMMatrix[]) {
    const project = (index: number, x: number, y: number): Point => {
      const point = matrices[index].transformPoint(new DOMPoint(x, y));
      return [spine + point.x + light * point.z, point.y + RISE * point.z];
    };
    const lastInside = lines.findLastIndex((line) => top(line) < width);
    const upper = lines.slice(0, lastInside + 1).map((line, index) => project(index, top(line), 0));
    const lower = lines.map((line, index) => project(index, bottom(line), height)).reverse();
    const side = lines.slice(lastInside + 1).map((line, offset) => {
      const y = ((top(line) - width) / (2 * line.slant)) * height;
      return project(lastInside + 1 + offset, width, y);
    });
    const corners = [project(lastInside, width, 0), project(STRIPS - 1, width, height)];
    shadow.style.clipPath = toPolygon([...upper, corners[0], ...side, corners[1], ...lower]);
  }

  let progress = 0;

  function setProgress(value: number) {
    progress = value;
    const wave = Math.sin(2 * Math.PI * value);
    const base = 180 * value - (180 * wave) / (2 * Math.PI);
    const bend = (CURL * wave) / (STRIPS - 1);
    const darkness = (index: number) => Math.sin((Math.min(Math.max(base + bend * index, 0), 180) * Math.PI) / 180);
    const matrices: DOMMatrix[] = [];

    strips.forEach(({ layer, frontShade, backShade, tilt, near, far }, index) => {
      const { middle, slant } = lines[index];
      const angle = index ? -bend : -base;
      layer.style.transform = `rotate3d(${-2 * slant}, ${height}, 0, ${angle}deg)`;
      const tint = (position: number, strength: number) =>
        `rgb(40 42 56 / ${((strength * (darkness(position - 1) + darkness(position))) / 2).toFixed(3)})`;
      const paint = (direction: number, strength: number) =>
        `linear-gradient(${direction}deg, ${tint(index, strength)} ${near}, ${tint(index + 1, strength)} ${far})`;
      frontShade.style.background = paint(90 + tilt, FRONT_SHADE);
      backShade.style.background = paint(270 - tilt, BACK_SHADE);
      const matrix = index ? DOMMatrix.fromMatrix(matrices[index - 1]) : new DOMMatrix();
      matrices.push(
        matrix
          .translateSelf(middle, height / 2)
          .rotateAxisAngleSelf(-2 * slant, height, 0, angle)
          .translateSelf(-middle, -height / 2),
      );
    });
    castShadow(matrices);
    ambient.style.opacity = String(Math.max(1 - value * 1.8, 0));
  }

  function play(target: 0 | 1, duration: number, released = false) {
    const origin = progress;
    const ease = released ? easeOut : easeInOut;
    return new Promise<void>((resolve) => {
      let start = 0;
      const tick = (now: number) => {
        start ||= now;
        const time = Math.min((now - start) / duration, 1);
        setProgress(origin + (target - origin) * ease(time));
        if (time < 1 && leaf.isConnected) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  }

  return { elements: [cast, leaf], setProgress, play };
}
