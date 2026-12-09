(() => {
  const $ = (s) => document.querySelector(s);
  const scene = $('[data-scene]');
  const walker = $('[data-walker]');
  const bubble = $('[data-bubble]');
  const status = $('[data-status]');
  const again = $('[data-again]');
  const back = $('[data-back]');
  const spots = [...document.querySelectorAll('[data-spot]')];
  const items = Object.fromEntries([...$('[data-items]').content.querySelectorAll('[data-item]')].map((el) => [el.dataset.item, el.innerHTML]));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pupils = [...walker.querySelectorAll('.eyes circle:nth-child(even)')];
  const finds = {
    fish: ['Achou um peixe. Não é a página, mas o pinguim aceitou.', 'Peixe!'],
    sock: ['Uma meia perdida. Pelo visto não é só a página que some por aqui.', 'Uma meia?'],
    snow: ['Só neve. O pinguim ficou com o bico gelado.', 'Brr, nada.'],
    page: ['Achou a folha! Mas ela só diz 404. Essa página não existe mesmo. O botão de voltar te leva pra carta.', 'Achei! Só que tá escrito 404...'],
  };
  const pokes = ['Ei, cuidado com o bico.', 'Tô procurando, calma.', 'Já olhou nos montes de neve?', 'Eu juro que tava aqui.', 'Quem perdeu a página não fui eu.', 'Cócegas não!'];
  let hidden = [];
  let busy = false;
  let pokeCount = 0;
  let bubbleTimer = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, calm.matches ? 0 : ms));

  function say(text, ms = 2200) {
    clearTimeout(bubbleTimer);
    bubble.textContent = text;
    bubble.classList.add('show');
    bubbleTimer = setTimeout(() => bubble.classList.remove('show'), ms);
  }

  function announce(text) {
    status.textContent = text;
  }

  function hide() {
    const kinds = ['fish', 'sock', 'snow', 'page'];
    for (let i = kinds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
    }
    hidden = kinds;
    spots.forEach((spot, i) => {
      spot.classList.remove('dug');
      spot.removeAttribute('aria-disabled');
      spot.setAttribute('aria-label', 'Procurar no monte de neve ' + (i + 1) + ' de 4');
      spot.querySelector('.found').innerHTML = items[kinds[i]];
    });
    walker.style.setProperty('--at', '50%');
    back.classList.remove('cheer');
    again.hidden = true;
  }

  async function walkTo(x) {
    const from = parseFloat(walker.style.getPropertyValue('--at')) || 50;
    walker.classList.toggle('facing-left', x < from);
    walker.classList.add('walking');
    walker.style.setProperty('--at', x + '%');
    await wait(900);
    walker.classList.remove('walking');
  }

  async function search(spot) {
    if (busy || spot.getAttribute('aria-disabled') === 'true') return;
    busy = true;
    const index = spots.indexOf(spot);
    const kind = hidden[index];
    await walkTo([14, 38, 62, 86][index] + (index < 2 ? 9 : -9));
    walker.classList.add('dig');
    await wait(720);
    walker.classList.remove('dig');
    spot.classList.add('dug');
    spot.setAttribute('aria-disabled', 'true');
    const [line, short] = finds[kind];
    spot.setAttribute('aria-label', 'Monte de neve ' + (index + 1) + ', já procurado');
    say(short);
    announce(line);
    if (kind === 'page') {
      spots.forEach((s, i) => {
        if (!s.classList.contains('dug')) s.setAttribute('aria-label', 'Monte de neve ' + (i + 1) + ', a folha já foi achada');
        s.setAttribute('aria-disabled', 'true');
      });
      again.hidden = false;
      if (!calm.matches) back.classList.add('cheer');
      walker.classList.add('jump');
      await wait(450);
      walker.classList.remove('jump');
    }
    busy = false;
  }

  function look({ clientX, clientY }) {
    pupils.forEach((pupil) => {
      const eye = pupil.previousElementSibling.getBoundingClientRect();
      const dx = clientX - (eye.left + eye.width / 2);
      const dy = clientY - (eye.top + eye.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const flip = walker.classList.contains('facing-left') ? -1 : 1;
      pupil.style.transform = 'translate(' + (flip * dx / d) * 2.5 + 'px,' + (dy / d) * 2.5 + 'px)';
    });
  }

  $('[data-poke]').addEventListener('click', async () => {
    say(pokes[pokeCount++ % pokes.length]);
    if (busy) return;
    walker.classList.add('jump');
    await wait(450);
    walker.classList.remove('jump');
  });
  spots.forEach((spot) => spot.addEventListener('click', () => search(spot)));
  again.addEventListener('click', () => {
    hide();
    announce('A folha foi escondida de novo num dos quatro montes.');
    spots[0].focus();
  });
  addEventListener('pointermove', look);

  if (!calm.matches) {
    for (let i = 0; i < 14; i++) {
      const flake = document.createElement('span');
      flake.className = 'flake';
      flake.setAttribute('aria-hidden', 'true');
      flake.style.left = Math.random() * 100 + '%';
      flake.style.setProperty('--drift', (Math.random() * 40 - 20) + 'px');
      flake.style.animationDuration = 5 + Math.random() * 6 + 's';
      flake.style.animationDelay = -Math.random() * 10 + 's';
      scene.prepend(flake);
    }
  }

  $('[data-still]').hidden = true;
  $('#intro').textContent = 'O pinguim jura que a página tava por aqui. Toca nos montes de neve e ajuda ele a procurar.';
  scene.hidden = false;
  hide();
})();
