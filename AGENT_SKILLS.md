# AVENLEAF — Autonomous Multi-Agent System & Skills

## 1. Execution Modes (Antigravity Native)

- **Parallel Subagents (`invoke_subagent`)**: Run **4–8 concurrent workers** with `workspace: "branch"` (isolated Git worktree) for concurrent writers and `workspace: "share"` / `"inherit"` for read-only reviewers/verifiers.
- **Swarm (`/swarm`)**: Coordinator + named domain workers + `@verifier` on a shared live message board for broad multi-file builds.
- **Dynamic Workflows (`run_workflow`)**: Python orchestration script (`agent`, `parallel`, `pipeline`, `phase`) for systematic fan-out across files/tests/checks.
- **Sequential Fallback**: If parallel execution is unavailable in a given surface, invoke the same `.agents/agents/` definitions sequentially with identical file-ownership and verification rules.

## 2. Shared Skills (`.agents/skills/`)

| Skill                         | Purpose                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------- |
| `code-efficiency-refactoring` | Mandatory complexity, duplication, query, re-render, and token optimization checklist       |
| `continuous-verification`     | Automatic lint/typecheck/test/Playwright/Chrome DevTools verification & root-cause fix loop |
| `parallel-orchestration`      | Concurrency (4–8 workers), Git worktree isolation, ownership contracts, merge gates         |
| `avenleaf-frontend-craft`     | Design system, `shadcn` MCP, responsive breakpoints, motion, WCAG AA                        |
| `avenleaf-supabase-security`  | Postgres schema, migrations, RLS, Auth/RBAC, Private Storage, postponed test adapters       |
| `avenleaf-quality-seo-a11y`   | Vitest, Playwright, Chrome DevTools diagnostics, Lighthouse, axe, SEO                       |

## 3. All 22 Specialized Agents (`.agents/agents/`)

| #   | Agent ID                        | Primary Domain                                                     | Recommended Isolation         |
| --- | ------------------------------- | ------------------------------------------------------------------ | ----------------------------- |
| 1   | `master-orchestrator`           | Dependency planning, 4–8 worker waves, merge & status updates      | `inherit` (`mainAgent: true`) |
| 2   | `software-architecture`         | System boundaries, API contracts, ADRs (`ARCHITECTURE.md`)         | `inherit`                     |
| 3   | `premium-ui-ux-design`          | User flows, layout hierarchy, UX states (`DESIGN_SYSTEM.md`)       | `inherit`                     |
| 4   | `design-system-engineering`     | Design tokens, `shadcn/ui` primitives                              | `branch`                      |
| 5   | `frontend-development`          | Pages, Server/Client components, forms, UI state                   | `branch` (per slice)          |
| 6   | `backend-development`           | API routes, Server Actions, validation, provider test adapters     | `branch` (per slice)          |
| 7   | `supabase-database-engineering` | Postgres schema, migrations, indexes, RLS, Storage                 | `branch`                      |
| 8   | `authentication-authorization`  | Supabase Auth, SSR sessions, route/RBAC guards                     | `branch`                      |
| 9   | `admin-dashboard-development`   | Role-gated admin UI, audit & management flows                      | `branch`                      |
| 10  | `application-security`          | OWASP, RLS, secret scan, headers, auth boundary audit              | `share` (read-only)           |
| 11  | `code-efficiency-refactoring`   | Duplication, dead code (`knip`/`jscpd`), query/render optimization | `branch`                      |
| 12  | `automatic-bug-detection`       | Reproducing failures, DevTools console/network/trace triage        | `share` (read-only)           |
| 13  | `automatic-bug-resolution`      | Root-cause fixes + regression tests + re-verification              | `branch`                      |
| 14  | `responsive-design`             | Mobile/tablet/desktop layout fidelity, overflow checks             | `branch`                      |
| 15  | `animation-engineering`         | GPU-composited transitions, `prefers-reduced-motion`               | `branch`                      |
| 16  | `performance-optimization`      | Core Web Vitals, Lighthouse, bundle/query latency optimization     | `branch`                      |
| 17  | `accessibility`                 | WCAG 2.1 AA, keyboard nav, ARIA, axe checks                        | `branch`                      |
| 18  | `seo`                           | Metadata, Open Graph, JSON-LD, robots, sitemap                     | `branch`                      |
| 19  | `automated-testing`             | Vitest unit/integration + Playwright E2E suites                    | `branch`                      |
| 20  | `code-review-integration`       | Diff review, `check:all` verification, conflict-free integration   | `share`                       |
| 21  | `documentation`                 | Concise doc sync (`DEVELOPMENT_STATUS.md`, `progress.txt`, README) | `branch`                      |
| 22  | `deployment-readiness`          | Build/CI/audit/env/release-gate readiness checks                   | `share`                       |
