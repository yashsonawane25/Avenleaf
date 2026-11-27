-- 0002_catalogue_publishing.sql
create type public.publish_status as enum ('draft', 'published', 'archived');
create type public.post_status as enum ('draft', 'published', 'scheduled', 'archived');
create type public.difficulty_level as enum ('beginner', 'intermediate', 'advanced', 'all');

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  icon_name text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_subcategories_category_id on public.subcategories (category_id);

create table public.authors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  bio text,
  role_title text,
  website_url text,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  author_id uuid references public.authors (id) on delete set null,
  category_id uuid references public.categories (id) on delete set null,
  subcategory_id uuid references public.subcategories (id) on delete set null,
  short_description text not null,
  full_description text not null,
  learning_outcomes jsonb not null default '[]'::jsonb,
  table_of_contents jsonb not null default '[]'::jsonb,
  difficulty public.difficulty_level not null default 'all',
  page_count integer not null default 120 check (page_count > 0),
  language text not null default 'English',
  file_format text not null default 'PDF',
  isbn text,
  currency text not null default 'INR',
  price_minor integer not null check (price_minor >= 0),
  compare_at_minor integer check (compare_at_minor is null or compare_at_minor >= price_minor),
  cover_image_path text,
  gallery_paths jsonb not null default '[]'::jsonb,
  cover_hex text not null default '#0B3D25',
  spine_hex text not null default '#082E1C',
  endpaper_hex text not null default '#DDE8D5',
  base_tilt_deg numeric(5, 2) not null default 0,
  is_featured_orbit boolean not null default false,
  orbit_order integer not null default 99,
  is_new_release boolean not null default false,
  license_terms text not null default 'Single-user personal digital license. Non-transferable.',
  update_eligible boolean not null default true,
  seo_title text,
  seo_description text,
  seo_keywords text[] not null default '{}',
  status public.publish_status not null default 'draft',
  published_at timestamptz,
  search_tsv tsvector,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_books_status_orbit on public.books (status, is_featured_orbit, orbit_order);
create index idx_books_category_status on public.books (category_id, status);
create index idx_books_search_tsv on public.books using gin (search_tsv);

create or replace function private.update_books_search_tsv()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  author_nm text;
  category_nm text;
begin
  select name into author_nm from public.authors where id = new.author_id;
  select name into category_nm from public.categories where id = new.category_id;

  new.search_tsv := to_tsvector(
    'english',
    extensions.unaccent(
      coalesce(new.title, '') || ' ' ||
      coalesce(new.subtitle, '') || ' ' ||
      coalesce(new.short_description, '') || ' ' ||
      coalesce(author_nm, '') || ' ' ||
      coalesce(category_nm, '') || ' ' ||
      array_to_string(coalesce(new.seo_keywords, '{}'), ' ')
    )
  );
  return new;
end;
$$;

create trigger trg_books_search_tsv
  before insert or update on public.books
  for each row execute function private.update_books_search_tsv();

create trigger trg_books_updated_at
  before update on public.books
  for each row execute function private.touch_updated_at();

create table public.book_versions (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books (id) on delete cascade,
  version_label text not null,
  changelog text,
  is_current boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index idx_book_versions_book_id on public.book_versions (book_id, is_current);

-- Strictly admin/server readable (holds private PDF storage path)
create table public.book_files (
  id uuid primary key default gen_random_uuid(),
  book_version_id uuid not null references public.book_versions (id) on delete cascade,
  storage_bucket text not null default 'book-pdfs',
  storage_path text not null,
  file_size_bytes bigint not null default 0,
  sha256_hash text,
  created_at timestamptz not null default now()
);

create index idx_book_files_version_id on public.book_files (book_version_id);

create table public.book_previews (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null unique references public.books (id) on delete cascade,
  storage_path text,
  excerpt_markdown text,
  page_count integer not null default 12,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  cover_image_path text,
  sort_order integer not null default 0,
  status public.publish_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.collection_items (
  collection_id uuid not null references public.collections (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  sort_order integer not null default 0,
  primary key (collection_id, book_id)
);

create table public.bundles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  subtitle text,
  description text not null,
  currency text not null default 'INR',
  price_minor integer not null check (price_minor >= 0),
  compare_at_minor integer,
  cover_image_path text,
  is_featured boolean not null default false,
  status public.publish_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.bundle_items (
  bundle_id uuid not null references public.bundles (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  sort_order integer not null default 0,
  primary key (bundle_id, book_id)
);

create table public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null,
  difficulty public.difficulty_level not null default 'all',
  estimated_hours integer not null default 20,
  cover_image_path text,
  status public.publish_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.roadmap_items (
  id uuid primary key default gen_random_uuid(),
  roadmap_id uuid not null references public.roadmaps (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  step_order integer not null default 1,
  milestone_note text,
  unique (roadmap_id, book_id)
);

create table public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  content_markdown text not null,
  cover_image_path text,
  category_id uuid references public.blog_categories (id) on delete set null,
  author_id uuid references public.profiles (id) on delete set null,
  tags text[] not null default '{}',
  reading_time_minutes integer not null default 5,
  seo_title text,
  seo_description text,
  status public.post_status not null default 'draft',
  scheduled_for timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_blog_posts_status_pub on public.blog_posts (status, published_at desc);

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  is_public boolean not null default false,
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.merchant_policies (
  slug text primary key,
  title text not null,
  content_markdown text not null,
  version text not null default '1.0',
  is_published boolean not null default true,
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Enable RLS across all tables
alter table public.categories enable row level security;
alter table public.subcategories enable row level security;
alter table public.authors enable row level security;
alter table public.books enable row level security;
alter table public.book_versions enable row level security;
alter table public.book_files enable row level security;
alter table public.book_previews enable row level security;
alter table public.collections enable row level security;
alter table public.collection_items enable row level security;
alter table public.bundles enable row level security;
alter table public.bundle_items enable row level security;
alter table public.roadmaps enable row level security;
alter table public.roadmap_items enable row level security;
alter table public.blog_categories enable row level security;
alter table public.blog_posts enable row level security;
alter table public.site_settings enable row level security;
alter table public.merchant_policies enable row level security;

-- Public read policies (published/active only) & Staff manage policies
create policy "Public read active categories" on public.categories for select to anon, authenticated using (is_active = true or (select private.has_permission('categories.manage')));
create policy "Staff manage categories" on public.categories for all to authenticated using ((select private.has_permission('categories.manage'))) with check ((select private.has_permission('categories.manage')));

create policy "Public read active subcategories" on public.subcategories for select to anon, authenticated using (is_active = true or (select private.has_permission('categories.manage')));
create policy "Staff manage subcategories" on public.subcategories for all to authenticated using ((select private.has_permission('categories.manage'))) with check ((select private.has_permission('categories.manage')));

create policy "Public read authors" on public.authors for select to anon, authenticated using (true);
create policy "Staff manage authors" on public.authors for all to authenticated using ((select private.has_permission('books.manage'))) with check ((select private.has_permission('books.manage')));

create policy "Public read published books" on public.books for select to anon, authenticated using (status = 'published' or (select private.has_permission('books.manage')));
create policy "Staff manage books" on public.books for all to authenticated using ((select private.has_permission('books.manage'))) with check ((select private.has_permission('books.manage')));

create policy "Public read versions of published books" on public.book_versions for select to anon, authenticated using (exists (select 1 from public.books b where b.id = book_id and b.status = 'published') or (select private.has_permission('books.manage')));
create policy "Staff manage book_versions" on public.book_versions for all to authenticated using ((select private.has_permission('books.manage'))) with check ((select private.has_permission('books.manage')));

create policy "Only staff access book_files metadata" on public.book_files for all to authenticated using ((select private.has_permission('books.manage'))) with check ((select private.has_permission('books.manage')));

create policy "Public read previews of published books" on public.book_previews for select to anon, authenticated using (exists (select 1 from public.books b where b.id = book_id and b.status = 'published') or (select private.has_permission('books.manage')));
create policy "Staff manage book_previews" on public.book_previews for all to authenticated using ((select private.has_permission('books.manage'))) with check ((select private.has_permission('books.manage')));

create policy "Public read published collections" on public.collections for select to anon, authenticated using (status = 'published' or (select private.has_permission('categories.manage')));
create policy "Staff manage collections" on public.collections for all to authenticated using ((select private.has_permission('categories.manage'))) with check ((select private.has_permission('categories.manage')));

create policy "Public read collection_items" on public.collection_items for select to anon, authenticated using (exists (select 1 from public.collections c where c.id = collection_id and c.status = 'published') or (select private.has_permission('categories.manage')));
create policy "Staff manage collection_items" on public.collection_items for all to authenticated using ((select private.has_permission('categories.manage'))) with check ((select private.has_permission('categories.manage')));

create policy "Public read published bundles" on public.bundles for select to anon, authenticated using (status = 'published' or (select private.has_permission('books.manage')));
create policy "Staff manage bundles" on public.bundles for all to authenticated using ((select private.has_permission('books.manage'))) with check ((select private.has_permission('books.manage')));

create policy "Public read bundle_items" on public.bundle_items for select to anon, authenticated using (exists (select 1 from public.bundles b where b.id = bundle_id and b.status = 'published') or (select private.has_permission('books.manage')));
create policy "Staff manage bundle_items" on public.bundle_items for all to authenticated using ((select private.has_permission('books.manage'))) with check ((select private.has_permission('books.manage')));

create policy "Public read published roadmaps" on public.roadmaps for select to anon, authenticated using (status = 'published' or (select private.has_permission('content.manage')));
create policy "Staff manage roadmaps" on public.roadmaps for all to authenticated using ((select private.has_permission('content.manage'))) with check ((select private.has_permission('content.manage')));

create policy "Public read roadmap_items" on public.roadmap_items for select to anon, authenticated using (exists (select 1 from public.roadmaps r where r.id = roadmap_id and r.status = 'published') or (select private.has_permission('content.manage')));
create policy "Staff manage roadmap_items" on public.roadmap_items for all to authenticated using ((select private.has_permission('content.manage'))) with check ((select private.has_permission('content.manage')));

create policy "Public read blog_categories" on public.blog_categories for select to anon, authenticated using (true);
create policy "Staff manage blog_categories" on public.blog_categories for all to authenticated using ((select private.has_permission('blog.manage'))) with check ((select private.has_permission('blog.manage')));

create policy "Public read published blog_posts" on public.blog_posts for select to anon, authenticated using ((status = 'published' and (published_at is null or published_at <= now())) or (select private.has_permission('blog.manage')));
create policy "Staff manage blog_posts" on public.blog_posts for all to authenticated using ((select private.has_permission('blog.manage'))) with check ((select private.has_permission('blog.manage')));

create policy "Public read public site_settings" on public.site_settings for select to anon, authenticated using (is_public = true or (select private.has_permission('content.manage')));
create policy "Staff manage site_settings" on public.site_settings for all to authenticated using ((select private.has_permission('content.manage'))) with check ((select private.has_permission('content.manage')));

create policy "Public read published merchant_policies" on public.merchant_policies for select to anon, authenticated using (is_published = true or (select private.has_permission('settings.manage')));
create policy "Staff manage merchant_policies" on public.merchant_policies for all to authenticated using ((select private.has_permission('settings.manage'))) with check ((select private.has_permission('settings.manage')));
