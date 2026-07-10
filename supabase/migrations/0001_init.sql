-- Portfolio CMS schema: profile, projects (Problem/Action/Solution),
-- experience, achievements, contact. Public read for published content,
-- authenticated (admin) write only.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- profile (singleton)
-- ---------------------------------------------------------------------
create table profile (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text not null,
  bio text not null default '',
  education_institution text not null default '',
  education_degree text not null default '',
  resume_pdf_url text,
  updated_at timestamptz not null default now()
);

alter table profile enable row level security;

create policy "profile is publicly readable"
  on profile for select
  using (true);

create policy "profile is writable by authenticated users"
  on profile for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------
-- skills
-- ---------------------------------------------------------------------
create type skill_category as enum ('hardware', 'software', 'tools');

create table skills (
  id uuid primary key default gen_random_uuid(),
  category skill_category not null,
  name text not null,
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

alter table skills enable row level security;

create policy "skills are publicly readable"
  on skills for select
  using (true);

create policy "skills are writable by authenticated users"
  on skills for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------
-- contact_links
-- ---------------------------------------------------------------------
create type contact_link_type as enum ('email', 'linkedin', 'github');

create table contact_links (
  id uuid primary key default gen_random_uuid(),
  type contact_link_type not null,
  label text not null,
  url text not null default '',
  is_pending boolean not null default true,
  created_at timestamptz not null default now()
);

alter table contact_links enable row level security;

create policy "contact links are publicly readable"
  on contact_links for select
  using (true);

create policy "contact links are writable by authenticated users"
  on contact_links for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------
-- projects
-- ---------------------------------------------------------------------
create table projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null,
  hero_media_url text,
  hero_media_type text check (hero_media_type in ('image', 'video')),
  problem text not null default '',
  action text not null default '',
  action_tech_stack text[] not null default '{}',
  solution text not null default '',
  award_title text,
  award_body text,
  og_image_url text,
  is_published boolean not null default false,
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table projects enable row level security;

create policy "published projects are publicly readable"
  on projects for select
  using (is_published = true or auth.role() = 'authenticated');

create policy "projects are writable by authenticated users"
  on projects for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------
-- project_tags
-- ---------------------------------------------------------------------
create table project_tags (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  tag text not null
);

alter table project_tags enable row level security;

create policy "project tags follow parent project visibility"
  on project_tags for select
  using (
    exists (
      select 1 from projects
      where projects.id = project_tags.project_id
        and (projects.is_published = true or auth.role() = 'authenticated')
    )
  );

create policy "project tags are writable by authenticated users"
  on project_tags for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------
-- project_media (gallery)
-- ---------------------------------------------------------------------
create table project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  media_url text not null,
  media_type text not null check (media_type in ('image', 'video')),
  alt_text text not null default '',
  order_index integer not null default 0
);

alter table project_media enable row level security;

create policy "project media follows parent project visibility"
  on project_media for select
  using (
    exists (
      select 1 from projects
      where projects.id = project_media.project_id
        and (projects.is_published = true or auth.role() = 'authenticated')
    )
  );

create policy "project media is writable by authenticated users"
  on project_media for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------
-- project_stats (measurement readouts — left empty when no real data)
-- ---------------------------------------------------------------------
create table project_stats (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  label text not null,
  value text not null,
  unit text,
  order_index integer not null default 0
);

alter table project_stats enable row level security;

create policy "project stats follow parent project visibility"
  on project_stats for select
  using (
    exists (
      select 1 from projects
      where projects.id = project_stats.project_id
        and (projects.is_published = true or auth.role() = 'authenticated')
    )
  );

create policy "project stats are writable by authenticated users"
  on project_stats for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------
-- experience
-- ---------------------------------------------------------------------
create table experience (
  id uuid primary key default gen_random_uuid(),
  organization text not null,
  role text not null,
  start_date date,
  end_date date,
  responsibilities text[] not null default '{}',
  key_outcomes text not null default '',
  is_pending boolean not null default false,
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

alter table experience enable row level security;

create policy "experience is publicly readable"
  on experience for select
  using (true);

create policy "experience is writable by authenticated users"
  on experience for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------
-- achievements
-- ---------------------------------------------------------------------
create table achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuing_body text not null,
  date date,
  description text not null default '',
  linked_project_id uuid references projects(id) on delete set null,
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

alter table achievements enable row level security;

create policy "achievements are publicly readable"
  on achievements for select
  using (true);

create policy "achievements are writable by authenticated users"
  on achievements for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------
-- contact_messages (public contact form submissions)
-- ---------------------------------------------------------------------
create table contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table contact_messages enable row level security;

create policy "anyone can submit a contact message"
  on contact_messages for insert
  with check (true);

create policy "only authenticated users can read contact messages"
  on contact_messages for select
  using (auth.role() = 'authenticated');
