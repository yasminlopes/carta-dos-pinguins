import { decryptLetter, hints } from '../../core/decrypt.ts';
import type { Letter } from '../../core/types.ts';
import { getElement } from '../../shared/dom.ts';
import { countDown, forgetRests, getRestLeft, startRest } from './rest.ts';
import { SCOLDINGS } from './scoldings.ts';

const FAILURES_PER_HINT = 2;
const FAILURES_PER_REST = 10;

export function createPasswordForm(onUnlock: (letter: Letter) => Promise<void>) {
  const form = getElement<HTMLFormElement>('password-form');
  const input = getElement<HTMLInputElement>('password');
  const submit = getElement<HTMLButtonElement>('unlock');
  const notice = getElement('notice');
  const hintList = getElement('hint');
  let failures = 0;
  let scolded = 0;

  function showHints(count: number) {
    while (hintList.childElementCount > count) hintList.lastElementChild?.remove();
    for (const hint of hints.slice(hintList.childElementCount, count)) {
      const line = document.createElement('span');
      line.textContent = hint;
      hintList.append(line);
    }
  }

  function getReply() {
    const shown = hintList.childElementCount;
    showHints(1 + Math.floor(failures / FAILURES_PER_HINT));
    if (hintList.childElementCount > shown) return 'Não é essa. Mas soltei mais uma dica aí em cima.';
    if (failures === 1) return 'Não é essa.';
    return SCOLDINGS[scolded++ % SCOLDINGS.length];
  }

  async function rest() {
    const label = submit.textContent;
    showHints(hints.length);
    form.classList.add('resting');
    submit.disabled = true;
    input.disabled = true;
    input.value = '';
    notice.textContent = 'Os pinguins cansaram de você. Volta daqui a pouco.';
    await countDown((clock) => (submit.textContent = clock));
    form.classList.remove('resting');
    submit.textContent = label;
    submit.disabled = false;
    input.disabled = false;
    notice.textContent = 'Pronto, os pinguins te perdoaram. Pode tentar de novo.';
    input.focus({ preventScroll: true });
  }

  showHints(1);
  if (getRestLeft() > 0) rest();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    if (!input.value.trim()) {
      notice.textContent = 'Escreve a senha pra abrir.';
      input.focus();
      return;
    }
    submit.disabled = true;
    notice.textContent = '';
    form.classList.remove('wrong');
    const letter = await decryptLetter(input.value).catch(() => null);
    if (letter) {
      failures = 0;
      scolded = 0;
      forgetRests();
      input.value = '';
      input.blur();
      await onUnlock(letter);
      showHints(1);
    } else {
      failures += 1;
      if (failures % FAILURES_PER_REST === 0) {
        startRest();
        return rest();
      }
      notice.textContent = getReply();
      form.classList.add('wrong');
      input.select();
    }
    submit.disabled = false;
  });

  return { focus: () => input.focus({ preventScroll: true }) };
}
