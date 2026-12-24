// Interactive CLI that mirrors the GUI content.
// Data arrives in #site-data (serialised by src/pages/index.astro at build time).

interface JourneyItem {
  id: string;
  file: string;
  title: string;
  period: string;
  context: string;
  summary: string;
  tags: string[];
  order: number;
  body: string;
}

interface ProjectItem {
  id: string;
  file: string;
  title: string;
  summary: string;
  year: string;
  status: string;
  stack: string[];
  repo?: string;
  live?: string;
  featured: boolean;
  order: number;
  body: string;
}

interface SiteData {
  name: string;
  initials: string;
  role: string;
  location: string;
  email: string;
  availability: string;
  resume?: string;
  hero: { headline: string; headlineAccent: string; intro: string };
  currently: { label: string; value: string }[];
  motivation: {
    quote: string;
    quoteNote: string;
    paragraphs: string[];
    principles: { title: string; body: string }[];
  };
  toolbox: { group: string; items: string[] }[];
  contact: {
    headline: string;
    blurb: string;
    links: { label: string; value: string; url: string }[];
  };
}

const dataEl = document.getElementById('site-data');
const outEl = document.getElementById('terminal-output');
const bodyEl = document.getElementById('terminal-body');
const formEl = document.getElementById('terminal-form') as HTMLFormElement | null;
const inputEl = document.getElementById('terminal-input') as HTMLInputElement | null;
const promptEl = document.getElementById('terminal-prompt');
const windowEl = document.getElementById('terminal-window');

if (dataEl && outEl && bodyEl && formEl && inputEl && promptEl) {
  const out = outEl;
  const body = bodyEl;
  const form = formEl;
  const input = inputEl;
  const promptRoot = promptEl;
  const payload = JSON.parse(dataEl.textContent || '{}') as {
    site: SiteData;
    journey: JourneyItem[];
    projects: ProjectItem[];
  };
  const profile = payload.site;
  const journey = payload.journey ?? [];
  const projects = payload.projects ?? [];

  const HOST = 'portfolio';
  const USER = 'guest';

  let cwd: string[] = [];
  const history: string[] = [];
  let histIndex = 0;
  let draft = '';

  /* ── DOM helpers ──────────────────────────────────────────── */

  function make<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    className?: string,
    text?: string,
  ): HTMLElementTagNameMap[K] {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  type Part = string | Node;

  function add(content?: Part | Part[], cls = ''): HTMLDivElement {
    const line = make('div', `t-line ${cls}`.trim());
    if (Array.isArray(content)) {
      content.forEach((p) => line.append(typeof p === 'string' ? document.createTextNode(p) : p));
    } else if (typeof content === 'string') {
      line.textContent = content;
    } else if (content) {
      line.append(content);
    }
    out.append(line);
    scrollDown();
    return line;
  }

  function block(content?: Part | Part[], cls = ''): HTMLDivElement {
    return add(content, `t-block ${cls}`.trim());
  }

  function scrollDown() {
    body.scrollTop = body.scrollHeight;
  }

  function isSafeUrl(url: string): boolean {
    return (
      url.startsWith('https://') ||
      url.startsWith('http://') ||
      url.startsWith('mailto:') ||
      url.startsWith('/') ||
      url.startsWith('#')
    );
  }

  function appendRich(parent: HTMLElement, text: string) {
    const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|\*[^*\n]+\*)/g;
    const parts = text.split(pattern);
    for (const part of parts) {
      if (!part) continue;
      if (part.startsWith('**') && part.endsWith('**')) {
        parent.append(make('span', 't-strong', part.slice(2, -2)));
      } else if (part.startsWith('`') && part.endsWith('`')) {
        parent.append(make('span', 't-key', part.slice(1, -1)));
      } else if (part.startsWith('[') && part.endsWith(')')) {
        const match = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        if (match && isSafeUrl(match[2])) {
          parent.append(addLink(match[2], match[1]));
        } else {
          parent.append(document.createTextNode(part));
        }
      } else if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        parent.append(make('em', 't-em', part.slice(1, -1)));
      } else {
        parent.append(document.createTextNode(part));
      }
    }
  }

  /** Minimal Markdown → terminal lines (paragraphs, bold, italic, links, inline code, lists). */
  function renderMarkdown(md: string, cls = 't-prose') {
    const chunks = md.trim().split(/\n{2,}/);
    for (const raw of chunks) {
      const chunk = raw.trim();
      if (!chunk) continue;
      const lines = chunk.split('\n');
      if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
        for (const l of lines) {
          const line = block(undefined, `${cls} t-block--tight`);
          line.append(make('span', 't-accent', '· '));
          appendRich(line, l.replace(/^\s*[-*]\s+/, ''));
        }
        continue;
      }
      if (lines.every((l) => /^\s*\d+\.\s+/.test(l))) {
        lines.forEach((l, i) => {
          const line = block(undefined, `${cls} t-block--tight`);
          line.append(make('span', 't-accent', `${i + 1}. `));
          appendRich(line, l.replace(/^\s*\d+\.\s+/, ''));
        });
        continue;
      }
      if (chunk.startsWith('> ')) {
        const line = block(undefined, `${cls} t-block`);
        appendRich(line, chunk.replace(/^>\s?/gm, ''));
        line.classList.add('t-quote');
        continue;
      }
      if (chunk.startsWith('### ')) {
        block(chunk.slice(4), 't-accent t-block');
        continue;
      }
      if (chunk.startsWith('## ')) {
        block(chunk.slice(3), 't-strong t-block');
        continue;
      }
      const para = block(undefined, `${cls} t-block`);
      appendRich(para, chunk.replace(/\n/g, ' '));
    }
  }

  function makePrompt(path: string): HTMLElement {
    const frag = make('span');
    frag.append(make('span', 't-prompt-user', `${USER}@${HOST}`));
    frag.append(make('span', 't-prompt-sep', ':'));
    frag.append(make('span', 't-prompt-path', path));
    frag.append(make('span', 't-prompt-sep', ' $ '));
    return frag;
  }

  function pathDisplay(segments: string[]): string {
    return segments.length ? `~/${segments.join('/')}` : '~';
  }

  function renderPrompt() {
    promptRoot.replaceChildren(...Array.from(makePrompt(pathDisplay(cwd)).childNodes));
  }

  function addLink(url: string, label = url): HTMLAnchorElement {
    const a = make('a', 't-link', label);
    a.href = url;
    if (url.startsWith('http')) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    return a;
  }

  function error(message: string) {
    add(message, 't-err');
  }

  function hint(message: string) {
    add(message, 't-dim');
  }

  /* ── Boot output ──────────────────────────────────────────── */

  function banner() {
    add(profile.name, 't-serif');
    add(`// ${profile.role}`, 't-accent');
    block(profile.hero.intro, 't-dim t-prose');
    block(
      [
        'Type ',
        make('span', 't-accent', 'help'),
        ' to see what I can do, or ',
        make('span', 't-accent', 'gui'),
        ' for the editorial version.',
      ],
      't-block--loose',
    );
  }

  /* ── Filesystem model ─────────────────────────────────────── */

  /** Directories and files at a path, or null if the path is not a directory. */
  function dirEntries(path: string[]): { dirs: string[]; files: string[] } | null {
    const key = path.join('/');
    if (key === '') {
      return { dirs: ['journey', 'projects'], files: Object.keys(rootFiles).sort() };
    }
    if (key === 'journey') return { dirs: [], files: journey.map((j) => j.file) };
    if (key === 'projects') return { dirs: [], files: projects.map((p) => p.file) };
    return null;
  }

  function isDir(path: string[]): boolean {
    return dirEntries(path) !== null;
  }

  function resolvePath(raw: string): string[] | null {
    const parts: string[] = raw.startsWith('~') || raw.startsWith('/') ? [] : [...cwd];
    for (const seg of raw.split('/')) {
      if (!seg || seg === '.' || seg === '~') continue;
      if (seg === '..') {
        if (parts.length === 0) return null;
        parts.pop();
        continue;
      }
      parts.push(seg);
    }
    return parts;
  }

  const rootFiles: Record<string, () => void> = {
    'about.md': () => showAbout(),
    'motivation.md': () => showMotivation(),
    'toolbox.md': () => showToolbox(),
    'contact.txt': () => showContact(),
  };

  function fileExists(path: string[]): boolean {
    if (path.length === 1) return Object.prototype.hasOwnProperty.call(rootFiles, path[0]);
    if (path.length === 2) return (dirEntries([path[0]])?.files ?? []).includes(path[1]);
    return false;
  }

  function renderFile(path: string[]): boolean {
    const key = path.join('/');
    if (path.length === 1 && rootFiles[key]) {
      rootFiles[key]();
      return true;
    }
    if (path[0] === 'journey' && path.length === 2) {
      const item = journey.find((j) => j.file === path[1]);
      if (item) {
        showJourneyItem(item);
        return true;
      }
    }
    if (path[0] === 'projects' && path.length === 2) {
      const item = projects.find((p) => p.file === path[1]);
      if (item) {
        showProjectItem(item);
        return true;
      }
    }
    return false;
  }

  /* ── Content renderers ────────────────────────────────────── */

  function showAbout() {
    block('WHO I AM', 't-accent t-block');
    const rows: Part[][] = [
      [make('span', '', 'Name'), make('span', '', profile.name)],
      [make('span', '', 'Role'), make('span', '', profile.role)],
      [make('span', '', 'Based'), make('span', '', profile.location)],
      [make('span', '', 'Status'), make('span', 't-key', profile.availability)],
      [make('span', '', 'Email'), addLink(`mailto:${profile.email}`, profile.email)],
    ];
    if (profile.resume) {
      rows.push([make('span', '', 'Resume'), addLink(profile.resume, 'Download CV')]);
    }
    // Each row contributes two children; CSS colours odd/even children.
    const cols = make('div', 't-cols t-block');
    for (const [label, value] of rows) {
      const l = make('span');
      l.append(label);
      const v = make('span');
      v.append(value);
      cols.append(l, v);
    }
    out.append(cols);
    scrollDown();
    block(profile.hero.intro, 't-prose t-block');
    hint('Next: cat motivation.md · journey · projects · contact');
  }

  function showMotivation() {
    const m = profile.motivation;
    const q = block(undefined, 't-quote t-block');
    q.append(make('span', 't-accent', '“'));
    q.append(document.createTextNode(m.quote));
    q.append(make('span', 't-accent', '”'));
    hint(`  — ${m.quoteNote}`);
    m.paragraphs.forEach((p) => {
      const line = block(undefined, 't-prose t-block');
      appendRich(line, p);
    });
    block('PRINCIPLES', 't-accent t-block');
    m.principles.forEach((pr, i) => {
      const line = block(undefined, 't-block--tight');
      line.append(make('span', 't-accent', `${String(i + 1).padStart(2, '0')}  `));
      line.append(make('span', 't-strong', pr.title));
      line.append(make('span', 't-dim', ` — ${pr.body}`));
    });
  }

  function showToolbox() {
    profile.toolbox.forEach((group) => {
      block(group.group.toUpperCase(), 't-accent t-block');
      block(group.items.join('  ·  '), 't-prose');
    });
    block('Always learning. Currently exploring the "Learning next" list.', 't-dim t-block');
  }

  function showContact() {
    block('OPEN CHANNELS', 't-accent t-block');
    const rows: [string, string, string][] = [
      ['Email', profile.email, `mailto:${profile.email}`],
      ...profile.contact.links
        .filter((l) => l.url !== `mailto:${profile.email}`)
        .map((l) => [l.label, l.value, l.url] as [string, string, string]),
    ];
    for (const [label, value, url] of rows) {
      const line = block(undefined, 't-block--tight');
      line.append(make('span', 't-accent', `${label.padEnd(9)} `));
      line.append(addLink(url, value));
    }
    if (profile.resume) {
      const line = block(undefined, 't-block--tight');
      line.append(make('span', 't-accent', `${'Resume'.padEnd(9)} `));
      line.append(addLink(profile.resume, 'Download CV'));
    }
    block(profile.contact.blurb, 't-prose t-block');
  }

  function showResume() {
    if (!profile.resume) {
      hint('No resume configured yet. Drop a PDF in public/ and set `resume` in src/data/site.ts.');
      return;
    }
    block('RESUME', 't-accent t-block');
    block([make('span', 't-dim', 'file  '), addLink(profile.resume, profile.resume)], 't-block--tight');
  }

  function showJourneyItem(item: JourneyItem) {
    hint(`journey/${item.file}`);
    add(`${item.period}  ·  ${item.context}`, 't-accent');
    add(item.title, 't-title');
    if (item.tags.length) hint(item.tags.map((t) => `#${t}`).join('  '));
    renderMarkdown(item.body || item.summary);
    block('List all chapters: journey  ·  GUI: gui', 't-dim t-block');
  }

  function showProjectItem(item: ProjectItem) {
    hint(`projects/${item.file}`);
    add(`${item.year}  ·  ${item.status}`, 't-accent');
    add(item.title, 't-title');
    if (item.stack.length) hint(item.stack.join('  ·  '));
    renderMarkdown(item.body || item.summary);
    if (item.repo) {
      block([make('span', 't-dim', 'code  '), addLink(item.repo)], 't-indent t-block--tight');
    }
    if (item.live) {
      block([make('span', 't-dim', 'live  '), addLink(item.live)], 't-indent t-block--tight');
    }
    block('List all projects: projects  ·  GUI: gui', 't-dim t-block');
  }

  /* ── Commands ─────────────────────────────────────────────── */

  function cmdHelp() {
    block('AVAILABLE COMMANDS', 't-accent t-block');
    const cols = make('div', 't-cols t-block--tight');
    for (const [name, def] of Object.entries(COMMANDS)) {
      if (def.hidden) continue;
      if (name === 'resume' && !profile.resume) continue;
      cols.append(make('span', '', def.usage ? `${name} ${def.usage}` : name), make('span', 't-dim', def.desc));
    }
    out.append(cols);
    scrollDown();
    block(
      profile.resume
        ? 'whoami → about   ·   skills → toolbox   ·   why → motivation   ·   cv → resume'
        : 'whoami → about   ·   skills → toolbox   ·   why → motivation',
      't-dim t-block',
    );
    block('Tab completes commands and file names. ↑ ↓ browse command history.', 't-dim t-block--tight');
  }

  function cmdJourney() {
    block('THE ROAD SO FAR', 't-accent t-block');
    if (journey.length === 0) {
      hint('No chapters yet. Add Markdown files in src/content/journey/.');
      return;
    }
    journey.forEach((item, i) => {
      const head = block(undefined, 't-block');
      head.append(make('span', 't-accent', `${String(i + 1).padStart(2, '0')}  `));
      head.append(make('span', 't-dim', `${item.period}  `));
      head.append(make('span', 't-strong', item.title));
      head.append(make('span', 't-dim', `  · ${item.context}`));
      block(item.summary, 't-dim t-prose t-indent');
    });
    hint('Open a chapter:  cat journey/<file>   ·   Tab completes file names');
  }

  function cmdProjects() {
    block("THINGS I'VE BUILT", 't-accent t-block');
    if (projects.length === 0) {
      hint('No projects yet. Add Markdown files in src/content/projects/.');
      return;
    }
    projects.forEach((item, i) => {
      const head = block(undefined, 't-block');
      head.append(make('span', 't-accent', `${String(i + 1).padStart(2, '0')}  `));
      head.append(make('span', 't-strong', item.title));
      head.append(make('span', 't-dim', '  · '));
      head.append(make('span', 't-key', item.status));
      head.append(make('span', 't-dim', `  · ${item.year}`));
      block(item.summary, 't-dim t-prose t-indent');
      if (item.stack.length) block(item.stack.join('  ·  '), 't-indent t-accent');
      if (item.repo) {
        block([make('span', 't-dim', 'code  '), addLink(item.repo, item.repo)], 't-indent');
      }
      if (item.live) {
        block([make('span', 't-dim', 'live  '), addLink(item.live, item.live)], 't-indent');
      }
    });
    hint('Open a project:  cat projects/<file>   ·   Tab completes file names');
  }

  function cmdLs(args: string[]) {
    const target = args[0] ? resolvePath(args[0]) : cwd;
    const entries = target ? dirEntries(target) : null;
    if (!target || !entries) {
      error(`ls: cannot access '${args[0]}': No such directory`);
      return;
    }
    if (entries.dirs.length === 0 && entries.files.length === 0) {
      hint('(empty)');
      return;
    }
    const tokens: HTMLElement[] = [];
    for (const d of entries.dirs) tokens.push(make('span', 't-accent', `${d}/`));
    for (const f of entries.files) tokens.push(make('span', '', f));
    const line = add(undefined, 't-block--tight');
    line.classList.add('t-ls');
    tokens.forEach((t) => line.append(t));
    scrollDown();
  }

  function cmdCat(args: string[]) {
    const raw = args[0];
    if (!raw) {
      error('cat: missing file name');
      hint('Try: cat about.md   ·   ls   ·   cat journey/01-foundations.md');
      return;
    }
    const target = resolvePath(raw);
    if (!target) {
      error(`cat: ${raw}: No such file or directory`);
      return;
    }
    if (isDir(target)) {
      error(`cat: ${raw}: Is a directory`);
      hint(`Try: ls ${raw}`);
      return;
    }
    if (!fileExists(target)) {
      error(`cat: ${raw}: No such file or directory`);
      const dir = target.length === 2 ? target[0] : '';
      const options = dirEntries(dir === '' ? [] : [dir]);
      if (options) {
        const all = [...options.dirs.map((d) => `${d}/`), ...options.files];
        const near = all.find((o) => o.startsWith(target[target.length - 1].slice(0, 3)));
        if (near) hint(`Did you mean: ${near}?`);
      }
      return;
    }
    add('');
    renderFile(target);
  }

  function cmdCd(args: string[]) {
    const raw = args[0] ?? '~';
    const target = resolvePath(raw);
    if (!target || !isDir(target)) {
      error(`cd: no such directory: ${raw}`);
      hint('Directories: ~, journey, projects');
      return;
    }
    cwd = target;
    renderPrompt();
  }

  function cmdGui() {
    const btn = document.querySelector<HTMLButtonElement>('.mode-toggle__btn[data-mode-set="gui"]');
    if (btn) {
      add('Switching to GUI…', 't-dim');
      setTimeout(() => btn.click(), 160);
    }
  }

  interface CommandDef {
    usage: string;
    desc: string;
    hidden?: boolean;
    run: (args: string[]) => void;
  }

  const COMMANDS: Record<string, CommandDef> = {
    about: { usage: '', desc: 'who I am in a few lines', run: () => showAbout() },
    motivation: { usage: '', desc: 'why I became an engineer', run: () => showMotivation() },
    journey: { usage: '', desc: 'list the chapters of my journey', run: cmdJourney },
    projects: { usage: '', desc: "list things I've built", run: cmdProjects },
    toolbox: { usage: '', desc: 'languages, tools, and what is next', run: () => showToolbox() },
    contact: { usage: '', desc: 'email and social links', run: () => showContact() },
    resume: { usage: '', desc: 'download link for my CV', run: showResume },
    ls: { usage: '[path]', desc: 'list files in a directory', run: cmdLs },
    cat: { usage: '<file>', desc: 'print a file, e.g. cat about.md', run: cmdCat },
    cd: { usage: '[dir]', desc: 'move around the portfolio', run: cmdCd },
    pwd: { usage: '', desc: 'print current directory', run: () => add(pathDisplay(cwd), 't-accent') },
    gui: { usage: '', desc: 'switch to the editorial view', run: cmdGui },
    clear: {
      usage: '',
      desc: 'clear the terminal',
      run: () => {
        out.replaceChildren();
      },
    },
    help: { usage: '', desc: 'show this list', run: cmdHelp },
    whoami: { usage: '', desc: 'alias for about', hidden: true, run: () => showAbout() },
    skills: { usage: '', desc: 'alias for toolbox', hidden: true, run: () => showToolbox() },
    why: { usage: '', desc: 'alias for motivation', hidden: true, run: () => showMotivation() },
    cv: { usage: '', desc: 'alias for resume', hidden: true, run: showResume },
  };

  const ALIASES: Record<string, string> = {
    whoami: 'about',
    skills: 'toolbox',
    why: 'motivation',
    cv: 'resume',
  };
  const COMMAND_NAMES = Object.keys(COMMANDS).sort();

  function levenshtein(a: string, b: string): number {
    const dp = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      let prev = dp[0];
      dp[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const tmp = dp[j];
        dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = tmp;
      }
    }
    return dp[b.length];
  }

  function run(line: string) {
    const [rawCmd, ...args] = line.split(/\s+/);
    const name = ALIASES[rawCmd] ?? rawCmd;
    const def = COMMANDS[name];
    if (!def) {
      error(`${rawCmd}: command not found`);
      const guess = COMMAND_NAMES.filter((c) => !COMMANDS[c].hidden)
        .map((c) => ({ c, d: levenshtein(rawCmd.toLowerCase(), c) }))
        .filter((x) => x.d <= 2)
        .sort((a, b) => a.d - b.d)[0];
      hint(guess ? `Did you mean '${guess.c}'? Type 'help' for the full list.` : "Type 'help' to see available commands.");
      return;
    }
    def.run(args);
  }

  /* ── Input, history, completion ───────────────────────────── */

  function echo(raw: string) {
    const line = add(undefined, 't-echo');
    const frag = makePrompt(pathDisplay(cwd));
    Array.from(frag.childNodes).forEach((n) => line.append(n));
    line.append(document.createTextNode(raw));
    scrollDown();
  }

  function setCaretEnd() {
    requestAnimationFrame(() => input!.setSelectionRange(input!.value.length, input!.value.length));
  }

  function commonPrefix(items: string[]): string {
    if (items.length === 0) return '';
    let prefix = items[0];
    for (const item of items) {
      while (!item.startsWith(prefix)) prefix = prefix.slice(0, -1);
    }
    return prefix;
  }

  function complete() {
    const value = input.value.slice(0, input.selectionStart ?? input.value.length);
    if (value !== input.value) return; // only complete at the end of the line

    if (!/\s/.test(value)) {
      const options = COMMAND_NAMES.filter((c) => c.startsWith(value));
      if (options.length === 0) return;
      if (options.length === 1) {
        input.value = `${options[0]} `;
        setCaretEnd();
        return;
      }
      const prefix = commonPrefix(options);
      if (prefix.length > value.length) {
        input.value = prefix;
        setCaretEnd();
      }
      add(options.join('   '), 't-dim t-block--tight');
      scrollDown();
      return;
    }

    const match = value.match(/^(.*\s)(\S*)$/);
    if (!match) return;
    const [, before, token] = match;
    const slash = token.lastIndexOf('/');
    const dirPart = slash >= 0 ? token.slice(0, slash + 1) : '';
    const fragment = slash >= 0 ? token.slice(slash + 1) : token;
    const base = dirPart ? resolvePath(dirPart) : cwd;
    if (!base) return;
    const entries = dirEntries(base);
    if (!entries) return;

    const candidates = [
      ...entries.dirs.map((d) => ({ name: `${d}/`, dir: true })),
      ...entries.files.map((f) => ({ name: f, dir: false })),
    ].filter((c) => c.name.startsWith(fragment));
    if (candidates.length === 0) return;

    if (candidates.length === 1) {
      const c = candidates[0];
      input.value = `${before}${dirPart}${c.name}${c.dir ? '' : ' '}`;
      setCaretEnd();
      return;
    }

    const prefix = commonPrefix(candidates.map((c) => c.name));
    if (prefix.length > fragment.length) {
      input.value = `${before}${dirPart}${prefix}`;
      setCaretEnd();
    }
    add(candidates.map((c) => `${dirPart}${c.name}`).join('   '), 't-dim t-block--tight');
    scrollDown();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const raw = input.value;
    const text = raw.trim();
    echo(raw);
    input.value = '';
    histIndex = history.length;
    draft = '';
    if (!text) return;
    if (history[history.length - 1] !== text) history.push(text);
    histIndex = history.length;
    run(text);
    scrollDown();
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (histIndex === history.length) draft = input.value;
      if (histIndex > 0) {
        histIndex -= 1;
        input.value = history[histIndex] ?? '';
        setCaretEnd();
      }
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (histIndex < history.length) {
        histIndex += 1;
        input.value = histIndex === history.length ? draft : (history[histIndex] ?? '');
        setCaretEnd();
      }
    } else if (event.key === 'Tab') {
      event.preventDefault();
      complete();
    } else if (event.key.toLowerCase() === 'l' && event.ctrlKey) {
      event.preventDefault();
      out.replaceChildren();
    } else if (event.key.toLowerCase() === 'c' && event.ctrlKey) {
      if (input.selectionStart === input.selectionEnd) {
        event.preventDefault();
        const line = add(undefined, 't-echo');
        const frag = makePrompt(pathDisplay(cwd));
        Array.from(frag.childNodes).forEach((n) => line.append(n));
        line.append(document.createTextNode(input.value), make('span', 't-dim', '^C'));
        input.value = '';
        histIndex = history.length;
        draft = '';
        scrollDown();
      }
    }
  });

  // Clicking the terminal focuses the prompt, unless the user is selecting text.
  windowEl?.addEventListener('click', (event) => {
    const selection = window.getSelection()?.toString() ?? '';
    if (selection.length > 0) return;
    if ((event.target as Element | null)?.closest('a')) return;
    if (event.target === input) return;
    input.focus({ preventScroll: true });
  });

  window.addEventListener('portfolio:mode', (event) => {
    const mode = (event as CustomEvent<{ mode: string }>).detail?.mode;
    if (mode === 'cli') {
      requestAnimationFrame(() => {
        input.focus({ preventScroll: true });
        scrollDown();
      });
    }
  });

  /* ── Boot ─────────────────────────────────────────────────── */

  renderPrompt();
  banner();
  add('');

  if (document.documentElement.dataset.mode === 'cli') {
    requestAnimationFrame(() => input.focus({ preventScroll: true }));
  }
}
