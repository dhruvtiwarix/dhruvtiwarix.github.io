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
  avatar: '/dhruvprofilephoto.png',
  age: 21,
  role: 'Computer Science Undergraduate',
  location: 'Bhopal, M.P., India',
  email: 'dhruv.tiwarix29@gmail.com',
  availability: 'Open to internships & collaborations',
  // Optional: drop your resume PDF into /public and set this to '/resume.pdf'.
  resume: '',

  // ── Hero ────────────────────────────────────────────────────
  hero: {
    headline: "Hi, I'm Dhruv Tiwari.",
    headlineAccent: 'Exploring technology. Understanding data. Building ideas.',
    intro:
      'I’m a Computer Science undergraduate at SIRT, Bhopal, interested in Data Science, Machine Learning, Data Analytics, and Software Development. I enjoy understanding how things work, exploring unfamiliar concepts, and turning ideas into practical projects.',
  },

  // ── Hero "Currently" card ───────────────────────────────────
  currently: [
    { label: 'Studying', value: 'B.Tech CSE at SIRT, Bhopal (2024–2028)' },
    { label: 'Exploring', value: 'Data Science, Machine Learning & Analytics' },
    { label: 'Building', value: 'ARCX & data-driven projects' },
    { label: 'Focus', value: 'Python, Statistics, Data Analysis & Software Development' },
    { label: 'Based in', value: 'Bhopal, M.P., India' },
  ],

  // ── Motivation ──────────────────────────────────────────────
  motivation: {
    quote:
      'Curiosity gets me started. Understanding the problem keeps me going. Building something is how I learn.',
    quoteNote: 'A principle I try to follow',
    paragraphs: [
      'My interest in computers began with the simple urge to understand how technology works. Over time, that curiosity grew into programming, databases, data analysis, and machine learning.',
      'I learn best by moving between concepts and practical work: asking why a method works, experimenting with it, and seeing what I can build. My projects range from an early Python-and-MySQL UPI payment demo in school to more recent software and data-focused explorations.',
      'I’m still exploring where I can make the strongest contribution across Data Science, Machine Learning, Analytics, and Software Development. I value clear thinking, honest experimentation, and steady progress more than collecting tools or titles.',
    ],
    principles: [
      {
        title: 'Understand before using',
        body: 'Learn the idea behind a tool or technique instead of treating it as a black box.',
      },
      {
        title: 'Learn by building',
        body: 'Turn concepts into small experiments and practical projects to discover what works.',
      },
      {
        title: 'Stay curious, stay rigorous',
        body: 'Ask better questions, test assumptions, and be honest about what is built and what is still being explored.',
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
      'Interested in data, machine learning, analytics, or software development? I’m open to internships, collaborations, and thoughtful technical conversations.',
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
