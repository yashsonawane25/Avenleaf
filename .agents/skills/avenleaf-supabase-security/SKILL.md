---
name: avenleaf-supabase-security
description: Guidelines for AVENLEAF Supabase Postgres schema design, migrations, RLS policies, Auth/RBAC, Private Storage, and security-critical backend adapters.
---

# AVENLEAF Supabase & Application Security

## 1. Database & Migration Discipline

- Follow the `supabase` and `supabase-postgres-best-practices` plugin skills alongside `SECURITY.md` and `ARCHITECTURE.md`.
- Always use the designated AVENLEAF **development** Supabase project—never unrestricted production resources.
- Enable **Row Level Security (RLS)** on every table in exposed schemas (`public`).
- Never use deprecated `auth.role()` or `user_metadata` for authorization; use `TO authenticated` / `TO anon` with `(select auth.uid())` ownership checks or verified `app_metadata` / DB role tables.
- Protect views with `WITH (security_invoker = true)` and keep `SECURITY DEFINER` helpers out of `public` unless strictly required and audited.
- Request explicit owner approval before applying destructive migrations or production-affecting changes.

## 2. Auth, Admin RBAC, & Storage

- Enforce auth + role authorization on the server for every protected API route, Server Action, and Admin operation—never trust client-side role checks alone.
- Keep user/order/private assets in **private Supabase Storage** buckets with explicit RLS policies and short-lived signed URLs.

## 3. Postponed Payment & Email Safety

- Keep **Razorpay**, **Gmail API**, **Vercel**, **Cloudflare**, and **Sentry** disconnected until core functionality is verified.
- Implement clean provider interfaces + test adapters (`AVENLEAF_SALES_ENABLED=false`) that clearly identify simulated test flows without fabricating live payments or email delivery.
