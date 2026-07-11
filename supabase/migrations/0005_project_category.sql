-- Distinguishes hardware/software/hybrid projects. Existing rows
-- default to 'hybrid' since most of the current portfolio genuinely
-- blends both — safe to relabel individual projects afterward.

create type project_category as enum ('hardware', 'software', 'hybrid');

alter table projects
  add column category project_category not null default 'hybrid';
