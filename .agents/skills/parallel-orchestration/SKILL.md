---
name: parallel-orchestration
description: Protocol for coordinating 4-8 concurrent Antigravity subagents, Swarms, or dynamic Python workflows safely with isolated Git worktrees, file ownership, and shared contracts.
---

# Parallel Multi-Agent Orchestration

## 1. Choosing the Execution Mode

- **Targeted Parallel Tasks (4–8 independent tracks)**: Spawn specialized subagents with `invoke_subagent` (or use `run_workflow` for programmatic fan-out/pipeline orchestration).
- **Broad Multi-File Feature Implementation**: Use `/swarm` (`swarm` tool) with named domain workers + a dedicated `@verifier` worker on the shared board.
- **Hard Debugging / Algorithmic Challenges**: Use `/boost` or `automatic-bug-detection` -> `automatic-bug-resolution`.
- **Fallback (if parallel subagents are unavailable)**: Execute specialized roles sequentially using the same ownership and verification contracts.

## 2. Concurrency & Workspace Isolation

- Start with **4–8 concurrent agents** when tasks have clear boundaries and non-overlapping dependencies; increase only if throughput genuinely improves without merge churn.
- **Workspace mode rules**:
  - `inherit`: Read-only analysis or single sequential writer.
  - `share`: Concurrent readers/verifiers sharing repository state without conflicting edits.
  - `branch`: Concurrent writers editing code or configs—gives each writer an isolated Git worktree so agents **never overwrite each other's changes**.
- Before launching concurrent writers, define an explicit **File Ownership & API Contract Table**:
  - Owned file globs per agent
  - Read-only contract files (`ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, shared types)
  - Forbidden files (anything owned by another active agent)

## 3. Compact Handoff Contract

Every delegation prompt must specify:

1. **Goal & Acceptance Criteria**
2. **Exact Owned Files / Directories**
3. **Relevant Docs / Contracts to Read** (paths only—never paste whole files)
4. **Verification Command(s)** the agent must run before returning
5. **Return Format**: `status`, `files_changed`, `checks_run`, `summary`, `blockers`

## 4. Integration & Verification Gate

After parallel branches finish:

1. Review diffs via `code-review-integration`.
2. Merge cleanly into the integration branch without overwriting sibling work.
3. Run the `continuous-verification` loop across the integrated codebase.
4. Update `DEVELOPMENT_STATUS.md` and append to `progress.txt`.
