# AVENLEAF — Administrator Studio Guide

## 1. Studio Access & Two-Factor Authentication (`aal2`)

The Admin Studio lives at `/admin` and uses an authentication flow separate from the customer portal (`/login`).

1. Provision staff access by adding the user's Auth UUID to `public.user_roles` with role `admin` or `editor` (`admin` holds all 11 permissions; `editor` holds `books.manage`, `blog.manage`, `categories.manage`, and `content.manage`).
2. Sign in at `/admin/login` with your verified staff email and password.
3. Sessions without TOTP MFA verification (`aal1`) are routed to `/admin/security` to enroll an authenticator app (TOTP QR + 6-digit verification) before entering the studio shell (`requireStaffPage` / `requireStaffApi` reject non-`aal2` requests).

## 2. Managing Editions, Covers & Private PDFs (`/admin/books`)

- Use `/admin/books` (`POST / PATCH / DELETE /api/admin/books`) to author drafts, set prices in integer minor units (paise for INR, e.g. `99900` = ₹999), adjust 3D hardcover hex colors (`coverHex`, `spineHex`, `endpaperHex`), toggle `isFeaturedOrbit`, set `orbitOrder`, or switch status between `draft`, `published`, and `archived`.
- Upload cover artwork (`book-covers` public bucket) or master watermark-source PDFs (`book-pdfs` private bucket) through `/api/admin/books/[id]/upload`. Uploading a PDF requires `SUPABASE_SECRET_KEY` in server runtime environment variables; private PDFs are never served directly to browsers and are always stamped per buyer via `src/lib/pdf/watermark.ts`.

## 3. Editorial Publishing & Curation

- **Journal (`/admin/blog`)**: Create technical essays in Markdown and transition drafts cleanly to `published` (`POST / PATCH /api/admin/blog`).
- **Taxonomy & Curated Shelves (`/admin/categories`, `/admin/collections`, `/admin/bundles`, `/admin/roadmaps`)**: Inspect active categories, multi-book bundle pricing, curated shelves, and study roadmap tracks.
- **Policies & Site Settings (`/admin/policies`, `/admin/settings`, `/admin/content`, `/admin/branding`)**: Manage merchant policies (`/legal/[slug]`) and storefront flags via `/api/admin/policies` and `/api/admin/settings`.

## 4. Commerce, Reader Support & Audit Operations

- **Entitlements & Certificates (`/admin/entitlements`, `/admin/certificates`)**: Manually grant or revoke `purchase_entitlements` (`/api/admin/entitlements`) for support cases and issue completion certificates (`/api/admin/certificates`).
- **Coupons & Ledger Views (`/admin/coupons`, `/admin/orders`, `/admin/refunds`, `/admin/customers`)**: Configure promo codes (`/api/admin/coupons`) and inspect sandbox/live orders and refunds.
- **Moderation & Comms (`/admin/reviews`, `/admin/messages`, `/admin/newsletter`, `/admin/emails`, `/admin/integrations`)**: Toggle review visibility or mark `/contact` inquiries resolved via `/api/admin/moderate`. Live Razorpay and Gmail remain disabled (`test` adapters active) until launch configuration is approved.
- Every administrative write route wraps mutations with `runAdminMutation` and appends immutable records into `public.audit_logs`, viewable under `/admin/audit`.
