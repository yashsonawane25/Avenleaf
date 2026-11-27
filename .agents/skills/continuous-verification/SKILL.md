---
name: continuous-verification
description: Continuous error detection, root-cause diagnosis, automated fix verification, and regression testing loop. Use after any meaningful code, schema, test, or config change.
---

# Continuous Verification & Auto-Resolution Loop

Never treat code as done until empirical verification passes cleanly.

## 1. Verification Sequence

Run checks in fast-to-slow order on affected scopes (or full repo before integration/PR):

1. **Format & Lint**: `npm run format:check` and `npm run lint`
2. **Type Safety**: `npm run typecheck` (`tsc --noEmit`)
3. **Dead Code & Duplicates**: `npm run check:unused` (`knip`) and `npm run check:duplicates` (`jscpd`)
4. **Secret Scan**: `npm run check:secrets` (`gitleaks`)
5. **Automated Tests**:
   - Unit: `npm run test:unit`
   - Integration: `npm run test:integration`
   - E2E (when UI/routes change): `npm run test:e2e`
6. **Production Build & Perf** (on milestone/release gates): `npm run build` and `npm run test:perf`

## 2. Live Browser & Runtime Diagnostics

When verifying frontend UI, interactions, auth flows, or rendering:

- Use **Playwright MCP** for functional navigation, responsive viewport checks (mobile/tablet/desktop), form flows, and screenshot inspection.
- Use **Chrome DevTools MCP** (`list_console_messages`, `list_network_requests`, `performance_start_trace`, `lighthouse_audit`) to catch runtime JS errors, failed requests, layout shifts, and bottlenecks.

## 3. Automatic Root-Cause Resolution

When any check fails:

1. Capture the exact error output, stack trace, or failing assertion.
2. Reproduce reliably and isolate the root cause (invoke `automatic-bug-detection` / `automatic-bug-resolution` if multi-file or non-trivial).
3. Fix the underlying cause cleanly—**never** disable lint rules, skip tests, cast to `any`, or weaken RLS/security checks to get a green build.
4. Re-run the failing check **plus** neighboring regression checks.
5. Log the resolved issue and verification evidence in `DEVELOPMENT_STATUS.md` and `progress.txt`.
