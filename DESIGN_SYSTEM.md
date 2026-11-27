# AVENLEAF — Design System Index

The complete creative direction, CSS tokens, typography scale, interactive 3D book-orbit physics specifications, component standards, accessibility rules (WCAG 2.2 AA), and page-by-page responsive layouts are maintained in [DESIGN.md](./DESIGN.md).

## Quick Token Summary

- **Colors**: Warm Paper `#F4F1EA` · Elevated `#FBFAF6` · Ink `#141414` · Muted Stone `#86827A` (readable caption `#635F58`) · Forest Green `#0B3D25` · Soft Sage `#DDE8D5` · White `#FFFFFF` · Match Highlight `#FFE066`
- **Fonts**: `Inter Tight` (Display/Wordmark/Book Titles) · `Inter` (Body/UI/Nav) · `JetBrains Mono` (Metadata/ISBN/Prices/Shortcuts)
- **Motion**: Pure CSS 3D + centralized `rAF` spring engine on Homepage (`/`); `motion/react` for purposeful storefront transitions; minimal fast UI in Auth, Checkout, Reader, and Admin Studio; full `prefers-reduced-motion` + pause support.
