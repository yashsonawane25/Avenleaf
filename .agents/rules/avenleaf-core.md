---
trigger: always_on
description: Core AVENLEAF workspace rules for documentation lookup, parallel ownership, stack discipline, and token efficiency.
---

# AVENLEAF Core Workspace Rules

1. **Shared Memory First**: Before starting work, read only the relevant shared docs (`AGENTS.md`, `DEVELOPMENT_STATUS.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `SECURITY.md`, `CODING_STANDARDS.md`, `PRD.md`, `progress.txt`) instead of scanning the entire repo.
2. **Documentation Grounding**: Use `context7` MCP for current framework/library APIs and `shadcn` MCP for UI primitives before inventing patterns or relying on memory.
3. **Strict Scope & No Premature Dependencies**: Never install application-specific runtime packages until the website implementation requires them. Pin versions and commit lockfiles.
4. **Parallel File Ownership**: When multiple agents run concurrently (`invoke_subagent`, `/swarm`, or `run_workflow`), each writer must use an isolated workspace (`branch` or `share`) or strictly disjoint file ownership. Never overwrite another agent's changes.
5. **No Suppressed Failures**: Never suppress TypeScript/ESLint errors, disable tests, weaken security checks, or claim unverified command/test results.
6. **Progress Persistence**: Record architectural decisions and completed milestones concisely in `DEVELOPMENT_STATUS.md` and append entries to `progress.txt` (never delete entries from `progress.txt`).
