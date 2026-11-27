# AVENLEAF — Product Requirements Document (PRD)

> **Status**: Environment Readiness Phase (Pre-Implementation).
> Website feature development MUST NOT start until the AVENLEAF master website requirements are provided and environment authorizations are complete.

## 1. Current Phase Goals (Environment & Infrastructure)

- [x] Inspect OS, Node.js, npm, Git, Antigravity capabilities, extensions, and MCP state.
- [ ] Configure & verify essential MCP servers (`context7`, `shadcn`, `playwright`, `chrome-devtools`, `supabase`, `github`).
- [ ] Configure & verify development quality gates (TS strict, ESLint, Prettier, Knip, jscpd, Gitleaks, Vitest, Playwright, Lighthouse).
- [x] Establish 22-role autonomous multi-agent system, rules, skills, and shared memory docs.
- [ ] Complete owner OAuth authorization for dedicated **Supabase** dev project and private **GitHub** repository.

## 2. Master Website Requirements

_Pending owner input._ Once provided, decompose features into phased milestones below with explicit acceptance criteria, database migration plans, security checks, and automated test targets.

## 3. Hard Release Constraints

- **Production sales MUST remain disabled** (`AVENLEAF_SALES_ENABLED=false`) until Razorpay integration, Gmail transactional email, and full security verification are explicitly approved and completed.
- **No premature runtime dependencies** until the target website stack is locked with the owner's master requirements.
