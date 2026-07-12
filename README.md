# Judah Cagasan — Portfolio

Portfolio site for Judah Cagasan, a BS Computer Engineering graduate
(Southern Leyte State University) focused on embedded systems, IoT, and
automation. Built around an "Engineering Workbench" visual identity —
blueprint/CAD grid motifs, a PCB-trace hover signature, and
precision-instrument stat readouts.

## Stack

- [Vite](https://vite.dev/) + React + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/) + [Framer Motion](https://motion.dev/)
- [Supabase](https://supabase.com/) (Postgres, Auth, Storage)
- [TanStack Query](https://tanstack.com/query) for data fetching/caching
- React Hook Form + Zod for form validation

## Structure

- `src/pages/` — public pages (Home, ProjectDetail, 404) and the admin CMS
  (`src/pages/admin/`), gated behind Supabase Auth
- `src/components/` — shared UI (hero, sections, project gallery, motion
  primitives)
- `src/lib/queries/` — TanStack Query hooks per entity, public
  (published-only) and admin (all rows) variants
- `src/types/` — snake_case DB row types (`db.ts`) and camelCase app-level
  types used by components
- `supabase/migrations/` — SQL migrations, run manually in the Supabase SQL
  editor (see below)

## Local development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
```

Requires a `.env` file (gitignored) with:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_WEB3FORMS_ACCESS_KEY=
```

## Database

Content (profile, projects, experience, achievements, skills, contact
messages) lives in Supabase and is shared between local dev and production
— there's no separate "prod" database. Migrations in
`supabase/migrations/` must be run manually in the Supabase SQL editor, in
order, before the corresponding app features will work.

## Deployment

Deployed on [Vercel](https://vercel.com/). `vercel.json` adds a rewrite so
client-side routes (e.g. `/projects/:slug`, `/admin`) resolve correctly on
direct load/refresh. Environment variables above must be set in the Vercel
project settings, since `.env` is not committed.
