import { wait } from '../../shared/dom.ts';

type Phase = 'closed' | 'opening' | 'rising' | 'reading';

interface EnvelopeElements {
  stage: HTMLElement;
  reader: HTMLElement;
}

const setPhase = (phase: Phase) => (document.body.dataset.phase = phase);

export function createEnvelope({ stage, reader }: EnvelopeElements) {
  function showReader(visible: boolean) {
    stage.hidden = visible;
    reader.hidden = !visible;
    scrollTo(0, 0);
  }

  return {
    async open() {
      setPhase('opening');
      await wait(1150);
      setPhase('rising');
      await wait(1100);
      setPhase('reading');
      await wait(450);
      showReader(true);
    },
    async close(onBookHidden: () => void) {
      document.body.classList.add('closing');
      await wait(480);
      onBookHidden();
      showReader(false);
      stage.getBoundingClientRect();
      setPhase('rising');
      await wait(800);
      setPhase('opening');
      await wait(950);
      setPhase('closed');
      await wait(1900);
      document.body.classList.remove('closing');
    },
  };
}
