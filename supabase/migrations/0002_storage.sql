-- Storage buckets for project media and the resume PDF.
-- Public read, authenticated write, with size/type limits.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-media',
  'project-media',
  true,
  52428800, -- 50MB (covers video; images are well under this)
  array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'video/mp4', 'video/webm']
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resume',
  'resume',
  true,
  5242880, -- 5MB
  array['application/pdf']
);

create policy "project media is publicly readable"
  on storage.objects for select
  using (bucket_id = 'project-media');

create policy "project media is writable by authenticated users"
  on storage.objects for all
  using (bucket_id = 'project-media' and auth.role() = 'authenticated')
  with check (bucket_id = 'project-media' and auth.role() = 'authenticated');

create policy "resume is publicly readable"
  on storage.objects for select
  using (bucket_id = 'resume');

create policy "resume is writable by authenticated users"
  on storage.objects for all
  using (bucket_id = 'resume' and auth.role() = 'authenticated')
  with check (bucket_id = 'resume' and auth.role() = 'authenticated');
