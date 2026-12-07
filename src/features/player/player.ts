interface PlayerElements {
  toggle: HTMLButtonElement;
  player: HTMLElement;
}

export function createPlayer({ toggle, player }: PlayerElements) {
  let playlist = '';

  function setVisible(visible: boolean) {
    player.classList.toggle('visible', visible);
    player.inert = !visible;
    toggle.setAttribute('aria-expanded', String(visible));
    toggle.textContent = visible ? 'Esconder a playlist' : 'Ouvir a playlist';
  }

  function load() {
    const frame = document.createElement('iframe');
    frame.title = 'Playlist no Spotify';
    frame.allow = 'autoplay; encrypted-media';
    frame.src = `https://open.spotify.com/embed/playlist/${encodeURIComponent(playlist)}`;
    player.replaceChildren(frame);
    player.hidden = false;
    player.getBoundingClientRect();
  }

  toggle.addEventListener('click', () => {
    if (player.hidden) load();
    setVisible(!player.classList.contains('visible'));
  });

  return {
    setPlaylist(id: string) {
      playlist = id;
      toggle.hidden = !playlist;
    },
    stop() {
      setVisible(false);
      player.hidden = true;
      player.replaceChildren();
    },
  };
}
