# Aman Patel — Portfolio (Next.js)

A Next.js (App Router) version of the portfolio site, built from the resume/changelog concept.

## Getting started

1. Unzip this folder onto your desktop (or wherever you keep projects).
2. Open a terminal in the folder and install dependencies:

   ```
   npm install
   ```

3. Run the dev server:

   ```
   npm run dev
   ```

4. Open http://localhost:3000

## Build for production

```
npm run build
npm run start
```

## Project structure

```
app/
  layout.js     — root layout, fonts (Space Grotesk + IBM Plex Mono), metadata
  page.js       — the whole page (client component: typing animation + scroll reveal)
  globals.css   — all styling (design tokens as CSS variables at the top)
```

## Notes

- All content (experience, skills, education, contact) lives directly in `app/page.js` — edit the JSX there to update anything.
- Colors, spacing, and fonts are controlled by CSS variables at the top of `app/globals.css` (`:root { --bg, --accent, ... }`).
- Respects `prefers-reduced-motion` — animations are disabled automatically for users who have that OS setting on.
