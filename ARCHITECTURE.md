# AVENLEAF — System Architecture

## 1. Approved Technology Stack

- **Frontend**: Next.js App Router (`proxy.ts`, `next/font/google`, `next/image`), React, TypeScript strict mode, Tailwind CSS v4 (`@theme inline`), `shadcn/ui` (Radix + `cn`), `lucide-react`, `motion` (`motion/react` for editorial UI motion), React Hook Form, Zod, TanStack Query (client data cache where appropriate).
- **3D Homepage Hero**: Pure CSS 3D 6-face hardcovers + centralized `requestAnimationFrame` spring-physics loop (zero WebGL bloat, zero per-frame React re-renders).
- **Backend & DB**: Next.js Route Handlers & Server Actions, Node.js runtime, Supabase PostgreSQL `17.12` (`qvyjgockwrcaizjxzfar`), `@supabase/ssr` (`getClaims()` / `getUser()`), Supabase Auth (PKCE + verified email + Admin MFA TOTP), Supabase Storage (`book-covers`, `blog-media`, `book-previews`, private `book-pdfs`).
- **Digital Reader & Protection**: `pdfjs-dist` (lazy-loaded canvas viewer strictly on `/reader/[bookId]`) + `pdf-lib` (server-side buyer watermark stamping).
- **Postponed Service Adapters**: `PaymentProvider` (`TestPaymentAdapter` active while `AVENLEAF_SALES_ENABLED=false`; `RazorpayPaymentAdapter` ready for post-core activation) & `EmailProvider` (`TestEmailAdapter` + `GmailOAuthEmailAdapter` architecture).
- **Quality & CI**: Vitest, Playwright, axe-core, Lighthouse CI, ESLint 10, Prettier, Knip, jscpd, Gitleaks, GitHub Actions.

## 2. Directory Boundaries & Ownership Map

```text
src/
├── proxy.ts                        # Session refresh via supabase.auth.getClaims() + route gates
├── app/
│   ├── (storefront)/               # /, /books, /categories, /collections, /bundles, /search, /roadmaps, /blog, /about, /contact, /faq, /newsletter, /legal, /cart, /checkout, /payment/*
│   ├── (auth)/                     # /login, /register, /forgot-password, /reset-password, /verify-email, /auth/callback, /auth/confirm, /auth/error
│   ├── (customer)/                 # /library, /reader/[bookId], /downloads, /wishlist, /orders, /orders/[id], /account, /notes, /my-collections, /certificates
│   ├── admin/                      # Independent Admin Studio (/admin/login, /admin/*)
│   └── api/                        # /api/books, /api/cart, /api/checkout, /api/webhooks/razorpay, /api/reader/*, /api/downloads/*, /api/admin/*, /api/newsletter, /api/contact
├── components/
│   ├── ui/                         # Customized shadcn/ui primitives (DESIGN.md tokens)
│   ├── hero-3d/                    # Isolated 3D hardcover book, rAF physics engine, orbit stage, focus panel
│   ├── storefront/                 # Navbar, search, book cards, filters, cart, wishlist, roadmaps, blog
│   ├── reader/                     # Distraction-free PDF.js viewer, TOC, notes, bookmarks, themes
│   └── admin/                      # Independent Admin Studio shell, editors, tables, analytics, CMS
├── lib/
│   ├── supabase/                   # client.ts, server.ts, proxy.ts, admin.ts (server-only secret key)
│   ├── auth/                       # Session, verified-email check, RBAC + Admin AAL2/MFA guards
│   ├── pdf/                        # watermark.ts (pdf-lib), access.ts (entitlement check), rate-limit.ts
│   ├── adapters/                   # payment/ (PaymentProvider) & email/ (EmailProvider)
│   ├── validation/                 # Shared Zod schemas
│   ├── seo/                        # Metadata, JSON-LD builders
│   └── utils/                      # Currency/paise formatters, accent-insensitive search, pricing/bundle math
└── types/                          # Generated Supabase DB types + domain DTOs
```

## 3. Core Architecture Decisions

- **ADR-001 (Zero Per-Frame React State)**: `OrbitHeroStage` mutates DOM transforms (`translate3d` + CSS custom properties `--open`, `--gx`) directly inside one `rAF` loop using `useRef`, reserving React state strictly for focus selection, filter query, layout toggle, and drawer open/close.
- **ADR-002 (Authoritative Server Commerce)**: Client totals are informational only. Checkout recomputes item/bundle prices, overlap deduplication, coupon eligibility, and taxes from Postgres records before creating `orders`.
- **ADR-003 (Authenticated Watermarked Streaming)**: Full paid PDFs never live in public buckets or client bundles; `/api/reader/[bookId]/document` and `/api/downloads/[bookId]` authenticate `getUser()`, check `email_confirmed_at`, verify non-revoked `purchase_entitlements`, stamp personalized metadata via `pdf-lib`, and stream `Cache-Control: private, no-store`.
