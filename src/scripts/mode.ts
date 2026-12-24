// Switches between the editorial GUI and the interactive CLI.
// The initial mode is set by an inline script in <head> to avoid a flash.

type Mode = 'gui' | 'cli';

const root = document.documentElement;
const toggles = Array.from(document.querySelectorAll<HTMLButtonElement>('.mode-toggle__btn'));
const modeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-mode-set]'));

let savedScroll = 0;

function currentMode(): Mode {
  return root.dataset.mode === 'cli' ? 'cli' : 'gui';
}

function apply(mode: Mode, opts: { focus?: boolean; restoreScroll?: boolean; syncUrl?: boolean } = {}) {
  const prev = currentMode();

  // Capture the reading position BEFORE switching mode: hiding the GUI
  // collapses the page height and would otherwise clamp scrollY to 0.
  if (mode === 'cli' && prev !== 'cli') {
    savedScroll = window.scrollY;
  }

  root.dataset.mode = mode;
  if (mode === 'cli' && prev !== 'cli') {
    // The terminal lives at the top of the page; body scroll is locked in CLI mode.
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  toggles.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.modeSet === mode)));

  try {
    localStorage.setItem('view-mode', mode);
  } catch {
    /* private browsing — mode still works for this visit */
  }

  if (opts.syncUrl !== false) {
    try {
      const url = mode === 'cli' ? '#terminal' : location.pathname + location.search;
      history.replaceState(null, '', url);
    } catch {
      /* ignore */
    }
  }

  if (mode === 'cli') {
    if (opts.focus !== false) {
      requestAnimationFrame(() => {
        const input = document.getElementById('terminal-input');
        input?.focus({ preventScroll: true });
      });
    }
  } else if (prev === 'cli') {
    if (opts.restoreScroll !== false) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: savedScroll, behavior: 'instant' });
      });
    }
    if (opts.focus !== false) {
      requestAnimationFrame(() => {
        toggles.find((b) => b.dataset.modeSet === 'gui')?.focus({ preventScroll: true });
      });
    }
  }

  window.dispatchEvent(new CustomEvent<{ mode: Mode }>('portfolio:mode', { detail: { mode } }));
}

modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.modeSet === 'cli' ? 'cli' : 'gui';
    if (mode === currentMode()) {
      if (mode === 'cli') document.getElementById('terminal-input')?.focus({ preventScroll: true });
      return;
    }
    apply(mode);
  });
});

// In-page GUI anchors (brand, nav, footer, skip link) should leave CLI mode first.
document.querySelectorAll<HTMLAnchorElement>('a[data-gui-link]').forEach((link) => {
  link.addEventListener('click', () => {
    if (currentMode() === 'cli') {
      apply('gui', { restoreScroll: false, focus: false });
    }
  });
});

// Deep links: /#terminal or /#cli opens the CLI; /#journey & co. open the GUI.
window.addEventListener('hashchange', () => {
  const hash = location.hash;
  if (hash === '#terminal' || hash === '#cli') {
    if (currentMode() !== 'cli') apply('cli');
    return;
  }

  if (currentMode() === 'cli') {
    // Leaving the CLI via browser history or a pasted section link.
    apply('gui', { restoreScroll: false, focus: false, syncUrl: false });
    const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (target) {
      requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant', block: 'start' }));
    }
  }
});

// Sync UI with the mode chosen by the inline <head> script.
// Keep the original URL/hash so deep links like /#journey still work.
apply(currentMode(), { focus: false, restoreScroll: false, syncUrl: false });
