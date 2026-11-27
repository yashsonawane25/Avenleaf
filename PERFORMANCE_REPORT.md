# AVENLEAF — Performance & Core Web Vitals Report

Measured locally against production Next.js 16 (`npm run start`) serving `/` with live dev Supabase (`qvyjgockwrcaizjxzfar`) catalog queries.

## 1. Lighthouse Metrics (Final Post-Optimization Run)

Source artifacts: `reports/lighthouse.json` (Mobile preset, 4x CPU & network throttling) and `reports/lighthouse-desktop.json` (Desktop preset).

| Metric / Category                  | Desktop (`reports/lighthouse-desktop.json`) | Mobile (`reports/lighthouse.json`) | Notes                                                                                           |
| ---------------------------------- | ------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| **Performance Score**              | **95 / 100**                                | **78 / 100**                       | Desktop meets `>= 95`; mobile penalized primarily by 4x CPU TBT & Speed Index under dynamic SSR |
| **Accessibility**                  | **100 / 100**                               | **100 / 100**                      | Zero WCAG/Axe serious or critical failures                                                      |
| **Best Practices**                 | **100 / 100**                               | **100 / 100**                      | Zero console/network errors (`favicon.ico` & CSP clean)                                         |
| **SEO**                            | **100 / 100**                               | **100 / 100**                      | Metadata, `robots.txt`, `sitemap.xml`, `Book` JSON-LD verified                                  |
| **First Contentful Paint (FCP)**   | **0.3 s** (score `1.0`)                     | **0.8 s** (score `1.0`)            | Within sub-second target                                                                        |
| **Largest Contentful Paint (LCP)** | **0.3 s** (score `1.0`)                     | **0.8 s** (score `1.0`)            | Well below `<= 2.5 s` budget                                                                    |
| **Total Blocking Time (TBT)**      | **20 ms** (score `1.0`)                     | **610 ms** (score `0.49`)          | Cut mobile TBT by ~75% from baseline (`2,440 ms` -> `610 ms`)                                   |
| **Cumulative Layout Shift (CLS)**  | **0.002** (score `1.0`)                     | **0.000** (score `1.0`)            | Zero shift (`<= 0.1` budget), improved from initial mobile `0.627`                              |
| **Speed Index**                    | **2.4 s** (score `0.46`)                    | **7.2 s** (score `0.29`)           | Reflects remote DB TTFB + font swap over simulated mobile throttling                            |

## 2. Chrome DevTools Trace Snapshots (Earlier Unthrottled Desktop Trace)

- **`/` Navigation**: `LCP 445 ms`, `INP 10 ms`, `CLS 0.00`.
- **`/books?category=ai-systems` Filter**: `LCP 319 ms` (`TTFB 145 ms`, `Render delay 175 ms`), `INP 7 ms`, `CLS 0.00`.

## 3. Optimizations Applied

1. **Zero-CLS CSS Breakpoint Layout**: Replaced hydration-dependent `isBelowTablet` layout toggles in `src/components/hero-3d/HeroBookOrbit.tsx` with static `md:` responsive classes, removing mobile CLS (`0.627 -> 0`).
2. **Removed Unused Runtime Providers**: Dropped unused `MotionProvider` (`motion`) and `QueryProvider` (`@tanstack/react-query`) wrappers from `src/app/layout.tsx`, removing redundant client hydration weight across all 88 routes.
3. **Mobile Calm Shelf Pruning**: Switched mobile `<768px` showcase cards to lightweight `<button>` cover thumbnails (`async` image decoding, zero `will-change: transform`, zero desktop 3D DOM cubes mounted on mobile) while retaining full 7-face `Book3D` opening inside the interactive Focus Modal.
