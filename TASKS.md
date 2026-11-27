# AVENLEAF — Multi-Agent Execution Plan & Task Matrix (Up to 30 Roles)

## 1. 30-Agent Role Directory & Ownership Boundaries

| #   | Group      | Agent Role                      | Primary Owned Files / Scope                                                                                         | Mode      |
| --- | ---------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------- | --------- |
| 1   | Leadership | Master Orchestrator             | Wave scheduling, worktree merges, `DEVELOPMENT_STATUS.md`, `progress.txt`                                           | `inherit` |
| 2   | Leadership | Software Architect              | `ARCHITECTURE.md`, shared contracts & dependency boundaries                                                         | `inherit` |
| 3   | Leadership | Product Requirements            | `PRD.md`, acceptance checklists & route parity audits                                                               | `share`   |
| 4   | Leadership | Creative Director               | `DESIGN.md` editorial fidelity & visual sign-off                                                                    | `share`   |
| 5   | Design/FE  | Design System                   | `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ui/*`                                                  | `branch`  |
| 6   | Design/FE  | UI/UX                           | Layout composition reviews, empty/loading/error parity                                                              | `share`   |
| 7   | Design/FE  | Interactive 3D Book Engineering | `src/components/hero-3d/Book3D.tsx`, `physics.ts`, `OrbitStage.tsx`                                                 | `branch`  |
| 8   | Design/FE  | Animation Engineering           | `Motion` transitions, fly-to-cart, reduced-motion hooks                                                             | `branch`  |
| 9   | Design/FE  | Homepage Development            | `src/app/(storefront)/page.tsx`, `FocusPanel.tsx`, `SearchPill.tsx`                                                 | `branch`  |
| 10  | Design/FE  | Storefront Development          | `/books`, `/categories`, `/collections`, `/bundles`, `/roadmaps`, `/blog`, `/about`, `/contact`, `/faq`, `/legal/*` | `branch`  |
| 11  | Design/FE  | Customer Portal                 | `/library`, `/downloads`, `/wishlist`, `/orders/*`, `/account/*`, `/certificates`                                   | `branch`  |
| 12  | Design/FE  | Responsive Design               | `320px–1920px` responsive fixes across storefront, reader & admin                                                   | `branch`  |
| 13  | Backend    | Backend Engineering             | `src/app/api/*`, `src/lib/validation/*`, `src/lib/utils/*`, rate limiting                                           | `branch`  |
| 14  | Backend    | Supabase Database               | `supabase/migrations/*`, `supabase/seed.sql`, RLS, indexes, `src/types/database.ts`                                 | `branch`  |
| 15  | Backend    | Authentication                  | `src/proxy.ts`, `src/lib/supabase/*`, `src/lib/auth/*`, `/login`, `/register`, `/verify-email`, `/auth/*`           | `branch`  |
| 16  | Backend    | Admin Studio                    | `src/app/admin/*`, `src/components/admin/*`, `src/app/api/admin/*`                                                  | `branch`  |
| 17  | Backend    | Digital Book Protection         | `src/lib/pdf/watermark.ts`, `access.ts`, `/api/reader/*/document`, `/api/downloads/*`                               | `branch`  |
| 18  | Backend    | PDF Reader                      | `src/app/(customer)/reader/[bookId]/*`, `src/components/reader/*`                                                   | `branch`  |
| 19  | Backend    | Payment Architecture            | `src/lib/adapters/payment/*`, `/cart`, `/checkout`, `/payment/*`, `/api/checkout/*`, `/api/webhooks/razorpay`       | `branch`  |
| 20  | Backend    | Gmail Integration               | `src/lib/adapters/email/*`, `TestEmailAdapter`, `GmailOAuthEmailAdapter`, `/admin/emails`                           | `branch`  |
| 21  | Quality    | Application Security            | CSP/headers, RLS audit, file-upload checks, `gitleaks`, `npm audit`                                                 | `share`   |
| 22  | Quality    | Code Efficiency                 | `knip`, `jscpd`, query/re-render & bundle optimization                                                              | `branch`  |
| 23  | Quality    | Bug Detection                   | Console/network/runtime failure reproduction via Playwright & DevTools                                              | `share`   |
| 24  | Quality    | Automatic Bug Resolution        | Root-cause fixes & regression tests for failing checks                                                              | `branch`  |
| 25  | Quality    | Performance                     | Lighthouse `>=95` tuning, LCP/INP/CLS profiling, image/font/code-split tuning                                       | `branch`  |
| 26  | Quality    | Accessibility                   | WCAG 2.2 AA (`axe`), keyboard navigation, focus/contrast/reduced-motion                                             | `branch`  |
| 27  | Quality    | SEO                             | `generateMetadata()`, `sitemap.ts`, `robots.ts`, JSON-LD, semantic headings                                         | `branch`  |
| 28  | Quality    | Automated Testing               | `tests/unit/*`, `tests/integration/*`, `tests/e2e/*`                                                                | `branch`  |
| 29  | Quality    | Integration & Code Review       | Diff inspection, `npm run check:all`, conflict-free branch integration                                              | `share`   |
| 30  | Quality    | Documentation & Deployment      | `DEPLOYMENT.md`, `ADMIN_GUIDE.md`, `BACKUP_RECOVERY.md`, reports, CI/CD                                             | `branch`  |

## 2. Dependency-Ordered Waves (4–8 Concurrent Writers Max per Wave)

- **Wave 1 (Foundation & Supabase)**: Next.js App Router scaffold + Tailwind v4 + `shadcn/ui` + fonts + Supabase migrations (`qvyjgockwrcaizjxzfar`) + RLS + Storage buckets + TypeScript DB types + `src/lib/supabase/*` + `proxy.ts`. _(Agents 2, 5, 13, 14, 15, 21)_
- **Wave 2 (Design System & 3D Homepage)**: `DESIGN.md` tokens, paper grain, shared UI primitives, 6-face CSS 3D hardcover, `rAF` superellipse physics engine, `/`, search pill, focus view, orbit-to-grid morph + sample seed data. _(Agents 5, 7, 8, 9, 26)_
- **Wave 3 (Auth + Public Storefront — Parallel Split)**:
  - Track A: Auth pages (`/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`, `/auth/*`), verified-email & MFA helpers. _(Agent 15)_
  - Track B: Catalogue (`/books`, `/categories/*`, `/collections/*`, `/bundles/*`, `/search`, `/roadmaps/*`). _(Agent 10)_
  - Track C: Publishing & Support (`/blog/*`, `/about`, `/contact`, `/faq`, `/newsletter/*`, `/legal/*`, system/PWA pages). _(Agents 10, 13, 27)_
- **Wave 4 (Commerce + Digital Reader — Parallel Split)**:
  - Track A: Cart, Coupons, Checkout, TestPaymentAdapter & Razorpay architecture (`/cart`, `/checkout`, `/payment/*`). _(Agents 13, 19)_
  - Track B: Customer Portal (`/library`, `/downloads`, `/wishlist`, `/orders/*`, `/account/*`, `/certificates`). _(Agent 11)_
  - Track C: Private PDF streaming + `pdf-lib` watermarking + PDF.js `/reader/[bookId]`. _(Agents 17, 18)_
- **Wave 5 (Independent Admin Studio)**:
  - Track A: Admin Auth/MFA (`/admin/login`) & Shell + Dashboard Analytics + Audit Logs. _(Agents 15, 16)_
  - Track B: Books, Versions, Upload Manager, Categories/Collections/Bundles/Coupons. _(Agents 16, 13)_
  - Track C: Orders, Customers, Entitlements, Refunds, Reviews, Blog CMS, Roadmaps, Site Content, Emails/Gmail Interface (`TestEmailAdapter`), Policies, Settings. _(Agents 16, 20)_
- **Wave 6 (Quality, Security, A11y, Perf, SEO & Bug Loop)**: Parallel audit & fix tracks across Vitest, Supabase RLS tests, Playwright E2E, Chrome DevTools traces, Lighthouse, `axe`, `knip`, `jscpd`, `gitleaks`, `npm audit`. _(Agents 12, 21–29)_
- **Wave 7 (Deployment & Final Reports)**: Final `npm run build`, `npm run check:all`, `DEPLOYMENT.md`, `ADMIN_GUIDE.md`, `BACKUP_RECOVERY.md`, `TEST_REPORT.md`, `PERFORMANCE_REPORT.md`, `DEVELOPMENT_STATUS.md`, `progress.txt`. _(Agents 1, 29, 30)_
