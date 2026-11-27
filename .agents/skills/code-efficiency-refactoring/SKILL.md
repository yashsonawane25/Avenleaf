---
name: code-efficiency-refactoring
description: Mandatory code efficiency, simplicity, performance, and AI token optimization checklist. Use before finishing any code generation, refactor, or review task across AVENLEAF.
---

# Code Efficiency & Refactoring Protocol

Apply this protocol to every newly written or modified module, component, query, or test.

## 1. Mandatory Code Audit Checklist

Inspect every changed file for:

1. **Unnecessary complexity**: Deeply nested conditionals, convoluted state machines, or overly clever one-liners. Prefer shallow nesting and early returns.
2. **Duplicate functions & repeated components**: Two or more blocks doing the same transformation, validation, query, or UI layout. Extract one shared helper or parameterized component.
3. **Unused imports, exports, files, & dependencies**: Verify with `npm run check:unused` (`knip`) and TypeScript checks.
4. **Oversized files & components**: Split files that mix unrelated concerns (e.g., DB queries + validation + UI rendering) into clean single-responsibility modules.
5. **Inefficient algorithms & data structures**: Avoid repeated `O(n^2)` scans inside render/loops where a `Map`/`Set` or single pass works cleanly.
6. **Unnecessary database queries**: Eliminate N+1 queries, duplicate fetches across server components/handlers, and `SELECT *` when specific columns suffice.
7. **Avoidable React re-rendering**: Keep state local to leaf components, avoid unstable object/callback props across memo boundaries, and keep Server Components server-side rather than marking trees `'use client'`.
8. **Excessive abstractions**: Do not create wrapper classes, factories, or single-use hooks that add indirection without reuse or clarity.
9. **Existing utilities**: Search `src/lib/`, `src/utils/`, and `components/ui/` before writing new helpers or primitives.

## 2. Simplification Rule

- When a function grows long or hard to follow, evaluate whether a cleaner decomposition or table-driven mapping achieves identical behavior more clearly.
- **Never** compress code solely to cut line count at the expense of readability, type safety, or security checks.
- Verify behavioral equivalence by running affected unit/integration/E2E tests after refactoring.

## 3. AI Token Optimization Discipline

- **Targeted inspection**: Search with `rg`/`grep` first; read only the exact line ranges needed (`StartLine`/`EndLine`).
- **Context7 over guessing**: Query `context7` MCP for current API signatures instead of trial-and-error edits.
- **Concise agent handoffs**: Pass file paths, symbol names, and crisp contracts—never paste whole files into prompts or replies.
- **Incremental changes**: Edit the minimal contiguous block required; avoid full-file rewrites unless creating a new file.
- **Shared memory**: Record architectural decisions and completed tasks in `DEVELOPMENT_STATUS.md` and `progress.txt` so downstream agents don't re-discover context.
