# AVENLEAF — Security Policy & Controls

## 1. Secret Management & Supply Chain

- Never commit `.env`, `.env.local`, API keys, OAuth tokens, `SUPABASE_SECRET_KEY`, Razorpay secrets, or Gmail refresh tokens.
- Run `npm run check:secrets` (`gitleaks dir .` + `gitleaks git .`) and `npm audit --audit-level=high` continuously and in CI.
- Never expose `SUPABASE_SECRET_KEY` / `service_role` in any `NEXT_PUBLIC_*` variable or client module. Pin package versions and commit `package-lock.json`.

## 2. Supabase Database, Auth & Storage Hardening

- **Authorized Project**: Dedicated development project `avenleaf.store` (`project_id: qvyjgockwrcaizjxzfar`, `ap-southeast-1`) ONLY. Require explicit owner approval before applying migrations to production or modifying sensitive existing data.
- **Row Level Security (RLS)**: Enabled on every table in `public`. Policies use explicit `TO authenticated` / `TO anon`, `(select auth.uid())`, and both `USING` + `WITH CHECK` on `UPDATE`.
- **Verified Email & Admin MFA**: Customer checkout and protected book reading/downloads require `email_confirmed_at IS NOT NULL`. Administrator login (`/admin/login`) requires verified email, server-checked `user_roles` (`admin`/`editor`), and MFA (`aal2` TOTP) enforcement (no public admin registration, no default production password).
- **RBAC Hook**: Roles live in `public.user_roles` and are injected into JWT claims via `public.custom_access_token_hook` (executable only by `supabase_auth_admin`). Never trust `user_metadata` or deprecated `auth.role()`.
- **Views & Functions**: Analytical views use `WITH (security_invoker = true)`. Keep privileged helpers out of `public` or lock `set search_path = ''` with strict checks.
- **Private PDF Storage**: Bucket `book-pdfs` is `public = false` with **zero** client `SELECT` or listing policies.

## 3. Digital Book Protection & Watermarking

- Before delivering `/api/reader/[bookId]/document` or `/api/downloads/[bookId]`, server verifies: (1) valid session (`getUser()`), (2) verified email, (3) active non-revoked `purchase_entitlements` row (or admin role), (4) per-user rate limit.
- Server downloads master PDF bytes via `SUPABASE_SECRET_KEY`, stamps buyer attribution (Order ID, License Code, Purchase Date, privacy-conscious customer identifier, AVENLEAF copyright) via `pdf-lib`, logs to `download_logs`, and streams with `Cache-Control: private, no-store`.

## 4. Application Security, Headers & Postponed External Services

- Validate all payloads with **Zod**; recompute prices, bundles, discounts, and coupons strictly server-side; verify Razorpay webhooks with raw-body HMAC-SHA256 (`crypto.timingSafeEqual`) + idempotent `payment_events`.
- Enforce HTTP security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: DENY`). Sanitize rendered Markdown/blog HTML to prevent XSS.
- Validate uploaded file MIME types, magic bytes, and size limits before writing to Storage.
- **Postponed Integrations**: Live **Razorpay**, **Gmail API**, **Vercel**, **Cloudflare**, and **Sentry** remain unconnected (`AVENLEAF_SALES_ENABLED=false`) until core app verification and owner activation.
