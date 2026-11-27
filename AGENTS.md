# AVENLEAF — Agent Operating Guide

This workspace is configured for full-stack web development using Antigravity rules, skills, subagents, Swarms, and verified MCP integrations.

## Single Source of Truth (Read Relevant Docs Only)

- [PRD.md](./PRD.md) — Product requirements & milestones (awaiting AVENLEAF master website requirements)
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System boundaries, tech stack slots, and API/adapter contracts
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) — Visual tokens, typography, spacing, and shadcn/ui component rules
- [CODING_STANDARDS.md](./CODING_STANDARDS.md) — TypeScript strict mode, linting, testing, and efficiency conventions
- [SECURITY.md](./SECURITY.md) — Auth, Supabase RLS, secret hygiene, and postponed external services policy
- [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md) — Current environment status, active blockers, and verified checks
- [MCP_SETUP.md](./MCP_SETUP.md) — Configured MCP servers, verification status, and auth instructions
- [AGENT_SKILLS.md](./AGENT_SKILLS.md) — 22 specialized agents, shared skills, and parallel orchestration map
- [progress.txt](./progress.txt) — Append-only progress log (never delete existing entries)

## Non-Negotiable Rules

1. **Do not start building the website** until environment setup is verified and the owner provides the AVENLEAF master website requirements.
2. **Active Services**: Only dedicated development **Supabase** and private **GitHub** are authorized now.
3. **Postponed Services**: Do NOT connect live **Razorpay**, **Gmail API**, **Vercel**, **Cloudflare**, or **Sentry** accounts; keep `AVENLEAF_SALES_ENABLED=false`.
4. **Quality & Efficiency**: Follow `.agents/skills/code-efficiency-refactoring/SKILL.md` and `.agents/skills/continuous-verification/SKILL.md` on all changes.
5. **No Suppressed Errors or Unverified Claims**: Fix root causes; report only observed outputs.
6. **Parallel Safety**: Run 4–8 concurrent agents using isolated Git worktrees (`branch`/`share`) or strictly disjoint file ownership.
