# My Portfolio

This is my personal portfolio site. I built it to show off the embedded
systems, IoT, and automation projects I've worked on as a fresh Computer
Engineering grad from Southern Leyte State University, and to have a place
online that's actually mine instead of a template.

It's a React site backed by Supabase, with a full admin panel behind the
scenes so I can add projects, update my work experience, and manage
everything myself after the fact without touching code.

## What it's built with

- React + Vite + TypeScript for the frontend
- Tailwind for styling, Framer Motion for the little animations
- Supabase for the database, login, and file storage (photos/videos)
- Deployed on Vercel

## Running it on my machine

```bash
npm install
npm run dev
```

That starts it at `http://localhost:5173`. It needs a `.env` file with my
own Supabase project keys and a Web3Forms key (for the contact form) — see
`.env.example` for the exact variable names.

## How it's organized

- `src/pages/` — the actual pages: home, a project's detail page, and the
  admin panel (`src/pages/admin/`), which is locked behind login
- `src/components/` — the reusable pieces: the hero, each homepage section,
  the project photo/video gallery, animation wrappers
- `src/lib/queries/` — everything that talks to Supabase, split by what
  it's fetching (projects, experience, profile, etc.)
- `supabase/migrations/` — every database change I've made, in order

## Notes to future me

- The database is shared between local dev and the live site — there's no
  separate "test" database, so I'm always looking at real data.
- Whenever I add a migration file, I still have to go run it by hand in the
  Supabase SQL editor — it doesn't happen automatically.
- `vercel.json` makes sure refreshing a page like `/projects/some-project`
  actually works instead of 404ing, since this is a single-page app.
