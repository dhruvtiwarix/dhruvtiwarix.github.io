/**
 * ─────────────────────────────────────────────────────────────
 *  Personal data for both the GUI and CLI views.
 *  Edit here or in src/content/journey/*.md and src/content/projects/*.md.
 * ─────────────────────────────────────────────────────────────
 */

export const site = {
  // ── Identity ────────────────────────────────────────────────
  name: 'Dhruv Tiwari',
  initials: 'DT',
  role: 'Backend engineer & B.Tech CSE student',
  location: 'Bhopal, M.P., India',
  email: 'dhruv.tiwarix29@gmail.com',
  availability: 'Open to internships & collaborations',
  // Optional: drop your resume PDF into /public and set this to '/resume.pdf'.
  resume: '',

  // ── Hero ────────────────────────────────────────────────────
  hero: {
    headline: "Hi, I'm Dhruv Tiwari.",
    headlineAccent: 'I architect systems from first principles.',
    intro:
      'Computer Science undergraduate at SIRT, Bhopal focused on backend engineering, distributed systems, and financial infrastructure. I design scalable software and intelligent analytics platforms for complex workflows.',
  },

  // ── Hero "Currently" card ───────────────────────────────────
  currently: [
    { label: 'Studying', value: 'B.Tech CSE at SIRT, Bhopal (2024–2028)' },
    { label: 'Building', value: 'ARCX & ARCX InsightX' },
    { label: 'Focus', value: 'Backend, distributed systems & quant modeling' },
    { label: 'Based in', value: 'Bhopal, M.P., India' },
  ],

  // ── Motivation ("Why I became an engineer") ─────────────────
  motivation: {
    quote:
      'Apply first-principles thinking to complex workflows until the system feels simple, reliable, and audit-ready.',
    quoteNote: 'How I approach engineering',
    paragraphs: [
      'I study Computer Science Engineering at Sagar Institute of Research & Technology (SIRT), Bhopal, and focus on the layers people rarely see — backend services, database schemas, settlement logic, and distributed systems.',
      'Most of my work starts from a hard domain problem. With ARCX, that meant modeling multilateral netting, NAV valuation, and idempotent PostgreSQL ledgers for cross-border financial infrastructure. With ARCX InsightX, it meant turning raw CSV uploads into automated, column-level statistical profiling with DuckDB and FastAPI.',
      'Whether collaborating at Smart India Hackathon 2025 or architecting a project independently from concept to simulation, I care most about clear architecture, dependable data models, and finishing systems that hold up under real-world complexity.',
    ],
    principles: [
      {
        title: 'First principles first',
        body: 'Break complex payment, analytics, and workflow problems down to their invariants before choosing tools.',
      },
      {
        title: 'Design for reliability',
        body: 'Normalized schemas, UUID-based entities, idempotent transactions, and clear boundaries keep systems predictable.',
      },
      {
        title: 'Depth through building',
        body: 'Go from concept and architecture diagrams to working simulations and full-stack implementations.',
      },
    ],
  },

  // ── Toolbox ─────────────────────────────────────────────────
  toolbox: [
    { group: 'Languages', items: ['Python', 'C++', 'SQL', 'Dart'] },
    { group: 'Backend', items: ['Django', 'Django REST Framework', 'FastAPI'] },
    { group: 'Data & Analytics', items: ['Pandas', 'NumPy', 'Matplotlib'] },
    { group: 'Frontend & Mobile', items: ['React', 'Next.js', 'Flutter'] },
    { group: 'Databases', items: ['PostgreSQL', 'MySQL', 'SQLite'] },
    {
      group: 'Tools & Concepts',
      items: ['Git', 'GitHub', 'REST APIs', 'System Design', 'Distributed Systems'],
    },
  ],

  // ── Contact ─────────────────────────────────────────────────
  contact: {
    headline: "Let's build something together.",
    blurb:
      'Interested in backend engineering, distributed systems, or financial infrastructure? Open to internships, collaborations, and technical conversations.',
    links: [
      {
        label: 'Email',
        value: 'dhruv.tiwarix29@gmail.com',
        url: 'mailto:dhruv.tiwarix29@gmail.com',
      },
      {
        label: 'GitHub',
        value: 'github.com/dhruvtiwarix',
        url: 'https://github.com/dhruvtiwarix',
      },
      {
        label: 'LinkedIn',
        value: 'linkedin.com/in/dhruvtiwarix',
        url: 'https://www.linkedin.com/in/dhruvtiwarix',
      },
    ],
  },
} as const;
