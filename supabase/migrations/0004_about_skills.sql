-- Splits Education/About from Skills: adds a short background story
-- and an institution logo to profile, and links skills to the
-- project(s) that taught them.

alter table profile add column if not exists about_bio text;
alter table profile add column if not exists institution_logo_url text;

create table project_skills (
  project_id uuid not null references projects(id) on delete cascade,
  skill_id uuid not null references skills(id) on delete cascade,
  primary key (project_id, skill_id)
);

alter table project_skills enable row level security;

create policy "project skills follow parent project visibility"
  on project_skills for select
  using (
    exists (
      select 1 from projects
      where projects.id = project_skills.project_id
        and (projects.is_published = true or auth.role() = 'authenticated')
    )
  );

create policy "project skills are writable by authenticated users"
  on project_skills for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
