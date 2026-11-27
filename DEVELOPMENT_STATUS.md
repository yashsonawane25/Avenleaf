# AVENLEAF — Development Status

**Current State**: Full-stack application build complete & verified locally (`88` Next.js App Router routes, `7` Supabase Postgres migrations applied & verified cleanly on dev project `qvyjgockwrcaizjxzfar`). External production services (`Razorpay`, `Gmail API`, `Vercel`, `Cloudflare`, `Sentry`) remain cleanly postponed (`AVENLEAF_SALES_ENABLED=false`).

## 1. Completed Milestones

- **Database & Storage (`supabase_mcp` verified)**: Migrations `0001`–`0007` applied to `qvyjgockwrcaizjxzfar` with RLS enabled across every exposed table, 37 FK covering indexes, private `book-pdfs` storage, seeded starter catalog (`12` published monographs, `8` categories, `3` bundles, `3` collections, `3` roadmaps, `3` blog posts), and `0` security advisor lints.
- **Storefront & Interactive 3D Homepage**: Warm-paper editorial design tokens (`#F4F1EA`, `#141414`, `#5C5851`, `#0B3D25`, `#DDE8D5`), custom `requestAnimationFrame` superellipse 3D orbit/grid stage, Focus View animated cover modal, category pills, quick `/` search, JSON-LD, PWA manifest/service worker, and storefront routes (`/books`, `/collections`, `/bundles`, `/roadmaps`, `/blog`, `/search`, `/about`, `/faq`, `/contact`, `/newsletter`, `/legal`).
- **Auth, Commerce & Protected PDF Reader**: Customer auth/verification routes, cart/coupon/sandbox checkout APIs (`TestPaymentProvider`, deferred `RazorpayDeferredAdapter`), `pdf-lib` buyer watermarking, private PDF streaming/rate limiting, and `pdfjs-dist` reader (`/reader/[bookId]`) with bookmarks, notes, progress sync, and Paper/Sepia/Night themes.
- **MFA-Gated Admin Studio (`/admin/*`)**: Independent staff login (`/admin/login`), TOTP `aal2` gate (`/admin/security`), KPI overview, book/blog/coupon/policy/settings/moderation/entitlement/certificate/audit managers, and audit logging.
- **Verification**: Static suite (`prettier`, `tsc`, `eslint`, `knip`, `jscpd`, `gitleaks`, `npm audit --audit-level=high`), production `next build`, Vitest unit (`16/16`) & live Supabase RLS (`2/2`), Playwright E2E + responsive `320px–1920px` overflow + Axe WCAG 2.2 AA (`9 passed, 1 explicit skip`), Chrome DevTools inspection (`0` console errors), and Lighthouse Desktop (`95 Perf / 100 A11y / 100 BP / 100 SEO`) / Mobile (`78 Perf / 100 A11y / 100 BP / 100 SEO / 0 CLS`).

## 2. Pending Owner Actions & Deferred Integrations

- **Runtime Privileged Key**: Add dev `SUPABASE_SECRET_KEY` into `.env.local` (or hosting secrets) when testing server-privileged checkout writes and private `book-pdfs` uploads/downloads.
- **GitHub Repository (`yashsonawane25/Avenleaf`)**: Approve changing repository visibility to **private**, configuring branch protection, and pushing local commits.
- **Deferred Production Launch**: Follow `PRODUCTION_LAUNCH_CHECKLIST.md` and `DEPLOYMENT.md` before connecting Razorpay, Gmail API, Vercel, Cloudflare, or Sentry and switching `AVENLEAF_SALES_ENABLED=true`.
