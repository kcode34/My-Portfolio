# Session Handoff — Judah's Portfolio Website

Read this whole file before doing anything else.

## What this project is

A portfolio site for Judah Cagasan, a fresh BS Computer Engineering graduate
(Southern Leyte State University) targeting embedded systems / IoT /
automation roles. "Engineering Workbench" visual identity — blueprint/CAD
grid motifs, molded-plastic card language, a PCB-trace "Trace Link" hover
signature, precision-instrument stat readouts.

**Stack:** Vite + React + TypeScript + Tailwind v4 + Framer Motion, Supabase
(Postgres + Auth + Storage), TanStack Query, React Hook Form + Zod.
**Not yet deployed** — still local dev only (`npm run dev`, port 5173).
Vercel was the recommended deploy target in the original brief; never
actioned.

## Design tokens (already built, don't relitigate)

- Color: `--color-canvas #F5F3ED`, `--color-ink #131B2E`, `--color-amber
  #E0982E`, `--color-signal #2FA84F`, `--color-plane #3E92CC`,
  `--color-graphite #5B6472`
- Type: Space Grotesk (display/headings), Inter (body), JetBrains Mono
  (data/mono labels, class `.mono`)
- Signature motif: "Trace Link" — PCB-trace-style connection lines, hover
  pulse (see `ProjectCard.tsx`)
- Background motif: `PerspectiveGrid.tsx` — CSS 3D floor+wall grid behind
  the hero, not a flat tiled pattern

## Credentials / environment

`.env` (gitignored, already populated, do not need to re-ask for these):
- `VITE_SUPABASE_URL` — `https://ufkihzunjrhptgmhpxtj.supabase.co`
- `VITE_SUPABASE_ANON_KEY` — publishable key, already set
- `VITE_WEB3FORMS_ACCESS_KEY` — already set, **confirmed working** (contact
  form emails Judah directly, verified live with a real test send)

Admin login: `jcagasan24@gmail.com` (password known only to Judah). Supabase
migrations must be run by Judah in the SQL editor — the assistant has no DDL
access, only the anon/publishable key at runtime.

## Migrations (`supabase/migrations/`)

| File | Status | What it does |
|---|---|---|
| `0001_init.sql` | ✅ run | Core schema: profile, skills, contact_links, projects, project_tags/media/stats, experience, achievements, contact_messages, RLS |
| `0002_storage.sql` | ✅ run | `project-media` and `resume` storage buckets |
| `0003_profile_photo.sql` | ✅ run | `profile.photo_url` |
| `0004_about_skills.sql` | ✅ run | `profile.about_bio`, `profile.institution_logo_url`, `project_skills` join table (skill ↔ project, many-to-many) |
| `0005_project_category.sql` | ✅ run | `project_category` enum (hardware/software/hybrid) + `projects.category` |
| `0006_project_sections.sql` | ✅ run | Custom sections feature (see below): `project_sections` + `project_section_media` tables. Judah confirmed this is live — tested it himself via the admin CMS with a real project (added "Without Cover Yet" / "Driving Unit" sections with images). |
| `0007_experience_extras.sql` | ✅ run | Adds `experience.location` and an `experience_skills` join table (see "Experience redesign" below). Judah confirmed he ran this. |
| `0008_experience_logo.sql` | ✅ run | Adds `experience.logo_url` (organization/company logo, shown next to role/org on the Experience card, added after Judah pointed out the admin form had no logo upload option). Judah ran this himself right after the file was created — confirmed live via a direct column-existence check from the browser console (selecting `logo_url` succeeds; a genuinely fake column name correctly 42703s), so no manual "please run this" step was needed this round. |

## Custom sections feature — built, decision history

The earlier fixed-enum `media_kind` attempt (photo/flowchart/schematic/
mechanical/electrical) was discarded entirely and its uncommitted files
reverted/deleted. In its place: a general **custom sections** model.

Decisions made this session (all confirmed with Judah):
1. **Scope**: medium — Problem/Action/Solution stay fixed as the site's core
   narrative spine; each project can additionally have its own ordered,
   freeform sections appended after Solution. Not limited to documentation
   grouping — also meant for things like "Literature Review," "Bill of
   Materials," "Testing & Results," etc.
2. **Mixed content**: a section can hold an optional text body **and** an
   optional media group at the same time (not strictly one or the other) —
   e.g. one "Vision Pipeline Notes" section with both an explanatory
   paragraph and photos together.
3. **Gallery scope**: the existing hero photo/video gallery on the project
   page stays exactly as-is, untouched and separate from custom sections.
4. **Text format**: plain paragraph text, same as Problem/Action/Solution —
   no rich text/markdown.
5. **Reordering**: simple up/down move buttons backed by an `order_index`
   column — no drag-and-drop library.

### What's built (this session)

- `supabase/migrations/0006_project_sections.sql` — new tables
  `project_sections` (id, project_id FK, label, body, order_index) and
  `project_section_media` (id, section_id FK, media_url, media_type,
  alt_text, order_index), with RLS mirroring the `project_media` pattern.
  **Not yet run in Supabase.**
- `src/types/db.ts` — `ProjectSectionRow`, `ProjectSectionMediaRow`.
- `src/types/project.ts` — `ProjectSection` app type (id, label, body,
  media: GalleryItem[]), `sections: ProjectSection[]` added to
  `ProjectDetailData`.
- `src/lib/queries/projects.ts` — joined select now includes
  `project_sections(*, project_section_media(*))`; `mapRowToDetailData` maps
  and sorts sections/media by `order_index`. New mutations: add/update
  (partial patch)/delete/reorder section, and add/update-alt/delete/reorder
  section media — all mirror the existing gallery mutation shapes and
  invalidate the same query keys.
- `src/pages/admin/ProjectEditor.tsx` — new `SectionsEditor` +
  `SectionEditorCard` components, rendered after the existing
  `GalleryEditor` (only for saved projects, same as gallery). Per section:
  label input (onBlur save), optional text body (onBlur save), nested media
  list with add image/add video/delete/move up/down, section-level
  move up/down/delete. "Add section" button appends a new row.
- `src/pages/ProjectDetail.tsx` — renders `project.sections` after "The
  Solution," continuing the lettered `SectionHeader` sequence (D, E, F…).
  Each section shows its body paragraph (if any) and/or a responsive image
  grid using `ZoomableImage` for images and a plain `<video>` for videos.

`npm run build` passes clean (verified via the build tool, not assumed).
Admin UI reuses established primitives (`Input`/`Textarea`/`Button`,
`FileUploadField`) and mirrors the already-working `GalleryEditor` pattern
exactly, so the mutation flow (upload → insert → invalidate → refetch) is
the same shape as gallery media, just pointed at `project_section_media`.

### Verified live

Judah ran the migration and tested it himself in the admin CMS (real
sections/media on the Smart Coconut Dehusking Machine project). Confirmed
working end to end.

### Gallery follow-on polish (same session, iterative)

Once real media was in place, several rounds of feedback refined the shared
`ProjectMediaGallery.tsx` component (used by both the hero gallery and every
custom section's media group):
- **Hover-zoom lens**: reused as-is from `ZoomableImage.tsx` — no change,
  just now also used inside custom sections (previously custom sections used
  a plain static grid; now they use the same big-image + thumbnail-strip
  gallery as the hero).
- **Video autoplay**: the active video autoplays when selected.
- **Cinema mode**: click the expand icon on a playing video to widen it.
  Went through two iterations — a fixed dark modal overlay (rejected, looked
  wrong) then a same-container ratio change (rejected — overlapped the text
  column). Final version: the **parent grid's own columns change** (`lg:
  grid-cols-2` → `lg:grid-cols-[7fr_3fr]`) via a lifted `cinemaMode`/
  `onCinemaModeChange` prop pair, and the whole row **breaks out** of the
  article's `max-w-6xl` constraint to a wider, viewport-centered container
  (`relative left-1/2 w-screen max-w-[1400px] -translate-x-1/2`) — a real
  YouTube-style theater mode, video left ~70%/text right ~30%, no overlap.
  Auto-exits cinema mode if you switch to an image thumbnail while active
  (bug fix — previously stayed in the wide layout while showing an image).
- **Auto-slideshow**: gallery auto-advances every ~10s, skips the video slot
  entirely in the rotation (images only), pauses while hovering the main
  image (so the zoom lens isn't interrupted) and while cinema mode is open
  or a video is the active item, resumes when the mouse leaves. All verified
  live by directly checking `aria-current` on thumbnail buttons across real
  timed waits, not assumed.

Custom sections now render at **full article width**, below the main
Problem/Action/Solution block, each with its own left(media)/right(text)
column split mirroring the hero layout exactly (`ProjectCustomSection` in
`ProjectDetail.tsx`) — this replaced an earlier version that nested sections
inside the page's narrower text column, which was the root cause of the
overlap/no-zoom-room bug Judah caught.

## Experience redesign — built, migration unrun

Judah wants the Experience section to move from a plain dot-timeline to a
card layout (matching `AboutSection`'s card style) plus three new pieces of
information: **location**, **duration** (start/end dates already existed in
the schema but were never rendered), and **technologies learned**.

Decision made: technologies reuse the existing Skills system via a new
`experience_skills` join table (same pattern as `project_skills` on
projects) rather than a separate freeform tag field — keeps one source of
truth for skill names across the site. Judah explicitly also wanted to be
able to **create a brand-new skill directly from the Experience editor**
(not just link existing ones), which then automatically appears in the
Skills section too — implemented via `useCreateSkillMutation` (now returns
the new row's id) plus a name-match check (if you type a name that already
exists as a skill, case-insensitive, it links the existing one instead of
creating a duplicate).

### What's built (this session)

- `supabase/migrations/0007_experience_extras.sql` — adds
  `experience.location text`, new `experience_skills` join table
  (experience_id, skill_id), RLS: publicly readable (experience has no
  publish gate, unlike projects), authenticated write. **Not yet run.**
- `src/types/db.ts` — `location` added to `ExperienceRow`, new
  `ExperienceSkillRow`.
- `src/types/experience.ts` — `location?` and `skills: Skill[]` added to
  `ExperienceEntry`.
- `src/lib/queries/experience.ts` — joined select now includes
  `experience_skills(skill:skills(*))`; new `useReplaceExperienceSkillsMutation`
  (delete-all-then-reinsert, same pattern as `useReplaceProjectSkillsMutation`).
  `useSaveExperienceMutation` now returns the row id (needed to link skills
  right after creating a new entry).
- `src/lib/queries/profile.ts` — `useCreateSkillMutation` now returns the
  new skill's id (previously void) — existing caller in `ProfileEditor.tsx`
  already ignored the return value, so this is backward compatible.
- `src/pages/admin/ExperienceManager.tsx` — added Location input, and a new
  `ExperienceSkillsPicker` component: checklist of existing skills grouped
  by category (mirrors `ProjectEditor`'s `SkillsChecklist`) plus an inline
  "add a skill not listed above" row (category select + name input) that
  either links an existing same-name skill or creates + links a new one.
- `src/components/ExperienceTimeline.tsx` — fully redesigned from a
  dot-and-border-line list to bordered cards (matching `AboutSection`'s
  visual language, not identical — own layout for role/org header,
  location + formatted duration ("Jun 2025 – Present" style, right-aligned),
  responsibilities bullets, key outcomes paragraph, and skill badges
  (mono, plane-bordered, matching `SkillsSection`'s badge style but
  non-interactive here).

`npm run build` passes clean. Confirmed live via direct Supabase query from
the browser console that the joined select currently 400s (table doesn't
exist yet) — same expected-failure pattern as 0006 before it was run — and
that the rest of the homepage still renders fine with Experience just
hidden (`{experience.length > 0 && <ExperienceTimeline ... />}` guard in
`Home.tsx` already handled this gracefully).

### Organization logo (follow-up in the same session)

Judah tried the new admin form and pointed out there was no way to upload a
company/organization logo (About's institution logo has one; Experience
didn't). Added: `experience.logo_url` column (migration 0008 above), an
`ImageUploadField` in `ExperienceManager.tsx` ("Organization logo", bucket
`project-media`, path prefix `experience`), and rendering on the public card
— logo shown at 48px next to role/org **only when present** (deliberately
no gray "LOGO" placeholder box like About has, since About only ever has
one guaranteed entry but Experience can have many entries that may never
get a logo — a placeholder box on every card would look noisy).

### Not yet verified live end-to-end in the admin UI

Couldn't click through the admin CMS itself this session (no admin login
credentials available to the assistant — entering passwords into any field
is something the assistant will not do regardless of who provides them).
`npm run build` passes clean and all schema/column existence was verified
directly via Supabase queries from the browser console. The experience
table currently has 0 rows (Judah's own current DB state, not something
this session caused). Next real content pass, check:
1. Log into `/admin` → Experience, create an entry.
2. Fill in Location + upload an Organization logo, verify the skills
   checklist shows existing skills.
3. Try adding a brand-new skill name in the "add a skill not listed above"
   row, save, then check it now also appears in the admin Profile → Skills
   list and in the public Skills section.
4. Check the public Experience card shows logo + location + duration +
   skill badges correctly.

## Completed and committed (don't redo)

Roughly in order — full detail is in `git log`:

1. Scaffold, Tailwind v4 token system, Supabase schema/RLS/storage
2. `ProjectCard` with the Trace Link signature hover
3. Public pages (Home, ProjectDetail, 404) + routing
4. Full admin CMS: Supabase Auth login, Profile/Skills/Contact-links CRUD,
   Projects CRUD (tags, stats, gallery, publish toggle), Experience CRUD,
   Achievements CRUD — all live-wired via TanStack Query, local mock content
   deleted once live data replaced it
5. Project detail redesigned to a PDP-style layout: media gallery with
   thumbnail selector + hover-zoom lens (`ZoomableImage.tsx`,
   `ProjectMediaGallery.tsx`), two-column on desktop
6. Purposeful motion pass: hero stagger entrance, trace-line draw-in under
   every `SectionHeader`, scroll-triggered stagger reveals
   (`StaggerReveal.tsx`), count-up stat animation (`AnimatedStatValue.tsx`)
   — all respect `prefers-reduced-motion`
7. Profile photo: upload with hover preview (`ImageUploadField.tsx`),
   real background-removed photo uploaded and live in the hero
8. Hero redesign: `PerspectiveGrid` (CAD floor+wall, replaced flat tiled
   grid), photo scaled up and clipped so the cutout edge bleeds off-frame
   instead of floating exposed, two-line "Hi there, / I'm Judah Cagasan"
   greeting (corrected from an inaccurate "Embedded Systems Engineer" title
   claim — he's a fresh grad, not a working engineer), two CTAs with
   hover-lift, fixed min-height section so it never straddles the scroll
   boundary awkwardly
9. About split from Skills: `AboutSection.tsx` (logo + degree + history
   paragraph) and `SkillsSection.tsx` (own nav entry, own section) —
   skills linked to the project(s) that taught them via `project_skills`,
   clickable skills open a `Modal.tsx` listing linked projects
10. Contact section: monochrome brand-icon links (`SocialIcons.tsx`)
    instead of plain text, fixed a real bug where the email link had no
    `mailto:` prefix, contact form now actually saves to
    `contact_messages` **and** emails Judah via Web3Forms (verified live)
11. Project category (hardware/software/hybrid): "New project" opens a
    `Modal` asking which category before landing in the editor, color-coded
    badge on cards/detail/admin list, filter tabs on the public Projects
    section (`projectCategory.ts` centralizes labels/colors)
12. Custom sections feature — schema, types, queries, admin UI, public
    rendering; migration run and confirmed live by Judah. Gallery follow-on
    polish: hover-zoom reused in custom sections, video autoplay, YouTube-
    style cinema mode (breakout layout, 70/30 split), 10s auto-slideshow
    that skips video and pauses on hover.
13. Experience redesign (see above) — location + duration + skills-link
    (with inline create-new-skill) built; migration written but unrun; card
    layout replacing the old dot-timeline.

## Known outstanding TODOs (flagged, not done)

- **Run `0007_experience_extras.sql`** in the Supabase SQL editor — the
  Experience section on the live site is currently blank because of this.
- **Institution logo** (SLSU) not uploaded — About card shows a "LOGO"
  placeholder box. Needs a real file from Judah.
- **`about_bio`** currently holds a draft paragraph the assistant wrote to
  prove the field works ("I got into embedded systems almost by
  accident...") — Judah may want to rewrite this himself.
- Judah has been editing real content directly through the CMS between
  sessions (e.g. renamed RAGNAR to "RAGNAR: Autonomous Sumo Robot", changed
  the dehusking machine's stat to "212/hr Dehusking Rate") — **the live
  Supabase DB is the source of truth, ahead of anything in git or memory.**
  Don't assume stale content values from earlier in any conversation.
- Site has never been deployed to production.
- Real contact links are live: email `jcagasan24@gmail.com`, LinkedIn
  `linkedin.com/in/judah-cagasan/`, GitHub `github.com/kcode34`. Resume PDF
  already uploaded.

## Where things live (quick orientation)

- `src/types/db.ts` — snake_case row types matching Supabase exactly
- `src/types/{profile,project,experience,achievement}.ts` — camelCase
  app-level types
- `src/lib/queries/*.ts` — TanStack Query hooks per entity; public
  (published-only) and admin (all rows) variants side by side; tags/stats/
  skills use a delete-all-then-reinsert "replace" mutation pattern, while
  gallery media and custom sections use live insert/update/delete per row
  (since media is FK'd and uploaded directly to storage, not bulk-replaced)
- `src/lib/supabase.ts` — client; throws at import time if env vars missing
- `src/components/admin/` — shared admin primitives (`AdminUI.tsx`,
  `FileUploadField.tsx`, `ImageUploadField.tsx` with hover preview,
  `TagInput.tsx`)
- `src/pages/admin/` — one page per entity
- `src/lib/auth.tsx` + `src/components/ProtectedRoute.tsx` — Supabase Auth
- `src/pages/Home.tsx` — assembles Hero → AboutSection → SkillsSection →
  ProjectsSection → ExperienceTimeline → AchievementsList → ContactSection
- `src/components/Modal.tsx` — reusable, used by skill-project popup and
  the new-project category picker

## First things to do in the new session

1. Check whether Judah has run `0007_experience_extras.sql` yet — if not,
   the Experience section will be blank on the live site; that's expected
   and not a regression.
2. `npm run build` should already pass clean (verified before this handoff
   was written) — if it doesn't, something changed since. Don't assume;
   check.
3. If Judah has tried the new Experience admin UI (Location field, skills
   picker with inline create), ask how it went before making further
   changes.
