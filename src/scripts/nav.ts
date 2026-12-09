const nav = document.getElementById('nav');
const button = nav?.querySelector<HTMLButtonElement>('.menu-btn');

if (nav && button) {
  const close = () => {
    nav.classList.remove('open');
    button.setAttribute('aria-expanded', 'false');
  };

  button.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    button.setAttribute('aria-expanded', String(open));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', close);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      close();
      button.focus();
    }
  });
}
