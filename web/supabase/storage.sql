-- Supabase Storage bucket for admin image uploads (src/lib/storage/supabase.ts).
-- Run once in the live project: Supabase dashboard -> SQL Editor. Safe to run again.
-- Not part of local Docker: that database has no storage schema (see compose.yaml).
--
-- Public: anyone can read a file by its URL (the website shows them). Only the server, with the
-- service role key, can upload or delete; no storage.objects policies are needed for that.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  4194304, -- 4 MB, the same limit as /admin/media
  array['image/webp', 'image/avif', 'image/jpeg', 'image/png', 'image/gif', 'image/svg+xml', 'image/x-icon']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
