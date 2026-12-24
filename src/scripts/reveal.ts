// Gentle scroll reveal. Content is always visible without JS,
// because the hidden state is scoped to `.js [data-reveal]`.

const items = document.querySelectorAll<HTMLElement>('[data-reveal]');

if (!('IntersectionObserver' in window)) {
  items.forEach((el) => el.classList.add('is-in'));
} else {
  // Small stagger inside grids so cards arrive one after another.
  document.querySelectorAll<HTMLElement>('.projects-grid, .toolbox__grid').forEach((grid) => {
    Array.from(grid.children).forEach((child, i) => {
      if (child instanceof HTMLElement) {
        child.style.transitionDelay = `${Math.min(i * 70, 280)}ms`;
      }
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
  );

  items.forEach((el) => observer.observe(el));
}
