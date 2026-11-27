# AVENLEAF — Automated Test & Verification Report

Generated from direct test and tool runs against workspace commit state (`node v24.15.0`, Windows 11, dev Supabase `qvyjgockwrcaizjxzfar`).

## 1. Summary Matrix

| Layer                     | Command / Tool                          | Result                                | Coverage Notes                                                                                                                                  |
| ------------------------- | --------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Static Type Safety        | `npm run typecheck` (`tsc --noEmit`)    | Passed (0 errors)                     | Strict TS 6.0 flags (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`)                                                                  |
| Linting                   | `npm run lint` (`eslint .`)             | Passed (0 errors)                     | ESLint 10 flat config + Next.js core-web-vitals + strict TS rules                                                                               |
| Formatting                | `npm run format:check`                  | Passed                                | Covered all tracked code/docs (`next-env.d.ts` ignored)                                                                                         |
| Dead Code / Unused Deps   | `npm run check:unused` (`knip`)         | Passed (0 unused items)               | Zero unused files, exports, or dependencies                                                                                                     |
| Duplicate Code            | `npm run check:duplicates` (`jscpd`)    | Passed (0 clones)                     | Verified 0.00% clone rate across code                                                                                                           |
| Secret Scanning           | `npm run check:secrets` (`gitleaks`)    | Passed (0 leaks)                      | Directory + Git commit history scanned                                                                                                          |
| Dependency Audit          | `npm run audit:deps`                    | Passed (exit 0, `--audit-level=high`) | 0 high/critical advisories (`postcss-selector-parser` upstream moderate in `@tailwindcss/typography`)                                           |
| Production Build          | `npm run build`                         | Passed (88 routes)                    | Clean compilation across storefront, customer, reader, auth, SEO, admin                                                                         |
| Unit Tests                | `npm run test:unit` (Vitest)            | Passed (4 files, 16 tests)            | Physics springs/orbit/grid, INR/coupon pricing, Zod schemas, payment stubs, `pdf-lib` watermarking                                              |
| Live DB RLS Tests         | `npm run test:integration` (Vitest)     | Passed (1 file, 2 tests)              | Verified anon catalog reads + anon blocks on private tables and `book-pdfs`                                                                     |
| End-to-End & WCAG 2.2 AA  | `npm run test:e2e` (Playwright + Axe)   | Passed (9 ran passed, 1 skipped)      | Mobile matrix skips duplicate desktop 7-width loop; 49 viewport×route checks (`320px–1920px`) had <=1px overflow; 0 Axe serious/critical issues |
| Live Browser Diagnostics  | Chrome DevTools MCP                     | Verified clean                        | 0 console errors across desktop (`1440x900`) & mobile (`375x812`) after `/favicon.ico` & CSP HTTP fixes                                         |
| Supabase Security Advisor | `supabase_mcp` `get_advisors(security)` | Passed (`lints: []`)                  | 0 RLS/security lints after migration `0007`                                                                                                     |

## 2. Issues Discovered & Resolved During Verification

- **Anon Postgres RLS `42501`**: Integration tests caught `permission denied for function has_permission` on anonymous storefront selects. Resolved by `0007_fix_anon_rls_grants.sql` granting `anon` execute access to boolean helpers in `private`.
- **HTTPS Upgrade in Local HTTP Builds**: `next start` under `http://localhost:3000` triggered `net::ERR_SSL_PROTOCOL_ERROR` due to CSP `upgrade-insecure-requests`. Scoped directive + HSTS strictly to `https://` `NEXT_PUBLIC_APP_URL` origins.
- **WCAG 2.2 AA Contrast & Button Labeling**: Replaced low-contrast `text-stone` usages with `text-stone-readable`, boosted decorative book face contrast, and decoupled the `<button>` hitbox from decorative 3D span text in `src/components/hero-3d/Book3D.tsx`.
- **Focus Modal Timing & Grid Clearance**: Removed the 150ms auto-open race in `HeroBookOrbit.tsx`, paused desktop orbit drift on pointer hover, raised `computeGridPositions` `topClearance` to `238px` (eliminating heading overlap), and added `src/app/favicon.ico` to eliminate the initial load 404.

## 3. Scope Boundaries Not Interactive Yet

- End-to-end authenticated checkout (`/api/checkout/session`), private `book-pdfs` storage streaming, and interactive TOTP (`aal2`) Admin Studio browser journeys were not exercised end-to-end in Playwright because `SUPABASE_SECRET_KEY` and test user credentials are not present in `.env.local` (routes return clean `401`/`403`/`503` structured guards when invoked unauthenticated or without `SUPABASE_SECRET_KEY`).
