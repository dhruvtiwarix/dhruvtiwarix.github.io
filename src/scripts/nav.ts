// Accessible mobile navigation drawer toggle.
// Hidden on desktop and automatically closed in CLI mode or after navigation.

const toggle = document.getElementById('nav-toggle') as HTMLButtonElement | null;
const nav = document.getElementById('site-nav');

if (toggle && nav) {
  const header = toggle.closest('.site-header');
  const mq = window.matchMedia('(min-width: 821px)');

  function isOpen(): boolean {
    return nav?.classList.contains('is-open') ?? false;
  }

  function setOpen(open: boolean, returnFocus = false) {
    nav?.classList.toggle('is-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
    if (!open && returnFocus) toggle?.focus();
  }

  toggle.addEventListener('click', () => {
    setOpen(!isOpen());
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('click', (event) => {
    if (!isOpen()) return;
    if (header?.contains(event.target as Node)) return;
    setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false, true);
    }
  });

  window.addEventListener('portfolio:mode', (event) => {
    const mode = (event as CustomEvent<{ mode: string }>).detail?.mode;
    if (mode === 'cli') setOpen(false);
  });

  mq.addEventListener('change', (event) => {
    if (event.matches) setOpen(false);
  });
}
