const section = document.getElementById('solucoes');
const revealMedia = matchMedia('(hover: hover) and (min-width: 901px)');

if (section && revealMedia.matches) {
  const images = [...section.querySelectorAll<HTMLImageElement>('picture img')];
  const load = () => {
    images.forEach((img) => {
      img.loading = 'eager';
    });
  };

  // O clip-path de área zero impede o lazy loading. As fotos são pequenas
  // (200 px no desktop) e passam a carregar quando a seção se aproxima, para a
  // revelação no hover não abrir em branco. No toque elas continuam lazy.
  section.classList.add('reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        load();
        observer.disconnect();
      },
      { rootMargin: '400px 0px' },
    );
    observer.observe(section);
  } else {
    load();
  }
}
