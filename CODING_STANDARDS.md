# AVENLEAF — Coding Standards

## 1. TypeScript & Language Rules

- **TypeScript Strict Mode** (`strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, `noImplicitOverride: true`, `noFallthroughCasesInSwitch: true`).
- Zero `@ts-ignore` or `any` escape hatches; model external data with runtime validation schemas and `unknown` narrowing.
- Prefer explicit return types on exported functions and narrow single-purpose modules.

## 2. Formatting, Linting & Static Analysis

- **Prettier**: 2-space indent, single quotes, trailing commas (`all`), LF line endings (`\n`), 100-char print width.
- **ESLint Flat Config**: Strict TypeScript rules + Prettier compatibility (`eslint-config-prettier`). Never disable lint rules to silence real issues.
- **Knip (`npm run check:unused`)**: Keep zero unused files, exports, types, or npm dependencies.
- **jscpd (`npm run check:duplicates`)**: Eliminate duplicated blocks by extracting shared helpers/components.

## 3. Code Efficiency & Token Optimization

- Consult `.agents/skills/code-efficiency-refactoring/SKILL.md` before finalizing any edit.
- Reuse shared utilities and UI primitives; avoid N+1 DB queries and unnecessary `'use client'` boundaries.
- Never sacrifice clarity, correctness, or security merely to shrink line counts.

## 4. Testing & Verification Commands

Run `npm run check:all` before committing or merging:

- `npm run format:check` — Prettier verification
- `npm run lint` — ESLint check
- `npm run typecheck` — TypeScript strict check
- `npm run check:unused` — Knip unused-code detection
- `npm run check:duplicates` — jscpd duplicate-code detection
- `npm run check:secrets` — Gitleaks secret scan
- `npm run test:unit` / `npm run test:integration` — Vitest suites
- `npm run test:e2e` — Playwright end-to-end suite
- `npm run test:perf` — Lighthouse audit (against running build)
