-- 0003_commerce_reader_audit.sql
create type public.order_status as enum ('pending', 'paid', 'test_paid', 'failed', 'refunded', 'cancelled');
create type public.coupon_discount_type as enum ('percent', 'fixed_minor');
create type public.entitlement_source as enum ('purchase', 'bundle', 'admin_grant', 'test_purchase');
create type public.reader_theme as enum ('paper', 'sepia', 'night');

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid references public.books (id) on delete cascade,
  bundle_id uuid references public.bundles (id) on delete cascade,
  quantity integer not null default 1 check (quantity = 1),
  created_at timestamptz not null default now(),
  check ((book_id is not null) <> (bundle_id is not null))
);

create unique index idx_cart_items_user_book on public.cart_items (user_id, book_id) where book_id is not null;
create unique index idx_cart_items_user_bundle on public.cart_items (user_id, bundle_id) where bundle_id is not null;

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code extensions.citext not null unique,
  description text,
  discount_type public.coupon_discount_type not null,
  discount_value integer not null check (discount_value > 0),
  min_order_minor integer not null default 0 check (min_order_minor >= 0),
  max_uses integer,
  used_count integer not null default 0,
  per_user_limit integer not null default 1,
  applicable_book_ids uuid[] not null default '{}',
  applicable_category_ids uuid[] not null default '{}',
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references auth.users (id) on delete restrict,
  status public.order_status not null default 'pending',
  mode text not null default 'test' check (mode in ('live', 'test')),
  currency text not null default 'INR',
  subtotal_minor integer not null check (subtotal_minor >= 0),
  discount_minor integer not null default 0 check (discount_minor >= 0),
  tax_minor integer not null default 0 check (tax_minor >= 0),
  total_minor integer not null check (total_minor >= 0),
  coupon_id uuid references public.coupons (id) on delete set null,
  provider text not null default 'test',
  provider_order_id text,
  idempotency_key text not null unique,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_orders_user_created on public.orders (user_id, created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  book_id uuid references public.books (id) on delete set null,
  bundle_id uuid references public.bundles (id) on delete set null,
  title_snapshot text not null,
  unit_price_minor integer not null check (unit_price_minor >= 0),
  quantity integer not null default 1 check (quantity > 0)
);

create index idx_order_items_order_id on public.order_items (order_id);

create table public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  order_id uuid not null references public.orders (id) on delete cascade,
  redeemed_at timestamptz not null default now(),
  unique (coupon_id, order_id)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  provider text not null,
  provider_payment_id text,
  status text not null,
  currency text not null default 'INR',
  amount_minor integer not null check (amount_minor >= 0),
  raw_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.payment_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null unique,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz not null default now()
);

create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete restrict,
  payment_id uuid references public.payments (id) on delete set null,
  amount_minor integer not null check (amount_minor > 0),
  reason text not null,
  status text not null default 'recorded',
  processed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.purchase_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  order_id uuid references public.orders (id) on delete set null,
  source public.entitlement_source not null default 'purchase',
  license_code text not null unique default encode(extensions.gen_random_bytes(8), 'hex'),
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  unique (user_id, book_id)
);

create index idx_entitlements_user_book on public.purchase_entitlements (user_id, book_id);

create table public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, book_id)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  title text,
  body text not null,
  status text not null default 'published' check (status in ('pending', 'published', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, book_id)
);

create table public.reading_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  current_page integer not null default 1 check (current_page >= 1),
  total_pages integer not null default 1 check (total_pages >= 1),
  theme public.reader_theme not null default 'paper',
  zoom numeric(4, 2) not null default 1.20,
  updated_at timestamptz not null default now(),
  unique (user_id, book_id)
);

create table public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  page_number integer not null check (page_number >= 1),
  label text,
  created_at timestamptz not null default now(),
  unique (user_id, book_id, page_number)
);

create table public.reading_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  page_number integer not null default 1 check (page_number >= 1),
  note_text text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customer_collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  description text,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table public.customer_collection_items (
  collection_id uuid not null references public.customer_collections (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (collection_id, book_id)
);

create table public.download_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  book_version_id uuid references public.book_versions (id) on delete set null,
  delivery_type text not null default 'download' check (delivery_type in ('download', 'reader_stream')),
  ip_hash text,
  created_at timestamptz not null default now()
);

create index idx_download_logs_user_created on public.download_logs (user_id, created_at desc);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid references public.books (id) on delete set null,
  roadmap_id uuid references public.roadmaps (id) on delete set null,
  certificate_code text not null unique,
  recipient_name text not null,
  issued_at timestamptz not null default now(),
  check (book_id is not null or roadmap_id is not null)
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email extensions.citext not null unique,
  status text not null default 'subscribed' check (status in ('subscribed', 'unsubscribed')),
  preferences jsonb not null default '{"new_releases": true, "blog_digest": true}'::jsonb,
  unsubscribe_token uuid not null unique default gen_random_uuid(),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email extensions.citext not null,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_progress', 'resolved')),
  created_at timestamptz not null default now()
);

create table public.email_templates (
  key text primary key,
  name text not null,
  subject_template text not null,
  body_markdown text not null,
  updated_at timestamptz not null default now()
);

create table public.email_delivery_logs (
  id uuid primary key default gen_random_uuid(),
  recipient_email extensions.citext not null,
  template_key text references public.email_templates (key) on delete set null,
  subject text not null,
  status text not null default 'test_logged' check (status in ('queued', 'test_logged', 'sent', 'failed')),
  provider text not null default 'test',
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated by default as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index idx_audit_logs_created on public.audit_logs (created_at desc);

-- Analytical views with security_invoker = true
create or replace view public.admin_daily_sales_summary
with (security_invoker = true) as
select
  date_trunc('day', created_at)::date as sale_date,
  mode,
  currency,
  count(*) filter (where status in ('paid', 'test_paid')) as paid_order_count,
  coalesce(sum(total_minor) filter (where status in ('paid', 'test_paid')), 0)::bigint as gross_minor
from public.orders
group by 1, 2, 3
order by 1 desc;

-- Enable RLS on every table
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.coupons enable row level security;
alter table public.coupon_redemptions enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.payment_events enable row level security;
alter table public.refunds enable row level security;
alter table public.purchase_entitlements enable row level security;
alter table public.wishlists enable row level security;
alter table public.reviews enable row level security;
alter table public.reading_progress enable row level security;
alter table public.bookmarks enable row level security;
alter table public.reading_notes enable row level security;
alter table public.customer_collections enable row level security;
alter table public.customer_collection_items enable row level security;
alter table public.download_logs enable row level security;
alter table public.certificates enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;
alter table public.email_templates enable row level security;
alter table public.email_delivery_logs enable row level security;
alter table public.audit_logs enable row level security;

-- Owner & Admin Policies
create policy "Users manage own cart" on public.carts for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own cart_items" on public.cart_items for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Only staff manage coupons" on public.coupons for all to authenticated using ((select private.has_permission('coupons.manage'))) with check ((select private.has_permission('coupons.manage')));
create policy "Users view own redemptions; staff view all" on public.coupon_redemptions for select to authenticated using ((select auth.uid()) = user_id or (select private.has_permission('coupons.manage')));

create policy "Users view own orders; staff view/manage" on public.orders for select to authenticated using ((select auth.uid()) = user_id or (select private.has_permission('orders.manage')));
create policy "Users create pending own orders" on public.orders for insert to authenticated with check ((select auth.uid()) = user_id and status = 'pending');
create policy "Staff update orders" on public.orders for update to authenticated using ((select private.has_permission('orders.manage'))) with check ((select private.has_permission('orders.manage')));

create policy "Users view own order_items; staff view all" on public.order_items for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())) or (select private.has_permission('orders.manage')));
create policy "Users insert own pending order_items" on public.order_items for insert to authenticated with check (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid()) and o.status = 'pending'));

create policy "Staff view payments" on public.payments for select to authenticated using ((select private.has_permission('orders.manage')));
create policy "Staff view payment_events" on public.payment_events for select to authenticated using ((select private.has_permission('orders.manage')));
create policy "Staff manage refunds" on public.refunds for all to authenticated using ((select private.has_permission('orders.manage'))) with check ((select private.has_permission('orders.manage')));

create policy "Users view own entitlements; staff manage" on public.purchase_entitlements for select to authenticated using ((select auth.uid()) = user_id or (select private.has_permission('orders.manage')));
create policy "Staff manage entitlements" on public.purchase_entitlements for all to authenticated using ((select private.has_permission('orders.manage'))) with check ((select private.has_permission('orders.manage')));

create policy "Users manage own wishlists" on public.wishlists for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Public read published reviews" on public.reviews for select to anon, authenticated using (status = 'published' or (select private.has_permission('books.manage')));
create policy "Verified purchasers write reviews" on public.reviews for insert to authenticated with check ((select auth.uid()) = user_id and exists (select 1 from public.purchase_entitlements pe where pe.user_id = (select auth.uid()) and pe.book_id = reviews.book_id and pe.revoked_at is null));
create policy "Authors update own or staff moderate reviews" on public.reviews for update to authenticated using ((select auth.uid()) = user_id or (select private.has_permission('books.manage'))) with check ((select auth.uid()) = user_id or (select private.has_permission('books.manage')));

create policy "Users manage own reading_progress" on public.reading_progress for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own bookmarks" on public.bookmarks for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own reading_notes" on public.reading_notes for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own customer_collections" on public.customer_collections for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own customer_collection_items" on public.customer_collection_items for all to authenticated using (exists (select 1 from public.customer_collections cc where cc.id = collection_id and cc.user_id = (select auth.uid()))) with check (exists (select 1 from public.customer_collections cc where cc.id = collection_id and cc.user_id = (select auth.uid())));

create policy "Users view own download_logs; staff view all" on public.download_logs for select to authenticated using ((select auth.uid()) = user_id or (select private.has_permission('analytics.view')));
create policy "Users view own certificates; staff manage" on public.certificates for select to authenticated using ((select auth.uid()) = user_id or (select private.has_permission('customers.manage')));
create policy "Staff manage certificates" on public.certificates for all to authenticated using ((select private.has_permission('customers.manage'))) with check ((select private.has_permission('customers.manage')));

create policy "Anyone can subscribe newsletter" on public.newsletter_subscribers for insert to anon, authenticated with check (char_length(trim(email::text)) between 5 and 320);
create policy "Staff manage newsletter" on public.newsletter_subscribers for select to authenticated using ((select private.has_permission('emails.manage')));

create policy "Anyone can submit contact_messages" on public.contact_messages for insert to anon, authenticated with check (char_length(trim(subject)) > 0 and char_length(trim(message)) > 0);
create policy "Staff manage contact_messages" on public.contact_messages for all to authenticated using ((select private.has_permission('customers.manage'))) with check ((select private.has_permission('customers.manage')));

create policy "Staff manage email_templates" on public.email_templates for all to authenticated using ((select private.has_permission('emails.manage'))) with check ((select private.has_permission('emails.manage')));
create policy "Staff view email_delivery_logs" on public.email_delivery_logs for select to authenticated using ((select private.has_permission('emails.manage')));
create policy "Staff view audit_logs" on public.audit_logs for select to authenticated using ((select private.has_permission('audit.view')));
create policy "Staff insert audit_logs" on public.audit_logs for insert to authenticated with check ((select private.has_permission('books.manage')) or (select private.has_permission('orders.manage')) or (select private.has_permission('settings.manage')));
