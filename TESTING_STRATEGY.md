# AVENLEAF — Testing & Verification Strategy

## 1. Automated Quality & Test Layers

- **Static & Hygiene (`npm run check:all`)**: Prettier, ESLint 10 strict, `tsc --noEmit`, Knip, jscpd, Gitleaks, `npm audit --audit-level=high`.
- **Unit Tests (Vitest)**: Price/paise formatting, bundle overlap & duplicate-purchase math, coupon rules, accent-insensitive search, Zod validators, `TestPaymentAdapter` / `RazorpayPaymentAdapter` HMAC signature checks, `pdf-lib` watermarking byte verification.
- **Integration & Supabase RLS Tests (Vitest + Dev Supabase `qvyjgockwrcaizjxzfar`)**: Real Postgres RLS checks confirming `anon` cannot read draft books, coupons, orders, or private PDFs; customer A cannot read customer B's orders, entitlements, notes, or bookmarks; unpaid/unverified users receive `403` on reader/download endpoints; non-admin cannot mutate catalog or access `/api/admin/*`.
- **End-to-End & Visual Browser Tests (Playwright + Chrome DevTools MCP)**:
  - Homepage 3D orbit load, search pill (`/`), category chip filtering, drag/click focus view, `Orbit <-> Grid` transition, reduced-motion fallback.
  - Registration -> verification flow -> login -> browse/filter -> cart/coupon -> test-mode checkout -> entitlement creation -> `/library` -> `/reader/[bookId]` + watermarked download.
  - Admin Studio MFA/auth login -> create & publish book + upload cover/PDF -> write & publish blog post -> verify storefront appearance -> analytics zero/live counts & audit log entry.
  - Responsive matrix (`320px`, `375px`, `768px`, `1024px`, `1440px`, `1920px`) with zero horizontal overflow, zero console/page errors, zero failed 5xx requests.
- **Accessibility & Performance**: `@axe-core/playwright` WCAG 2.2 AA scan + Chrome DevTools trace + Lighthouse CI (`A11y >= 95`, `SEO >= 95`, `Best Practices >= 95`, `Perf >= 95` target, `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`).
