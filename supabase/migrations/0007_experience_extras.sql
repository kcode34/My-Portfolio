-- Adds location to experience entries and links them to the Skills
-- section (same pattern as project_skills), so a technology you list
-- under an internship shows up consistently everywhere else that skill
-- appears instead of living as a separate free-text field.

alter table experience add column if not exists location text not null default '';

create table experience_skills (
  experience_id uuid not null references experience(id) on delete cascade,
  skill_id uuid not null references skills(id) on delete cascade,
  primary key (experience_id, skill_id)
);

alter table experience_skills enable row level security;

create policy "experience skills are publicly readable"
  on experience_skills for select
  using (true);

create policy "experience skills are writable by authenticated users"
  on experience_skills for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
