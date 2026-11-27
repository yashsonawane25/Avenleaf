# AVENLEAF — Agent Operating Guide

This workspace coordinates autonomous multi-agent full-stack development using Antigravity rules, skills, subagents, Swarms, dynamic workflows, and verified MCP integrations (`context7`, `shadcn`, `playwright`, `chrome-devtools`, `supabase_mcp`, `github`).

## Single Source of Truth (Read Relevant Docs Only)

- [DESIGN.md](./DESIGN.md) — Folio Room–inspired 3D editorial design system & page-by-page specs
- [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) — Complete technical & feature blueprint (Phases 1–12)
- [TASKS.md](./TASKS.md) — 30-agent role map, file ownership, dependencies & verification gates
- [PRD.md](./PRD.md) — Product requirements & quality targets
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Tech stack, `src/` directory boundaries & core ADRs
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) — Postgres 17 schema, storage buckets & RLS policies
- [API_CONTRACTS.md](./API_CONTRACTS.md) — Route Handlers, Zod contracts & `PaymentProvider`/`EmailProvider`
- [SECURITY.md](./SECURITY.md) — Auth/MFA/RBAC, RLS, private PDF watermarking & security controls
- [CODING_STANDARDS.md](./CODING_STANDARDS.md) — TypeScript strict mode, linting, efficiency & quality commands
- [TESTING_STRATEGY.md](./TESTING_STRATEGY.md) — Vitest, RLS, Playwright, Chrome DevTools, axe & Lighthouse
- [PRODUCTION_LAUNCH_CHECKLIST.md](./PRODUCTION_LAUNCH_CHECKLIST.md) — Deferred provider & launch gates
- [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md) — Current implementation status & verified checks
- [MCP_SETUP.md](./MCP_SETUP.md) — Verified MCP connections & repository notes
- [progress.txt](./progress.txt) — Append-only progress log (never delete existing entries)

## Non-Negotiable Execution Rules

1. **Active vs. Postponed Services**: Only authorized dev **Supabase** (`qvyjgockwrcaizjxzfar`) and **GitHub** (`yashsonawane25/Avenleaf`) are active. Keep live **Razorpay**, **Gmail API**, **Vercel**, **Cloudflare**, and **Sentry** disconnected and `AVENLEAF_SALES_ENABLED=false`. Request explicit approval before pushing to GitHub / changing remote visibility / touching production.
2. **Parallel Safety & Ownership**: Coordinate **4–8 concurrent workers** via isolated Git worktrees (`branch`) or strictly disjoint file ownership from [TASKS.md](./TASKS.md); readers/verifiers use `share`/`inherit`.
3. **Code Efficiency & Verification**: Apply `.agents/skills/code-efficiency-refactoring/SKILL.md` and `.agents/skills/continuous-verification/SKILL.md` on all code; run affected lint/typecheck/tests continuously; verify UI/perf via Playwright & Chrome DevTools; fix root causes (never suppress errors or skip tests); pass file paths rather than pasting full files between agents.
