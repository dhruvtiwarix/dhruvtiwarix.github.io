import { defineConfig } from 'astro/config';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://dhruvtiwarix.github.io',
  output: 'static',
  compressHTML: true,
  // Hide the floating Astro dev toolbar in `npm run dev` (same as
  // `astro preferences disable devToolbar`, but kept in the repo).
  devToolbar: { enabled: false },
});
