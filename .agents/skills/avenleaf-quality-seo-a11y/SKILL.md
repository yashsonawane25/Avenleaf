---
name: avenleaf-quality-seo-a11y
description: End-to-end testing, Chrome DevTools diagnostics, Lighthouse performance audits, WCAG accessibility checks, and technical SEO verification for AVENLEAF.
---

# AVENLEAF Quality, SEO, Accessibility & Performance

## 1. Testing Pyramid

- **Unit tests (Vitest)**: Pure domain logic, validation schemas, pricing/cart state, auth guards, and test adapters.
- **Integration tests (Vitest)**: Server handlers, DB/RLS query contracts, and auth role enforcement.
- **E2E tests (Playwright)**: Critical user journeys across mobile and desktop viewports, keyboard navigation, and console/network error assertions.

## 2. Live Verification Tools

- **Playwright MCP**: Real browser flows, responsive layout screenshots, interactive element states, and regression reproduction.
- **Chrome DevTools MCP**: Console error detection, network request waterfall/status inspection, trace profiling, and Lighthouse audits.
- **axe Accessibility Linter / Playwright Accessibility**: Verify semantic roles, contrast, labels, and keyboard focus traps.

## 3. SEO & Metadata Checks

- Unique page `<title>` and `<meta name="description">`, canonical URLs, Open Graph/Twitter cards, structured data (JSON-LD where applicable), `robots.txt`, `sitemap.xml`, and clean semantic headings.
