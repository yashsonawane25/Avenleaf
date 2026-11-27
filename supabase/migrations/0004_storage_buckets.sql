-- 0004_storage_buckets.sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('book-covers', 'book-covers', true, 10485760, array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']),
  ('blog-media', 'blog-media', true, 10485760, array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']),
  ('book-previews', 'book-previews', true, 26214400, array['application/pdf']),
  ('book-pdfs', 'book-pdfs', false, 262144000, array['application/pdf'])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public media buckets: allow reading individual objects cleanly without anonymous directory listing
create policy "Public read book-covers objects"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'book-covers');

create policy "Public read blog-media objects"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'blog-media');

create policy "Public read book-previews objects"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'book-previews');

-- Staff storage write policies
create policy "Staff manage public media buckets"
  on storage.objects for all to authenticated
  using (
    bucket_id in ('book-covers', 'blog-media', 'book-previews')
    and (
      (select private.has_permission('books.manage'))
      or (select private.has_permission('blog.manage'))
    )
  )
  with check (
    bucket_id in ('book-covers', 'blog-media', 'book-previews')
    and (
      (select private.has_permission('books.manage'))
      or (select private.has_permission('blog.manage'))
    )
  );

-- Private book-pdfs bucket: ONLY admin/books.manage can upload/manage; ZERO anon/customer select!
-- Customer PDF access is mediated exclusively by server-side entitlement verification + pdf-lib watermarking.
create policy "Staff upload and manage private book-pdfs"
  on storage.objects for all to authenticated
  using (bucket_id = 'book-pdfs' and (select private.has_permission('books.manage')))
  with check (bucket_id = 'book-pdfs' and (select private.has_permission('books.manage')));
