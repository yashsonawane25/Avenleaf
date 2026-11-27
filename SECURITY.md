# AVENLEAF — Security Policy & Controls

## 1. Secret Management

- Never commit `.env`, `.env.local`, API keys, OAuth tokens, service-role keys, or private certificates.
- Store local secrets strictly in gitignored `.env.local`; document placeholders only in `.env.example`.
- Run `npm run check:secrets` (`gitleaks detect --source .`) before commits and in CI.
- Never expose `SUPABASE_SECRET_KEY` / `service_role` in any `NEXT_PUBLIC_*` variable or client module.

## 2. Supabase Database & Auth Hardening

- Dedicated **development** Supabase project only (`avenleaf.store`, `project_id: qvyjgockwrcaizjxzfar`, region `ap-southeast-1`); never target unrelated or production Supabase projects, and require explicit owner approval for destructive schema/data changes.
- Enable **Row Level Security (RLS)** on every table in `public` and any API-exposed schema.
- Authorization rules:
  - Never rely on `user_metadata` for authorization (use `app_metadata` or server-verified role tables).
  - Never use deprecated `auth.role()` in RLS policies; use `TO authenticated` / `TO anon` with `(select auth.uid())`.
  - Include both `USING` and `WITH CHECK` on `UPDATE` policies.
  - Views must specify `WITH (security_invoker = true)`.
  - Avoid `SECURITY DEFINER` functions in `public`; place privileged helpers in private schemas with explicit auth checks.
- Keep user uploads and sensitive assets in **private Supabase Storage** buckets with RLS + short-lived signed URLs.

## 3. Application & Dependency Security

- Validate and sanitize every request body, query param, and webhook payload on the server.
- Enforce server-side auth + RBAC on every admin dashboard route, Server Action, and API handler.
- Pin dependency versions, commit `package-lock.json`, and run `npm audit --audit-level=high`.
- Never execute unreviewed third-party scripts or disable security headers/checks for speed.

## 4. Postponed Services & Production Sales Guard

- **Razorpay, Gmail API, Vercel, Cloudflare, Sentry** are postponed. Do NOT configure live credentials.
- **Production sales MUST stay disabled** (`AVENLEAF_SALES_ENABLED=false`) until payment verification and security review pass.
