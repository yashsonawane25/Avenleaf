---
trigger: model_decision
description: Apply the continuous verification, automatic error detection, and resolution loop whenever source code, configs, migrations, or tests are created or modified.
---

# Continuous Verification & Error Resolution Loop

Whenever significant code or configuration is written or modified, follow `.agents/skills/continuous-verification/SKILL.md`:

1. Run affected lint (`npm run lint`), format (`npm run format:check`), and type checks (`npm run typecheck`).
2. Run duplicate/unused checks (`npm run check:duplicates`, `npm run check:unused`) and secret scanning (`npm run check:secrets`) on changed scopes.
3. Run affected unit, integration, and E2E tests (`npm run test:unit`, `npm run test:integration`, `npm run test:e2e`).
4. For UI or client-runtime changes, verify via **Playwright MCP** and **Chrome DevTools MCP** (console errors, network failures, layout shifts, responsive breakpoints, accessibility, performance).
5. On any failure: diagnose the root cause empirically, fix the underlying defect (never suppress errors or skip tests), re-run affected tests + regression checks, and update `DEVELOPMENT_STATUS.md` and `progress.txt`.
