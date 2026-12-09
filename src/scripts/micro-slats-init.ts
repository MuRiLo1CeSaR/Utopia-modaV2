import { createMicroSlats } from './micro-slats';

function initMicroSlats() {
  const container = document.getElementById('micro-slats');
  if (!container) return;

  const isDesktop = window.matchMedia('(min-width: 901px)').matches;
  if (!isDesktop) return;

  const slats = createMicroSlats({
    container,
    preset: 'swell',
    color: '#f63e81',
    glintColor: '#ff7baa',
    backgroundColor: 'transparent',
    slatWidth: 12,
    slatHeight: 28,
    gap: 4,
    roundness: 0.5,
    scale: 1.5,
    speed: 0.6,
    direction: 250,
    chop: 0.55,
    stretch: 0,
    glint: 0.7,
    contrast: 1.25,
    perspective: 0.55,
    fog: 0.55,
    interactive: true,
    cursorStrength: 1,
    cursorSize: 50,
    swirl: 0,
    trail: 1.4,
    lean: 0.5,
    intro: true,
    introDuration: 1.5,
    paused: false,
  });

  const mediaQuery = window.matchMedia('(min-width: 901px)');
  const handleChange = (e: MediaQueryListEvent) => {
    if (!e.matches) {
      slats.destroy();
    } else {
      initMicroSlats();
    }
  };
  mediaQuery.addEventListener?.('change', handleChange);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMicroSlats);
} else {
  initMicroSlats();
}