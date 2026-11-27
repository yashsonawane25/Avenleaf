# AVENLEAF

Full-stack web application workspace configured for high-craft engineering, security-first Supabase integration, automated quality gates, and autonomous multi-agent execution in Antigravity.

> **Current Phase**: Development environment configured and verified. Application source scaffolding will begin once the AVENLEAF master website requirements are supplied and account authorizations are completed.

## Project Documentation

- [AGENTS.md](./AGENTS.md) — Workspace rules & agent entry point
- [PRD.md](./PRD.md) — Product requirements & milestones
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System boundaries & adapters
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) — UI/UX & shadcn/ui standards
- [CODING_STANDARDS.md](./CODING_STANDARDS.md) — Strict TypeScript, lint, & efficiency standards
- [SECURITY.md](./SECURITY.md) — RLS, secrets, & postponed service guards
- [MCP_SETUP.md](./MCP_SETUP.md) — MCP servers & auth verification
- [AGENT_SKILLS.md](./AGENT_SKILLS.md) — 22-agent system & skills directory
- [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md) — Live status & verification evidence
- [progress.txt](./progress.txt) — Append-only milestone log

## Quality Gate Scripts (Pre-Scaffold)

```bash
npm run check:all        # Format, lint, typecheck, unused, duplicates, secrets, unit/integration tests
npm run test:e2e         # Playwright end-to-end suite
npm run test:perf        # Lighthouse CI / performance audit
```
