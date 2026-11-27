---
trigger: always_on
description: Security boundaries, secret protection, Supabase RLS, and postponed external services rules for AVENLEAF.
---

# Security & External Services Rules

1. **Active Services Now**: Only dedicated development **Supabase** (`avenleaf.store`, `project_id: qvyjgockwrcaizjxzfar`) and **GitHub** (private repo, branch protection, CI) are authorized for setup. Never target other Supabase projects.
2. **Postponed Services (DO NOT CONNECT)**: Do NOT connect live accounts or real credentials for **Razorpay**, **Gmail API**, **Vercel**, **Cloudflare**, **Sentry**, or any other external service.
3. **Safe Test Adapters**: During future website builds, define clean TypeScript interfaces and clearly labeled test/sandbox adapters for payment and email flows. Production sales MUST remain disabled (`AVENLEAF_SALES_ENABLED=false`) until payment integration and security audit are complete.
4. **Secret Hygiene**: Never hardcode or commit credentials, API tokens, or `.env` files. Run `gitleaks` before committing. Never expose `SUPABASE_SECRET_KEY` / `service_role` in browser code (`NEXT_PUBLIC_*`).
5. **Least Privilege & RLS**: Enable Row Level Security (RLS) on every exposed Postgres table; avoid `SECURITY DEFINER` in `public`; never trust `user_metadata` for authorization (use `app_metadata` or verified server DB roles); obtain explicit user approval before destructive DB or remote GitHub operations.
6. **Supply-Chain Integrity**: Use official packages/binaries, verify checksums/lockfiles, and never run unreviewed third-party scripts.
