-- Organization/company logo for experience entries, shown next to the
-- role/organization header on the redesigned Experience card.

alter table experience add column if not exists logo_url text;
