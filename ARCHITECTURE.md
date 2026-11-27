# AVENLEAF — System Architecture

> **Status**: Pre-scaffold baseline. Application framework packages will be installed only once website implementation begins from the master requirements.

## 1. Planned Architectural Layers

| Layer                                                 | Responsibility                                               | Key Constraints                                                                      |
| ----------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| **Presentation (`src/app/`, `src/components/`)**      | SSR pages, layouts, accessible `shadcn/ui` primitives        | Server Components default; `'use client'` at interactive leaves only                 |
| **Domain & Validation (`src/lib/`, `src/services/`)** | Pure domain logic, input schemas, shared utilities           | Single shared helper per concern; zero duplicated logic                              |
| **Data & Auth (`supabase/`, `src/lib/supabase/`)**    | PostgreSQL schema, migrations, Auth/RBAC, private Storage    | Strict RLS on every exposed table; `security_invoker` views                          |
| **Provider Adapters (`src/lib/adapters/`)**           | Interfaces + explicit test adapters for postponed services   | Payment (Razorpay) & Email (Gmail) remain test-mode (`AVENLEAF_SALES_ENABLED=false`) |
| **Quality & CI (`.github/workflows/`, `tests/`)**     | Unit, integration, E2E, lint, typecheck, secret & perf gates | Automated verification before merge                                                  |

## 2. External Service Boundaries

- **Configured in Setup Phase**:
  - **Supabase (Dev Project)**: PostgreSQL, Auth, Private Storage, imperative/declarative migrations, RLS.
  - **GitHub (Private Repo)**: Source control, feature branches, PR reviews, GitHub Actions CI, branch protection.
- **Postponed Until Core Functionality Is Complete**:
  - **Razorpay**: Behind `PaymentProvider` interface + `TestPaymentAdapter` (no live keys, no simulated production settlement).
  - **Gmail API**: Behind `EmailProvider` interface + `TestEmailAdapter`.
  - **Vercel / Cloudflare / Sentry**: Deferred until pre-deployment authorization.

## 3. Decision Log

- **ADR-001 (Dev Tooling Baseline)**: Pinned quality-gate tooling (`typescript`, `eslint`, `prettier`, `knip`, `jscpd`, `vitest`, `@playwright/test`, `lighthouse`, `gitleaks`, `supabase` CLI) configured upfront without installing premature app framework dependencies.
- **ADR-002 (Multi-Agent Architecture)**: Uses Antigravity native subagents (`.agents/agents/*.md`), progressive-disclosure skills (`.agents/skills/`), rules (`.agents/rules/`), `/swarm`, and `run_workflow` with `branch`/`share` Git worktree isolation.
