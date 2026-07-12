-- Custom project sections: freeform, user-defined blocks appended after
-- Problem/Action/Solution. Each section has a freeform label, an optional
-- text body, and an optional ordered group of media — either or both can
-- be present, so one section can hold prose and images/video together
-- (e.g. "Vision Pipeline Notes" with both an explanation and photos).
-- Replaces the earlier fixed-enum media_kind approach, which was never run.

create table project_sections (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  label text not null,
  body text not null default '',
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

alter table project_sections enable row level security;

create policy "project sections follow parent project visibility"
  on project_sections for select
  using (
    exists (
      select 1 from projects
      where projects.id = project_sections.project_id
        and (projects.is_published = true or auth.role() = 'authenticated')
    )
  );

create policy "project sections are writable by authenticated users"
  on project_sections for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------
-- project_section_media (media belonging to a custom section)
-- ---------------------------------------------------------------------
create table project_section_media (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references project_sections(id) on delete cascade,
  media_url text not null,
  media_type text not null check (media_type in ('image', 'video')),
  alt_text text not null default '',
  order_index integer not null default 0
);

alter table project_section_media enable row level security;

create policy "section media follows parent section's project visibility"
  on project_section_media for select
  using (
    exists (
      select 1 from project_sections
      join projects on projects.id = project_sections.project_id
      where project_sections.id = project_section_media.section_id
        and (projects.is_published = true or auth.role() = 'authenticated')
    )
  );

create policy "section media is writable by authenticated users"
  on project_section_media for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
