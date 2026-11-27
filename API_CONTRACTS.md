# AVENLEAF — API Contracts & Provider Interfaces

> **Validation & Envelopes**: All Route Handlers & Server Actions validate payloads via **Zod** and return `{ ok: true, data }` or `{ ok: false, error: { code, message, fieldErrors? } }`. Verified email (`email_confirmed_at`) is strictly enforced before checkout, downloads, and reader access.

## 1. Public Storefront & Discovery APIs

- `GET /api/books` — Query: `q?, category?, subcategory?, difficulty?, format?, minPrice?, maxPrice?, sort?, page?, limit?` -> Paginated published books (`id, slug, title, subtitle, author, priceMinor, compareAtMinor, currency, coverUrl, palette, pageCount, categories`) — **never** exposes `book_files.storage_path`.
- `GET /api/books/search?q=` — Top 8 accent-insensitive matches for homepage search pill.
- `GET /api/books/[slug]` — Full public listing, TOC, learning outcomes, bundle memberships, sample availability, and published verified-buyer reviews.
- `GET /api/books/[slug]/preview` — Public excerpt text / sample PDF stream.
- `POST /api/newsletter` & `POST /api/newsletter/unsubscribe` — Subscription preferences & signed-token unsubscribe.
- `POST /api/contact` — Validated customer inquiry submission (rate-limited).

## 2. Customer Auth, Commerce, Library & Reader APIs

- `GET/POST/DELETE /api/cart` & `POST /api/cart/sync` — Guest cart merge, bundle overlap detection, duplicate-purchase check (blocks adding already-owned books).
- `POST /api/coupons/validate` — Authenticated + verified email; returns server-calculated discount breakdown.
- `POST /api/checkout/session` — Authenticated + verified email; server recomputes prices/bundles/coupons/taxes from Postgres, checks idempotency key, creates `orders` row + delegates to `PaymentProvider`. When `AVENLEAF_SALES_ENABLED=false`, forces `mode='test'` via `TestPaymentAdapter` (explicit dev-only fixture).
- `POST /api/checkout/test-complete` — **Blocked (`403`) whenever `AVENLEAF_SALES_ENABLED=true` or `NODE_ENV=production` without explicit dev flag**. Marks test order `test_paid` & atomically creates `purchase_entitlements` (`source='test_purchase'`) for E2E/dev testing.
- `POST /api/webhooks/razorpay` — Raw-body `X-Razorpay-Signature` HMAC-SHA256 verification (`crypto.timingSafeEqual`), idempotent `payment_events` check, amount/currency verification, atomic entitlement grant (inactive while postponed).
- `GET/POST/DELETE /api/wishlist` — Customer wishlist management (never grants paid content access).
- `POST /api/reviews` — Verified purchaser (`purchase_entitlements` check) review submission.
- `GET /api/reader/[bookId]/document` — Authenticated + verified email + active `purchase_entitlements` (or admin); downloads from private `book-pdfs`, applies **pdf-lib** buyer watermark (order ID, license code, purchase date, privacy-safe customer label, AVENLEAF copyright notice), streams `application/pdf` with `Cache-Control: private, no-store`.
- `GET /api/downloads/[bookId]` — Same security gate + per-user rate limit + logs into `download_logs` + streams watermarked attachment.
- `PUT /api/reader/[bookId]/progress`, `GET/POST/DELETE /api/reader/[bookId]/bookmarks`, `GET/POST/PATCH/DELETE /api/reader/[bookId]/notes`.
- `GET/POST/DELETE /api/account/collections` — Customer custom library shelves; `POST /api/account/delete-request` — Account deletion workflow.

## 3. Independent Admin Studio APIs (`/api/admin/*`)

All handlers enforce `requireAdminSession({ requireMfa: true, permission })` + write `audit_logs`:

- Books & Versions: `GET/POST /api/admin/books`, `PATCH/DELETE /api/admin/books/[id]`, `POST /api/admin/books/[id]/versions`, `POST /api/admin/upload`
- Taxonomy & Offers: CRUD `/api/admin/categories`, `/api/admin/subcategories`, `/api/admin/collections`, `/api/admin/bundles`, `/api/admin/coupons`, `/api/admin/roadmaps`
- Commerce & Support: `GET /api/admin/orders`, `POST /api/admin/refunds`, `POST /api/admin/entitlements/grant`, `POST /api/admin/entitlements/revoke`, `GET /api/admin/customers`, `PATCH /api/admin/reviews/[id]`, `GET /api/admin/certificates`
- Publishing & CMS: CRUD `/api/admin/blog`, `/api/admin/site-content`, `/api/admin/policies`, `GET /api/admin/messages`, `GET /api/admin/newsletter`
- Observability & Comms: `GET /api/admin/analytics`, `GET /api/admin/audit`, `GET/POST /api/admin/email-templates`, `GET /api/admin/emails/logs`, `/api/admin/integrations/gmail/*` (OAuth flow interface postponed until core complete)

## 4. Provider Adapter Interfaces

- `PaymentProvider` (`src/lib/adapters/payment/`): `createOrder()`, `verifyCheckoutSignature()`, `verifyWebhookSignature()`, `initiateRefund()` -> `TestPaymentAdapter` (active dev) & `RazorpayPaymentAdapter` (postponed live credentials).
- `EmailProvider` (`src/lib/adapters/email/`): `sendEmail()` -> `TestEmailAdapter` (writes to `email_delivery_logs`, status `test_logged`) & `GmailOAuthEmailAdapter` (least-privilege `gmail.send` scope, encrypted token storage, postponed until core complete).
