import type { Shade } from '../../core/types.ts';
import { REDUCED_MOTION } from '../../shared/dom.ts';
import { penguin } from '../../shared/penguins.ts';

interface ShadeElements {
  buttons: HTMLButtonElement[];
  status: HTMLElement;
  passwordLabel: HTMLElement;
}

const LABELS: Record<Shade, string> = { light: 'Ver o que ficou no escuro, a carta preta', dark: 'Voltar pra luz, a carta branca' };
const ANNOUNCEMENTS: Record<Shade, string> = { light: 'Você voltou pra carta branca.', dark: 'Agora é a carta preta: o que ficou no escuro.' };
const PASSWORD_LABELS: Record<Shade, string> = { light: 'Essa carta tem senha', dark: 'A carta preta tem a mesma senha' };
const ICONS = `<span class="spooky">${penguin('short')}</span><span class="sunny">${penguin('short')}</span>`;

export function createShadeToggle({ buttons, status, passwordLabel }: ShadeElements, available: boolean, onChange: (shade: Shade) => void) {
  let shade: Shade = 'light';

  function apply(next: Shade) {
    shade = next;
    document.body.classList.toggle('night', shade === 'dark');
    passwordLabel.textContent = PASSWORD_LABELS[shade];
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(shade === 'dark'));
      button.setAttribute('aria-label', LABELS[shade]);
    }
  }

  function swap(next: Shade) {
    apply(next);
    onChange(next);
    status.textContent = ANNOUNCEMENTS[next];
  }

  async function toggle(button: HTMLButtonElement) {
    const next: Shade = shade === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || REDUCED_MOTION.matches) return swap(next);
    const { x, y, width, height } = button.getBoundingClientRect();
    document.documentElement.style.setProperty('--reveal-x', `${x + width / 2}px`);
    document.documentElement.style.setProperty('--reveal-y', `${y + height / 2}px`);
    button.disabled = true;
    await document.startViewTransition(() => swap(next)).finished.catch(() => undefined);
    button.disabled = false;
    button.focus({ preventScroll: true });
  }

  for (const button of buttons) {
    button.hidden = !available;
    button.querySelector('.shade-icon')?.insertAdjacentHTML('beforeend', ICONS);
    button.addEventListener('click', () => toggle(button));
  }
  apply(shade);

  return {
    get shade() {
      return shade;
    },
  };
}
