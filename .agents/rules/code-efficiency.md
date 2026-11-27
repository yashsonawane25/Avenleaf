---
trigger: always_on
description: Mandatory code efficiency, refactoring, and AI token optimization rules for every AVENLEAF agent.
---

# Code Efficiency & Token Optimization Rules

Every agent writing or reviewing code MUST apply `.agents/skills/code-efficiency-refactoring/SKILL.md`:

1. **Zero Duplication**: Reuse existing helpers, shared types, validation schemas, and UI primitives. Extract a shared utility before duplicating logic twice.
2. **Simplicity Over Over-Engineering**: Avoid premature abstractions, deep nesting, bloated files, and dead code. Keep functions focused and readable—never compress code solely to lower line count at the expense of clarity or security.
3. **Runtime & Query Efficiency**: Eliminate N+1 or redundant database queries, select only needed columns, and prevent avoidable React re-renders or client-bundle bloat.
4. **Clean Imports & Dependencies**: Run `knip`, `jscpd`, and `tsc` so unused imports, exports, files, and dependencies are removed immediately.
5. **Token Economy**: Search with targeted patterns (`grep`/`rg`) before reading; read only relevant line ranges; pass file paths—never full file contents—between agents; keep handoffs compact.
6. **Behavioral Equivalence**: Every refactor must pass existing and affected automated tests before completion.
