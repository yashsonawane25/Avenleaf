# AVENLEAF — Master Design System & UI/UX Specification

> **Status**: Master Design Specification (Active Single Source of Truth)
> **Theme Direction**: **Folio Room–Inspired Interactive 3D Editorial**
> **Brand Tagline**: _Knowledge Without Limits._
> **Originality Rule**: All books, cover art, catalog counts, reader reviews, and photography in AVENLEAF MUST come from authorized AVENLEAF assets and live Supabase catalog records. Never copy fictional reference books, inflated curator statistics, or external unlicensed URLs.

---

## 1. Brand Identity & Design Philosophy

**AVENLEAF** (_Knowledge Without Limits._) is a curated single-owner digital publishing house and educational bookstore specializing in DevOps, Cloud Computing, Cybersecurity, Programming, AI & Machine Learning, Linux & Networking, Data Engineering, and General Education.

- **Philosophy — Tactile Digital Print**: Treat digital books with the physical respect of clothbound hardcovers and archival paper. Warm paper (`#F4F1EA`) replaces sterile pure-white SaaS backgrounds; ink black (`#141414`) and optional forest green (`#0B3D25`) anchor trust, literacy, and permanence without drowning pages in heavy green fills.
- **Motion Balance**:
  - The **Homepage (`/`)** is AVENLEAF's signature **100vh Interactive 3D Book-Orbit Stage** using pure CSS 3D + a single `requestAnimationFrame` spring loop.
  - General storefront UI uses **Motion (`motion/react`)** purposefully (editorial headline reveals, image masks, fly-to-cart, filter transitions).
  - **Auth, Checkout, Account Settings, PDF Reader (`/reader/[bookId]`), and Admin Studio (`/admin/*`)** keep animations minimal, crisp, and fast.

## 2. Visual Inspiration & Logo Guidelines

- **Wordmark**: Stacked or inline typographic wordmark `AVEN / LEAF` in **Inter Tight 700**, tight tracking (`-0.04em`), line-height `0.86`, `#141414` on light paper or `#F4F1EA` on deep forest (`#0B3D25`).
- **Emblem / Monogram**: Geometric open-folio leaf mark inside a `1.5px` ink or forest-green hairline frame (SVG vector only, sharp at `16px` favicon through `128px` splash).
- **Clearspace & Usage**: Minimum `1x` wordmark cap-height clearspace on all sides; minimum width `88px` for stacked lockup; never apply drop shadows, rainbow gradients, or pill backgrounds directly behind the brand wordmark.

## 3. Color Palette & CSS Design Tokens

```css
:root {
  /* Core Brand & Editorial Tokens */
  --aven-paper: #f4f1ea;
  --aven-paper-elevated: #fbfaf6;
  --aven-page-cream: #fbf8f1;
  --aven-ink: #141414;
  --aven-mute: #86827a;
  --aven-forest: #0b3d25;
  --aven-forest-hover: #082e1c;
  --aven-sage: #dde8d5;
  --aven-white: #ffffff;

  /* Hairlines & Surfaces */
  --aven-line: rgba(20, 20, 20, 0.1);
  --aven-line-strong: rgba(20, 20, 20, 0.2);
  --aven-pill-glass: rgba(251, 250, 246, 0.86);
  --aven-highlight: #ffe066;
  --aven-shadow-warm: rgba(58, 44, 28, 0.34);

  /* Semantic Feedback (WCAG AA Checked on #F4F1EA / #FFFFFF) */
  --aven-success: #0b3d25;
  --aven-success-bg: #dde8d5;
  --aven-warning: #8a5200;
  --aven-warning-bg: #fef3c7;
  --aven-error: #9e1c1c;
  --aven-error-bg: #fde8e8;

  /* Motion Curves */
  --aven-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --aven-out: cubic-bezier(0.16, 1, 0.3, 1);
}
```

- **Paper Grain Overlay**: Subtle fixed `::before` pseudo-element using inline SVG `feTurbulence` (`baseFrequency="0.9"`, warm sepia-brown tint at low alpha `0.22`), `opacity: 0.35`, `mix-blend-mode: multiply`, `pointer-events: none` on editorial storefront pages (disabled inside the PDF Reader viewport and Admin data tables for crisp legibility).
- **Contrast Verification**:
  - `#141414` on `#F4F1EA` = `16.4:1` (AAA)
  - `#0B3D25` on `#F4F1EA` = `11.1:1` (AAA)
  - `#141414` on `#DDE8D5` = `14.5:1` (AAA)
  - `#FFFFFF` on `#0B3D25` = `12.5:1` (AAA)
  - `#66625B` (accessible mute variant for `<14px` small captions on `#F4F1EA` = `5.1:1` AA; reserve `#86827A` for `>=18px` large/bold labels or `#FFFFFF` surfaces where contrast passes!). _Accessibility refinement_: use `--aven-mute-readable: #635f58` for body-sized secondary copy on `#F4F1EA` so every control passes WCAG 2.1 AA `>=4.5:1`!

## 4. Typography System & Scale

Loaded via `next/font/google` as CSS variables (`--font-inter-tight`, `--font-inter`, `--font-jetbrains-mono`) and mapped in Tailwind v4 `@theme inline`:

| Role                                    | Font Family      | Weights           | Size & Line-Height                                    | Tracking   |
| --------------------------------------- | ---------------- | ----------------- | ----------------------------------------------------- | ---------- |
| **Hero Display (`h1`)**                 | `Inter Tight`    | `500`             | `clamp(40px, 5.6vw, 92px)` (`10.2vw` mobile) / `1.02` | `-0.045em` |
| **Focus / Page `h1`**                   | `Inter Tight`    | `600`             | `clamp(32px, 4vw, 62px)` / `1.06`                     | `-0.035em` |
| **Section `h2`**                        | `Inter Tight`    | `600`             | `clamp(24px, 2.4vw, 36px)` / `1.14`                   | `-0.025em` |
| **Book / Card Title (`h3`)**            | `Inter Tight`    | `600`             | `18px – 22px` / `1.22`                                | `-0.02em`  |
| **Wordmark**                            | `Inter Tight`    | `700`             | `25px` / `0.86`                                       | `-0.04em`  |
| **Editorial Lead**                      | `Inter`          | `400`             | `17px – 19px` / `1.6`                                 | `-0.01em`  |
| **Body / UI**                           | `Inter`          | `400 / 500 / 600` | `14px – 16px` / `1.55`                                | `0`        |
| **Technical / ISBN / Price / Shortcut** | `JetBrains Mono` | `400 / 500`       | `12px – 13px` / `1.4`                                 | `0.02em`   |

## 5. Spacing, Breakpoints & Layout Grids

- **Spacing Scale**: `4px` base (`4, 8, 12, 16, 24, 32, 48, 64, 96, 128px`). Section vertical rhythm `64px–96px` on desktop, `40px–56px` on mobile.
- **Breakpoints**:
  - **Mobile**: `< 760px` (verified at `375x812`) — single-column editorial flow, 3-column grid fallback on hero.
  - **Tablet**: `760px – 1023px` (verified at `768x1024`) — 2-column book/blog grids, drawer cart/filters.
  - **Desktop**: `1024px – 1439px` (verified at `1280x800`) — 3–4 column catalog grids, split focus panel.
  - **Wide**: `>= 1440px` (verified at `1440x900`) — max container `1320px` (storefront) / `1440px` (Admin Studio), 6-column orbit-grid morph.

## 6. UI Primitives, Navigation, Cards & Forms

Built on official `shadcn/ui` primitives restyled cleanly to AVENLEAF tokens:

- **Top Bar (Homepage)**: Transparent floating header over `#F4F1EA` — left live catalog counter (`{bookCount} editions · {categoryCount} collections`), centered stacked `AVENLEAF` wordmark + `340px` blurred pill search (`rgba(251,250,246,0.86)`, `/` shortcut badge), right action group (`Catalog`, `Blog`, `Library` / `Sign In`, `Cart (n)` pill).
- **Subpage Header**: Clean `68px` paper header with `1px solid var(--aven-line)` bottom hairline, wordmark left, 4 minimal links center (`Editions`, `Collections`, `Journal`, `Library`), search icon + account + cart pill right. Mobile collapses cleanly into a slide-over `Sheet` menu.
- **Buttons**:
  - Primary CTA: Pill (`9999px`), height `44px–46px`, `#141414` fill, `#FFFFFF` text (or `#0B3D25` forest green for primary purchase/library confirmation actions), arrow icon rotates `-45deg` on hover.
  - Secondary / Active Chip: `#DDE8D5` soft sage fill with `#0B3D25` ink or `1px solid var(--aven-line-strong)` outline.
  - Destructive (Admin only): `#9E1C1C` outline/fill with explicit confirmation dialog.
- **Form Elements**: Height `44px`, `#FBFAF6` background, `1px solid rgba(20,20,20,0.16)`, `10px` radius, `2px` `#0B3D25` focus-visible outline, inline error text in `#9E1C1C` linked via `aria-describedby`.
- **Product Cards (Catalog & Collections)**: Zero heavy box shadow; `aspect-[3/4]` framed cover over the book's custom spine/cover swatch with subtle `1.6%` left hinge crease, crisp category + format (`PDF · Watermarked`) tag in `JetBrains Mono`, title in `Inter Tight 600`, author, price (`INR`), and `Preview` / `Add to Cart` actions.
- **Iconography, Borders & Shadows**: `lucide-react` (`1.5px` stroke), `1px` hairlines (`--aven-line`), warm floor shadows (`rgba(58,44,28,0.22–0.34)`) reserved strictly for physical book elevation.

## 7. Interactive 3D Book Architecture & Orbit Physics (Homepage Signature)

### 7.1 CSS 3D Hardcover Construction

- **Dimensions**:
  - Desktop/Tablet: `BW = clamp(130px, 12.8vw, 230px)`, `BH = BW * 1.327`, `D = BW * 0.085`.
  - Mobile (`<760px`): `BW = min(30vw, 140px)`, `BH = BW * 1.327`, `D = BW * 0.085`.
- **6-Face Geometry** inside `.book > .b3d` (`transform-style: preserve-3d`, stage `perspective: 1900px`):
  1. **Front Cover**: `translateZ(D/2) rotateY(calc(var(--open) * -158deg))`, `transform-origin: left`, `border-radius: 2px 5px 5px 2px`. Paints `background-color` from the book's cover hex, renders transparent-friendly cover artwork (`w=900` main / `300` fly / `200` shelf / `160` mini / `120` search), overlays a `1.6%` left hinge crease at `3.2%`, and a moving `115deg` soft-light specular sheen driven by `--gx`. Backface `.inside` renders the book's endpaper hex.
  2. **First Page (`page1`)**: `translateZ(D/2 - 1.5px)` on `#FBF8F1` with inner gutter shadow, displaying category, title, editorial note, author, and publication year scaled to `--w`.
  3. **Back Board**: `rotateY(180deg)` in spine color.
  4. **Spine**: `rotateY(-90deg) translateZ(W/2)` in spine color with subtle vertical highlight gradient.
  5. **Fore-edge, Top & Bottom**: Cream paper edge stripes via `1px / 2px` `repeating-linear-gradient`.
  6. **Floor Shadow**: Separate blurred layer (`rgba(58,44,28,0.34)`, `blur(16px)`), offsetting and softening proportionally as `z` lifts.

### 7.2 Physics Loop, Interactions & Morphs

- **Single `requestAnimationFrame` Spring Loop**:
  - Per-book `(p, v)` state for `x, y, z, rx, ry, rz, s, o, open`.
  - Stiffness: `x/y: 120`, `z: 140`, `rx/ry: 160`, `rz: 120`, `s: 170`, `o: 90`, `open: 110`; Damping: `17 / 20 / 18 / 15 / 21 / 19 / 20`; 4 substeps/frame (`dt <= 0.033`).
  - Render order: sorted `z-index` by depth; GPU transform `translate3d(x - BW/2, y - BH/2, z) rotateZ(rz) rotateX(rx) rotateY(ry) scale(s)`.
- **Orbit Path**: Superellipse (`exponent 0.5` per axis) around `(W/2, 0.53H)` with radii `0.42W x 0.43H` (mobile `0.50W x 0.42H`), sampled at `720` points and parameterized by arc length. Top-center clearance elevates and shrinks books passing `|x| < 0.2W` so the wordmark and search pill remain unobstructed.
- **Cursor, Scroll, Hover & Throw**:
  - Idle angular drift `0.035 rad/s`; wheel delta + empty-stage drag spin `phaseV` (`0.93` decay).
  - Cursor parallax (`-38 / -26 * depth`), tilt (`rx`, `ry`), and gentle cursor repel within `1.25 * BW`.
  - Hover lifts `z: 70`, `scale: 1.07`, straightens `rz` by `55%`, cracks cover (`open: 0.06`), and shows a crisp ink pill tooltip (`title · author`).
  - Pointer drag follows pointer (`z: 110`, `scale: 1.1`) tilting with velocity; release imparts `v = pointerV * 60` and springs back with playful editorial toast feedback; `< 6px` tap opens Focus View.
- **Inline Mini-Book**: `0.62em x 0.84em` (`-9deg`) inline in the headline (`"One Shelf for / Every [mini book] Curious Mind."`), cycling covers every `2.6s`; hover scales `1.12`; click shuffles tilts and impulses all books with `"Shelf shuffled"` toast.
- **Search, Filter & Orbit -> Grid Morph**:
  - Accent-insensitive search dropdown with `#FFE066` match highlighting, `ArrowUp`/`ArrowDown`/`Enter` keyboard nav, `/` focus shortcut.
  - Category chips filter live: unmatched books fall smoothly below stage (`H + 1.2BH`), active books re-space evenly on the ring.
  - Clicking `"View Collections"` (or bottom-right `Orbit / Grid` switch) shifts hero copy (`-21vh`, `scale 0.56`) and kicks springs into a centered `6-col` desktop (`3-col` mobile) showcase grid.
- **Focus View**:
  - Selected book glides left-of-center (`scale min(1.6, 0.56H/BH)`, `z: 120`, `ry: -12deg`), pauses `650ms`, then opens `--open: 0.92` revealing endpaper and editorial first page.
  - Right-side staggered panel displays category, year, title (`Inter Tight 600`), author, hairline meta row (pages, format, price), synopsis, `"Preview sample"` (toggles cover / opens excerpt drawer), `"Add to cart"` / `"Open in Reader"` (if already owned, forest green `#0B3D25` badge `"In your library ✓"`), plus arc-fly cover clone animation into the Cart/Shelf pill.
  - Top-left close pill, bottom `<-` `->` book steppers, `Escape` / backdrop click close.
- **Mobile & Reduced-Motion Fallbacks**:
  - `<760px`: hides corner stats/hints, moves focus book to top center (`0.34H`) and detail panel below, keeps 3-column grid switch centered at bottom, throttles non-essential parallax.
  - `prefers-reduced-motion: reduce`: disables idle orbit drift, bobbing, cursor repel, and throw impulses; renders a calm static ring or clean editorial grid with instant focus transitions.

## 8. Page-by-Page Visual Specifications (All 54+ Routes)

| Route Group                                                                                                                                 | Desktop (`>=1024px`)                                                                                                                                                                                                                                                                                                                                                                                                                                          | Tablet (`760–1023px`)                                                              | Mobile (`<760px`)                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **`/` (Homepage)**                                                                                                                          | Full `100vh` warm-paper 3D orbit stage, up to 12 featured DB books, centered headline (`"One Library for Every Curious Mind."`) + inline mini-book, search pill (`/`), category chips, `Orbit / Grid` toggle, Focus drawer (`Preview Book`, `Add to Cart`, `Add to Wishlist`, `View Details`, or `Read Now` if owned), plus editorial discovery sections below fold (normal scrolling preserved)                                                              | Same 3D orbit/grid scaled (`0.85x`), touch-friendly `>=44px` chips & focus buttons | `10.2vw` headline, 3-col grid option, top-centered focus book (`0.34H`) + bottom sheet details, zero horizontal overflow |
| **`/books`, `/categories`, `/categories/[slug]`, `/search`**                                                                                | Sticky `260px` left filter rail (category, subcategory, difficulty, price, format, sort) + `3-col` / list toggle + pagination                                                                                                                                                                                                                                                                                                                                 | Collapsible filter drawer button + `2-col` book grid                               | Search bar + horizontal category chips + `1-col`/`2-col` compact book grid                                               |
| **`/books/[slug]` & `/books/[slug]/preview`**                                                                                               | Split 5:7 layout — interactive 3D tiltable cover + sample excerpt modal/route left; title, subtitle, author, genuine INR price/discount, pages, format, language, difficulty, TOC, learning outcomes, verified buyer reviews, license/updates & CTAs right                                                                                                                                                                                                    | Stacked 2-zone header (centered cover + specs)                                     | Full-width cover card, sticky bottom purchase bar (`Price` + `Add to Cart`)                                              |
| **`/collections`, `/collections/[slug]`, `/bundles`, `/bundles/[slug]`, `/roadmaps`, `/roadmaps/[slug]`**                                   | Editorial masthead, bundle savings breakdown or sequential roadmap timeline + curated multi-column book cards                                                                                                                                                                                                                                                                                                                                                 | `2-col` curated grid / vertical roadmap timeline                                   | `1-col` stack with sticky bundle/roadmap summary CTA                                                                     |
| **`/blog`, `/blog/[slug]`, `/about`, `/contact`, `/faq`, `/newsletter/*`, `/legal/*`**                                                      | Editorial masthead, featured essay + `3-col` article grid; `68ch` centered reading measure + TOC rail; clean hairline FAQ accordions & legal prose                                                                                                                                                                                                                                                                                                            | `2-col` article grid; `64ch` reading column                                        | `1-col` article stack; `16px–17px` crisp body copy                                                                       |
| **`/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/auth/callback`, `/auth/error`**                          | Centered `440px` `#FBFAF6` hairline card on `#F4F1EA` with stacked wordmark, email/password + verified-email notices, PKCE error recovery                                                                                                                                                                                                                                                                                                                     | Same centered card                                                                 | Full-width padded form with `44px` touch inputs                                                                          |
| **`/cart`, `/checkout`, `/payment/success`, `/payment/failed`, `/payment/pending`**                                                         | 7:5 split — books/bundles + coupon code + bundle-overlap warnings left; sticky order summary (INR) + test-mode / Razorpay checkout panel right                                                                                                                                                                                                                                                                                                                | Stacked summary below items                                                        | Sticky bottom checkout CTA                                                                                               |
| **`/library`, `/downloads`, `/wishlist`, `/orders`, `/orders/[id]`, `/account`, `/account/notes`, `/account/collections`, `/certificates`** | Persistent customer sidebar (`Library`, `Downloads`, `Wishlist`, `Notes & Bookmarks`, `Collections`, `Orders`, `Certificates`, `Account Settings`) + `3-col` clean cards (`Read Now`, `Download Watermarked PDF`)                                                                                                                                                                                                                                             | Top horizontal tab strip + `2-col` cards                                           | Segmented nav + `1-col` cards with `44px` targets                                                                        |
| **`/reader/[bookId]` (Online Reader)**                                                                                                      | Full-viewport distraction-free PDF.js reader: slim top bar (`Back to Library`, page `1 / N`, zoom, search, `Paper / Sepia / Night` theme, fullscreen, bookmark/note), left TOC/notes drawer, centered high-DPI canvas                                                                                                                                                                                                                                         | Collapsible outline/notes drawer + touch controls                                  | Mobile toolbar + pinch/button zoom + bottom page scrubber                                                                |
| **`/admin/login`, `/admin/*` (Independent Admin Studio)**                                                                                   | Isolated warm-white (`#FBFAF6`) / ink (`#141414`) enterprise workspace with subtle `#0B3D25` accents: `240px` left nav covering all 29 admin modules (Dashboard, Books, Versions, Categories, Collections, Bundles, Orders, Payments, Refunds, Customers, Entitlements, Analytics, Coupons, Reviews, Blog, Roadmaps, Certificates, Emails, Newsletter, Messages, Files, Marketing, Content, Policies, Integrations, Branding, Settings, Security, Audit Logs) | Collapsible rail + responsive tables                                               | Drawer navigation + responsive summary cards                                                                             |
| **System Routes (`/unauthorized`, `404`, `500`, `/maintenance`, `/offline`)**                                                               | Centered editorial hairline card on `#F4F1EA` with clear message, `Inter Tight` headline, and recovery CTA (`Return Home` / `Back to Library`)                                                                                                                                                                                                                                                                                                                | Same centered card                                                                 | Single-column centered card                                                                                              |

## 9. States, Performance & Prohibited Patterns

- **All States Required**: Skeleton shimmer in `#EAE5DA` for loading; calm editorial empty-state illustrations + primary recovery CTA; inline recoverable errors (never raw stack traces); crisp forest-green `#0B3D25` / sage `#DDE8D5` confirmations for cart/shelf/admin saves.
- **Performance Budgets**: Zero WebGL runtime (`Three.js` avoided to keep homepage bundle lean); `w=900` max covers via `next/image`; `0` CLS; `<2.5s` LCP; lazy-loaded PDF.js worker strictly inside `/read/[bookId]`.
- **Prohibited Patterns**: No neon/rainbow gradients, no heavy frosted glassmorphism cards, no generic SaaS hero illustrations, no fake ratings or copied Folio Room titles/stats/assets, no unthrottled layout-thrashing animations (`width`/`top`/`left` transitions).
