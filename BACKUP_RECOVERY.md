# AVENLEAF — Backup & Disaster Recovery Plan

## 1. Recovery Objectives & Assets

- **Authoritative State**: Supabase PostgreSQL (`auth.users`, RBAC, catalog, `orders`, `purchase_entitlements`, `reading_progress`, `bookmarks`, `reading_notes`, `audit_logs`) and Supabase Storage (`book-covers`, `blog-media`, `book-previews`, private `book-pdfs`).
- **Application Layer**: Stateless Next.js 16 runtime deployable from Git (`main`) with deterministic dependencies pinned in `package-lock.json`.

## 2. Database Backup & Migration Replay Strategy

- **Development Project (`qvyjgockwrcaizjxzfar`)**: Schema and starter seed are fully reproducible from versioned SQL files `supabase/migrations/0001_*` through `0007_*`.
- **Production Hardening Requirement**: Enable automated daily snapshots and Point-in-Time Recovery (PITR) on the target production Supabase instance before activating live commerce (`AVENLEAF_SALES_ENABLED=true`).
- Never apply ad-hoc SQL changes directly in production dashboards without committing a forward migration under `supabase/migrations/` and checking `supabase_mcp` security advisors (`0` lints expected).

## 3. Private Storage & Watermarked File Protection

- Master book PDFs sit exclusively in the non-public `book-pdfs` storage bucket guarded by `books.manage` RLS (`0004_storage_buckets.sql`).
- Mirror master PDFs and cover SVG/raster sources in encrypted off-site owner archives before uploading to Supabase Storage.
- Public PWA caching (`public/sw.js`) caches only the offline fallback shell (`/offline`, `/manifest.webmanifest`) and explicitly skips `/api/`, `/admin`, `/reader`, and `/library` so licensed PDF payloads remain ephemeral and server-mediated.

## 4. Incident & Ledger Recovery Runbook

1. **Suspected Staff Credential Compromise**: Revoke the affected session in Supabase Auth, remove or downgrade `public.user_roles`, review `public.audit_logs` by `actor_id` and timestamp, and rotate `SUPABASE_SECRET_KEY` and any active adapter secrets.
2. **Payment / Entitlement Discrepancy**: Inspect `orders` (`idempotency_key`), `payment_events` (`provider_event_id`), and `purchase_entitlements`. Because checkout and webhook handlers store idempotency keys, replayed events remain safe and single-grant.
3. **Emergency Storefront Halt**: Keep `AVENLEAF_SALES_ENABLED=false` (or switch back in runtime environment) to immediately freeze paid checkout while preserving read access for existing licensed library holders.
