# AVENLEAF — Deployment & Operations Runbook

## 1. Environment Configuration

Copy `.env.example` to `.env.local` and configure the active development project credentials:

- Public runtime: `NODE_ENV`, `NEXT_PUBLIC_APP_URL`
- Supabase client (`sb_publishable_*`): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_PROJECT_REF`
- Server-only privileged access (never prefix with `NEXT_PUBLIC_`): `SUPABASE_SECRET_KEY`
- Safe commerce & email adapters (must remain in sandbox mode until owner go-live sign-off): `AVENLEAF_SALES_ENABLED=false`, `AVENLEAF_PAYMENT_ADAPTER=test`, `AVENLEAF_EMAIL_ADAPTER=test`
- Deferred live credentials (`RAZORPAY_*`, `GMAIL_*`, `SENTRY_DSN`): leave unset in development until launch approval.

## 2. Database & Storage Provisioning (`qvyjgockwrcaizjxzfar`)

Apply the SQL migrations under `supabase/migrations/` in exact numeric sequence:

1. `0001_identity_rbac.sql` — Schemas (`extensions`, `private`), roles (`admin`, `editor`, `customer`), `role_permissions`, `profiles`, auth sync trigger, `custom_access_token_hook`.
2. `0002_catalogue_publishing.sql` — Normalized catalog tables, full-text `search_tsv` trigger, blog CMS tables, `site_settings`, `merchant_policies`, RLS policies.
3. `0003_commerce_reader_audit.sql` — Carts, coupons, orders, payment ledgers, entitlements, reviews, reader state, download & email logs, `audit_logs`.
4. `0004_storage_buckets.sql` — Public `book-covers`/`blog-media`/`book-previews` buckets and private `book-pdfs` bucket.
5. `0005_rls_perf_indexes.sql` — 37 covering indexes for foreign-key columns.
6. `0006_seed_initial_catalogue.sql` — Starter categories, authors, 12 original books (10 featured on orbit), 3 bundles, 3 collections, 3 roadmaps, blog posts, email templates, and policies.
7. `0007_fix_anon_rls_grants.sql` — Anonymous `USAGE` on `private` schema and `EXECUTE` on boolean RLS helpers.

Regenerate TypeScript database definitions into `src/types/database.ts` whenever migrations change.

## 3. Build, Security Headers & Verification

```bash
npm ci
npm run check:all
npm run build
npm run start
```

- `next.config.ts` applies Content Security Policy (`default-src 'self'`, strict `object-src 'none'`, `frame-ancestors 'none'`, `worker-src 'self' blob:` for PDF.js), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
- `Strict-Transport-Security` and CSP `upgrade-insecure-requests` activate automatically only when `NEXT_PUBLIC_APP_URL` begins with `https://`, keeping local HTTP `next start` previews functional without TLS downgrade errors.
- CI checks in `.github/workflows/ci.yml` verify formatting, ESLint 10, `tsc --noEmit`, Knip, jscpd, Vitest unit & RLS integration tests, `npm audit --audit-level=high`, and Gitleaks secret scanning.

## 4. Production Cutover Checklist (Pending Owner Authorization)

Before switching `AVENLEAF_SALES_ENABLED=true`:

- Supply `SUPABASE_SECRET_KEY` in the target runtime secret store so server-side coupon validation, sandbox checkout writes, and private `book-pdfs` bucket downloads execute server-to-server.
- Switch repository `yashsonawane25/Avenleaf` visibility to private, link `origin`, and protect `main`.
- Configure live Razorpay keys/webhooks, verified Gmail API OAuth, hosting (Vercel), edge proxy (Cloudflare), and Sentry error tracking per `PRODUCTION_LAUNCH_CHECKLIST.md`.
