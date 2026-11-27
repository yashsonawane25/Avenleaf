# AVENLEAF — Supabase PostgreSQL & Storage Schema

> **Authorized Project**: `avenleaf.store` (`project_id: qvyjgockwrcaizjxzfar`, Postgres `17.12.0.002`, `ap-southeast-1`)
> **Security Baseline**: RLS enabled on every table in `public`; `(select auth.uid())` scalar subqueries; `TO authenticated` / `TO anon` explicit roles; `WITH (security_invoker = true)` views; integer minor currency units (`paise`) + explicit `currency text default 'INR'` for future multi-currency expansion; zero `user_metadata` authz.

## 1. Identity, RBAC & Customer Tables

- `profiles`: `id uuid PK FK auth.users`, `full_name`, `avatar_url`, `email_verified_at timestamptz`, `marketing_opt_in bool`, `deletion_requested_at timestamptz`, `created_at`, `updated_at`
- `user_roles`: `id bigint PK`, `user_id uuid FK auth.users`, `role app_role ('admin','editor','customer')`, `unique(user_id, role)`
- `role_permissions`: `id bigint PK`, `role app_role`, `permission app_permission`, `unique(role, permission)`
- `custom_access_token_hook(event jsonb)` + `authorize(permission)` (restricted permissions to `supabase_auth_admin` / internal auth checks).

## 2. Catalogue, Versioning & Discovery Tables

- `categories`: `id uuid PK`, `name`, `slug unique`, `description`, `icon_name`, `sort_order int`, `is_active bool` (Initial 8: DevOps, Cloud Computing, Cybersecurity, Programming, AI & Machine Learning, Linux & Networking, Data Engineering, General Education)
- `subcategories`: `id uuid PK`, `category_id uuid FK categories`, `name`, `slug unique`, `sort_order int`
- `authors`: `id uuid PK`, `name`, `slug unique`, `bio`, `website_url`, `avatar_path`
- `books`: `id uuid PK`, `slug unique`, `title`, `subtitle`, `author_id uuid FK authors`, `category_id uuid FK categories`, `subcategory_id uuid NULL FK subcategories`, `short_description`, `full_description`, `learning_outcomes jsonb`, `table_of_contents jsonb`, `difficulty ('beginner','intermediate','advanced','all')`, `page_count int`, `language text default 'English'`, `file_format text default 'PDF'`, `currency text default 'INR'`, `price_minor int >= 0`, `compare_at_minor int NULL`, `cover_image_path`, `gallery_paths jsonb`, `cover_hex`, `spine_hex`, `endpaper_hex`, `base_tilt_deg numeric`, `is_featured_orbit bool`, `orbit_order int`, `license_terms text`, `update_eligible bool`, `seo_title`, `seo_description`, `seo_keywords text[]`, `status ('draft','published','archived')`, `published_at`, `search_tsv tsvector generated`, `created_at`, `updated_at`
- `book_versions`: `id uuid PK`, `book_id uuid FK books`, `version_label text`, `changelog text`, `is_current bool`, `published_at`
- `book_files`: `id uuid PK`, `book_version_id uuid FK book_versions`, `storage_bucket text default 'book-pdfs'`, `storage_path text`, `file_size_bytes bigint`, `sha256_hash text`, `created_at` (**RLS: admin only; zero public/customer direct select**)
- `book_previews`: `id uuid PK`, `book_id uuid FK books`, `storage_path text`, `excerpt_markdown text`, `page_count int`
- `collections` & `collection_items`: Curated groupings (e.g., Starter Kits, Staff Picks)
- `bundles` & `bundle_items`: Multi-book discounted bundles (`price_minor`, `currency`, overlap check support)

## 3. Commerce, Entitlements & Reader Tables

- `carts` & `cart_items`: Persistent server carts (`book_id` XOR `bundle_id`)
- `orders` & `order_items`: `order_number unique`, `user_id`, `status ('pending','paid','test_paid','failed','refunded','cancelled')`, `mode ('live','test')`, `currency default 'INR'`, `subtotal_minor`, `discount_minor`, `tax_minor`, `total_minor`, `coupon_id`, `provider`, `provider_order_id`, `idempotency_key unique`, `paid_at`
- `payments` & `payment_events`: Provider transaction tracking + idempotent `provider_event_id unique` webhook deduplication (`admin` read only)
- `refunds`: Refund amounts, reason, status, linked `order_id` (`admin` read/create)
- `coupons` & `coupon_redemptions`: `code citext unique`, `discount_type ('percent','fixed_minor')`, `discount_value`, `min_order_minor`, `max_uses`, `per_user_limit`, `applicable_book_ids uuid[]`, `applicable_category_ids uuid[]`, `starts_at`, `ends_at`, `is_active`
- `purchase_entitlements`: `id uuid PK`, `user_id`, `book_id`, `order_id NULL`, `source ('purchase','bundle','admin_grant','test_purchase')`, `license_code text unique`, `granted_at`, `revoked_at NULL`, `unique(user_id, book_id)` (**owner SELECT only; server/admin insert/revoke**)
- `wishlists`: `unique(user_id, book_id)`
- `reviews`: Verified buyer reviews (`check` / trigger verifying active `purchase_entitlements`, `status ('pending','published','hidden')`)
- `reading_progress`: `unique(user_id, book_id)`, `current_page`, `total_pages`, `theme ('paper','sepia','night')`, `zoom numeric`, `updated_at`
- `bookmarks` & `reading_notes`: Per-user page bookmarks & annotated notes
- `customer_collections` & `customer_collection_items`: User-organized personal shelves (`user_id = (select auth.uid())`)
- `download_logs`: `user_id`, `book_id`, `book_version_id`, `ip_hash`, `user_agent`, `created_at`
- `roadmaps` & `roadmap_items`: Learning paths linking ordered books/categories
- `certificates`: `user_id`, `book_id` or `roadmap_id`, `certificate_code unique`, `issued_at`

## 4. Publishing, Comms, Settings & Security Audit Tables

- `blog_categories` & `blog_posts` (`slug unique`, `title`, `excerpt`, `content_markdown`, `cover_image_path`, `author_id`, `tags text[]`, `seo_title`, `seo_description`, `status ('draft','published','scheduled','archived')`, `scheduled_for`, `published_at`)
- `newsletter_subscribers` (`email citext unique`, `status`, `preferences jsonb`, `unsubscribe_token uuid unique`)
- `contact_messages` (`name`, `email`, `subject`, `message`, `status ('new','in_progress','resolved')`)
- `email_templates` & `email_delivery_logs` (Gmail OAuth template & delivery tracking without sending while postponed)
- `site_settings` (`key PK`, `value jsonb`, `is_public bool`) & `merchant_policies` (`slug PK`, `title`, `content_markdown`, `version`, `updated_at`)
- `audit_logs` (`actor_id`, `action`, `target_type`, `target_id`, `metadata jsonb`, `created_at`)

## 5. Storage Buckets

| Bucket          | Visibility            | Purpose & Access Control                                                                                                                                               |
| --------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `book-covers`   | Public                | Approved book covers & gallery (`storage.allow_any_operation` read, admin write)                                                                                       |
| `blog-media`    | Public                | Editorial blog imagery (`storage.allow_any_operation` read, admin write)                                                                                               |
| `book-previews` | Public                | Approved sample excerpt PDFs (admin write)                                                                                                                             |
| `book-pdfs`     | **Private (`false`)** | Full master paid PDFs — **zero client `SELECT`**, accessed strictly via server-only secret key after verifying active entitlement + applying `pdf-lib` buyer watermark |
