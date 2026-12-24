# Portfolio — Vol. 01

A personal portfolio with two faces and one source of truth:

- **GUI** — a warm, editorial page: cream paper, ink, one rust accent, Fraunces + Instrument Sans. No dark-blue neon gradients.
- **CLI** — an interactive terminal on a warm charcoal window. Type `help`, browse the same journey and projects as a tiny virtual filesystem, use `Tab` completion and `↑ ↓` history.

Everything is built with [Astro](https://astro.build): static HTML, almost no JavaScript, and content stored as Markdown files you can edit without touching code.

---

## Quick start

Requires **Node 20+** (built and tested on Node 24).

```bash
cd portfolio
npm install
npm run dev       # http://localhost:4321
npm run build     # static site → dist/
npm run preview   # test the production build locally
npm run check     # TypeScript + Astro diagnostics
```

Open `http://localhost:4321/#terminal` to deep-link straight into the CLI, or `/#journey` to jump to a section.

---

## Make it yours

Placeholder copy is clearly bracketed or generic (e.g. `Your Name`, `hello@example.com`, `[your school or program]`). Here is where to change things:

### 1. Profile, motivation, toolbox, links → `src/data/site.ts`

| Field | What it controls |
| --- | --- |
| `name`, `initials`, `role`, `location`, `email` | Identity in the header, hero, contact section, terminal prompt, and page title |
| `availability` | Status pill in the hero and "Currently" card |
| `resume` | Optional path to a PDF in `public/` (e.g. `/resume.pdf`) |
| `hero` | Headline, italic accent line, and intro paragraph |
| `currently` | Rows in the index card beside the hero |
| `motivation` | Pull quote, quote note, story paragraphs, and three principles |
| `toolbox` | Columns of tools / skills (also used by the CLI `toolbox` command) |
| `contact` | Heading, blurb, and the link rows (email, GitHub, LinkedIn…) |

The GUI and the CLI both read from this file, so you only update it once.

### 2. Journey chapters → `src/content/journey/*.md`

One Markdown file per chapter. Add a file, rename one, or delete one — the timeline and CLI update automatically.

```md
---
title: "Choosing engineering"
period: "2020"
context: "The decision"
summary: "One sentence shown directly on the timeline."
tags: ["Decision", "Mentorship"]
order: 2          # ascending: oldest first; the last chapter gets the "now" dot
---

The longer story. Shown under **Read the full note** in the GUI and printed by
`cat journey/02-choosing-engineering.md` in the terminal.

**Bold**, *italics*, `inline code`, paragraphs, and bullet lists are supported
in the body.
```

The URL/file name comes from the file name, so `cat journey/02-choosing-engineering.md` just works.

### 3. Projects → `src/content/projects/*.md`

```md
---
title: "Signal"
summary: "One or two lines shown on the project card."
year: "2025"
status: "In progress"        # "Live" and "Open source" get their own badge colours
stack: ["TypeScript", "React", "Node.js"]
repo: "https://github.com/your-username/signal"   # optional
live: "https://example.com"                      # optional
featured: true               # spans both columns
order: 1
---

Longer write-up shown by `cat projects/signal.md` in the terminal.
```

### 4. Favicon and site URL

- `public/favicon.svg` — change the `YN` initials and colour if you like.
- `astro.config.mjs` — uncomment and set `site: 'https://your-domain.com'` for correct canonical/OG URLs.
- If you deploy to a **project** GitHub Pages site (`https://username.github.io/repo-name/`), set `base: '/repo-name/'` in `astro.config.mjs` too.

---

## The CLI

| Command | What it does |
| --- | --- |
| `help` | List available commands |
| `about` / `whoami` | Short bio and key details |
| `motivation` / `why` | The story behind becoming an engineer |
| `journey` | List timeline chapters |
| `projects` | List projects with stack and links |
| `toolbox` / `skills` | Languages, tools, and what's next |
| `contact` | Email and social links |
| `ls [path]` | List the virtual portfolio filesystem |
| `cat <file>` | Print a file — e.g. `cat about.md`, `cat journey/01-first-spark.md` |
| `cd [dir]` | Move between `~`, `~/journey`, and `~/projects` |
| `pwd` | Show the current directory |
| `gui` | Switch back to the editorial view |
| `clear` | Clear the terminal |

Quality-of-life details:

- `Tab` completes commands and file paths; ambiguous prefixes list the options.
- `↑` / `↓` walk through command history; `Ctrl+L` clears; `Ctrl+C` cancels the current line.
- Switching between GUI and CLI restores your reading position in the GUI.
- The chosen mode is remembered in `localStorage`; `/#terminal` and `/#journey`-style links always open the right view.
- Everything is plain DOM APIs and textContent — no libraries, no innerHTML injection.

---

## Design notes

- **Palette** (all in `:root` in `src/styles/global.css`): paper `#f3ecdf`, ink `#211b15`, rust accent `#b4461e`, olive status `#55663f`, terminal `#1f1b16`.
- **Type**: Fraunces (display), Instrument Sans (body/UI), JetBrains Mono (labels + terminal), bundled locally via Fontsource — no external font requests.
- **Texture**: a single low-opacity SVG grain overlay; no images required.
- **Motion**: only gentle reveal-on-scroll and a short terminal line fade; both respect `prefers-reduced-motion`.
- **Structure**:
  - `src/pages/index.astro` — composes the page and serializes the CLI payload once at build time.
  - `src/components/` — `Hero`, `Motivation`, `Journey`, `Projects`, `Toolbox`, `Contact`, `Footer`, `Terminal`, `Header`.
  - `src/scripts/mode.ts` — GUI/CLI switching and deep-link/hash handling.
  - `src/scripts/terminal.ts` — virtual filesystem, commands, history, completion.
  - `src/scripts/reveal.ts` — IntersectionObserver reveal.
  - `src/styles/` — `global.css`, `sections.css`, `terminal.css`.

---

## Deploying

The build output in `dist/` is plain static files, so any static host works.

### GitHub Pages (workflow included)

1. Create a GitHub repository and push the **contents of this `portfolio/` folder** to `main` (the workflow lives at `.github/workflows/deploy.yml`).
2. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push. The workflow builds with `withastro/action` and publishes to Pages.
4. For a project page (`username.github.io/repo-name/`), set `base: '/repo-name/'` in `astro.config.mjs`. For a user/organisation page (`username.github.io`) or a custom domain, leave `base` unset.

### Netlify / Vercel / Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`
- No environment variables or adapters needed.

---

## Ideas for growing it

The content collections are the foundation — new sections are just new collections or components:

- **Writing / notes** — add a `src/content/writing/` collection and render `/writing/[slug]` pages; link them from the CLI with a new `posts` command.
- **Now page** — a dated Markdown page for what you're doing this month.
- **Uses page** — hardware, editor, and tools, driven by the same `toolbox` data.
- **Interactive projects** — Astro islands let you drop in a React/Svelte component for a demo without shipping a full SPA.
- **RSS / sitemap** — add `@astrojs/sitemap` or `@astrojs/rss` once `site` is set.

Built with care. Replace the placeholders and make it sound like you.
