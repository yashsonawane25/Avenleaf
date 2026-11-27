# AVENLEAF — Product Requirements Document (PRD)

- **Brand**: **AVENLEAF** — _Knowledge Without Limits._
- **Model**: Single-owner premium digital publishing & educational bookstore (default currency **INR**, integer minor units `paise`, schema extensible to multi-currency).
- **Theme**: Folio Room–Inspired Interactive 3D Editorial (`#F4F1EA` warm paper, `#141414` ink, `#86827A` stone, `#0B3D25` forest green, `#DDE8D5` sage, `#FFFFFF` white; `Inter Tight` / `Inter` / `JetBrains Mono`).
- **Originality**: Zero fictional reference titles, fake ratings, inflated user stats, or unlicensed third-party assets. All catalog counts, reviews, and media come from genuine Supabase data and original AVENLEAF assets.

## 1. Core Functional Scope

1. **Signature 3D Editorial Homepage (`/`)**: Full-viewport warm-paper 3D hardcover book-orbit hero (`OrbitStage`) with 12 featured books, single-`rAF` spring physics, cursor tilt/parallax/repel, drag-and-throw, search pill (`/` shortcut), category chips, `Orbit <-> Grid` morph, Focus view with cover-opening (`0.92`), `Preview Book`, `Add to Cart`, `Add to Wishlist`, `Read Now` (when owned), and accessible reduced-motion/keyboard/mobile fallbacks.
2. **Storefront Discovery (Public)**: Explore Books (`/books`), Categories (`/categories`, `/categories/[slug]`), Book Detail & Preview (`/books/[slug]`, `/books/[slug]/preview`), Collections (`/collections`, `/collections/[slug]`), Bundles (`/bundles`, `/bundles/[slug]`), Search (`/search`), Learning Roadmaps (`/roadmaps`, `/roadmaps/[slug]`), Editorial Blog (`/blog`, `/blog/[slug]`), About/Contact/FAQ/Newsletter/Legal & System routes (`/unauthorized`, `404`, `500`, `/maintenance`, `/offline`).
3. **Initial Extensible Categories**: DevOps, Cloud Computing, Cybersecurity, Programming, AI & Machine Learning, Linux & Networking, Data Engineering, General Education (each supporting subcategories).
4. **Authentication & Customer Portal**: Verified-email Supabase Auth (PKCE, login/register, password reset, email verification, optional MFA, account deletion request) + My Library (`/library`), Online Reader (`/reader/[bookId]`), Downloads (`/downloads`), Wishlist (`/wishlist`), Orders (`/orders`, `/orders/[id]`), Reading Notes & Bookmarks, Custom Collections, Certificates.
5. **Commerce & Postponed External Providers**: Persistent Cart + Coupons + Bundle overlap detection + duplicate-purchase prevention + server-computed totals. Complete **Razorpay** & **Gmail OAuth** architecture behind typed adapters with **live external accounts postponed** (`AVENLEAF_SALES_ENABLED=false`).
6. **Digital Book Protection & Online Reader**: Private `book-pdfs` bucket, server entitlement verification (authenticated + verified email + active purchase), personalized **pdf-lib** watermarking, rate-limited download/stream endpoints, and distraction-free **PDF.js** reader (`Paper` / `Sepia` / `Night` themes, outline, search, bookmarks, notes, reading progress).
7. **Independent Admin Studio (`/admin/login`, `/admin/*`)**: Role-gated + MFA-enforced enterprise operations suite for Dashboard analytics (zero-safe DB metrics), Books & Book Versions + File Uploads, Categories/Collections/Bundles/Coupons, Orders/Payments/Refunds/Entitlements, Customers, Reviews, Blog CMS, Roadmaps, Certificates, Email Templates/Logs, Newsletter, Messages, Policies, Site Content, Branding, Integrations, Settings, Security & Audit Logs.

## 2. Quality & Release Gates

- **Accessibility**: WCAG 2.2 AA; keyboard nav, reduced motion, pause control, contrast, axe verification.
- **Performance**: Lighthouse Perf `95+` target (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`), A11y `95+`, SEO `95+`.
- **Security**: Strict RLS on every table, server RBAC + MFA for admin, private PDF isolation, CSP & security headers, `gitleaks`, `npm audit`.
