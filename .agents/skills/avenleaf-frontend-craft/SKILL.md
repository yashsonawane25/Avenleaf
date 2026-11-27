---
name: avenleaf-frontend-craft
description: Standards for AVENLEAF UI/UX, design system tokens, shadcn/ui MCP integration, responsive layout, motion engineering, accessibility, and frontend performance.
---

# AVENLEAF Frontend Craft

## 1. Design System & Component Discipline

- Consult `DESIGN_SYSTEM.md` for palette, typography, spacing, elevation, and motion tokens before building UI.
- Query **shadcn/ui MCP** (`search_items_in_registries`, `view_items_in_registries`, `get_item_examples_from_registries`, `get_audit_checklist`) for accessible primitives instead of hand-rolling complex widgets.
- Query **Context7 MCP** for current Tailwind CSS, React/Next.js, and animation API docs.

## 2. Responsive, Motion, & Accessibility Standards

- **Mobile-first**: Design for 320px–375px up through tablet (`768px`) and desktop (`1280px+`) with zero horizontal overflow and ≥44px touch targets.
- **Motion**: Animate transform/opacity (GPU-composited), honor `prefers-reduced-motion: reduce`, and keep transitions purposeful and subtle.
- **Accessibility**: Semantic landmarks (`header`, `nav`, `main`, `footer`), logical heading hierarchy, keyboard navigation + visible focus rings, WCAG 2.1 AA contrast, and descriptive `alt`/ARIA labels.
- **Performance**: Server Components by default, optimized images (`width`/`height` or `sizes`), zero unnecessary client JS bundles, and Core Web Vitals targets verified via Chrome DevTools / Lighthouse.
