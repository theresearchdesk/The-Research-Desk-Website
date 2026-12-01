-- ════════════════════════════════════════════════════════════════════════════
-- Storage: one public-read bucket for website media (screenshots, covers, OG).
-- Uploads/deletes restricted to content editors. 10 MB cap, images + PDF only.
-- ════════════════════════════════════════════════════════════════════════════

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 10485760,
  array['image/png','image/jpeg','image/webp','image/avif','image/gif','image/svg+xml','application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "media public read" on storage.objects
  for select using (bucket_id = 'media');

create policy "media editors insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.can_edit_content());

create policy "media editors update" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.can_edit_content());

create policy "media editors delete" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.can_edit_content());
