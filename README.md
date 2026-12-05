# AVENLEAF — Knowledge Without Limits

> **Status:** `Verified Locally / Production Integrations Deferred` — Full-stack Next.js 16 application (`88` App Router routes) and `7` Supabase PostgreSQL migrations (`0001`–`0007`) are implemented and locally verified against a development Supabase project; external production services (`Razorpay`, `Gmail API`, `Vercel`, `Cloudflare`, `Sentry`) remain postponed with `AVENLEAF_SALES_ENABLED=false` (inspected commit `7758089d03`, `2026-11-27`).
>
> **CI Reality Check:** On GitHub Actions (`run 46656336053`, `2026-12-01`), `.github/workflows/ci.yml` passed Format Check, ESLint, TypeScript (`tsc --noEmit`), Knip, jscpd, and Vitest Unit Tests, and **failed** at `Integration tests` (`tests/integration/supabase-rls.test.ts`) because Supabase public environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) are not configured in GitHub Actions repository secrets/variables.

AVENLEAF is a digital publishing and bookstore platform combining a custom pure-CSS 3D interactive monograph stage, Supabase PostgreSQL with Row-Level Security (RLS), buyer-watermarked PDF delivery, an in-browser PDF reader, and an MFA-gated Admin Studio.

---

## Problem Statement

Digital publishing platforms often sacrifice either visual craft or strict content protection—shipping heavy WebGL scenes that degrade Core Web Vitals, trusting client-computed cart totals, or exposing paid PDF files through public storage URLs. AVENLEAF addresses both sides: a zero-WebGL `requestAnimationFrame` 3D showcase paired with authoritative server-side commerce, strict Supabase RLS, personalized `pdf-lib` watermarking, and an isolated TOTP-protected Admin Studio.

---

## Implemented Features vs. Planned / Deferred

| Area | Implemented in Repository | Deferred / Environment-Gated |
| :--- | :--- | :--- |
| **Storefront & 3D Hero** | `88` Next.js 16 App Router routes (`/`, `/books`, `/collections`, `/bundles`, `/roadmaps`, `/blog`, `/search`, `/about`, `/faq`, `/contact`, `/newsletter`, `/legal`, PWA manifest/SW, JSON-LD) + pure CSS 3D `rAF` stage (`src/components/hero-3d/`) | Production domain (`avenleaf.store`) hosting on Vercel & Cloudflare edge |
| **Database & Storage** | Supabase Postgres migrations `0001`–`0007` (`supabase/migrations/`) with RLS on all `public` tables, 37 FK indexes, private `book-pdfs` bucket, and seeded catalog (`12` books, `8` categories, `3` bundles, `3` collections, `3` roadmaps, `3` blog posts) | Production Supabase instance migration (development Supabase instance used locally) |
| **Protected Reader & Watermarking** | `pdfjs-dist` reader (`/reader/[bookId]`) with TOC, bookmarks, notes, progress sync, Paper/Sepia/Night themes; server-side `pdf-lib` personalized buyer watermarking + `Cache-Control: private, no-store` streaming | Interactive E2E checkout + `book-pdfs` storage streaming require `SUPABASE_SECRET_KEY` in `.env.local` |
| **Commerce & Adapters** | Server-side cart/bundle/coupon calculation, `TestPaymentProvider`, `TestEmailAdapter`, and raw-body HMAC webhook scaffolding | Live **Razorpay** (`RazorpayDeferredAdapter`) and **Gmail API** (`AVENLEAF_SALES_ENABLED=false`) |
| **MFA-Gated Admin Studio** | Independent `/admin/login` + TOTP `aal2` gate (`/admin/security`), book/blog/coupon/policy/moderation/entitlement/certificate/audit managers | Interactive Admin `aal2` E2E browser run requires configured test staff user + `SUPABASE_SECRET_KEY` |

---

## Architecture

The following diagram reflects the verified system boundaries in `ARCHITECTURE.md` and `src/`. Dashed edges represent deferred external production integrations (`AVENLEAF_SALES_ENABLED=false`).

```mermaid
flowchart LR
  Browser["Browser (Next.js App Router + 3D rAF Stage)"] --> Proxy["Session Proxy (src/proxy.ts: getClaims)"]
  Proxy --> App["Next.js Route Handlers & Server Actions"]
  App --> Auth["Supabase Auth (PKCE + Admin TOTP aal2)"]
  App --> PG["Supabase PostgreSQL (RLS + custom_access_token_hook)"]
  App --> Bucket["Private Storage (book-pdfs)"]
  App --> PDF["pdf-lib Watermarker & pdfjs-dist Reader"]
  App --> PayTest["TestPaymentAdapter (AVENLEAF_SALES_ENABLED=false)"]
  App -.->|"Deferred"| Razorpay["Razorpay & Gmail API"]
  GH["GitHub Actions (.github/workflows/ci.yml)"] --> Gates["Prettier / ESLint / tsc / Knip / jscpd / Vitest / Gitleaks"]
```

---

## Technology Stack

- **Framework & UI:** Next.js `16.4.6` (App Router, Turbopack), React `19.3.1`, TypeScript `6.0.3` (strict), Tailwind CSS v4 (`@tailwindcss/postcss`), Radix UI / `shadcn/ui`, `lucide-react`
- **Backend, Auth & Storage:** Supabase (`@supabase/ssr` `0.12.7`, `@supabase/supabase-js` `2.119.2`), PostgreSQL `17.12` with RLS & RBAC JWT hook, Zod `4.6.7`, `isomorphic-dompurify`, `marked`
- **PDF Engine:** `pdf-lib` `1.17.1` (server-side buyer watermarking), `pdfjs-dist` `6.5.438` (client canvas reader)
- **Quality & Testing:** Vitest `5.1.2`, Playwright `1.65.1`, `@axe-core/playwright`, Lighthouse CI (`@lhci/cli`), ESLint `10`, Prettier, Knip, jscpd, Gitleaks

---

## Repository Structure

```text
Avenleaf/
├── .github/workflows/ci.yml       # Quality, typecheck, unit/integration, audit & Gitleaks CI
├── src/
│   ├── proxy.ts                   # Supabase session refresh + route gating
│   ├── app/
│   │   ├── (storefront)/          # Public catalog, 3D stage, cart, checkout
│   │   ├── (auth)/                # Login, register, verify-email, PKCE callbacks
│   │   ├── (customer)/            # Library, /reader/[bookId], downloads, orders, notes
│   │   ├── admin/                 # Independent TOTP-gated Admin Studio (/admin/*)
│   │   └── api/                   # Books, cart, checkout, reader, downloads, admin, webhooks
│   ├── components/                # ui/, hero-3d/, storefront/, reader/, admin/
│   ├── lib/                       # supabase/, auth/, pdf/, adapters/, validation/, seo/, utils/
│   └── types/                     # Database & domain TypeScript types
├── supabase/migrations/           # 0001_identity_rbac.sql through 0007_fix_anon_rls_grants.sql
├── tests/                         # unit/, integration/, e2e/
├── .env.example                   # Template (do NOT activate live payment/email keys yet)
└── package.json                   # Node >=24, npm >=11
```

### Project Documentation Index

- [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md) — Current build & verification summary
- [PRD.md](./PRD.md) — Product requirements & milestones
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System boundaries & ADRs
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) — Supabase schema & RLS design
- [API_CONTRACTS.md](./API_CONTRACTS.md) — API endpoints & schemas
- [SECURITY.md](./SECURITY.md) — RLS, watermarking & secret policies
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Deferred deployment runbook
- [TESTING_STRATEGY.md](./TESTING_STRATEGY.md) — Multi-layer test strategy
- [TEST_REPORT.md](./TEST_REPORT.md) — Local test execution report
- [PERFORMANCE_REPORT.md](./PERFORMANCE_REPORT.md) — Local Lighthouse & CWV measurements

---

## Installation & Configuration

### Prerequisites

- **Node.js** `>= 24.0.0` and **npm** `>= 11.0.0` (enforced in `package.json`)
- A dedicated **development** Supabase project (never connect production payment/email credentials while `AVENLEAF_SALES_ENABLED=false`)

### Setup

```bash
git clone https://github.com/yashsonawane25/Avenleaf.git
cd Avenleaf
npm ci
cp .env.example .env.local
```

Populate `.env.local` privately with your dev Supabase project credentials (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and optionally `SUPABASE_SECRET_KEY` for server-privileged checkout/PDF storage flows). Keep `AVENLEAF_SALES_ENABLED=false`, `AVENLEAF_PAYMENT_ADAPTER=test`, and `AVENLEAF_EMAIL_ADAPTER=test`.

```bash
npm run dev       # Starts Next.js (Turbopack) at http://localhost:3000
```

---

## Testing & Validation

### Local Verification Reported in `TEST_REPORT.md` & `PERFORMANCE_REPORT.md`

Against local commit state (`Node v24.15.0`, development Supabase environment), the repository documents passing local runs for `prettier`, `eslint`, `tsc --noEmit`, `knip`, `jscpd`, `gitleaks`, `npm audit --audit-level=high`, `npm run build` (88 routes), Vitest unit (`16/16`), Vitest live Supabase RLS (`2/2`), Playwright E2E + Axe WCAG 2.2 AA (`9 passed, 1 explicit skip`), and Lighthouse (Desktop `95 Perf / 100 A11y / 100 BP / 100 SEO`; Mobile `78 Perf / 100 A11y / 100 BP / 100 SEO / 0.000 CLS`).

### GitHub Actions CI Status

In `.github/workflows/ci.yml` (`run 46656336053`, `2026-12-01`):
- **Passed:** `format:check`, `lint`, `typecheck`, `check:unused`, `check:duplicates`, `test:unit`.
- **Failed:** `test:integration` (`tests/integration/supabase-rls.test.ts`), because GitHub Actions lacks the dev Supabase public env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).

### Commands

```bash
npm run check:all        # Format, lint, typecheck, Knip, jscpd, Gitleaks, unit & integration tests
npm run test:unit        # Vitest unit suite
npm run test:integration # Requires dev Supabase public env vars
npm run test:e2e         # Playwright + axe-core accessibility suite
npm run audit:deps       # npm audit --audit-level=high
```

---

## Screenshots & Demos

No screenshot assets are committed in the repository tree. Local Lighthouse JSON artifacts (`reports/`) are referenced in `PERFORMANCE_REPORT.md`. Add redacted UI screenshots only after owner review.

---

## Security Considerations

- **Never Commit Secrets:** `.env` and `.env.local` are excluded; `SUPABASE_SECRET_KEY` must never be placed in `NEXT_PUBLIC_*` variables or client components.
- **RLS & Private PDF Bucket:** All `public` tables enforce Row-Level Security (`0` security advisor lints reported after migration `0007`), and `book-pdfs` is private (`public = false`) with zero client `SELECT`/listing policies.
- **Verified Email & Admin MFA:** Checkout and `/api/reader/*` / `/api/downloads/*` require `email_confirmed_at`; `/admin/*` requires verified email, RBAC role via `custom_access_token_hook`, and TOTP `aal2`.
- **Deferred External Services:** Keep `AVENLEAF_SALES_ENABLED=false` until Razorpay webhook verification, Gmail OAuth, and production secrets are explicitly provisioned.

---

## Troubleshooting

- **CI `test:integration` Fails in GitHub Actions:** Add non-privileged dev `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to GitHub repository Variables/Secrets for CI, or gate `tests/integration` behind an explicit env check.
- **Checkout / Private PDF Download Returns `503`:** Ensure `SUPABASE_SECRET_KEY` is configured in `.env.local` for server-side Route Handlers.
- **Playwright Browser Errors Locally:** Run `npx playwright install` before `npm run test:e2e`.

---

## Known Limitations

- End-to-end authenticated checkout, live private `book-pdfs` downloads, and Admin TOTP (`aal2`) flows were not interactively tested in Playwright because `SUPABASE_SECRET_KEY` and test credentials were withheld from `.env.local`.
- GitHub Actions CI requires Supabase dev credentials to pass `Integration tests`.
- External production services (Razorpay, Gmail API, Vercel, Cloudflare, Sentry) are not yet connected.

---

## Future Improvements

1. Configure GitHub Actions test environment variables so `npm run test:integration`, `audit:deps`, and Gitleaks complete green in CI.
2. Add mocked or sandboxed E2E test coverage for authenticated checkout, `book-pdfs` streaming, and Admin MFA (`aal2`) flows.
3. Complete `PRODUCTION_LAUNCH_CHECKLIST.md` when ready to enable Razorpay, Gmail API, Vercel, and Sentry.

---

## Original Contributions & Attribution / License

- **Author:** Yash Sonawane ([yashsonawane25](https://github.com/yashsonawane25))
- **License:** `package.json` marks the project `"private": true` and no `LICENSE` file is committed in the repository. Confirm licensing and content rights before any public or commercial distribution.