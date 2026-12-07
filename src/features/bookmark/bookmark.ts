interface BookmarkOptions {
  ribbon: HTMLButtonElement;
  menu: HTMLElement;
  onPick: (block: number) => void;
}

export function createBookmark({ ribbon, menu, onPick }: BookmarkOptions) {
  function setOpen(open: boolean) {
    menu.hidden = !open;
    ribbon.setAttribute('aria-expanded', String(open));
  }

  ribbon.addEventListener('click', () => setOpen(menu.hidden));
  addEventListener('pointerdown', ({ target }) => {
    if (target instanceof Node && !menu.contains(target) && !ribbon.contains(target)) setOpen(false);
  });
  addEventListener('keydown', ({ key }) => {
    if (key !== 'Escape' || menu.hidden) return;
    setOpen(false);
    ribbon.focus();
  });

  return {
    setChapters(blocks: HTMLElement[]) {
      menu.replaceChildren(
        ...blocks.flatMap((block, index) => {
          if (!block.matches('h2, h3')) return [];
          const item = document.createElement('button');
          item.type = 'button';
          item.textContent = block.textContent;
          item.addEventListener('click', () => {
            setOpen(false);
            onPick(index);
          });
          return [item];
        }),
      );
    },
    close: () => setOpen(false),
  };
}
