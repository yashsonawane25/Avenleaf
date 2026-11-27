# AVENLEAF — Design System Specification

> **Status**: Pre-implementation tokens & standards. Brand palette, typography, and component customization tokens will be finalized once the AVENLEAF brand & website master requirements are supplied.

## 1. Component & Styling Foundation

- **Component Registry**: Official **shadcn/ui** accessed via `shadcn` MCP (`search_items_in_registries`, `view_items_in_registries`, `get_item_examples_from_registries`, `get_audit_checklist`).
- **Styling Approach**: Semantic CSS custom properties + Tailwind utility tokens (installed with app scaffold).
- **Accessibility Baseline**: WCAG 2.1 AA contrast (`>=4.5:1` body text, `>=3:1` large text/UI icons), visible `:focus-visible` rings, semantic landmarks, `>=44x44px` touch targets.

## 2. Responsive Breakpoints

- **Mobile**: `320px – 639px` (design verified at `375x812`)
- **Tablet**: `640px – 1023px` (verified at `768x1024`)
- **Desktop**: `1024px+` (verified at `1280x800` and `1440x900`)
- Zero horizontal overflow across all breakpoints.

## 3. Motion & Interaction Guidelines

- Animate GPU-composited properties (`transform`, `opacity`) only.
- Honor `@media (prefers-reduced-motion: reduce)` across all transitions and animations.
- Every async UI state must explicitly design loading, empty, success, and recoverable error states.
