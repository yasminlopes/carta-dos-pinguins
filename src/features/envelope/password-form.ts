import { decryptLetter, hint } from '../../core/decrypt.ts';
import type { Letter } from '../../core/types.ts';
import { getElement } from '../../shared/dom.ts';
import { getScolding } from './scoldings.ts';

export function createPasswordForm(onUnlock: (letter: Letter) => Promise<void>) {
  const form = getElement<HTMLFormElement>('password-form');
  const input = getElement<HTMLInputElement>('password');
  const submit = getElement<HTMLButtonElement>('unlock');
  const notice = getElement('notice');
  let failures = 0;

  getElement('hint').textContent = hint;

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
      input.value = '';
      input.blur();
      await onUnlock(letter);
    } else {
      failures += 1;
      notice.textContent = getScolding(failures);
      form.classList.add('wrong');
      input.select();
    }
    submit.disabled = false;
  });

  return { focus: () => input.focus({ preventScroll: true }) };
}
